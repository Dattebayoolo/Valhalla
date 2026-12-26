/* ─── Portfolio Data ──────────────────────────────────────────────────── */
export type PortfolioHolding = {
  symbol: string
  name: string
  sector: string
  asset: 'Stock' | 'ETF' | 'Crypto'
  shares: number
  avgCost: number
  price: number
  chg1dPct: number
  divYield: number
  color: string
}

export type PortfolioTx = {
  id: string
  date: string
  symbol: string
  side: 'Buy' | 'Sell' | 'Dividend'
  shares: number
  price: number
  fee: number
}

export const INITIAL_HOLDINGS: PortfolioHolding[] = [
  { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Semiconductors', asset: 'Stock', shares: 180, avgCost: 98.40, price: 141.83, chg1dPct: 0.72, divYield: 0.37, color: '#65a30d' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Software', asset: 'Stock', shares: 48, avgCost: 392.15, price: 466.63, chg1dPct: 1.40, divYield: 0.80, color: '#0ea5e9' },
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Hardware', asset: 'Stock', shares: 62, avgCost: 271.50, price: 345.67, chg1dPct: 0.95, divYield: 0.31, color: '#5c8dff' },
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', sector: 'Index ETF', asset: 'ETF', shares: 24, avgCost: 618.00, price: 740.23, chg1dPct: 0.71, divYield: 1.24, color: '#12c49e' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Internet', asset: 'Stock', shares: 54, avgCost: 224.80, price: 292.91, chg1dPct: 1.21, divYield: 0.29, color: '#2563eb' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', sector: 'Retail & Cloud', asset: 'Stock', shares: 42, avgCost: 211.20, price: 274.21, chg1dPct: 0.35, divYield: 0.00, color: '#ea580c' },
  { symbol: 'BTCUSD', name: 'Bitcoin Spot', sector: 'Digital Assets', asset: 'Crypto', shares: 0.32, avgCost: 41200, price: 50252, chg1dPct: 2.17, divYield: 0.00, color: '#e9a14c' },
  { symbol: 'GLD', name: 'SPDR Gold Trust', sector: 'Commodities', asset: 'ETF', shares: 28, avgCost: 284.10, price: 336.85, chg1dPct: 0.64, divYield: 0.00, color: '#e5c246' },
]

export const INITIAL_TRANSACTIONS: PortfolioTx[] = [
  { id: 'tx-1', date: 'Dec 22, 2026', symbol: 'NVDA', side: 'Buy', shares: 40, price: 136.20, fee: 0 },
  { id: 'tx-2', date: 'Dec 18, 2026', symbol: 'MSFT', side: 'Dividend', shares: 48, price: 0.83, fee: 0 },
  { id: 'tx-3', date: 'Dec 12, 2026', symbol: 'SPY', side: 'Buy', shares: 6, price: 728.40, fee: 0 },
  { id: 'tx-4', date: 'Dec 04, 2026', symbol: 'BTCUSD', side: 'Buy', shares: 0.08, price: 48910, fee: 4.90 },
  { id: 'tx-5', date: 'Nov 26, 2026', symbol: 'AAPL', side: 'Sell', shares: 10, price: 341.00, fee: 0 },
  { id: 'tx-6', date: 'Nov 14, 2026', symbol: 'GOOGL', side: 'Buy', shares: 14, price: 278.50, fee: 0 },
]

export const PORTFOLIO_PERF_SERIES = [
  { label: 'Jan', port: 100, spx: 100 },
  { label: 'Feb', port: 103.8, spx: 102.1 },
  { label: 'Mar', port: 101.6, spx: 100.8 },
  { label: 'Apr', port: 108.4, spx: 104.9 },
  { label: 'May', port: 113.2, spx: 107.6 },
  { label: 'Jun', port: 111.9, spx: 108.2 },
  { label: 'Jul', port: 117.6, spx: 111.4 },
  { label: 'Aug', port: 115.1, spx: 110.2 },
  { label: 'Sep', port: 121.8, spx: 114.6 },
  { label: 'Oct', port: 124.9, spx: 116.8 },
  { label: 'Nov', port: 128.4, spx: 119.5 },
  { label: 'Dec', port: 132.7, spx: 122.1 },
]

/* ─── Options Data ────────────────────────────────────────────────────── */
export type OptionUnderlying = {
  symbol: string
  exchange: string
  name: string
  spot: number
  chgPct: number
  ivRank: number
  step: number
  baseIv: number
}

export const OPTION_UNDERLYINGS: OptionUnderlying[] = [
  { symbol: 'SPY', exchange: 'OPRA', name: 'SPDR S&P 500 ETF Trust', spot: 740.23, chgPct: 0.71, ivRank: 24, step: 1, baseIv: 0.14 },
  { symbol: 'QQQ', exchange: 'OPRA', name: 'Invesco QQQ Trust', spot: 642.80, chgPct: 0.58, ivRank: 31, step: 2, baseIv: 0.19 },
  { symbol: 'AAPL', exchange: 'OPRA', name: 'Apple Inc.', spot: 345.67, chgPct: 0.95, ivRank: 36, step: 2.5, baseIv: 0.24 },
  { symbol: 'NVDA', exchange: 'OPRA', name: 'NVIDIA Corporation', spot: 141.83, chgPct: 0.72, ivRank: 54, step: 2, baseIv: 0.42 },
  { symbol: 'TSLA', exchange: 'OPRA', name: 'Tesla, Inc.', spot: 393.52, chgPct: -0.13, ivRank: 62, step: 5, baseIv: 0.56 },
]

export const OPTION_EXPIRATIONS = [
  { id: '2026-12-28', label: 'Dec 28', dte: 2 },
  { id: '2027-01-08', label: 'Jan 8', dte: 13 },
  { id: '2027-01-15', label: 'Jan 15', dte: 20 },
  { id: '2027-02-19', label: 'Feb 19', dte: 55 },
  { id: '2027-03-19', label: 'Mar 19', dte: 83 },
]

export type StrategyPresetId = 'long-call' | 'bull-call-spread' | 'long-straddle' | 'iron-condor' | 'covered-call'

export const STRATEGY_PRESETS: { id: StrategyPresetId; name: string; outlook: string; desc: string }[] = [
  { id: 'long-call', name: 'Long call', outlook: 'Bullish', desc: 'Defined risk upside leverage with unlimited reward potential.' },
  { id: 'bull-call-spread', name: 'Bull call spread', outlook: 'Moderately bullish', desc: 'Buy lower strike call, sell higher strike call to lower debit.' },
  { id: 'long-straddle', name: 'Long straddle', outlook: 'High volatility', desc: 'Buy ATM call and put to capture large moves in either direction.' },
  { id: 'iron-condor', name: 'Iron condor', outlook: 'Neutral', desc: 'Sell inner strangle and buy protective wings to earn theta decay.' },
  { id: 'covered-call', name: 'Covered call', outlook: 'Income / neutral', desc: 'Hold 100 shares and sell an OTM call to harvest option premium.' },
]

/* ─── Features Data ───────────────────────────────────────────────────── */
export type FeatureCategory = {
  id: string
  label: string
  title: string
  accent: string
  summary: string
  route: string
  cta: string
  bullets: string[]
  metricLabel: string
  metricValue: string
}

export const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: 'charts',
    label: 'Charts',
    title: 'Charts that move markets',
    accent: 'Supercharts',
    summary: 'Multi-timeframe canvases with TPO profiles, volume footprints, bar replay, and 110+ drawing tools built for low-latency analysis.',
    route: '#/chart',
    cta: 'Open Supercharts',
    bullets: ['21+ chart types including Renko, Heikin Ashi, and TPO', 'Synced multi-pane layouts with custom hotkey workflows', 'Tick-by-tick Bar Replay with speed controls'],
    metricLabel: 'Chart tools',
    metricValue: '110+',
  },
  {
    id: 'screeners',
    label: 'Screeners',
    title: 'Screen every asset class',
    accent: 'Precision filters',
    summary: 'Scan global stocks, ETFs, crypto coins, forex pairs, CEX/DEX liquidity pools, and sovereign bonds from a unified table engine.',
    route: '#/screener',
    cta: 'Launch Screener',
    bullets: ['Real-time preset filters for valuation, growth, and momentum', 'Instant handoff from filtered rows into interactive heatmaps', 'Multi-column tabs covering technical ratings and fundamentals'],
    metricLabel: 'Global instruments',
    metricValue: '150K+',
  },
  {
    id: 'options',
    label: 'Options',
    title: 'All the options on the table',
    accent: 'Chain & payoffs',
    summary: 'Analyze live-style call/put chains with open interest depth bars, IV smile curves, and multi-leg strategy payoff modeling.',
    route: '#/options',
    cta: 'Open Options',
    bullets: ['Split Calls | Strike | Puts chain with ITM/OTM spot divider', 'One-click strategy builder for spreads, condors, and straddles', 'Breakeven, max gain, and max loss calculated automatically'],
    metricLabel: 'Preset strategies',
    metricValue: '5+',
  },
  {
    id: 'macro',
    label: 'Macroeconomics',
    title: 'Macro trends at a glance',
    accent: 'Global context',
    summary: 'Map consumer inflation, GDP growth, policy rates, and unemployment worldwide alongside full economic, earnings, and dividend calendars.',
    route: '#/inflation-map',
    cta: 'Explore Macro Maps',
    bullets: ['Interactive choropleth maps with regional filter bands', 'Major-event economic calendar with timezone shifting', 'Cross-linked earnings and dividend release schedules'],
    metricLabel: 'Tracked economies',
    metricValue: '90+',
  },
  {
    id: 'yields',
    label: 'Yield Curves',
    title: 'Masters of the yield curve',
    accent: 'Rates & credit',
    summary: 'Compare sovereign maturity curves from 1M to 30Y across major economies, spot inversions instantly, and monitor spread steepening.',
    route: '#/yield-curves',
    cta: 'View Yield Curves',
    bullets: ['Interactive 1M–30Y curve plots with hover inspection', 'Automatic slope calculation in basis points (10Y − 3Y)', 'Cross-country ranking table for G7 and China benchmarks'],
    metricLabel: 'Benchmark curves',
    metricValue: '6 major',
  },
  {
    id: 'valscript',
    label: 'ValScript',
    title: 'Simple code, institutional tools',
    accent: 'Community scripts',
    summary: 'Explore open-source and verified indicators authored by quantitative traders, inspect source previews, and deploy onto Supercharts.',
    route: '#/scripts',
    cta: 'Browse Indicators',
    bullets: ['Curated Editors’ picks, Popular, and Marketplace collections', 'Open-source filter for transparent strategy verification', 'Interactive code preview modal with copy-ready snippets'],
    metricLabel: 'Published scripts',
    metricValue: '100K+',
  },
  {
    id: 'trading',
    label: 'Trading',
    title: 'Made to trade cleanly',
    accent: 'Connected brokers',
    summary: 'Practice risk-free with paper execution or compare verified multi-asset brokers side by side by commissions, spreads, and regulation.',
    route: '#/trading',
    cta: 'Visit Trading Space',
    bullets: ['Side-by-side broker comparison across up to four partners', 'Community Broker Awards voting with live tallies', 'Seasonal Leap competitions with paper-trading leaderboards'],
    metricLabel: 'Connected brokers',
    metricValue: '100+',
  },
  {
    id: 'portfolios',
    label: 'Portfolios',
    title: 'Track every position in one place',
    accent: 'Performance analytics',
    summary: 'Monitor unrealized P&L, sector weights, benchmark alpha against S&P 500, dividends, and full transaction ledgers inside one workspace.',
    route: '#/portfolios',
    cta: 'Open Portfolios',
    bullets: ['Value vs S&P 500 normalized performance curve', 'Interactive transaction logger with instant holding recomputation', 'Sector exposure breakdown and dividend income tracking'],
    metricLabel: 'Benchmark series',
    metricValue: '12 mo',
  },
]

/* ─── What's New Data ─────────────────────────────────────────────────── */
export type ReleaseNote = {
  id: string
  date: string
  version: string
  category: 'Charts' | 'Screeners' | 'Options' | 'Data' | 'Brokers' | 'Platform'
  title: string
  summary: string
  highlights: string[]
}

export const WHATS_NEW_ITEMS: ReleaseNote[] = [
  { id: 'rn-1', date: 'Dec 22, 2026', version: 'v4.12', category: 'Options', title: 'Options Chain & Payoff Builder Workspace', summary: 'Split Calls | Strike | Puts table with open interest bars, IV smile analysis, and instant strategy payoff modeling.', highlights: ['Added centered spot-price divider pill for fast ITM/OTM reading', 'Built 5 preset multi-leg strategies including Iron Condor and Long Straddle', 'Added interactive IV smile curve across expirations'] },
  { id: 'rn-2', date: 'Dec 18, 2026', version: 'v4.11', category: 'Platform', title: 'Unified Portfolios & Benchmark Analytics', summary: 'Track equities, ETFs, and crypto together with live P&L recomputation and normalized S&P 500 comparisons.', highlights: ['Added quick transaction entry modal updating holdings automatically', 'Introduced sector allocation bars and dividend yield tracking', 'Added CSV / Watchlist import action tiles'] },
  { id: 'rn-3', date: 'Dec 11, 2026', version: 'v4.10', category: 'Screeners', title: 'Multi-Asset Screeners & Heatmaps Expansion', summary: 'Screeners now cover Stocks, ETFs, Bonds, Crypto Coins, CEX/DEX Pairs, Forex, and ValScript indicators.', highlights: ['Added asset-mode tabs inside Screener and Heatmap workspaces', 'Preserved preset filters and sortable numeric columns', 'Direct one-click handoff between Screener rows and Supercharts'] },
  { id: 'rn-4', date: 'Dec 03, 2026', version: 'v4.9', category: 'Charts', title: 'Dual-Panel TPO Profile & Extended Replay', summary: 'Upgraded Supercharts with clearer TPO distribution ribbons, linear dotted market grids, and faster timeframe switching.', highlights: ['Refined candlestick contrast on Deep Obsidian canvas', 'Reduced visual noise in gridlines and crosshairs', 'Added quick-jump keyboard shortcuts modal'] },
  { id: 'rn-5', date: 'Nov 24, 2026', version: 'v4.8', category: 'Data', title: 'Macro Maps Metric Switcher & Coverage Index', summary: 'Compare global inflation, GDP growth, interest rates, and unemployment alongside an exchange coverage directory.', highlights: ['Added searchable directory covering 28 major global venues', 'Added real-time vs delayed vs EOD status filtering', 'Linked Yield Curves directly from the Markets hub'] },
  { id: 'rn-6', date: 'Nov 15, 2026', version: 'v4.7', category: 'Brokers', title: 'Side-by-Side Broker Compare & Awards Voting', summary: 'Evaluate up to four verified brokers simultaneously and cast votes across 2026 Broker Award categories.', highlights: ['Compare fees, spreads, regulation, minimum deposits, and platforms', 'Interactive Awards voting cards with instant tally updates', 'Added Trading Space guide for order execution workflows'] },
]

/* ─── Data Coverage Exchanges ─────────────────────────────────────────── */
export type ExchangeRow = {
  code: string
  name: string
  region: 'Americas' | 'Europe' | 'Asia-Pacific' | 'Global'
  asset: 'Stocks' | 'Futures' | 'Forex' | 'Crypto' | 'Bonds' | 'ETFs'
  symbols: string
  feedPro: 'Real-time' | 'EOD'
  feedFree: 'Real-time' | 'Delayed 15m' | 'EOD'
  hours: string
  country: string
}

export const EXCHANGE_COVERAGE: ExchangeRow[] = [
  { code: 'NASDAQ', name: 'Nasdaq Stock Market', region: 'Americas', asset: 'Stocks', symbols: '4,620', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:30–16:00 ET', country: 'United States' },
  { code: 'NYSE', name: 'New York Stock Exchange', region: 'Americas', asset: 'Stocks', symbols: '3,280', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:30–16:00 ET', country: 'United States' },
  { code: 'AMEX', name: 'NYSE Arca & American ETFs', region: 'Americas', asset: 'ETFs', symbols: '2,940', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:30–16:00 ET', country: 'United States' },
  { code: 'CME', name: 'CME Group Equity & FX Futures', region: 'Americas', asset: 'Futures', symbols: '1,840', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '23h / Sun–Fri', country: 'United States' },
  { code: 'COMEX', name: 'COMEX Metals (Gold, Silver, Copper)', region: 'Americas', asset: 'Futures', symbols: '620', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '23h / Sun–Fri', country: 'United States' },
  { code: 'NYMEX', name: 'NYMEX Energy (WTI, NatGas)', region: 'Americas', asset: 'Futures', symbols: '890', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '23h / Sun–Fri', country: 'United States' },
  { code: 'TSX', name: 'Toronto Stock Exchange', region: 'Americas', asset: 'Stocks', symbols: '2,150', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:30–16:00 ET', country: 'Canada' },
  { code: 'BMFBOVESPA', name: 'B3 — Brasil Bolsa Balcão', region: 'Americas', asset: 'Stocks', symbols: '1,120', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '10:00–17:00 BRT', country: 'Brazil' },
  { code: 'LSE', name: 'London Stock Exchange', region: 'Europe', asset: 'Stocks', symbols: '2,480', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '08:00–16:30 GMT', country: 'United Kingdom' },
  { code: 'XETR', name: 'Deutsche Börse Xetra', region: 'Europe', asset: 'Stocks', symbols: '1,910', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:00–17:30 CET', country: 'Germany' },
  { code: 'EUREX', name: 'Eurex Derivatives Exchange', region: 'Europe', asset: 'Futures', symbols: '1,340', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '01:15–22:00 CET', country: 'Germany' },
  { code: 'EURONEXT', name: 'Euronext Paris / Amsterdam / Milan', region: 'Europe', asset: 'Stocks', symbols: '2,650', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:00–17:30 CET', country: 'France' },
  { code: 'SIX', name: 'SIX Swiss Exchange', region: 'Europe', asset: 'Stocks', symbols: '870', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:00–17:30 CET', country: 'Switzerland' },
  { code: 'TVC', name: 'Global Sovereign Yields & Benchmarks', region: 'Global', asset: 'Bonds', symbols: '4,200', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/5', country: 'Global' },
  { code: 'ICE', name: 'ICE Sovereign & Credit Indices', region: 'Global', asset: 'Bonds', symbols: '1,780', feedPro: 'Real-time', feedFree: 'EOD', hours: '24/5', country: 'Global' },
  { code: 'TSE', name: 'Tokyo Stock Exchange', region: 'Asia-Pacific', asset: 'Stocks', symbols: '3,980', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:00–15:30 JST', country: 'Japan' },
  { code: 'HKEX', name: 'Hong Kong Exchanges', region: 'Asia-Pacific', asset: 'Stocks', symbols: '2,740', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:30–16:00 HKT', country: 'Hong Kong' },
  { code: 'SSE', name: 'Shanghai Stock Exchange', region: 'Asia-Pacific', asset: 'Stocks', symbols: '2,320', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:30–15:00 CST', country: 'China' },
  { code: 'NSE', name: 'National Stock Exchange of India', region: 'Asia-Pacific', asset: 'Stocks', symbols: '2,590', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:15–15:30 IST', country: 'India' },
  { code: 'ASX', name: 'Australian Securities Exchange', region: 'Asia-Pacific', asset: 'Stocks', symbols: '2,040', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '10:00–16:00 AEST', country: 'Australia' },
  { code: 'KRX', name: 'Korea Exchange', region: 'Asia-Pacific', asset: 'Stocks', symbols: '2,610', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '09:00–15:30 KST', country: 'South Korea' },
  { code: 'FX_IDC', name: 'IDC Institutional FX Composite', region: 'Global', asset: 'Forex', symbols: '185', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/5', country: 'Global' },
  { code: 'OANDA', name: 'OANDA Spot FX & Metals', region: 'Global', asset: 'Forex', symbols: '124', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/5', country: 'Global' },
  { code: 'BINANCE', name: 'Binance Spot & Perpetuals', region: 'Global', asset: 'Crypto', symbols: '1,640', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/7', country: 'Global' },
  { code: 'COINBASE', name: 'Coinbase Institutional Spot', region: 'Global', asset: 'Crypto', symbols: '520', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/7', country: 'United States' },
  { code: 'BITSTAMP', name: 'Bitstamp Spot Reference', region: 'Global', asset: 'Crypto', symbols: '112', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/7', country: 'Luxembourg' },
  { code: 'UNISWAP', name: 'Uniswap v3 On-chain Pools', region: 'Global', asset: 'Crypto', symbols: '3,800+', feedPro: 'Real-time', feedFree: 'Real-time', hours: '24/7', country: 'On-chain' },
  { code: 'SGX', name: 'Singapore Exchange Derivatives', region: 'Asia-Pacific', asset: 'Futures', symbols: '760', feedPro: 'Real-time', feedFree: 'Delayed 15m', hours: '08:30–05:15 SGT', country: 'Singapore' },
]

/* ─── Scripts & Marketplace Data ──────────────────────────────────────── */
export type ScriptItem = {
  id: string
  title: string
  author: string
  kind: 'Indicator' | 'Strategy' | 'Library'
  access: 'Open-source' | 'Invite-only' | 'Marketplace'
  editorsPick: boolean
  date: string
  comments: number
  boosts: number
  price?: string
  rating?: number
  excerpt: string
  code: string
  tone: 'blue' | 'teal' | 'purple' | 'amber'
}

export const SCRIPTS_LIBRARY: ScriptItem[] = [
  {
    id: 'sc-1',
    title: 'Trinity ATR SuperTrend',
    author: 'QuantAtelier',
    kind: 'Indicator',
    access: 'Open-source',
    editorsPick: true,
    date: 'Dec 24',
    comments: 42,
    boosts: 1560,
    excerpt: 'Multi-timeframe ATR volatility envelope with adaptive gradient trend fills and swing-based stop invalidation markers.',
    tone: 'purple',
    code: `//@version=6\nindicator("Trinity ATR SuperTrend", overlay=true)\nfactor = input.float(2.8, "ATR Multiplier")\nlen    = input.int(14, "ATR Length")\n[st, dir] = val.supertrend(factor, len)\nplot(st, color = dir < 0 ? #12c49e : #ff5565, linewidth = 2)`,
  },
  {
    id: 'sc-2',
    title: 'Liquidity Absorption & Order-Flow Zones',
    author: 'OrderflowDesk',
    kind: 'Indicator',
    access: 'Open-source',
    editorsPick: true,
    date: 'Dec 23',
    comments: 68,
    boosts: 2140,
    excerpt: 'Auction Market Theory OHLCV imbalance scanner highlighting absorbed volume shelves and fair value transition bands.',
    tone: 'teal',
    code: `//@version=6\nindicator("Liquidity Absorption Zones", overlay=true)\nvolZ = (volume - val.sma(volume, 20)) / val.stdev(volume, 20)\nisAbsorb = volZ > 1.8 and math.abs(close - open) < (high - low) * 0.35\nplotshape(isAbsorb, style=shape.diamond, color=#5c8dff)`,
  },
  {
    id: 'sc-3',
    title: 'TwinFrame Confluence HTF',
    author: 'MacroVector',
    kind: 'Indicator',
    access: 'Open-source',
    editorsPick: true,
    date: 'Dec 22',
    comments: 31,
    boosts: 984,
    excerpt: 'Draws two projected higher-timeframe candle structures beside active price so intraday setups stay aligned with macro bias.',
    tone: 'blue',
    code: `//@version=6\nindicator("TwinFrame Confluence HTF", overlay=true)\nhtf1 = input.timeframe("240", "Primary HTF")\nhtf2 = input.timeframe("1D",  "Anchor HTF")\nh1Close = request.security(syminfo.tickerid, htf1, close)\nplot(h1Close, style=plot.style_stepline, color=#5c8dff)`,
  },
  {
    id: 'sc-4',
    title: 'Adaptive Kalman Momentum Strategy',
    author: 'SigmaLab',
    kind: 'Strategy',
    access: 'Open-source',
    editorsPick: false,
    date: 'Dec 20',
    comments: 19,
    boosts: 742,
    excerpt: 'Low-lag state-space trend filter paired with volatility-adjusted position sizing and automated drawdown stops.',
    tone: 'amber',
    code: `//@version=6\nstrategy("Kalman Momentum", overlay=true, default_qty_type=strategy.percent_of_equity)\ngain = input.float(0.18, "Kalman Gain")\nfast = val.ema(close, 12)\nslow = val.ema(close, 34)\nif val.crossover(fast, slow)\n    strategy.entry("Long", strategy.long)`,
  },
  {
    id: 'sc-5',
    title: 'Session TPO & Initial Balance Suite',
    author: 'AuctionPro',
    kind: 'Indicator',
    access: 'Marketplace',
    editorsPick: true,
    date: 'Dec 19',
    comments: 112,
    boosts: 3480,
    price: '$29 / mo',
    rating: 4.9,
    excerpt: 'Institutional Market Profile engine with automated POC migration, developing Value Area bands, and IB extensions.',
    tone: 'blue',
    code: `// Verified Marketplace Package — Preview Header\n// Full module licensed to active subscribers.\nexport module "SessionTPO.v6" { sessions = ["RTH", "ETH", "LDN"] }`,
  },
  {
    id: 'sc-6',
    title: 'Gamma Exposure & Dealer Levels',
    author: 'VolSurfaceIO',
    kind: 'Indicator',
    access: 'Marketplace',
    editorsPick: false,
    date: 'Dec 17',
    comments: 87,
    boosts: 2890,
    price: '$45 / mo',
    rating: 4.8,
    excerpt: 'Plots estimated dealer flip points, call/put walls, and 0DTE hedging magnet zones directly onto SPY, QQQ, and SPX.',
    tone: 'purple',
    code: `// Verified Marketplace Package — Preview Header\n// Plots call wall, put wall, and gamma flip intraday.`,
  },
  {
    id: 'sc-7',
    title: 'QuantAlgo Essential Pack',
    author: 'QuantAlgo',
    kind: 'Strategy',
    access: 'Marketplace',
    editorsPick: true,
    date: 'Dec 16',
    comments: 164,
    boosts: 4120,
    price: '$39 / mo',
    rating: 4.9,
    excerpt: 'Bundle of four trend-continuation and mean-reversion engines with integrated alert webhooks and backtest dashboards.',
    tone: 'teal',
    code: `// Verified Marketplace Package — Preview Header\n// Includes TrendPulse, MeanRev, BreakBox, and RiskSizer.`,
  },
  {
    id: 'sc-8',
    title: 'Multi-Pair Statistical Correlation Matrix',
    author: 'FactorFoundry',
    kind: 'Library',
    access: 'Open-source',
    editorsPick: false,
    date: 'Dec 14',
    comments: 27,
    boosts: 618,
    excerpt: 'Reusable ValScript library computing rolling Pearson and Spearman correlations across up to 12 watchlisted symbols.',
    tone: 'amber',
    code: `//@version=6\nlibrary("CorrMatrix")\nexport rolling(series float a, series float b, int len) =>\n    val.correlation(a, b, len)`,
  },
]

/* ─── The Leap & Contests Data ────────────────────────────────────────── */
export type ContestEvent = {
  id: string
  title: string
  sponsor: string
  dates: string
  status: 'Active' | 'Upcoming' | 'Completed'
  prizePool: string
  participants: string
  asset: string
}

export const CONTEST_EVENTS: ContestEvent[] = [
  { id: 'c-1', title: 'Valhalla Leap Winter Open', sponsor: 'CME Group Partner', dates: 'Jan 12 — Feb 06, 2027', status: 'Upcoming', prizePool: '$50,000', participants: '148,420 registered', asset: 'Equity & Index Futures' },
  { id: 'c-2', title: 'Global FX & Metals Sprint', sponsor: 'Institutional Desk', dates: 'Dec 15 — Jan 05, 2027', status: 'Active', prizePool: '$25,000', participants: '94,180 active', asset: 'Major FX & Gold' },
  { id: 'c-3', title: 'Autumn Multi-Asset Cup', sponsor: 'Eurex Futures', dates: 'Nov 23 — Dec 18, 2026', status: 'Completed', prizePool: '$50,000', participants: '231,091 traders', asset: 'Cross-Asset Paper' },
]

export const LEAP_LEADERBOARD = [
  { rank: 1, trader: 'DeltaNeutral_K', country: 'SG', profitPct: '+84.6%', trades: 118, winRate: '68.4%', sharpe: '3.41', prize: '$10,000' },
  { rank: 2, trader: 'NordicBreakout', country: 'SE', profitPct: '+71.2%', trades: 94, winRate: '63.8%', sharpe: '2.96', prize: '$5,000' },
  { rank: 3, trader: 'GammaScalperX', country: 'US', profitPct: '+63.9%', trades: 206, winRate: '61.2%', sharpe: '2.78', prize: '$3,000' },
  { rank: 4, trader: 'ZurichMacro', country: 'CH', profitPct: '+54.1%', trades: 42, winRate: '73.8%', sharpe: '2.64', prize: '$1,500' },
  { rank: 5, trader: 'TokyoSession_', country: 'JP', profitPct: '+48.7%', trades: 151, winRate: '59.6%', sharpe: '2.42', prize: '$1,000' },
  { rank: 6, trader: 'MeanRevDesk', country: 'DE', profitPct: '+44.3%', trades: 88, winRate: '64.7%', sharpe: '2.31', prize: '$750' },
  { rank: 7, trader: 'LondonOpenFX', country: 'GB', profitPct: '+39.8%', trades: 129, winRate: '58.1%', sharpe: '2.18', prize: '$500' },
  { rank: 8, trader: 'CarryYields', country: 'CA', profitPct: '+36.5%', trades: 67, winRate: '67.1%', sharpe: '2.09', prize: '$500' },
]

/* ─── Social Network & Wall of Love ───────────────────────────────────── */
export const COMMUNITY_STATS = [
  { value: '100M+', label: 'Active traders & investors' },
  { value: '20M+', label: 'Published trade ideas' },
  { value: '100K+', label: 'Custom scripts & indicators' },
  { value: '150+', label: 'Countries represented' },
]

export const WALL_OF_LOVE_POSTS = [
  { id: 'w-1', handle: '@MarcusQuant', role: 'Systematic Trader', category: 'ValScript', quote: 'Migrated our entire swing-scanner stack into ValScript in a weekend. Having order-flow overlays and instant replay inside one obsidian canvas saves hours every session.' },
  { id: 'w-2', handle: '@ElenaFXDesk', role: 'Macro Analyst', category: 'Data', quote: 'Switching directly between Yield Curves, the global inflation choropleth, and the FX cross matrix keeps my morning macro brief under 10 minutes.' },
  { id: 'w-3', handle: '@DevTradesTech', role: 'Equity Options', category: 'Charts', quote: 'The multi-timeframe split layout and Options T-chain OI bars are razor-sharp on ultrawide monitors. Zero visual clutter.' },
  { id: 'w-4', handle: '@LiamFutures', role: 'Index Futures', category: 'Brokers', quote: 'Being able to compare verified commissions and execution specs side by side before connecting saved me over $1,400 a year in round-turn fees.' },
  { id: 'w-5', handle: '@NadiaCrypto', role: 'Portfolio Manager', category: 'Mobile', quote: 'My watchlist, portfolios, and alerts stay synced seamlessly from desktop morning prep to mobile check-ins at the European close.' },
  { id: 'w-6', handle: '@KaitoMacro', role: 'Fixed Income', category: 'Data', quote: 'Cleanest sovereign yield curve visualizer on the web. Hovering across 1M to 30Y maturities and instantly reading the 3Y–10Y slope in bps is effortless.' },
  { id: 'w-7', handle: '@SofiaSwing', role: 'Equities Trader', category: 'Charts', quote: 'Bar Replay plus community annotations turned backtesting into a genuine deliberate-practice loop. Best free workspace available.' },
  { id: 'w-8', handle: '@OwenAlgos', role: 'Quant Developer', category: 'ValScript', quote: 'Open-source script verification lets me audit every formula before putting it anywhere near live risk. Transparent community done right.' },
]

/* ─── Extra Market Hub Tables (ETFs, Corporate Bonds, World Stocks) ───── */
export const ETF_ROWS = [
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', issuer: 'State Street', price: 740.23, chg: 0.71, aum: '$648B', expense: '0.09%', yield: '1.24%', category: 'US Large Cap' },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market', issuer: 'Vanguard', price: 318.42, chg: 0.64, aum: '$462B', expense: '0.03%', yield: '1.31%', category: 'US Total Market' },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust', issuer: 'Invesco', price: 642.80, chg: 0.58, aum: '$326B', expense: '0.20%', yield: '0.57%', category: 'US Tech / Growth' },
  { symbol: 'GLD', name: 'SPDR Gold Trust', issuer: 'State Street', price: 336.85, chg: 0.64, aum: '$84B', expense: '0.40%', yield: '0.00%', category: 'Commodities' },
  { symbol: 'IBIT', name: 'iShares Bitcoin Trust', issuer: 'BlackRock', price: 54.18, chg: 2.14, aum: '$58B', expense: '0.25%', yield: '0.00%', category: 'Digital Assets' },
  { symbol: 'SMH', name: 'VanEck Semiconductor ETF', issuer: 'VanEck', price: 298.40, chg: 1.48, aum: '$27B', expense: '0.35%', yield: '0.44%', category: 'Semiconductors' },
  { symbol: 'TLT', name: 'iShares 20+ Year Treasury', issuer: 'BlackRock', price: 91.64, chg: -0.22, aum: '$51B', expense: '0.15%', yield: '4.41%', category: 'Treasury Bonds' },
  { symbol: 'EEM', name: 'iShares MSCI Emerging Markets', issuer: 'BlackRock', price: 46.92, chg: 0.31, aum: '$19B', expense: '0.70%', yield: '2.38%', category: 'Emerging Markets' },
]

export const BOND_SCREENER_ROWS = [
  { symbol: 'US10Y', issuer: 'US Treasury', maturity: '10Y', coupon: '4.25%', yield: 4.38, chgBps: +2.0, rating: 'AA+', region: 'United States' },
  { symbol: 'US02Y', issuer: 'US Treasury', maturity: '2Y', coupon: '4.12%', yield: 4.19, chgBps: -1.5, rating: 'AA+', region: 'United States' },
  { symbol: 'US30Y', issuer: 'US Treasury', maturity: '30Y', coupon: '4.50%', yield: 4.61, chgBps: +3.2, rating: 'AA+', region: 'United States' },
  { symbol: 'DE10Y', issuer: 'Federal Republic of Germany', maturity: '10Y', coupon: '2.50%', yield: 2.66, chgBps: +3.5, rating: 'AAA', region: 'Germany' },
  { symbol: 'GB10Y', issuer: 'UK Debt Management Office', maturity: '10Y', coupon: '4.50%', yield: 4.55, chgBps: -3.0, rating: 'AA', region: 'United Kingdom' },
  { symbol: 'JP10Y', issuer: 'Government of Japan', maturity: '10Y', coupon: '1.10%', yield: 1.19, chgBps: -4.0, rating: 'A+', region: 'Japan' },
  { symbol: 'AAPL-34', issuer: 'Apple Inc. Senior Note', maturity: '8Y', coupon: '4.65%', yield: 4.78, chgBps: +1.1, rating: 'AA+', region: 'Corporate IG' },
  { symbol: 'MSFT-35', issuer: 'Microsoft Corp. Note', maturity: '9Y', coupon: '4.45%', yield: 4.56, chgBps: +0.8, rating: 'AAA', region: 'Corporate IG' },
]

export const WORLD_MACRO_TABLE = [
  { country: 'United States', gdp: '+2.6%', inflation: '2.4%', rate: '4.25%', unemployment: '4.0%', bond10y: '4.38%' },
  { country: 'Euro Area', gdp: '+1.2%', inflation: '2.2%', rate: '2.75%', unemployment: '6.3%', bond10y: '2.66%' },
  { country: 'United Kingdom', gdp: '+1.4%', inflation: '2.5%', rate: '4.50%', unemployment: '4.2%', bond10y: '4.55%' },
  { country: 'Japan', gdp: '+1.1%', inflation: '2.3%', rate: '0.50%', unemployment: '2.5%', bond10y: '1.19%' },
  { country: 'China', gdp: '+4.8%', inflation: '0.7%', rate: '3.10%', unemployment: '5.1%', bond10y: '1.66%' },
  { country: 'Canada', gdp: '+1.7%', inflation: '1.9%', rate: '3.25%', unemployment: '6.1%', bond10y: '3.28%' },
  { country: 'Australia', gdp: '+1.9%', inflation: '2.8%', rate: '4.10%', unemployment: '4.0%', bond10y: '4.34%' },
  { country: 'Switzerland', gdp: '+1.5%', inflation: '0.8%', rate: '0.50%', unemployment: '2.6%', bond10y: '0.49%' },
]

/* ─── Brokers Extended Data ───────────────────────────────────────────── */
export type BrokerCompareSpec = {
  name: string
  minDeposit: string
  commissions: string
  spread: string
  leverage: string
  regulation: string
  platforms: string
  paperTrading: string
  instruments: string
}

export const BROKER_COMPARE_SPECS: Record<string, BrokerCompareSpec> = {
  Equiti: { name: 'Equiti', minDeposit: '$0', commissions: 'From $0', spread: '0.0 pips raw', leverage: 'Up to 1:500', regulation: 'FCA, SCA, CySEC', platforms: 'Valhalla, MT5, Web', paperTrading: 'Yes', instruments: '2,100+' },
  Pepperstone: { name: 'Pepperstone', minDeposit: '$0', commissions: '$3.50 / lot', spread: '0.0 pips raw', leverage: 'Up to 1:500', regulation: 'FCA, ASIC, CySEC', platforms: 'Valhalla, cTrader, MT5', paperTrading: 'Yes', instruments: '1,200+' },
  FxPro: { name: 'FxPro', minDeposit: '$100', commissions: '$0 standard', spread: '0.2 pips avg', leverage: 'Up to 1:200', regulation: 'FCA, CySEC, FSCA', platforms: 'Valhalla, cTrader, Edge', paperTrading: 'Yes', instruments: '2,100+' },
  ThinkMarkets: { name: 'ThinkMarkets', minDeposit: '$0', commissions: '$3.50 / lot', spread: '0.0 pips raw', leverage: 'Up to 1:500', regulation: 'ASIC, FCA, FSCA', platforms: 'Valhalla, ThinkTrader', paperTrading: 'Yes', instruments: '4,000+' },
  'Interactive Brokers': { name: 'Interactive Brokers', minDeposit: '$0', commissions: '$0.005 / share', spread: 'Direct market', leverage: 'Margin / Reg-T', regulation: 'SEC, FINRA, FCA', platforms: 'Valhalla, TWS, Desktop', paperTrading: 'Yes', instruments: '150+ markets' },
  TradeStation: { name: 'TradeStation', minDeposit: '$0', commissions: '$0 US stocks', spread: 'Exchange NBBO', leverage: '4× intraday', regulation: 'SEC, FINRA, CFTC', platforms: 'Valhalla, Desktop, Web', paperTrading: 'Yes', instruments: 'Stocks, Options, Futures' },
}

export type AwardCategory = {
  id: string
  title: string
  subtitle: string
  nominees: { name: string; votes: number; tag: string }[]
}

export const AWARD_CATEGORIES: AwardCategory[] = [
  { id: 'aw-1', title: 'Broker of the Year', subtitle: 'Highest overall community satisfaction & execution reliability', nominees: [{ name: 'Pepperstone', votes: 14820, tag: 'Defending' }, { name: 'Equiti', votes: 13940, tag: 'Rising' }, { name: 'Interactive Brokers', votes: 12610, tag: 'Institutional' }] },
  { id: 'aw-2', title: 'Best Futures Broker', subtitle: 'Lowest latency routing across CME, COMEX, NYMEX, and Eurex', nominees: [{ name: 'TradeStation', votes: 9410, tag: 'Leader' }, { name: 'Interactive Brokers', votes: 8920, tag: 'Global' }, { name: 'FxPro', votes: 6340, tag: 'Multi-asset' }] },
  { id: 'aw-3', title: 'Best Forex & CFD Partner', subtitle: 'Tight raw spreads, transparent swaps, and reliable fills', nominees: [{ name: 'Equiti', votes: 11280, tag: 'Top Rated' }, { name: 'Pepperstone', votes: 10960, tag: 'Low Spread' }, { name: 'ThinkMarkets', votes: 8420, tag: 'Fast Fills' }] },
  { id: 'aw-4', title: 'Best Multi-Asset Workspace', subtitle: 'Seamless integration from Supercharts to live order execution', nominees: [{ name: 'Interactive Brokers', votes: 10450, tag: 'Pro Choice' }, { name: 'ThinkMarkets', votes: 9120, tag: 'Broad Access' }, { name: 'Pepperstone', votes: 8870, tag: 'Seamless' }] },
]

/* ─── More Pages Data (Downloads, Business, About, Careers, Media) ─────── */
export const BUSINESS_LIBRARIES = [
  { id: 'lightweight', name: 'Lightweight Charts™', tag: 'Open-source · 45 kB', price: 'Free / Apache 2.0', bestFor: 'Fast responsive sparklines, price widgets, and mobile dashboards.', features: ['Ultra-light HTML5 canvas bundle', 'Zero external runtime dependencies', 'Custom series & smooth crosshair API', 'Commercial-friendly attribution license'] },
  { id: 'advanced', name: 'Advanced Charts', tag: 'Enterprise UI', price: 'Partner License', bestFor: 'Full charting workspace embedded directly into exchanges and fintech apps.', features: ['110+ indicators & drawing tools', 'Multi-chart layouts & local storage sync', 'Bring-your-own market data feed', 'Full theme & toolbar customization'] },
  { id: 'platform', name: 'Trading Platform', tag: 'Execution-ready', price: 'Custom Enterprise', bestFor: 'End-to-end web brokerage terminal with order tickets, depth, and positions.', features: ['Integrated DOM & bracket order tickets', 'Real-time account balance & P&L bars', 'Broker API adapter & SSO support', 'Dedicated SLA & onboarding engineers'] },
  { id: 'widgets', name: 'Embed Widgets', tag: 'No-code · 5 min', price: 'Free & Branded', bestFor: 'Drop-in ticker tapes, economic calendars, heatmaps, and mini charts.', features: ['Zero backend setup required', 'Automatic dark/light obsidian theming', 'Responsive iframe & script tags', 'Supports stocks, crypto, FX, and indices'] },
]

export const ABOUT_TIMELINE = [
  { year: '2021', title: 'First Canvas Prototype', text: 'Started as a high-frame-rate dark-obsidian charting canvas engineered for keyboard-first technical traders.' },
  { year: '2023', title: 'Multi-Asset Expansion', text: 'Added live-style equities, futures, global sovereign yield curves, FX cross matrices, and macroeconomic maps.' },
  { year: '2025', title: 'Community & ValScript Engine', text: 'Launched open-source indicators, Editors’ picks, verified Marketplace collections, and side-by-side broker comparisons.' },
  { year: '2026', title: 'Options, Portfolios & Global Scale', text: 'Unified options payoff builders, benchmarked portfolios, and institutional multi-screen desktop apps under one terminal.' },
]

export const CAREER_ROLES = [
  { id: 'cr-1', title: 'Staff WebGL Graphics Engineer', dept: 'Engineering', location: 'Remote (US / EU)', type: 'Full-time', summary: 'Own hardware-accelerated chart rendering, candlestick batching, and atmospheric shader surfaces.' },
  { id: 'cr-2', title: 'Senior Financial Data Engineer', dept: 'Data', location: 'London / Remote', type: 'Full-time', summary: 'Build resilient normalization pipelines for tick-level equity, futures, options, and sovereign bond feeds.' },
  { id: 'cr-3', title: 'Staff Product Designer — Terminal UX', dept: 'Design', location: 'New York / Remote', type: 'Full-time', summary: 'Craft high-density obsidian interfaces across screeners, options chains, and multi-monitor execution workspaces.' },
  { id: 'cr-4', title: 'Quantitative Research Developer', dept: 'Research', location: 'Singapore / Remote', type: 'Full-time', summary: 'Design and verify options Greeks, implied volatility surface interpolation, and portfolio risk analytics.' },
  { id: 'cr-5', title: 'Brokerage Integrations Lead', dept: 'Partnerships', location: 'Zurich / Remote', type: 'Full-time', summary: 'Partner with tier-one multi-asset brokerages to ship low-latency order routing and live account sync.' },
  { id: 'cr-6', title: 'Accessibility & Design Systems Engineer', dept: 'Engineering', location: 'Remote (Global)', type: 'Full-time', summary: 'Maintain WCAG 2.1 AA keyboard navigation, screen-reader semantics, and shared token primitives across web & desktop.' },
]

export const BRAND_SWATCHES = [
  { name: 'Obsidian Base', hex: '#030407', role: 'Primary canvas backdrop' },
  { name: 'Terminal Surface', hex: '#090b10', role: 'Cards, panels, and subpages' },
  { name: 'Elevated Surface', hex: '#0f1219', role: 'Modals, popovers, tables' },
  { name: 'Valhalla Blue', hex: '#5c8dff', role: 'Primary accent & focus ring' },
  { name: 'Momentum Emerald', hex: '#12c49e', role: 'Bullish / positive deltas' },
  { name: 'Drawdown Crimson', hex: '#ff5565', role: 'Bearish / negative deltas' },
]

export const SHORTCUT_GROUPS = [
  { title: 'Navigation', items: [['Ctrl K', 'Open global symbol & script search'], ['Esc', 'Close active modal or dropdown'], ['Tab', 'Move between interactive controls']] },
  { title: 'Menus & Dropdowns', items: [['Enter / Space', 'Open focused menu trigger'], ['Arrow Down', 'Enter menu items list'], ['Arrow Up', 'Move to previous item / close']] },
  { title: 'Charts & Tables', items: [['Click header', 'Sort numeric or text column'], ['Space / Enter', 'Select focused strike or yield node'], ['Home / End', 'Jump to top or bottom of page']] },
]
