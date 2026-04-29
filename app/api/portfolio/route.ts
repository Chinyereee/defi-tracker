import { NextResponse } from 'next/server';
import { JsonRpcProvider } from 'ethers';
import {
  CHAIN_LIST,
  CHAINS,
  alchemyUrl,
  type ChainConfig,
} from '@/lib/chains';
import {
  getNativeBalance,
  getTokenBalances,
  getManyTokenMetadata,
} from '@/lib/alchemy';
import { fetchPricesBySymbol, fetchPricesByAddress } from '@/lib/alchemy-prices';
import type {
  PortfolioResult,
  TokenHolding,
  NativeHolding,
} from '@/lib/types';

// ============================================================
//  POST /api/portfolio
//  Body: { address: string }   ← 0x address OR ENS name
//
//  Pipeline:
//    1. Validate input. If ENS, resolve via Ethereum mainnet.
//    2. For each chain in parallel:
//         - native balance via eth_getBalance
//         - ERC-20 balances via alchemy_getTokenBalances
//         - metadata for each held token
//    3. Fetch USD prices in parallel:
//         - native tokens via CoinGecko /simple/price
//         - ERC-20s via /simple/token_price/{platform}
//    4. Combine, sort, total. Drop tokens with $0 value
//       (CoinGecko didn't recognize them = likely spam/dust).
// ============================================================

export const maxDuration = 30;
export const dynamic = 'force-dynamic';

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const ENS_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/i;

function err(status: number, error: string, hint?: string) {
  return NextResponse.json({ error, hint }, { status });
}

/** Convert raw wei-like bigint to a human number, given decimals. */
function toNumber(raw: bigint, decimals: number): number {
  if (decimals <= 0) return Number(raw);
  // Avoid precision loss for big integers by string-splitting
  const s = raw.toString().padStart(decimals + 1, '0');
  const intPart = s.slice(0, -decimals);
  const fracPart = s.slice(-decimals).slice(0, 8); // keep 8 decimal places
  return Number(`${intPart}.${fracPart}`);
}

interface PerChainHaul {
  chain: ChainConfig;
  nativeRaw: bigint;
  tokens: Array<{ contractAddress: string; rawBalance: bigint }>;
}

export async function POST(req: Request) {
  // ---- 1. Parse body --------------------------------------------------
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return err(400, 'Invalid JSON body');
  }

  const input = (body as { address?: unknown })?.address;
  if (typeof input !== 'string' || !input.trim()) {
    return err(400, 'Missing address');
  }

  const apiKey = process.env.ALCHEMY_API_KEY;
  if (!apiKey) {
    return err(500, 'ALCHEMY_API_KEY not set in .env.local');
  }

  // ---- 2. Resolve input → 0x address ----------------------------------
  const trimmed = input.trim();
  let address: string;
  let ensName: string | null = null;

  if (ADDRESS_RE.test(trimmed)) {
    address = trimmed.toLowerCase();
  } else if (ENS_RE.test(trimmed)) {
    // ENS resolution requires an Ethereum mainnet provider
    try {
      const provider = new JsonRpcProvider(alchemyUrl(CHAINS.ethereum, apiKey));
      const resolved = await provider.resolveName(trimmed);
      if (!resolved) {
        return err(
          404,
          `Couldn\u2019t resolve ${trimmed}`,
          'Make sure the ENS name is correct and has a primary address set.'
        );
      }
      address = resolved.toLowerCase();
      ensName = trimmed.toLowerCase();
    } catch (e) {
      return err(
        502,
        'ENS lookup failed',
        e instanceof Error ? e.message : undefined
      );
    }
  } else {
    return err(
      400,
      'That doesn\u2019t look like a wallet address',
      'Paste a 0x address (42 chars) or an ENS name like vitalik.eth.'
    );
  }

  // ---- 3. Fetch balances per chain in parallel ------------------------
  let hauls: PerChainHaul[];
  try {
    hauls = await Promise.all(
      CHAIN_LIST.map(async (chain) => {
        const [nativeRaw, tokens] = await Promise.all([
          getNativeBalance(chain, apiKey, address),
          getTokenBalances(chain, apiKey, address),
        ]);
        return { chain, nativeRaw, tokens };
      })
    );
  } catch (e) {
    return err(
      502,
      'Couldn\u2019t fetch balances',
      e instanceof Error ? e.message : undefined
    );
  }

  // ---- 4. Fetch native prices ----------------------------------------
  const nativeSymbols = Array.from(
    new Set(CHAIN_LIST.map((c) => c.nativeSymbol))
  );
  const nativePrices = await fetchPricesBySymbol(nativeSymbols, apiKey);

  // ---- 5. Build native holdings ---------------------------------------
  const native: NativeHolding[] = hauls.map(({ chain, nativeRaw }) => {
    const balance = toNumber(nativeRaw, 18);
    const usdPrice = nativePrices[chain.nativeSymbol] ?? 0;
    return {
      chain: chain.key,
      chainName: chain.name,
      symbol: chain.nativeSymbol,
      balance,
      usdPrice,
      usdValue: balance * usdPrice,
    };
  });

  // ---- 6. Get metadata for every held token ---------------------------
  const metadataByChain = new Map<string, Awaited<ReturnType<typeof getManyTokenMetadata>>>();
  await Promise.all(
    hauls.map(async ({ chain, tokens }) => {
      const addrs = tokens.map((t) => t.contractAddress);
      const meta = await getManyTokenMetadata(chain, apiKey, addrs);
      console.log(`[${chain.name}] tokens: ${addrs.length}, metadata fetched: ${meta.size}`);
      metadataByChain.set(chain.key, meta);
    })
  );

  // ---- 7. Get token prices per chain ---------------------------------
  const pricesByChain = new Map<string, Record<string, number>>();
  await Promise.all(
    hauls.map(async ({ chain, tokens }) => {
      const addrs = tokens.map((t) => t.contractAddress);
      const prices = await fetchPricesByAddress(chain, addrs, apiKey);
      pricesByChain.set(chain.key, prices);
    })
  );

  // ---- 8. Build the ERC-20 holdings list -----------------------------
  const holdings: TokenHolding[] = [];
  for (const { chain, tokens } of hauls) {
    const meta = metadataByChain.get(chain.key);
    const prices = pricesByChain.get(chain.key) ?? {};
    if (!meta) continue;

    for (const t of tokens) {
      const m = meta.get(t.contractAddress.toLowerCase());
      if (!m) continue;
      const decimals = m.decimals ?? 18;
      const symbol = m.symbol?.trim() || '?';
      const name = m.name?.trim() || symbol;
      const balance = toNumber(t.rawBalance, decimals);
      const price = prices[t.contractAddress.toLowerCase()] ?? null;
      const usdValue = price !== null ? balance * price : 0;

      // Skip suspected spam: token has a balance but no price AND no clear name.
      // Also skip dust below 1 cent — keeps the UI clean.
      if (price === null) console.log(`  skip ${symbol}: no CoinGecko price`);
      else if (usdValue < 0.01) console.log(`  skip ${symbol}: dust ($${usdValue})`);
      if (price === null || usdValue < 0.01) continue;

      holdings.push({
        chain: chain.key,
        chainName: chain.name,
        contractAddress: t.contractAddress,
        symbol: symbol.slice(0, 12),
        name: name.slice(0, 60),
        decimals,
        logo: m.logo || null,
        balance,
        usdPrice: price,
        usdValue,
      });
    }
  }

  // Sort holdings by USD value, biggest first, cap at top 50
  holdings.sort((a, b) => b.usdValue - a.usdValue);
  const tokens = holdings.slice(0, 50);

  // ---- 9. Per-chain breakdown for the allocation chart ---------------
  const byChain = CHAIN_LIST.map((c) => {
    const nativeUsd = native.find((n) => n.chain === c.key)?.usdValue ?? 0;
    const tokensUsd = tokens
      .filter((t) => t.chain === c.key)
      .reduce((sum, t) => sum + t.usdValue, 0);
    return {
      chain: c.key,
      chainName: c.name,
      usdValue: nativeUsd + tokensUsd,
      color: c.color,
    };
  }).filter((c) => c.usdValue > 0);

  // ---- 10. Total --------------------------------------------------------
  const totalUsd =
    native.reduce((s, n) => s + n.usdValue, 0) +
    tokens.reduce((s, t) => s + t.usdValue, 0);

  const result: PortfolioResult = {
    address,
    ensName,
    totalUsd,
    native,
    tokens,
    byChain,
    timestamp: Date.now(),
  };

  return NextResponse.json(result);
}
