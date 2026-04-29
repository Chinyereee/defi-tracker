// ============================================================
//  Alchemy Prices API
//  Uses the same ALCHEMY_API_KEY we already have. Two endpoints:
//    - by-symbol  → for native tokens (ETH, POL)
//    - by-address → for ERC-20 contracts on a given network
//  Free on all plans, much more reliable than CoinGecko free tier.
// ============================================================

import type { ChainConfig } from './chains';

interface BySymbolResponse {
  data: Array<{
    symbol: string;
    prices: Array<{ currency: string; value: string }>;
    error?: string;
  }>;
}

interface ByAddressResponse {
  data: Array<{
    network: string;
    address: string;
    prices: Array<{ currency: string; value: string }>;
    error?: string;
  }>;
}

/**
 * Fetch USD prices for a list of token symbols (used for native
 * tokens like 'ETH', 'POL'). Returns map of symbol → usdPrice.
 */
export async function fetchPricesBySymbol(
  symbols: string[],
  apiKey: string
): Promise<Record<string, number>> {
  if (symbols.length === 0) return {};
  const unique = Array.from(new Set(symbols));
  const params = new URLSearchParams();
  unique.forEach((s) => params.append('symbols', s));
  const url = `https://api.g.alchemy.com/prices/v1/${apiKey}/tokens/by-symbol?${params.toString()}`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return {};
    const json = (await res.json()) as BySymbolResponse;
    const out: Record<string, number> = {};
    for (const entry of json.data ?? []) {
      const usd = entry.prices?.find((p) => p.currency === 'usd')?.value;
      if (usd) out[entry.symbol] = parseFloat(usd);
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Fetch USD prices for ERC-20 contract addresses on a specific network.
 * Alchemy's by-address endpoint accepts up to 25 (network, address)
 * pairs per request, so we batch.
 *
 * Returns map of `contractAddress (lowercase) → usdPrice`.
 */
export async function fetchPricesByAddress(
  chain: ChainConfig,
  contractAddresses: string[],
  apiKey: string
): Promise<Record<string, number>> {
  if (contractAddresses.length === 0) return {};

  const result: Record<string, number> = {};
  const unique = Array.from(new Set(contractAddresses.map((a) => a.toLowerCase())));
  const network = `${chain.alchemySubdomain}`; // e.g. 'eth-mainnet'

  for (let i = 0; i < unique.length; i += 25) {
    const batch = unique.slice(i, i + 25);
    const url = `https://api.g.alchemy.com/prices/v1/${apiKey}/tokens/by-address`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addresses: batch.map((address) => ({ network, address })),
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as ByAddressResponse;
      for (const entry of json.data ?? []) {
        if (entry.error) continue;
        const usd = entry.prices?.find((p) => p.currency === 'usd')?.value;
        if (usd) result[entry.address.toLowerCase()] = parseFloat(usd);
      }
    } catch {
      continue;
    }
  }
  return result;
}
