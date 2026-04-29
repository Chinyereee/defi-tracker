'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CHAINS, type ChainKey } from '@/lib/chains';
import type { NativeHolding } from '@/lib/types';

interface Props {
  totalUsd: number;
  ensName: string | null;
  address: string;
  native: NativeHolding[];
}

const fmtUsd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const fmtBig = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: n < 100 ? 2 : 0,
  });
const fmtBalance = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 4 });

function shortAddress(a: string) {
  return `${a.slice(0, 6)}\u2026${a.slice(-4)}`;
}

const chainAccent: Record<ChainKey, string> = {
  ethereum: 'border-blue-500/30 bg-blue-500/5',
  polygon: 'border-purple-500/30 bg-purple-500/5',
  base: 'border-sky-500/30 bg-sky-500/5',
};

export function PortfolioSummary({ totalUsd, ensName, address, native }: Props) {
  return (
    <div className="space-y-5">
      {/* Hero — total portfolio value */}
      <Card className="bg-gradient-to-br from-purple-500/15 to-pink-500/10 border-purple-500/30 backdrop-blur p-8">
        <div className="flex items-center gap-2 mb-2">
          <p className="text-xs uppercase tracking-[0.3em] text-pink-400 font-orbitron">
            Total Portfolio
          </p>
        </div>
        <p className="text-5xl sm:text-6xl font-bold font-orbitron text-white">
          {fmtBig(totalUsd)}
        </p>
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {ensName && (
            <Badge className="bg-purple-500/20 text-purple-200 hover:bg-purple-500/20">
              {ensName}
            </Badge>
          )}
          <span className="text-sm text-zinc-400 font-mono-tabular">
            {shortAddress(address)}
          </span>
          <a
            href={`https://etherscan.io/address/${address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-purple-400 hover:text-purple-300 underline-offset-4 hover:underline"
          >
            View on Etherscan
          </a>
        </div>
      </Card>

      {/* Native token cards — one per chain */}
      <div className="grid gap-3 sm:grid-cols-3">
        {native.map((n) => (
          <Card
            key={n.chain}
            className={`p-5 border ${chainAccent[n.chain]} backdrop-blur`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-widest text-zinc-400 font-orbitron">
                {n.chainName}
              </p>
              <span
                aria-hidden
                className="block h-2 w-2 rounded-full"
                style={{ backgroundColor: CHAINS[n.chain].color }}
              />
            </div>
            <p className="text-2xl font-bold font-orbitron text-white">
              {fmtBalance(n.balance)}{' '}
              <span className="text-sm text-zinc-500 font-normal">{n.symbol}</span>
            </p>
            <p className="mt-1 text-sm text-zinc-400 font-mono-tabular">
              {fmtUsd(n.usdValue)}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
