'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';

const STAGES = [
  'Resolving address\u2026',
  'Fetching balances on Ethereum\u2026',
  'Fetching balances on Polygon\u2026',
  'Fetching balances on Base\u2026',
  'Looking up token metadata\u2026',
  'Pricing everything in USD\u2026',
  'Almost there\u2026',
];

export function LoadingState() {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <Card className="bg-zinc-900/60 border-purple-500/20 backdrop-blur p-8">
      <div className="flex items-center gap-4">
        <div className="flex gap-1.5" aria-hidden>
          <span className="block h-2 w-2 rounded-full bg-purple-400 animate-bounce [animation-delay:-0.3s]" />
          <span className="block h-2 w-2 rounded-full bg-pink-400 animate-bounce [animation-delay:-0.15s]" />
          <span className="block h-2 w-2 rounded-full bg-purple-400 animate-bounce" />
        </div>
        <p className="text-zinc-300 text-sm font-medium" aria-live="polite">
          {STAGES[stage]}
        </p>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="h-20 bg-zinc-800/70 rounded animate-pulse" />
        <div className="h-20 bg-zinc-800/70 rounded animate-pulse" />
        <div className="h-20 bg-zinc-800/70 rounded animate-pulse" />
      </div>
      <div className="mt-3 space-y-2">
        <div className="h-12 bg-zinc-800/70 rounded animate-pulse" />
        <div className="h-12 bg-zinc-800/70 rounded animate-pulse" />
        <div className="h-12 bg-zinc-800/70 rounded animate-pulse" />
      </div>
    </Card>
  );
}
