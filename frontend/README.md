# SignalFi Frontend

React + TypeScript + Vite frontend for the SignalFi DeFi Hub on Bitcoin L1 (OP_NET).

## Stack

- **React 19** with TypeScript 5.9
- **Vite 7** for fast builds
- **Tailwind CSS 4** for styling
- Brutalist dark-mode design with CRT/retro aesthetics

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Structure

```
src/
  App.tsx              # Main shell with routing + wallet state
  components/
    Navbar.tsx          # Top nav with tabs + wallet connect
    HeroSection.tsx     # Landing page with radar animation
    MetricsBanner.tsx   # Live protocol metrics ticker
    OTCDesk.tsx         # OTC order book + create trade form
    StakingVault.tsx    # Staking dashboard + auto-compound
    ActivityFeed.tsx    # Real-time on-chain event stream
    ProtocolStats.tsx   # Protocol health panel
    SignalRadar.tsx     # Animated SVG radar visualization
    MiniChart.tsx       # Mini line & bar chart components
    Background.tsx      # Canvas particles + grid + scanlines
    Footer.tsx          # Footer with live block number
```
