# India Investment Intelligence — prototype v0.1

A React + TypeScript + Vite prototype for an India-focused investment decision-support dashboard.

## Run locally
```bash
npm install
npm run dev
```

## Deploy on Cloudflare Pages
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

## Prototype features
- Overview dashboard with illustrative sample metrics.
- Searchable index watchlist spanning broad-market, market-cap, sector, factor and thematic examples.
- SIP and lump-sum allocation calculator.
- Active/passive fund research placeholders.
- Portfolio workspace placeholder.
- Decision methodology and data governance notes.

## Important data disclaimer
No live data source is connected. All numerical index metrics and signals are illustrative placeholders and must not be used for investment decisions. No buy/sell recommendation is issued.

## Next milestones
1. Establish licensed/official data access and update schedules.
2. Store raw observations with source, timestamp, methodology/version and validation status.
3. Build historical index valuation and earnings datasets.
4. Add AMFI/AMC scheme data and portfolio holdings.
5. Implement deterministic SIP/lump-sum rules with allocation guardrails.
6. Backtest against SIP and lump-sum baselines, including costs, taxes and cash drag.
7. Add authentication, encrypted portfolio storage and alerts.
