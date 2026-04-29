// ============================================================
//  Shared types
// ============================================================

import type { ChainKey } from './chains';

/** A single ERC-20 token holding on a specific chain. */
export interface TokenHolding {
  chain: ChainKey;
  chainName: string;
  contractAddress: string;
  symbol: string;
  name: string;
  decimals: number;
  logo: string | null;
  /** Human-readable balance (decimals already applied). */
  balance: number;
  /** Price per token in USD, or null if CoinGecko doesn't track it. */
  usdPrice: number | null;
  /** balance * usdPrice, or 0 if no price. */
  usdValue: number;
}

/** A native (gas) token holding on one chain — ETH, POL, or ETH-on-Base. */
export interface NativeHolding {
  chain: ChainKey;
  chainName: string;
  symbol: string;
  balance: number;
  usdPrice: number;
  usdValue: number;
}

/** Result returned by /api/portfolio on success. */
export interface PortfolioResult {
  /** The 0x address that was queried (resolved if user gave ENS). */
  address: string;
  /** ENS name if we were able to resolve one (e.g. "vitalik.eth"). */
  ensName: string | null;
  /** Sum of all native + ERC-20 holdings, in USD. */
  totalUsd: number;
  native: NativeHolding[];
  /** ERC-20 holdings, sorted by USD value descending. Hidden tokens with 0 value are dropped. */
  tokens: TokenHolding[];
  /** Per-chain breakdown for the allocation chart. */
  byChain: Array<{ chain: ChainKey; chainName: string; usdValue: number; color: string }>;
  /** Server-side time the snapshot was taken. */
  timestamp: number;
}

/** Error response from /api/portfolio. */
export interface PortfolioError {
  error: string;
  hint?: string;
}
