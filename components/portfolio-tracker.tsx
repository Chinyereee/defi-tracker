'use client';

import { useState } from 'react';
import { AddressInputForm } from '@/components/address-input-form';
import { LoadingState } from '@/components/loading-state';
import { PortfolioSummary } from '@/components/portfolio-summary';
import { AllocationChart } from '@/components/allocation-chart';
import { TokenList } from '@/components/token-list';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircleIcon, RefreshCcwIcon } from 'lucide-react';
import type { PortfolioResult, PortfolioError } from '@/lib/types';

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; result: PortfolioResult }
  | { kind: 'error'; message: string; hint?: string };

export function PortfolioTracker() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  async function fetchPortfolio(address: string) {
    setStatus({ kind: 'loading' });
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
      });
      const data = (await res.json()) as PortfolioResult | PortfolioError;
      if (!res.ok || 'error' in data) {
        const e = data as PortfolioError;
        setStatus({ kind: 'error', message: e.error, hint: e.hint });
        return;
      }
      setStatus({ kind: 'success', result: data as PortfolioResult });
    } catch (e) {
      setStatus({
        kind: 'error',
        message: 'Network error',
        hint: e instanceof Error ? e.message : undefined,
      });
    }
  }

  return (
    <div className="space-y-6">
      <AddressInputForm
        onSubmit={fetchPortfolio}
        loading={status.kind === 'loading'}
      />

      {status.kind === 'loading' && <LoadingState />}

      {status.kind === 'error' && (
        <Card className="bg-rose-500/10 border-rose-500/40 p-6">
          <div className="flex items-start gap-3">
            <AlertCircleIcon size={20} className="text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-rose-200">{status.message}</p>
              {status.hint && (
                <p className="mt-1 text-sm text-rose-300/80">{status.hint}</p>
              )}
              <Button
                variant="outline"
                onClick={() => setStatus({ kind: 'idle' })}
                className="mt-4"
              >
                Try another address
              </Button>
            </div>
          </div>
        </Card>
      )}

      {status.kind === 'success' && (
        <div className="space-y-6">
          <PortfolioSummary
            totalUsd={status.result.totalUsd}
            ensName={status.result.ensName}
            address={status.result.address}
            native={status.result.native}
          />
          <AllocationChart
            byChain={status.result.byChain}
            totalUsd={status.result.totalUsd}
          />
          <TokenList tokens={status.result.tokens} />

          <div className="flex justify-center pt-2">
            <Button
              variant="outline"
              onClick={() => setStatus({ kind: 'idle' })}
            >
              <RefreshCcwIcon size={14} />
              Track another wallet
            </Button>
          </div>

          <p className="text-center text-xs text-zinc-500">
            Snapshot taken {new Date(status.result.timestamp).toLocaleTimeString()}
          </p>
        </div>
      )}
    </div>
  );
}
