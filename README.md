# DeFi Portfolio Tracker

Paste any wallet address (or ENS name) to see its holdings across Ethereum,
Polygon, and Base — with USD values, a chain allocation chart, and a sorted
token list.

**Live demo:** _(add Vercel URL after deploying)_
**Built by:** [Chinyere John-Nnah](https://github.com/Chinyereee)

---

## Features

- Multi-chain: Ethereum + Polygon + Base, all in one combined view
- ENS resolution — paste `vitalik.eth` instead of a 0x address
- Live native balances (ETH, POL, ETH-on-Base) shown as hero stats
- Sorted ERC-20 holdings list with logos, prices, and USD values
- Allocation pie chart by chain
- Server-side API key handling — your Alchemy key stays on the server
- Spam/dust filtering — tokens without a CoinGecko price or under $0.01 are dropped

## Tech stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **ethers.js v6** for ENS resolution
- **Alchemy** enhanced JSON-RPC (`alchemy_getTokenBalances`, `alchemy_getTokenMetadata`)
- **CoinGecko** free API for USD prices
- **Recharts** for the allocation pie chart

---

## Setup (one time only)

### 1. Get a free Alchemy API key

1. Go to https://www.alchemy.com → "Sign up" (no credit card)
2. Click **"Apps"** → **"Create new app"**
3. Name it `defi-tracker`. Pick **Ethereum mainnet** as the primary network.
4. After creating, click **"Enable networks"** and turn on:
   - Ethereum
   - Polygon PoS
   - Base
5. Click **"API Key"** → copy the key.

The free tier gives you 100M compute units/month — far more than you'll need.

### 2. Install dependencies

```bash
npm install
```

### 3. Add your Alchemy key

Make a copy of `.env.local.example`, rename it to `.env.local`, paste your key:

```
ALCHEMY_API_KEY=YourActualKeyHere
```

### 4. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000.

### 5. Try it

Click the "Try with a demo wallet" link — it auto-loads `vitalik.eth`. You'll
see a multi-chain breakdown of one of the most-watched wallets in crypto.

Then try your own wallet (or any wallet you're curious about — DeFi is public).

---

## Deploying to Vercel

1. Push this folder to a new GitHub repo
2. Go to https://vercel.com → "Add New" → "Project" → import the repo
3. Before clicking Deploy, expand **Environment Variables** and add:
   - Name: `ALCHEMY_API_KEY`
   - Value: your Alchemy key
4. Click **Deploy**

Update the project card link in your portfolio's `projects.html` to point
at the Vercel URL.

---

## How it works

```
Browser (PortfolioTracker)
        │
        ▼  POST { address }
Server (app/api/portfolio/route.ts)
        │
        ├─ If ENS, resolve to 0x via ethers.js
        │
        ├─ Per-chain in parallel (Eth, Polygon, Base):
        │     • eth_getBalance        → native balance
        │     • alchemy_getTokenBalances → ERC-20s
        │     • alchemy_getTokenMetadata → symbol/decimals/logo
        │
        ├─ CoinGecko in parallel:
        │     • /simple/price            → ETH, POL prices
        │     • /simple/token_price/...  → ERC-20 prices per platform
        │
        ├─ Filter: drop tokens with no price or value < $0.01
        ├─ Sort by USD value, cap at top 50
        └─ Return PortfolioResult
```

## Project structure

```
defi-tracker/
├── app/
│   ├── api/portfolio/route.ts    ← server orchestrator
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── portfolio-tracker.tsx     ← state machine
│   ├── address-input-form.tsx
│   ├── loading-state.tsx
│   ├── portfolio-summary.tsx     ← hero + native cards
│   ├── allocation-chart.tsx      ← chain pie
│   ├── token-list.tsx            ← ERC-20 rows
│   └── ui/ (badge, button, card, input, skeleton)
├── lib/
│   ├── alchemy.ts                ← Alchemy RPC helpers
│   ├── coingecko.ts              ← CoinGecko helpers
│   ├── chains.ts                 ← chain config (add chains here)
│   ├── types.ts
│   └── utils.ts
├── package.json + configs
├── README.md
└── .env.local.example
```
