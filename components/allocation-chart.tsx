'use client';

import { Card } from '@/components/ui/card';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from 'recharts';
import type { PortfolioResult } from '@/lib/types';

interface Props {
  byChain: PortfolioResult['byChain'];
  totalUsd: number;
}

const fmtUsd = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: n < 100 ? 2 : 0,
  });
export function AllocationChart({ byChain, totalUsd }: Props) {
  if (byChain.length === 0 || totalUsd === 0) return null;

  return (
    <Card className="bg-zinc-900/60 border-purple-500/20 backdrop-blur p-6">
      <p className="text-xs uppercase tracking-widest text-zinc-400 font-orbitron mb-4">
        Allocation by Chain
      </p>
      <div className="grid sm:grid-cols-2 gap-6 items-center">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={byChain}
                dataKey="usdValue"
                nameKey="chainName"
                innerRadius={50}
                outerRadius={90}
                stroke="none"
                paddingAngle={2}
              >
                {byChain.map((c) => (
                  <Cell key={c.chain} fill={c.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0a0a0a',
                  border: '1px solid rgba(160,0,240,0.4)',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(v) => {
                  const n = typeof v === 'number' ? v : Number(v);
                  return Number.isFinite(n) ? fmtUsd(n) : '$0';
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2">
          {byChain.map((c) => {
            const pct = totalUsd > 0 ? (c.usdValue / totalUsd) * 100 : 0;
            return (
              <div key={c.chain} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden
                    className="block h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="text-sm text-zinc-200 truncate">{c.chainName}</span>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm text-white font-mono-tabular">{fmtUsd(c.usdValue)}</p>
                  <p className="text-xs text-zinc-500 font-mono-tabular">{pct.toFixed(1)}%</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
