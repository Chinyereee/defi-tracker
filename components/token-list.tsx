'use client';

import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CHAINS } from '@/lib/chains';
import type { TokenHolding } from '@/lib/types';

interface Props {
  tokens: TokenHolding[];
}

const fmtUsd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const fmtPrice = (n: number) =>
  n < 0.01
    ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 6 })
    : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 });
const fmtBalance = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 4 });

export function TokenList({ tokens }: Props) {
  if (tokens.length === 0) {
    return (
      <Card className="bg-zinc-900/60 border-purple-500/20 backdrop-blur p-8 text-center">
        <p className="text-sm text-zinc-400">
          No ERC-20 holdings found on Ethereum, Polygon, or Base.
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Native balances (ETH, POL) are shown in the cards above.
        </p>
      </Card>
    );
  }

  return (
    <Card className="bg-zinc-900/60 border-purple-500/20 backdrop-blur overflow-hidden">
      <div className="px-6 pt-6 pb-3 flex items-center justify-between">
        <p className="text-xs uppercase tracking-widest text-zinc-400 font-orbitron">
          Token Holdings
        </p>
        <p className="text-xs text-zinc-500">
          {tokens.length} token{tokens.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="divide-y divide-purple-500/10">
        {tokens.map((t, i) => {
          const chainColor = CHAINS[t.chain].color;
          return (
            <div
              key={`${t.chain}-${t.contractAddress}-${i}`}
              className="px-6 py-4 hover:bg-purple-500/5 transition-colors flex items-center gap-4"
            >
              {/* Logo or fallback initial */}
              <div className="shrink-0 h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden">
                {t.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.logo}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-zinc-400">
                    {t.symbol.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Symbol + name + chain badge */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-white truncate">{t.symbol}</p>
                  <Badge
                    className="text-[10px] py-0 px-1.5 hover:bg-zinc-800/60"
                    style={{
                      backgroundColor: `${chainColor}22`,
                      color: chainColor,
                      border: `1px solid ${chainColor}55`,
                    }}
                  >
                    {t.chainName}
                  </Badge>
                </div>
                <p className="text-xs text-zinc-500 truncate">{t.name}</p>
              </div>

              {/* Balance + USD */}
              <div className="text-right shrink-0">
                <p className="text-sm text-white font-mono-tabular">
                  {fmtBalance(t.balance)}
                </p>
                <p className="text-xs text-zinc-500 font-mono-tabular">
                  {t.usdPrice !== null ? `@ ${fmtPrice(t.usdPrice)}` : 'no price'}
                </p>
              </div>

              <div className="text-right shrink-0 w-24">
                <p className="text-sm font-semibold text-white font-mono-tabular">
                  {fmtUsd(t.usdValue)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
