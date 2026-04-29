// ============================================================
//  Chain configuration
//  One place to add new EVM chains. Each entry tells the
//  rest of the app: how to talk to Alchemy, what the native
//  token is called, and what CoinGecko id to use for prices.
// ============================================================

export type ChainKey = 'ethereum' | 'polygon' | 'base';

export interface ChainConfig {
  key: ChainKey;
  /** Display name shown in the UI. */
  name: string;
  /** Alchemy URL fragment for this network. */
  alchemySubdomain: string;
  /** Symbol of the native (gas) token. */
  nativeSymbol: string;
  /** CoinGecko coin id for the native token's USD price. */
  nativeCoingeckoId: string;
  /** CoinGecko platform id used for ERC-20 token-price lookups. */
  coingeckoPlatform: string;
  /** Brand color for UI accents (matches portfolio aesthetic). */
  color: string;
}

export const CHAINS: Record<ChainKey, ChainConfig> = {
  ethereum: {
    key: 'ethereum',
    name: 'Ethereum',
    alchemySubdomain: 'eth-mainnet',
    nativeSymbol: 'ETH',
    nativeCoingeckoId: 'ethereum',
    coingeckoPlatform: 'ethereum',
    color: '#627eea',
  },
  polygon: {
    key: 'polygon',
    name: 'Polygon',
    alchemySubdomain: 'polygon-mainnet',
    nativeSymbol: 'POL',
    // CoinGecko id — POL is the new ticker but the coin id may still be matic-network on legacy clients
    nativeCoingeckoId: 'polygon-ecosystem-token',
    coingeckoPlatform: 'polygon-pos',
    color: '#8247e5',
  },
  base: {
    key: 'base',
    name: 'Base',
    alchemySubdomain: 'base-mainnet',
    nativeSymbol: 'ETH',
    nativeCoingeckoId: 'ethereum',
    coingeckoPlatform: 'base',
    color: '#0052ff',
  },
};

/** Convenience: list of chains in the order we want to render them. */
export const CHAIN_LIST: ChainConfig[] = [
  CHAINS.ethereum,
  CHAINS.polygon,
  CHAINS.base,
];

/** Build the full Alchemy RPC URL for a chain. */
export function alchemyUrl(chain: ChainConfig, apiKey: string): string {
  return `https://${chain.alchemySubdomain}.g.alchemy.com/v2/${apiKey}`;
}
