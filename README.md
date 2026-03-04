# SignalFi — $MOTO Powered DeFi Hub on Bitcoin L1

> **Vibecode Hackathon Week 2: "The DeFi Signal"**
> Three self-sustaining DeFi primitives. One protocol. Bitcoin L1.

## Live Demo

**Frontend:** [https://frontend-delta-black-85.vercel.app](https://frontend-delta-black-85.vercel.app)

## What is SignalFi?

SignalFi is a self-sustaining DeFi protocol on Bitcoin L1 powered by OP_NET. It combines three financial primitives into a single flywheel:

```
╔══ OTC TRADE ══> REVENUE VAULT ══> STAKING ══> COMPOUND ══╗
╚═══════════════════════ REPEAT ════════════════════════════╝
```

1. **OTC Escrow** — Trustless peer-to-peer trading for OP_20 tokens
2. **Revenue Vault** — Collects 1% protocol fees from every trade
3. **Auto-Compound Staking** — Stake $MOTO, compound vault fees into your principal

## Architecture

### Smart Contracts (AssemblyScript / OP_NET)

| Contract | Description | Key Functions |
|----------|-------------|---------------|
| `OTCEscrow.ts` | Trustless P2P OTC trading with atomic settlement | `createOrder()`, `fillOrder()`, `cancelOrder()` |
| `RevenueVault.ts` | Fee collection hub — receives 1% from every trade | `notifyFees()`, `claimFees()`, `getDistributable()` |
| `Staking.ts` | $MOTO staking with auto-compound from vault | `stake()`, `unstake()`, `autoCompound()` |

### Protocol Flow

```
User A creates OTC order (deposits tokens into escrow)
          │
User B fills order (sends payment)
          │
    ┌─────┴─────┐
    │  99%       │  1% Fee
    │  to Maker  │  to Revenue Vault
    └────────────┘
                        │
              Stakers call autoCompound()
                        │
              Vault fees → Staking pool
              (pro-rata distribution)
```

### Frontend (React + Vite + Tailwind CSS)

- **Brutalist dark-mode design** with CRT scanline effects, signal radar, and floating particles
- **OTC Desk** — Live order book, recent fills, price chart, trade activity feed, protocol health stats
- **Staking Vault** — APY charts, TVL growth, staker leaderboard, compound history log
- **OP_NET wallet integration** via `window.opnet`

## How to Run

```bash
# Frontend
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Tech Stack

- **Smart Contracts:** AssemblyScript on OP_NET (`@btc-vision/btc-runtime`)
- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS 4
- **Design:** Custom brutalist theme with retro terminal aesthetics
- **Deployment:** Vercel

## Key Features

- **Trustless OTC Trading** — No intermediary. Tokens locked in smart contract escrow until atomic settlement.
- **Revenue Flywheel** — 1% fees from every OTC trade flow to stakers automatically.
- **Permissionless Compounding** — Anyone can trigger `autoCompound()`. Rewards distributed pro-rata.
- **Non-Custodial** — Users maintain full control. No lock periods on staking. Withdraw anytime.
- **Bitcoin L1 Native** — Everything runs on OP_NET's AssemblyScript VM directly on Bitcoin.

## Judging Criteria Addressed

| Criteria | How SignalFi Addresses It |
|----------|--------------------------|
| **Working Product (30pts)** | Fully functional frontend with wallet connect, order book, staking dashboard |
| **Innovation (25pts)** | Three primitives combined into a self-sustaining flywheel — OTC feeds Staking via Vault |
| **UX/Polish (15pts)** | Brutalist retro design, animated radar, CRT effects, live activity feeds, charts |
| **Mainnet Viability (15pts)** | Production-ready contracts with CEI pattern, safe transfers, access control |
| **OP_NET Usage (15pts)** | Full AssemblyScript contracts using btc-runtime, cross-contract calls, storage maps |

## License

MIT
