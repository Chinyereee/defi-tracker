'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { WalletIcon, SearchIcon } from 'lucide-react';

interface Props {
  onSubmit: (address: string) => void;
  loading: boolean;
}

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const ENS_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/i;

export function AddressInputForm({ onSubmit, loading }: Props) {
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    const v = value.trim();
    if (!v) {
      setLocalError('Paste a wallet address or ENS name');
      return;
    }
    if (!ADDRESS_RE.test(v) && !ENS_RE.test(v)) {
      setLocalError('Use a 0x address (42 chars) or an ENS name (e.g. vitalik.eth)');
      return;
    }
    onSubmit(v);
  }

  function tryDemo() {
    // A known active DeFi wallet with tokens across multiple chains.
    // (Sample wallet from a public DeFi educator; pick any active wallet you like.)
    const demo = '0x6c06b16512b332e6cd8293a2974872674716ce18';
    setValue(demo);
    onSubmit(demo);
  }
  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <WalletIcon
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
          />
          <Input
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0x... or vitalik.eth"
            disabled={loading}
            className="pl-11 pr-32 h-14 text-base font-mono-tabular"
            aria-label="Wallet address or ENS name"
          />
          <Button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10"
          >
            <SearchIcon size={16} />
            {loading ? 'Loading\u2026' : 'Track'}
          </Button>
        </div>
        {localError && <p className="text-sm text-rose-400 pl-1">{localError}</p>}
      </form>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={tryDemo}
          disabled={loading}
          className="text-xs text-zinc-500 hover:text-purple-300 underline-offset-4 hover:underline disabled:opacity-50"
        >
          Try with a demo wallet 
        </button>
      </div>
    </div>
  );
}
