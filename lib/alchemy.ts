// ============================================================
//  Alchemy helpers
//  Wraps Alchemy's enhanced JSON-RPC methods. We hit:
//    - eth_getBalance         → native (ETH/POL) balance
//    - alchemy_getTokenBalances → list of ERC-20s held
//    - alchemy_getTokenMetadata → symbol/decimals/logo per token
// ============================================================

import { type ChainConfig, alchemyUrl } from './chains';

interface RpcResponse<T> {
  jsonrpc: '2.0';
  id: number;
  result?: T;
  error?: { code: number; message: string };
}

async function rpc<T>(url: string, method: string, params: unknown[]): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    throw new Error(`Alchemy ${method} returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as RpcResponse<T>;
  if (data.error) throw new Error(`Alchemy ${method}: ${data.error.message}`);
  if (data.result === undefined) throw new Error(`Alchemy ${method}: empty result`);
  return data.result;
}

/** Native balance in wei, as a hex string from eth_getBalance. */
export async function getNativeBalance(
  chain: ChainConfig,
  apiKey: string,
  address: string
): Promise<bigint> {
  const url = alchemyUrl(chain, apiKey);
  const hex = await rpc<string>(url, 'eth_getBalance', [address, 'latest']);
  return BigInt(hex);
}

interface TokenBalanceEntry {
  contractAddress: string;
  tokenBalance: string | null;
}

interface TokenBalancesResponse {
  address: string;
  tokenBalances: TokenBalanceEntry[];
}

/**
 * Returns ERC-20 contract addresses held by `address` with non-zero
 * balances. Alchemy caps a single response at 100; for an MVP we
 * accept that as the cap (most active wallets have <100 holdings).
 */
export async function getTokenBalances(
  chain: ChainConfig,
  apiKey: string,
  address: string
): Promise<Array<{ contractAddress: string; rawBalance: bigint }>> {
  const url = alchemyUrl(chain, apiKey);
  const data = await rpc<TokenBalancesResponse>(url, 'alchemy_getTokenBalances', [address]);
  const nonZero = data.tokenBalances.filter(
    (t) => t.tokenBalance && t.tokenBalance !== '0x0' && t.tokenBalance !== '0x'
  ).length;
  console.log(`[${chain.name}] getTokenBalances: ${data.tokenBalances.length} entries, ${nonZero} non-zero`);

  return data.tokenBalances
    .filter((t) => t.tokenBalance && t.tokenBalance !== '0x0' && t.tokenBalance !== '0x')
    .map((t) => ({
      contractAddress: t.contractAddress.toLowerCase(),
      rawBalance: BigInt(t.tokenBalance!),
    }));
}

interface TokenMetadata {
  decimals: number | null;
  logo: string | null;
  name: string | null;
  symbol: string | null;
}

/**
 * Fetch metadata (symbol, decimals, logo) for an ERC-20.
 * Alchemy doesn't have a batch endpoint for this, so we
 * concurrent-request a small pool.
 */
export async function getTokenMetadata(
  chain: ChainConfig,
  apiKey: string,
  contractAddress: string
): Promise<TokenMetadata | null> {
  const url = alchemyUrl(chain, apiKey);
  try {
    return await rpc<TokenMetadata>(url, 'alchemy_getTokenMetadata', [contractAddress]);
  } catch {
    return null;
  }
}

/**
 * Fetch metadata for many tokens with bounded concurrency to
 * avoid blowing past Alchemy rate limits on big wallets.
 */
export async function getManyTokenMetadata(
  chain: ChainConfig,
  apiKey: string,
  contractAddresses: string[]
): Promise<Map<string, TokenMetadata>> {
  const out = new Map<string, TokenMetadata>();
  const CONCURRENCY = 10;
  let i = 0;

  async function worker() {
    while (i < contractAddresses.length) {
      const idx = i++;
      const addr = contractAddresses[idx];
      const meta = await getTokenMetadata(chain, apiKey, addr);
      if (meta) out.set(addr.toLowerCase(), meta);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return out;
}
