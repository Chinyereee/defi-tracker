import { PortfolioTracker } from '@/components/portfolio-tracker';

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(160,0,240,0.25), transparent 60%), radial-gradient(ellipse 60% 50% at 100% 100%, rgba(255,45,120,0.15), transparent 60%)',
        }}
        aria-hidden
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-16">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-pink-400 font-orbitron">
            Multi-Chain
          </p>
          <h1 className="mt-2 text-4xl sm:text-5xl font-bold font-orbitron">
            DeFi Portfolio Tracker
          </h1>
          <p className="mt-3 text-zinc-400 max-w-xl">
            Paste any wallet address (or ENS) to see its holdings across Ethereum,
            Polygon, and Base. Live balances via Alchemy, USD prices via CoinGecko.
          </p>
        </header>

        <PortfolioTracker />

        <footer className="mt-20 pt-8 border-t border-purple-500/20 text-center text-sm text-zinc-500">
          <p>
            Data via{' '}
            <a
              href="https://www.alchemy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 underline-offset-4 hover:underline"
            >
              Alchemy
            </a>
            {' \u00b7 '}
            Prices via{' '}
            <a
              href="https://www.coingecko.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 underline-offset-4 hover:underline"
            >
              CoinGecko
            </a>
            {' \u00b7 '}
            Built by{' '}
            <a
              href="https://github.com/Chinyereee"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 underline-offset-4 hover:underline"
            >
              Chinyere John-Nnah
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
