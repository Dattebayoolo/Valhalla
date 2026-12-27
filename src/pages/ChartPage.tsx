import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import {
  BarChart2,
  Bell,
  CalendarDays,
  Camera,
  CandlestickChart,
  Check,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Home,
  Layers,
  LayoutGrid,
  Lightbulb,
  LineChart,
  List,
  Menu,
  Maximize2,
  MoreHorizontal,
  Newspaper,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  SkipForward,
  SquarePen,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { SCREENER_STOCKS } from '../data/terminalData'
import { MarketInstrumentLogo } from '../components/MarketInstrumentLogo'
import { VelaChartSurface } from '../components/VelaChartSurface'
import type { NativeIndicatorInfo, OHLCV } from '@luxalgo/vela'
import type { VelaWorkspace, WorkspaceState } from '@luxalgo/vela/workspace'
import {
  fetchMarketChart,
  fetchMarketQuotes,
  searchMarketInstrument,
  type MarketChart,
  type MarketQuote,
  type MarketSearchResult,
} from '../services/marketApi'
import './chartPage.css'

type Candle = { time: number; label: string; o: number; h: number; l: number; c: number; v: number }
type RangeId = '1D' | '5D' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y' | 'All'
type IntervalId = '1m' | '5m' | '15m' | '1h' | '4h' | 'D' | 'W' | 'M'
type ChartType = 'candles' | 'hollow' | 'line' | 'area'
type IndicatorId = string
type IndicatorLibrarySection = 'my-scripts' | 'purchased' | 'technicals' | 'fundamentals' | 'editors-picks' | 'top' | 'trending' | 'marketplace'
type IndicatorLibraryTab = 'Indicators' | 'Strategies' | 'Profiles' | 'Patterns' | 'Options'
type SidePanelId = 'watchlist' | 'alerts' | 'news' | 'calendar' | 'data' | 'settings'
type PriceAlert = { id: string; symbol: string; price: number; note: string; active: boolean }
type ChartLayoutId = '1' | '2h' | '2v' | '4' | '8'

const CHART_LAYOUTS: { id: ChartLayoutId; label: string; detail: string; columns: number; rows: number }[] = [
  { id: '1', label: 'Single chart', detail: 'One chart', columns: 1, rows: 1 },
  { id: '2h', label: 'Two charts', detail: 'Side by side', columns: 2, rows: 1 },
  { id: '2v', label: 'Two charts', detail: 'Stacked', columns: 1, rows: 2 },
  { id: '4', label: 'Four charts', detail: '2 × 2 grid', columns: 2, rows: 2 },
  { id: '8', label: 'Eight charts', detail: '4 × 2 grid', columns: 4, rows: 2 },
]

type Instrument = {
  symbol: string
  name: string
  exchange: string
  currency: string
  badge: string
  bg: string
  group: 'Indices' | 'Stocks' | 'Futures' | 'Forex' | 'Crypto'
  delayed?: 'D' | 'R'
  status: 'open' | 'closed'
  last: number
  chg: number
  pct: number
  decimals: number
  volLabel: string
  volMult: number
  cap: string
  divYield: string
  pe: string
  eps: string
  fact: string
  rating: 'Strong buy' | 'Buy' | 'Neutral' | 'Sell'
  gaugeScore: number
  target: string
  perf: { label: string; value: number }[]
  seed: number
}

type SavedSuperchartLayout = {
  id: string
  name: string
  updatedAt: number
  state: WorkspaceState
  view: {
    symbol: string
    range: RangeId
    interval: IntervalId
    chartType: ChartType
    indicators: IndicatorId[]
    showVol: boolean
    showGrid: boolean
    showQuotes: boolean
    instrument: Instrument
  }
}

const SAVED_SUPERCHARTS_KEY = 'valhalla.supercharts.saved-layouts.v1'

function readSavedSupercharts(): SavedSuperchartLayout[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(SAVED_SUPERCHARTS_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((entry): entry is SavedSuperchartLayout =>
      entry !== null
      && typeof entry === 'object'
      && typeof entry.id === 'string'
      && typeof entry.name === 'string'
      && typeof entry.updatedAt === 'number'
      && entry.state !== null
      && typeof entry.state === 'object'
      && entry.view !== null
      && typeof entry.view === 'object',
    )
  } catch {
    return []
  }
}

const INSTRUMENTS: Instrument[] = [
  { symbol: 'SPX', name: 'S&P 500 Index', exchange: 'SP', currency: 'PTS', badge: '500', bg: '#d93040', group: 'Indices', delayed: 'D', status: 'closed', last: 7430.93, chg: 52.49, pct: 0.71, decimals: 2, volLabel: '3.41 B', volMult: 340, cap: '—', divYield: '1.28%', pe: '24.6', eps: '—', fact: 'Broad US large-cap benchmark led higher by semiconductor and software leadership.', rating: 'Buy', gaugeScore: 0.68, target: '7,850 (+5.6%)', perf: [{ label: '1W', value: 1.42 }, { label: '1M', value: 3.18 }, { label: '3M', value: 7.45 }, { label: '6M', value: 14.2 }, { label: 'YTD', value: 21.8 }, { label: '1Y', value: 24.4 }], seed: 101 },
  { symbol: 'NDQ', name: 'Nasdaq 100 Index', exchange: 'NASDAQ', currency: 'PTS', badge: '100', bg: '#0f9bb5', group: 'Indices', delayed: 'R', status: 'closed', last: 28003.51, chg: 138.47, pct: 0.50, decimals: 2, volLabel: '1.84 B', volMult: 180, cap: '—', divYield: '0.62%', pe: '31.4', eps: '—', fact: 'Mega-cap tech constituents pushed the index near session highs with steady breadth.', rating: 'Strong buy', gaugeScore: 0.82, target: '30,100 (+7.5%)', perf: [{ label: '1W', value: 1.94 }, { label: '1M', value: 4.12 }, { label: '3M', value: 9.81 }, { label: '6M', value: 18.6 }, { label: 'YTD', value: 26.5 }, { label: '1Y', value: 29.1 }], seed: 102 },
  { symbol: 'DJI', name: 'Dow Jones Industrial', exchange: 'DJ', currency: 'PTS', badge: '30', bg: '#1e40af', group: 'Indices', delayed: 'R', status: 'closed', last: 50544.04, chg: 433.04, pct: 0.86, decimals: 2, volLabel: '412 M', volMult: 41, cap: '—', divYield: '1.78%', pe: '21.8', eps: '—', fact: 'Financials and industrials contributed over 60% of the index advance on heavy close volume.', rating: 'Buy', gaugeScore: 0.64, target: '52,800 (+4.5%)', perf: [{ label: '1W', value: 1.15 }, { label: '1M', value: 2.34 }, { label: '3M', value: 5.92 }, { label: '6M', value: 11.4 }, { label: 'YTD', value: 17.6 }, { label: '1Y', value: 19.2 }], seed: 103 },
  { symbol: 'VIX', name: 'CBOE Volatility Index', exchange: 'CBOE', currency: 'PTS', badge: 'V', bg: '#475569', group: 'Indices', delayed: 'D', status: 'closed', last: 14.82, chg: -0.86, pct: -5.48, decimals: 2, volLabel: '684 K', volMult: 6.8, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Implied 30-day volatility compressed as front-month put skew eased post-close.', rating: 'Sell', gaugeScore: -0.58, target: '16.00 (+8.0%)', perf: [{ label: '1W', value: -8.4 }, { label: '1M', value: -14.2 }, { label: '3M', value: -19.5 }, { label: '6M', value: -11.8 }, { label: 'YTD', value: -9.3 }, { label: '1Y', value: -16.4 }], seed: 104 },
  { symbol: 'DXY', name: 'US Dollar Index', exchange: 'TVC', currency: 'USD', badge: 'DX', bg: '#089981', group: 'Indices', delayed: 'R', status: 'closed', last: 106.123, chg: -0.229, pct: -0.22, decimals: 3, volLabel: '32.4 K', volMult: 3.2, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Softening Treasury front-end yields cooled dollar momentum against EUR and GBP.', rating: 'Neutral', gaugeScore: 0.08, target: '107.20 (+1.0%)', perf: [{ label: '1W', value: -0.34 }, { label: '1M', value: 0.92 }, { label: '3M', value: 2.17 }, { label: '6M', value: 3.45 }, { label: 'YTD', value: 4.11 }, { label: '1Y', value: 2.86 }], seed: 105 },
  { symbol: 'PLTR', name: 'Palantir Technologies Inc.', exchange: 'NASDAQ', currency: 'USD', badge: '◯', bg: '#0c0c10', group: 'Stocks', delayed: 'R', status: 'closed', last: 208.16, chg: 0.33, pct: 0.16, decimals: 2, volLabel: '7.64 M', volMult: 7.64, cap: '492 B', divYield: '—', pe: '184.2', eps: '1.13', fact: 'Key facts: Palantir Burry renews short; Q3 revenue rises 96%, 2026 forecast about $8.53B', rating: 'Buy', gaugeScore: 0.54, target: '225.00 (+8.09%)', perf: [{ label: '1W', value: 4.12 }, { label: '1M', value: 12.84 }, { label: '3M', value: 28.40 }, { label: '6M', value: 52.60 }, { label: 'YTD', value: 78.90 }, { label: '1Y', value: 84.30 }], seed: 20261225 },
  { symbol: 'AAPL', name: 'Apple Inc', exchange: 'NASDAQ', currency: 'USD', badge: 'A', bg: '#1f2937', group: 'Stocks', delayed: 'R', status: 'closed', last: 345.67, chg: 3.24, pct: 0.95, decimals: 2, volLabel: '12.93 M', volMult: 12.93, cap: '5.02 T', divYield: '0.31%', pe: '38.16', eps: '9.06', fact: "Yorkville Ives reiterated an Outperform rating and $400 price target, citing Apple's AI strategy and iPhone upgrade cycle.", rating: 'Buy', gaugeScore: 0.62, target: '350.40 (+1.37%)', perf: [{ label: '1W', value: 6.02 }, { label: '1M', value: -0.69 }, { label: '3M', value: 2.87 }, { label: '6M', value: 25.70 }, { label: 'YTD', value: 26.97 }, { label: '1Y', value: 26.93 }], seed: 20261224 },
  { symbol: 'TSLA', name: 'Tesla, Inc', exchange: 'NASDAQ', currency: 'USD', badge: 'T', bg: '#dc2626', group: 'Stocks', delayed: 'R', status: 'closed', last: 393.52, chg: -0.50, pct: -0.13, decimals: 2, volLabel: '13.76 M', volMult: 13.76, cap: '1.56 T', divYield: '0.00%', pe: '132.87', eps: '2.96', fact: 'Options gamma activity clustered around the $395–$400 strike shelf ahead of year-end delivery updates.', rating: 'Neutral', gaugeScore: 0.04, target: '385.00 (−2.17%)', perf: [{ label: '1W', value: -2.41 }, { label: '1M', value: 11.4 }, { label: '3M', value: 26.8 }, { label: '6M', value: 34.2 }, { label: 'YTD', value: 41.2 }, { label: '1Y', value: 48.6 }], seed: 202 },
  { symbol: 'NFLX', name: 'Netflix, Inc', exchange: 'NASDAQ', currency: 'USD', badge: 'N', bg: '#e50914', group: 'Stocks', delayed: 'R', status: 'closed', last: 65.59, chg: 0.84, pct: 1.30, decimals: 2, volLabel: '8.42 M', volMult: 8.42, cap: '284 B', divYield: '0.00%', pe: '34.20', eps: '1.92', fact: 'Ad-supported tier growth and live-event programming drove margin expansion forecasts higher.', rating: 'Buy', gaugeScore: 0.56, target: '72.00 (+9.77%)', perf: [{ label: '1W', value: 2.18 }, { label: '1M', value: 5.42 }, { label: '3M', value: 12.6 }, { label: '6M', value: 19.8 }, { label: 'YTD', value: 31.5 }, { label: '1Y', value: 36.4 }], seed: 203 },
  { symbol: 'USOIL', name: 'WTI Crude Oil', exchange: 'NYMEX', currency: 'USD', badge: 'CL', bg: '#166534', group: 'Futures', delayed: 'R', status: 'closed', last: 80.62, chg: -0.57, pct: -0.70, decimals: 2, volLabel: '248 K', volMult: 24.8, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Front-month crude pulled back modestly after weekly inventory builds beat consensus estimates.', rating: 'Neutral', gaugeScore: -0.14, target: '83.50 (+3.6%)', perf: [{ label: '1W', value: -1.8 }, { label: '1M', value: 2.4 }, { label: '3M', value: 6.1 }, { label: '6M', value: 4.8 }, { label: 'YTD', value: 8.9 }, { label: '1Y', value: 5.2 }], seed: 301 },
  { symbol: 'GOLD', name: 'Gold Spot', exchange: 'COMEX', currency: 'USD', badge: 'Au', bg: '#b45309', group: 'Futures', delayed: 'R', status: 'closed', last: 3636.35, chg: 10.84, pct: 0.30, decimals: 2, volLabel: '162 K', volMult: 16.2, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Central bank accumulation and lower real yields continue underpinning structural bullion demand.', rating: 'Strong buy', gaugeScore: 0.78, target: '3,850 (+5.9%)', perf: [{ label: '1W', value: 1.12 }, { label: '1M', value: 3.45 }, { label: '3M', value: 8.92 }, { label: '6M', value: 15.4 }, { label: 'YTD', value: 28.6 }, { label: '1Y', value: 32.1 }], seed: 302 },
  { symbol: 'SILVER', name: 'Silver Futures', exchange: 'COMEX', currency: 'USD', badge: 'Ag', bg: '#64748b', group: 'Futures', delayed: 'R', status: 'closed', last: 42.744, chg: 0.673, pct: 1.60, decimals: 3, volLabel: '74 K', volMult: 7.4, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Industrial solar demand accelerated breakout momentum above the $42 resistance zone.', rating: 'Buy', gaugeScore: 0.66, target: '46.00 (+7.6%)', perf: [{ label: '1W', value: 3.4 }, { label: '1M', value: 7.2 }, { label: '3M', value: 14.5 }, { label: '6M', value: 22.1 }, { label: 'YTD', value: 35.8 }, { label: '1Y', value: 41.2 }], seed: 303 },
  { symbol: 'EURUSD', name: 'Euro / US Dollar', exchange: 'FX_IDC', currency: 'USD', badge: 'EU', bg: '#1e40af', group: 'Forex', delayed: 'R', status: 'closed', last: 1.07093, chg: 0.00372, pct: 0.35, decimals: 5, volLabel: '142 K', volMult: 14.2, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Pair reclaimed 1.0700 psychological support as Bund–Treasury spreads stabilized.', rating: 'Buy', gaugeScore: 0.36, target: '1.0880 (+1.6%)', perf: [{ label: '1W', value: 0.42 }, { label: '1M', value: -0.68 }, { label: '3M', value: -1.42 }, { label: '6M', value: 0.85 }, { label: 'YTD', value: -2.14 }, { label: '1Y', value: -1.62 }], seed: 401 },
  { symbol: 'GBPUSD', name: 'British Pound / USD', exchange: 'FX_IDC', currency: 'USD', badge: 'GB', bg: '#1e3a8a', group: 'Forex', delayed: 'R', status: 'closed', last: 1.27980, chg: 0.00452, pct: 0.35, decimals: 5, volLabel: '98 K', volMult: 9.8, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Firm UK services inflation kept gilt yields elevated relative to G7 peers.', rating: 'Buy', gaugeScore: 0.42, target: '1.2980 (+1.4%)', perf: [{ label: '1W', value: 0.56 }, { label: '1M', value: 0.24 }, { label: '3M', value: -0.92 }, { label: '6M', value: 1.74 }, { label: 'YTD', value: 0.65 }, { label: '1Y', value: 1.18 }], seed: 402 },
  { symbol: 'USDJPY', name: 'US Dollar / Yen', exchange: 'FX_IDC', currency: 'JPY', badge: 'JP', bg: '#dc2626', group: 'Forex', delayed: 'R', status: 'closed', last: 161.911, chg: 0.110, pct: 0.07, decimals: 3, volLabel: '188 K', volMult: 18.8, cap: '—', divYield: '—', pe: '—', eps: '—', fact: 'Carry positioning remains resilient despite heightened focus on BoJ policy normalization.', rating: 'Neutral', gaugeScore: 0.12, target: '158.00 (−2.4%)', perf: [{ label: '1W', value: 0.31 }, { label: '1M', value: 1.48 }, { label: '3M', value: 3.12 }, { label: '6M', value: 4.92 }, { label: 'YTD', value: 8.64 }, { label: '1Y', value: 7.45 }], seed: 403 },
  { symbol: 'BTCUSD', name: 'Bitcoin / US Dollar', exchange: 'BITSTAMP', currency: 'USD', badge: '₿', bg: '#f7931a', group: 'Crypto', delayed: 'R', status: 'open', last: 49070, chg: -805, pct: -1.62, decimals: 0, volLabel: '24.8 K', volMult: 24.8, cap: '971 B', divYield: '—', pe: '—', eps: '—', fact: 'Spot ETF inflows absorbed intraday leverage flushes near the $48.5K liquidity band.', rating: 'Buy', gaugeScore: 0.44, target: '56,000 (+14.1%)', perf: [{ label: '1W', value: -2.14 }, { label: '1M', value: 4.82 }, { label: '3M', value: 12.6 }, { label: '6M', value: 21.4 }, { label: 'YTD', value: 38.2 }, { label: '1Y', value: 44.8 }], seed: 501 },
  { symbol: 'BTCUSDT', name: 'Bitcoin / TetherUS', exchange: 'BINANCE', currency: 'USDT', badge: '₿', bg: '#f59e0b', group: 'Crypto', delayed: 'R', status: 'open', last: 49114.13, chg: -792.99, pct: -1.59, decimals: 2, volLabel: '38.2 K', volMult: 38.2, cap: '972 B', divYield: '—', pe: '—', eps: '—', fact: 'Perpetual funding cooled toward neutral, resetting positioning after multi-week rallies.', rating: 'Buy', gaugeScore: 0.46, target: '56,200 (+14.4%)', perf: [{ label: '1W', value: -2.08 }, { label: '1M', value: 4.91 }, { label: '3M', value: 12.8 }, { label: '6M', value: 21.6 }, { label: 'YTD', value: 38.5 }, { label: '1Y', value: 45.1 }], seed: 502 },
  { symbol: 'ETHUSD', name: 'Ethereum / US Dollar', exchange: 'BITSTAMP', currency: 'USD', badge: 'Ξ', bg: '#627eea', group: 'Crypto', delayed: 'R', status: 'open', last: 1566.10, chg: -22.00, pct: -1.38, decimals: 2, volLabel: '148 K', volMult: 14.8, cap: '188 B', divYield: '—', pe: '—', eps: '—', fact: 'L2 settlement activity remained near record highs while ETH/BTC consolidated.', rating: 'Neutral', gaugeScore: 0.16, target: '1,820 (+16.2%)', perf: [{ label: '1W', value: -3.2 }, { label: '1M', value: 2.1 }, { label: '3M', value: 6.4 }, { label: '6M', value: 11.2 }, { label: 'YTD', value: 18.6 }, { label: '1Y', value: 22.4 }], seed: 503 },
]

const GROUPS: Instrument['group'][] = ['Indices', 'Stocks', 'Futures', 'Forex', 'Crypto']
const SYMBOL_CATEGORIES = ['All', 'Stocks', 'Funds', 'Futures', 'Forex', 'Crypto', 'Indices', 'Bonds', 'Economy', 'Options'] as const
type SymbolCategory = typeof SYMBOL_CATEGORIES[number]

function symbolCategoryFor(result: MarketSearchResult): SymbolCategory | null {
  switch (result.quoteType?.toUpperCase()) {
    case 'EQUITY': return 'Stocks'
    case 'ETF':
    case 'MUTUALFUND': return 'Funds'
    case 'FUTURE': return 'Futures'
    case 'CURRENCY': return 'Forex'
    case 'CRYPTOCURRENCY':
    case 'CRYPTO': return 'Crypto'
    case 'INDEX': return 'Indices'
    case 'BOND': return 'Bonds'
    case 'ECONOMY': return 'Economy'
    case 'OPTION': return 'Options'
    default: return null
  }
}

function instrumentFromSearchResult(result: MarketSearchResult): Instrument {
  const category = symbolCategoryFor(result)
  const group: Instrument['group'] =
    category === 'Futures' ? 'Futures'
      : category === 'Forex' ? 'Forex'
        : category === 'Crypto' ? 'Crypto'
          : category === 'Indices' ? 'Indices'
            : 'Stocks'
  const colors: Record<Instrument['group'], string> = {
    Indices: '#2563eb',
    Stocks: '#303035',
    Futures: '#965d18',
    Forex: '#14766e',
    Crypto: '#6b4a16',
  }
  return {
    symbol: result.symbol,
    name: result.shortName || result.longName || result.symbol,
    exchange: result.exchangeDisplay || result.exchange || '—',
    currency: result.currency || '—',
    badge: result.symbol.slice(0, 1),
    bg: colors[group],
    group,
    status: 'closed',
    last: 0,
    chg: 0,
    pct: 0,
    decimals: 2,
    volLabel: '—',
    volMult: 0,
    cap: '—',
    divYield: '—',
    pe: '—',
    eps: '—',
    fact: 'Market information is loading from Yahoo Finance.',
    rating: 'Neutral',
    gaugeScore: 0,
    target: '—',
    perf: [],
    seed: 0,
  }
}

const SCREENER_INSTRUMENTS: Instrument[] = [
  ...INSTRUMENTS.filter((i) => i.group === 'Indices'),
  ...[
    ...INSTRUMENTS.filter((i) => i.group === 'Stocks' && i.symbol !== 'PLTR'),
    ...SCREENER_STOCKS.filter((s) => !INSTRUMENTS.some((i) => i.symbol === s.symbol)).map((s, index): Instrument => ({
      symbol: s.symbol, name: s.name, exchange: s.exchange, currency: 'USD',
      badge: s.badge, bg: s.badgeBg, group: 'Stocks', delayed: 'R', status: 'closed',
      last: s.price, chg: s.price - s.price / (1 + s.chg1d / 100), pct: s.chg1d, decimals: 2,
      volLabel: s.volumeM.toFixed(2) + ' M', volMult: s.volumeM,
      cap: s.mktCapB >= 1000 ? (s.mktCapB / 1000).toFixed(2) + ' T' : s.mktCapB.toFixed(0) + ' B',
      divYield: s.divYield.toFixed(2) + '%', pe: s.pe?.toFixed(2) ?? '—', eps: s.eps?.toFixed(2) ?? '—',
      fact: s.name + ' trades in the ' + s.sector.toLowerCase() + ' sector.',
      rating: s.analystRating, gaugeScore: s.analystRating === 'Strong buy' ? 0.85 : s.analystRating === 'Buy' ? 0.55 : s.analystRating === 'Sell' ? -0.55 : 0,
      target: s.targetPrice.toFixed(2), perf: [
        { label: '1W', value: s.chg1w }, { label: '1M', value: s.chg1m }, { label: '3M', value: s.chg3m },
        { label: 'YTD', value: s.chgYtd }, { label: '1Y', value: s.chg1y },
      ], seed: 700 + index,
    })),
    ...INSTRUMENTS.filter((i) => i.symbol === 'PLTR'),
  ],
  ...INSTRUMENTS.filter((i) => i.group !== 'Indices' && i.group !== 'Stocks'),
]

const RANGES: RangeId[] = ['1D', '5D', '1M', '3M', '6M', 'YTD', '1Y', '5Y', 'All']
const INTERVALS: { id: IntervalId; label: string }[] = [
  { id: '1m', label: '1 minute' },
  { id: '5m', label: '5 minutes' },
  { id: '15m', label: '15 minutes' },
  { id: '1h', label: '1 hour' },
  { id: '4h', label: '4 hours' },
  { id: 'D', label: '1 day' },
  { id: 'W', label: '1 week' },
  { id: 'M', label: '1 month' },
]

const YAHOO_SYMBOLS: Record<string, string> = {
  SPX: '^GSPC',
  NDQ: '^NDX',
  DJI: '^DJI',
  VIX: '^VIX',
  DXY: 'DX-Y.NYB',
  USOIL: 'CL=F',
  GOLD: 'GC=F',
  SILVER: 'SI=F',
  EURUSD: 'EURUSD=X',
  GBPUSD: 'GBPUSD=X',
  USDJPY: 'USDJPY=X',
  BTCUSD: 'BTC-USD',
  BTCUSDT: 'BTC-USD',
  ETHUSD: 'ETH-USD',
  ETHUSDT: 'ETH-USD',
}

const YAHOO_RANGES: Record<RangeId, string> = {
  '1D': '1d',
  '5D': '5d',
  '1M': '1mo',
  '3M': '3mo',
  '6M': '6mo',
  YTD: 'ytd',
  '1Y': '1y',
  '5Y': '5y',
  All: 'max',
}

function yahooChartRequest(range: RangeId, interval: IntervalId) {
  let yahooRange = YAHOO_RANGES[range]
  let yahooInterval: string = interval
  if (interval === '1m') {
    yahooRange = '1d'
  } else if (interval === '5m' || interval === '15m') {
    if (['3mo', '6mo', 'ytd', '1y', '5y', 'max'].includes(yahooRange)) yahooRange = '1mo'
  } else if (interval === '1h' || interval === '4h') {
    yahooInterval = '60m'
    if (['5y', 'max'].includes(yahooRange)) yahooRange = '2y'
  } else if (interval === 'D') {
    yahooInterval = '1d'
    yahooRange = ({ '1D': '3mo', '5D': '3mo', '1M': '6mo', '3M': '1y', '6M': '1y', YTD: '2y', '1Y': '2y', '5Y': '10y', All: 'max' } satisfies Record<RangeId, string>)[range]
  } else if (interval === 'W') {
    yahooInterval = '1wk'
    yahooRange = ({ '1D': '2y', '5D': '2y', '1M': '2y', '3M': '2y', '6M': '5y', YTD: '5y', '1Y': '5y', '5Y': '10y', All: 'max' } satisfies Record<RangeId, string>)[range]
  } else {
    yahooInterval = '1mo'
    yahooRange = range === 'All' ? 'max' : range === '5Y' ? '10y' : '5y'
  }
  return { range: yahooRange, interval: yahooInterval }
}

function tradingSessionKey(time: number, timeZone?: string | null) {
  return new Date(time * 1000).toLocaleDateString('en-CA', { timeZone: timeZone || 'UTC' })
}

function marketCandles(chart: MarketChart, interval: IntervalId): Candle[] {
  const timeZone = chart.exchangeTimezoneName
  const candles = chart.candles.flatMap((item): Candle[] => {
    if (item.open === null || item.high === null || item.low === null || item.close === null) return []
    const date = new Date(item.time * 1000)
    const label = interval === '1m' || interval === '5m' || interval === '15m' || interval === '1h' || interval === '4h'
      ? date.toLocaleString('en-US', { timeZone: timeZone || 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
      : date.toLocaleDateString('en-US', { timeZone: timeZone || 'UTC', month: 'short', day: 'numeric' })
    return [{
      time: item.time,
      label,
      o: item.open,
      h: item.high,
      l: item.low,
      c: item.close,
      v: item.volume ?? 0,
    }]
  })
  if (interval !== '4h') return candles
  const aggregated: Candle[] = []
  let group: Candle[] = []
  let session = ''
  const flushGroup = () => {
    if (!group.length) return
    aggregated.push({
      time: group[group.length - 1].time,
      label: group[group.length - 1].label,
      o: group[0].o,
      h: Math.max(...group.map((item) => item.h)),
      l: Math.min(...group.map((item) => item.l)),
      c: group[group.length - 1].c,
      v: group.reduce((total, item) => total + item.v, 0),
    })
    group = []
  }
  for (const candle of candles) {
    const candleSession = tradingSessionKey(candle.time, timeZone)
    if (session && session !== candleSession) flushGroup()
    session = candleSession
    group.push(candle)
    if (group.length === 4) flushGroup()
  }
  flushGroup()
  return aggregated
}

function fmt(v: number, decimals: number) {
  return v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function fmtVolume(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)} B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)} M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)} K`
  return Math.round(value).toLocaleString('en-US')
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function TechnicalGauge({ score, rating }: { score: number; rating: string }) {
  // score in [-1, 1] -> angle from -90 (left) to +90 (right)
  const angle = Math.max(-1, Math.min(1, score)) * 78
  const cls = score > 0.2 ? 'chp-v2-up' : score < -0.2 ? 'chp-v2-dn' : ''
  return (
    <div className="chp-v2-gauge-wrap">
      <svg viewBox="0 0 180 96" style={{ width: 162, height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label={`Technical rating: ${rating}`}>
        <path d="M 20 82 A 70 70 0 0 1 48 26" fill="none" stroke="#ff5565" strokeWidth="9" strokeLinecap="round" />
        <path d="M 52 23 A 70 70 0 0 1 82 13" fill="none" stroke="#f97316" strokeWidth="9" strokeLinecap="round" />
        <path d="M 86 13 A 70 70 0 0 1 94 13" fill="none" stroke="#64748b" strokeWidth="9" strokeLinecap="round" />
        <path d="M 98 13 A 70 70 0 0 1 128 23" fill="none" stroke="#22c55e" strokeWidth="9" strokeLinecap="round" />
        <path d="M 132 26 A 70 70 0 0 1 160 82" fill="none" stroke="#12c49e" strokeWidth="9" strokeLinecap="round" />
        <g transform={`translate(90 82) rotate(${angle})`}>
          <line x1="0" y1="0" x2="0" y2="-56" stroke="#f3f5fa" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="5" fill="#f3f5fa" />
        </g>
      </svg>
      <strong className={cls} style={{ display: 'block', fontSize: 13.5, marginTop: -2 }}>{rating}</strong>
      <span style={{ fontSize: 11, color: '#8a94a8' }}>Based on 26 indicators</span>
    </div>
  )
}

const SIDE_RAIL_ITEMS: { id: SidePanelId; icon: typeof List; label: string }[] = [
  { id: 'watchlist', icon: List, label: 'Watchlist & details' },
  { id: 'alerts', icon: Bell, label: 'Alerts' },
  { id: 'news', icon: Newspaper, label: 'News flow' },
  { id: 'calendar', icon: CalendarDays, label: 'Events calendar' },
  { id: 'data', icon: Layers, label: 'Data window' },
  { id: 'settings', icon: Settings, label: 'Chart settings' },
]

const INDICATOR_LIBRARY_GROUPS: { title: string; items: { id: IndicatorLibrarySection; label: string; icon: typeof List }[] }[] = [
  { title: 'PERSONAL', items: [{ id: 'my-scripts', label: 'My scripts', icon: SquarePen }, { id: 'purchased', label: 'Purchased', icon: Save }] },
  { title: 'BUILT-IN', items: [{ id: 'technicals', label: 'Technicals', icon: BarChart2 }, { id: 'fundamentals', label: 'Fundamentals', icon: Layers }] },
  { title: 'COMMUNITY', items: [{ id: 'editors-picks', label: "Editors’ picks", icon: Lightbulb }, { id: 'top', label: 'Top', icon: LineChart }, { id: 'trending', label: 'Trending', icon: RotateCcw }, { id: 'marketplace', label: 'Marketplace', icon: LayoutGrid }] },
]

const INDICATOR_LIBRARY_TABS: IndicatorLibraryTab[] = ['Indicators', 'Strategies', 'Profiles', 'Patterns', 'Options']

export function ChartPage({
  onNavigateHome,
  onOpenAuth,
  onOpenPricing,
  terminalMode = false,
  initialSymbol = 'PLTR',
  onOpenScreenerTable,
  onNavigate,
}: {
  onNavigateHome: () => void
  onOpenAuth: () => void
  onOpenPricing: () => void
  terminalMode?: boolean
  initialSymbol?: string
  onOpenScreenerTable?: () => void
  onNavigate?: (hash: string) => void
}) {
  const [symbol, setSymbol] = useState(initialSymbol)
  const [range, setRange] = useState<RangeId>(terminalMode ? '1Y' : '6M')
  const [showZoomTip, setShowZoomTip] = useState(!terminalMode)
  const [interval, setIntervalId] = useState<IntervalId>('D')
  const [chartType, setChartType] = useState<ChartType>(terminalMode ? 'area' : 'candles')
  const [indicators, setIndicators] = useState<IndicatorId[]>([])
  const [indicatorCatalog, setIndicatorCatalog] = useState<NativeIndicatorInfo[]>([])
  const [indicatorQuery, setIndicatorQuery] = useState('')
  const [indicatorLibrarySection, setIndicatorLibrarySection] = useState<IndicatorLibrarySection>('technicals')
  const [indicatorLibraryTab, setIndicatorLibraryTab] = useState<IndicatorLibraryTab>('Indicators')
  const [showQuotes, setShowQuotes] = useState(true)
  const [showVol, setShowVol] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [sidePanel, setSidePanel] = useState<SidePanelId>('watchlist')
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})
  const [watchGroup, setWatchGroup] = useState<'All' | Instrument['group']>('All')
  const [openMenu, setOpenMenu] = useState<'interval' | 'type' | 'indicators' | 'layout' | 'save' | null>(null)
  const [chartLayout, setChartLayout] = useState<ChartLayoutId>('1')
  const [savedLayouts, setSavedLayouts] = useState<SavedSuperchartLayout[]>(readSavedSupercharts)
  const [saveName, setSaveName] = useState('My layout')
  const velaWorkspaceRef = useRef<VelaWorkspace | null>(null)
  const [symbolModal, setSymbolModal] = useState(false)
  const [symbolQuery, setSymbolQuery] = useState('')
  const [symbolCategory, setSymbolCategory] = useState<SymbolCategory>('All')
  const [customInstruments, setCustomInstruments] = useState<Record<string, Instrument>>({})
  const [searchResults, setSearchResults] = useState<MarketSearchResult[]>([])
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle')
  const [alertModal, setAlertModal] = useState(false)
  const [alertPriceInput, setAlertPriceInput] = useState('')
  const [alertNoteInput, setAlertNoteInput] = useState('Price crossed level')
  const [shareIdeaModal, setShareIdeaModal] = useState(false)
  const [tradeModal, setTradeModal] = useState(false)
  const [shareIdeaTitle, setShareIdeaTitle] = useState('')
  const [shareIdeaText, setShareIdeaText] = useState('')
  const [shareIdeaDirection, setShareIdeaDirection] = useState<'Long' | 'Short'>('Long')
  const [alerts, setAlerts] = useState<PriceAlert[]>([
    { id: 'al-1', symbol: 'AAPL', price: 350.0, note: 'Breakout watch', active: true },
    { id: 'al-2', symbol: 'BTCUSD', price: 52000, note: 'Range high test', active: true },
  ])
  const [replayOn, setReplayOn] = useState(false)
  const [replayPlaying, setReplayPlaying] = useState(false)
  const [replayEnd, setReplayEnd] = useState(141)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [zoomDelta, setZoomDelta] = useState(0)
  const [trdMode, setTrdMode] = useState<'TRD' | 'ADJ'>('TRD')
  const [toast, setToast] = useState('')
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const nextSymbol = initialSymbol.trim().toUpperCase()
    if (nextSymbol && nextSymbol !== symbol) setSymbol(nextSymbol)
  }, [initialSymbol, symbol])

  const baseInstruments = terminalMode ? SCREENER_INSTRUMENTS : INSTRUMENTS
  const instruments = useMemo(() => {
    const baseSymbols = new Set(baseInstruments.map((instrument) => instrument.symbol))
    return [
      ...baseInstruments,
      ...Object.values(customInstruments).filter((instrument) => !baseSymbols.has(instrument.symbol)),
    ]
  }, [baseInstruments, customInstruments])
  const selectedInst = useMemo(() => instruments.find((i) => i.symbol === symbol) ?? INSTRUMENTS[5], [instruments, symbol])
  const watchRequests = useMemo(
    () => instruments.map((instrument) => ({
      symbol: instrument.symbol,
      yahooSymbol: YAHOO_SYMBOLS[instrument.symbol] ?? instrument.symbol,
    })),
    [instruments],
  )
  const yahooSymbol = YAHOO_SYMBOLS[symbol] ?? symbol
  const yahooRequest = yahooChartRequest(range, interval)
  const marketKey = `${yahooSymbol}:${range}:${yahooRequest.range}:${yahooRequest.interval}`
  const onVelaCrosshairTime = useCallback((time: number | null) => setHoverTime(time), [])
  const onVelaWorkspaceChange = useCallback((workspace: VelaWorkspace | null) => {
    velaWorkspaceRef.current = workspace
  }, [])
  const onVelaLayoutChange = useCallback((nextLayout: string) => {
    if (CHART_LAYOUTS.some((item) => item.id === nextLayout)) setChartLayout(nextLayout as ChartLayoutId)
  }, [])
  const onVelaIndicatorCatalog = useCallback((catalog: NativeIndicatorInfo[]) => {
    setIndicatorCatalog(catalog.filter((item) => item.type !== 'volume').sort((a, b) => a.title.localeCompare(b.title)))
  }, [])
  const onVelaIndicatorsChange = useCallback((types: string[]) => setIndicators(types), [])
  const [marketResult, setMarketResult] = useState<{ key: string; chart: MarketChart } | null>(null)
  const [marketStatus, setMarketStatus] = useState<'loading' | 'live' | 'demo'>('loading')
  const [watchQuotes, setWatchQuotes] = useState<Record<string, MarketQuote>>({})
  const [watchQuoteStatus, setWatchQuoteStatus] = useState<'loading' | 'live' | 'partial' | 'unavailable'>('loading')

  useEffect(() => {
    if (!symbolModal) return
    const query = symbolQuery.trim()
    if (!query) {
      setSearchResults([])
      setSearchStatus('idle')
      return
    }
    const controller = new AbortController()
    setSearchStatus('loading')
    const timer = window.setTimeout(() => {
      searchMarketInstrument(query, controller.signal)
        .then((response) => {
          setSearchResults(response.results)
          setSearchStatus('ready')
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setSearchResults([])
            setSearchStatus('unavailable')
          }
        })
    }, 220)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [symbolModal, symbolQuery])

  useEffect(() => {
    const controller = new AbortController()
    setMarketStatus('loading')
    const loadChart = () => {
      fetchMarketChart(yahooSymbol, yahooRequest.range, yahooRequest.interval, controller.signal)
        .then((chart) => {
        setMarketResult({ key: marketKey, chart })
        setMarketStatus(chart.candles.some((candle) =>
          candle.open !== null && candle.high !== null && candle.low !== null && candle.close !== null,
        ) ? 'live' : 'demo')
        })
        .catch(() => {
          if (!controller.signal.aborted) setMarketStatus('demo')
        })
    }
    const firstLoad = window.setTimeout(loadChart, 0)
    const refresh = window.setInterval(loadChart, 60_000)
    return () => {
      controller.abort()
      window.clearTimeout(firstLoad)
      window.clearInterval(refresh)
    }
  }, [marketKey, yahooRequest.interval, yahooRequest.range, yahooSymbol])

  useEffect(() => {
    const controller = new AbortController()
    setWatchQuoteStatus('loading')
    const loadQuotes = () => {
      fetchMarketQuotes(watchRequests.map((request) => request.yahooSymbol), controller.signal)
        .then((quotes) => {
          const byYahooSymbol = Object.fromEntries(quotes.map((quote) => [quote.symbol.toUpperCase(), quote]))
          const nextQuotes = Object.fromEntries(watchRequests.flatMap((request) => {
            const quote = byYahooSymbol[request.yahooSymbol.toUpperCase()]
            return quote ? [[request.symbol, quote]] : []
          }))
          setWatchQuotes(nextQuotes)
          setWatchQuoteStatus(
            Object.keys(nextQuotes).length === watchRequests.length
              ? 'live'
              : Object.keys(nextQuotes).length
                ? 'partial'
                : 'unavailable',
          )
        })
        .catch(() => {
          if (!controller.signal.aborted) setWatchQuoteStatus('unavailable')
        })
    }
    const firstLoad = window.setTimeout(loadQuotes, 0)
    const refresh = window.setInterval(loadQuotes, 60_000)
    return () => {
      controller.abort()
      window.clearTimeout(firstLoad)
      window.clearInterval(refresh)
    }
  }, [watchRequests])

  const marketChart = marketResult?.key === marketKey ? marketResult.chart : null
  const lastChartClose = marketChart?.candles.slice().reverse().find((candle) => candle.close !== null)?.close ?? null
  const chartQuote = marketChart && (marketChart.price ?? lastChartClose) !== null
    ? {
      symbol: marketChart.symbol,
      currency: marketChart.currency,
      price: marketChart.price ?? lastChartClose,
      previousClose: marketChart.previousClose,
      marketTime: marketChart.marketTime,
      volume: marketChart.candles[marketChart.candles.length - 1]?.volume ?? null,
      source: marketChart.source,
    }
    : null
  const selectedMarketQuote = watchQuotes[symbol]?.price != null ? watchQuotes[symbol] : chartQuote
  const activeInst = useMemo(() => {
    if (!selectedMarketQuote?.price || !Number.isFinite(selectedMarketQuote.price)) return selectedInst
    const price = selectedMarketQuote.price
    const previousClose = selectedMarketQuote.previousClose
    const chg = previousClose ? price - previousClose : 0
    const pct = previousClose ? (chg / previousClose) * 100 : 0
    const latestVolume = selectedMarketQuote.volume
    return {
      ...selectedInst,
      currency: selectedMarketQuote.currency ?? selectedInst.currency,
      last: price,
      chg,
      pct,
      volLabel: latestVolume === null || latestVolume === undefined ? '—' : fmtVolume(latestVolume),
    }
  }, [selectedMarketQuote, selectedInst])
  const profilePrice = selectedMarketQuote?.price ?? null
  const profileChange = profilePrice !== null && selectedMarketQuote?.previousClose != null && selectedMarketQuote.previousClose > 0
    ? profilePrice - selectedMarketQuote.previousClose
    : null
  const profileChangePct = profileChange !== null && selectedMarketQuote?.previousClose
    ? (profileChange / selectedMarketQuote.previousClose) * 100
    : null

  const allCandles = useMemo(() => {
    return marketChart ? marketCandles(marketChart, interval) : []
  }, [interval, marketChart])
  const velaCandles = useMemo<OHLCV[]>(() => allCandles.map((candle) => ({
    time: candle.time * 1000,
    open: candle.o,
    high: candle.h,
    low: candle.l,
    close: candle.c,
    volume: candle.v,
  })), [allCandles])
  const hasChartData = marketStatus === 'live' && allCandles.length > 0

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])

  useEffect(() => {
    if (!replayOn || !replayPlaying) return
    const t = window.setInterval(() => {
      setReplayEnd((cur) => {
        if (cur >= allCandles.length) {
          setReplayPlaying(false)
          return allCandles.length
        }
        return cur + 1
      })
    }, 360)
    return () => window.clearInterval(t)
  }, [replayOn, replayPlaying, allCandles.length])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setSymbolModal(false)
        setAlertModal(false)
        setShareIdeaModal(false)
        setTradeModal(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function notify(msg: string) {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2400)
  }

  function persistSavedLayouts(next: SavedSuperchartLayout[]) {
    try {
      window.localStorage.setItem(SAVED_SUPERCHARTS_KEY, JSON.stringify(next))
      setSavedLayouts(next)
      return true
    } catch {
      notify('Could not save this layout in browser storage')
      return false
    }
  }

  function saveWorkspaceLayout(name = saveName) {
    const workspace = velaWorkspaceRef.current
    const cleanName = name.trim()
    if (!workspace) {
      notify('Chart workspace is still loading')
      return
    }
    if (!cleanName) {
      notify('Give this layout a name first')
      return
    }

    const existing = savedLayouts.find((item) => item.name.toLowerCase() === cleanName.toLowerCase())
    const saved: SavedSuperchartLayout = {
      id: existing?.id ?? `layout-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      updatedAt: Date.now(),
      state: workspace.getState(),
      view: {
        symbol,
        range,
        interval,
        chartType,
        indicators: [...indicators],
        showVol,
        showGrid,
        showQuotes,
        instrument: selectedInst,
      },
    }
    const next = [saved, ...savedLayouts.filter((item) => item.id !== saved.id)].slice(0, 20)
    if (persistSavedLayouts(next)) {
      setSaveName(cleanName)
      notify(`“${cleanName}” saved on this device`)
    }
  }

  function loadWorkspaceLayout(saved: SavedSuperchartLayout) {
    const workspace = velaWorkspaceRef.current
    if (!workspace) {
      notify('Chart workspace is still loading')
      return
    }
    workspace.applyState(saved.state)
    setSymbol(saved.view.symbol)
    setRange(saved.view.range)
    setIntervalId(saved.view.interval)
    setChartType(saved.view.chartType)
    setIndicators(saved.view.indicators)
    setShowVol(saved.view.showVol)
    setShowGrid(saved.view.showGrid)
    setShowQuotes(saved.view.showQuotes)
    setCustomInstruments((current) => ({ ...current, [saved.view.instrument.symbol]: saved.view.instrument }))
    setChartLayout(saved.state.layout as ChartLayoutId)
    setSaveName(saved.name)
    setOpenMenu(null)
    notify(`“${saved.name}” loaded`)
  }

  function deleteWorkspaceLayout(id: string) {
    const next = savedLayouts.filter((item) => item.id !== id)
    if (persistSavedLayouts(next)) notify('Saved layout removed')
  }

  function downloadChartSnapshot() {
    const workspace = velaWorkspaceRef.current
    if (!workspace) {
      notify('Chart workspace is still loading')
      return
    }
    const image = workspace.screenshot()
    if (!image) {
      notify('Chart snapshot is not available yet')
      return
    }
    const safeSymbol = symbol.replace(/[^a-z0-9_-]/gi, '-') || 'chart'
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const link = document.createElement('a')
    link.href = image
    link.download = `${safeSymbol}-${chartLayout === '1' ? 'chart' : 'layout'}-${timestamp}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
    notify(chartLayout === '1' ? 'Chart snapshot downloaded' : 'Workspace snapshot downloaded')
  }

  function openShareIdea() {
    setShareIdeaTitle(`${symbol} chart idea`)
    setShareIdeaText('')
    setShareIdeaDirection(activeInst.pct >= 0 ? 'Long' : 'Short')
    setShareIdeaModal(true)
  }

  async function submitShareIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = shareIdeaTitle.trim()
    const thesis = shareIdeaText.trim()
    if (!title || !thesis) return

    const shareUrl = new URL(window.location.href)
    shareUrl.hash = `#/chart?symbol=${encodeURIComponent(symbol)}`
    const text = `${title}\n${symbol} · ${interval} · ${shareIdeaDirection} · ${fmt(activeInst.last, activeInst.decimals)} ${activeInst.currency}\n\n${thesis}`
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url: shareUrl.toString() })
        setShareIdeaModal(false)
        notify('Idea shared')
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }

    const shareContent = `${text}\n\nOpen chart: ${shareUrl.toString()}`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareContent)
      } else {
        const copyField = document.createElement('textarea')
        copyField.value = shareContent
        copyField.setAttribute('readonly', '')
        copyField.style.position = 'fixed'
        copyField.style.opacity = '0'
        document.body.appendChild(copyField)
        copyField.select()
        const copied = document.execCommand('copy')
        copyField.remove()
        if (!copied) throw new Error('Clipboard is unavailable')
      }
      setShareIdeaModal(false)
      notify('Idea and chart link copied')
    } catch {
      notify('Could not copy idea. Check browser clipboard permissions.')
    }
  }

  function selectSymbol(sym: string) {
    setSymbol(sym)
    setHoverTime(null)
    setReplayOn(false)
    setReplayPlaying(false)
    setReplayEnd(141)
    setSymbolModal(false)
    setSymbolQuery('')
  }

  function selectSearchResult(result: MarketSearchResult) {
    if (!instruments.some((instrument) => instrument.symbol === result.symbol)) {
      setCustomInstruments((current) => ({ ...current, [result.symbol]: instrumentFromSearchResult(result) }))
    }
    selectSymbol(result.symbol)
  }

  function openSymbolSearch() {
    setSymbolQuery('')
    setSymbolCategory('All')
    setSymbolModal(true)
  }

  const slicedEnd = replayOn ? Math.min(allCandles.length, Math.max(1, replayEnd)) : allCandles.length
  const indicatorSource = useMemo(() => allCandles.slice(0, slicedEnd), [allCandles, slicedEnd])
  const chartVelaCandles = useMemo(() => velaCandles.slice(0, slicedEnd), [slicedEnd, velaCandles])

  const emptyCandle: Candle = { time: 0, label: '', o: activeInst.last, h: activeInst.last, l: activeInst.last, c: activeInst.last, v: 0 }
  const lastCandle = indicatorSource[indicatorSource.length - 1] ?? emptyCandle
  const prevOfLast = indicatorSource[indicatorSource.length - 2] ?? lastCandle
  const hoveredIndex = hoverTime === null ? -1 : indicatorSource.findIndex((candle) => candle.time * 1000 === hoverTime)
  const activeIdx = hoveredIndex >= 0 ? hoveredIndex : Math.max(indicatorSource.length - 1, 0)
  const active = indicatorSource[activeIdx] ?? emptyCandle
  const prevClose = activeIdx > 0 ? indicatorSource[activeIdx - 1].c : active.o
  const delta = active.c - prevClose
  const deltaPct = (delta / Math.max(Math.abs(prevClose), 1e-9)) * 100
  const lastUp = lastCandle.c >= prevOfLast.c
  const clock = `${pad2(now.getUTCHours())}:${pad2(now.getUTCMinutes())}:${pad2(now.getUTCSeconds())} UTC`

  function toggleIndicator(id: IndicatorId) {
    setIndicators((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function addAlertSubmit(e: FormEvent) {
    e.preventDefault()
    const p = Number.parseFloat(alertPriceInput)
    if (!Number.isFinite(p)) return
    setAlerts((prev) => [{ id: `al-${Date.now()}`, symbol: activeInst.symbol, price: p, note: alertNoteInput || 'Price alert', active: true }, ...prev])
    setAlertModal(false)
    setSidePanel('alerts')
    notify(`Alert created for ${activeInst.symbol} @ ${fmt(p, activeInst.decimals)}`)
  }

  const liveWatchlistSearchResults = useMemo(() => instruments.flatMap((instrument) => {
    const quote = watchQuotes[instrument.symbol]
    if (!quote || quote.price === null) return []
    const quoteType = instrument.group === 'Stocks' ? 'EQUITY'
      : instrument.group === 'Futures' ? 'FUTURE'
        : instrument.group === 'Forex' ? 'CURRENCY'
          : instrument.group === 'Crypto' ? 'CRYPTOCURRENCY'
            : 'INDEX'
    const change = quote.previousClose === null ? null : quote.price - quote.previousClose
    return [{
      symbol: instrument.symbol,
      shortName: instrument.name,
      longName: instrument.name,
      exchange: instrument.exchange,
      exchangeDisplay: instrument.exchange,
      quoteType,
      typeDisplay: instrument.group,
      currency: quote.currency,
      regularMarketPrice: quote.price,
      regularMarketChange: change,
      regularMarketChangePercent: change !== null && quote.previousClose
        ? change / quote.previousClose * 100
        : null,
      regularMarketTime: quote.marketTime,
    } satisfies MarketSearchResult]
  }), [instruments, watchQuotes])
  const displayedSearchResults = useMemo(() => {
    const results = searchStatus === 'idle' ? liveWatchlistSearchResults : searchResults
    return results.filter((result) => symbolCategory === 'All' || symbolCategoryFor(result) === symbolCategory)
  }, [liveWatchlistSearchResults, searchResults, searchStatus, symbolCategory])
  const indicatorLibraryItems = useMemo(() => {
    const query = indicatorQuery.trim().toLowerCase()
    if (indicatorLibrarySection !== 'technicals' && !query) return []
    const tabbed = indicatorLibraryTab === 'Indicators'
      ? indicatorCatalog
      : indicatorCatalog.filter((indicator) => {
        const title = `${indicator.title} ${indicator.type}`.toLowerCase()
        if (indicatorLibraryTab === 'Strategies') return title.includes('strategy')
        if (indicatorLibraryTab === 'Profiles') return title.includes('profile')
        if (indicatorLibraryTab === 'Patterns') return /pattern|fractal|pivot|zigzag|swing/.test(title)
        return /option|implied volatility|gamma|put|call/.test(title)
      })
    return tabbed.filter((indicator) => !query || `${indicator.title} ${indicator.type}`.toLowerCase().includes(query))
  }, [indicatorCatalog, indicatorLibrarySection, indicatorLibraryTab, indicatorQuery])

  return (
    <div className={`chp-v2 ${terminalMode ? 'is-terminal' : ''}`} onClick={() => setOpenMenu(null)}>
      <h1 className="chp-v2-sr">Valhalla Supercharts — {activeInst.name} ({activeInst.symbol})</h1>

      {/* ── Top Workspace Bar ─────────────────────────────────────────── */}
      <header className="chp-v2-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="chp-v2-top-left">
          {terminalMode ? (
            <details className="chp-v2-workspace-menu">
              <summary title="Workspace menu" aria-label="Workspace menu"><Menu size={22} /></summary>
              <div className="chp-v2-popover">
                <button type="button" className="chp-v2-pop-item" onClick={onOpenScreenerTable}>Stock screener table</button>
                <button type="button" className="chp-v2-pop-item" onClick={onNavigateHome}>Valhalla home</button>
              </div>
            </details>
          ) : <button
            type="button"
            className="chp-v2-brand"
            onClick={onNavigateHome}
            aria-label="Back to Valhalla home"
            title="Back to Valhalla home"
          >
            VALHALLA
          </button>}

          <button
            type="button"
            className="chp-v2-sym-pill"
            onClick={openSymbolSearch}
            title="Search symbol"
          >
            <MarketInstrumentLogo key={`symbol-${activeInst.symbol}`} symbol={activeInst.symbol} name={activeInst.name} quoteType={activeInst.group} size="chart" />
            <span>{activeInst.symbol}</span>
            {terminalMode ? <CandlestickChart size={18} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="chp-v2-icon-btn"
            aria-label="Compare or add symbol"
            title="Compare symbol"
            onClick={openSymbolSearch}
          >
            <Plus size={17} aria-hidden="true" />
          </button>

          <span className="chp-v2-sep" aria-hidden="true" />

          {/* Interval Dropdown */}
          <div className="chp-v2-pop-wrap">
            <button
              type="button"
              className={`chp-v2-tool-btn ${openMenu === 'interval' ? 'is-active' : ''}`}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'interval'}
              onClick={() => setOpenMenu((m) => (m === 'interval' ? null : 'interval'))}
            >
              <strong>{interval}</strong>
              <ChevronDown size={12} aria-hidden="true" />
            </button>
            {openMenu === 'interval' && (
              <div className="chp-v2-popover" role="menu" style={{ minWidth: 168 }}>
                <div className="chp-v2-pop-title">Interval</div>
                {INTERVALS.map((iv) => (
                  <button
                    key={iv.id}
                    type="button"
                    role="menuitem"
                    className={`chp-v2-pop-item ${interval === iv.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      setIntervalId(iv.id)
                      setOpenMenu(null)
                    }}
                  >
                    <span>{iv.label}</span>
                    <span style={{ opacity: 0.65, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{iv.id}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="chp-v2-sep" aria-hidden="true" />

          {/* Chart Type Dropdown */}
          <div className="chp-v2-pop-wrap">
            <button
              type="button"
              className={`chp-v2-icon-btn ${openMenu === 'type' ? 'is-active' : ''}`}
              aria-label="Chart style"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'type'}
              title="Chart style"
              onClick={() => setOpenMenu((m) => (m === 'type' ? null : 'type'))}
            >
              {chartType === 'line' || chartType === 'area' ? <LineChart size={17} aria-hidden="true" /> : <CandlestickChart size={17} aria-hidden="true" />}
            </button>
            {openMenu === 'type' && (
              <div className="chp-v2-popover" role="menu" style={{ minWidth: 176 }}>
                <div className="chp-v2-pop-title">Chart type</div>
                {([
                  ['candles', 'Candles'],
                  ['hollow', 'Hollow candles'],
                  ['line', 'Line'],
                  ['area', 'Area'],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="menuitem"
                    className={`chp-v2-pop-item ${chartType === id ? 'is-selected' : ''}`}
                    onClick={() => { setChartType(id); setOpenMenu(null) }}
                  >
                    <span>{label}</span>
                    {chartType === id && <Check size={14} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="chp-v2-sep" aria-hidden="true" />

          {/* Indicators Popover */}
          <div className="chp-v2-pop-wrap">
            <button
              type="button"
              className={`chp-v2-tool-btn ${openMenu === 'indicators' || indicators.length > 0 ? 'is-active' : ''}`}
              aria-haspopup="dialog"
              aria-expanded={openMenu === 'indicators'}
              onClick={() => {
                setOpenMenu((current) => current === 'indicators' ? null : 'indicators')
                setIndicatorLibrarySection('technicals')
                setIndicatorLibraryTab('Indicators')
              }}
            >
              <BarChart2 size={15} aria-hidden="true" />
              <span>Indicators</span>
              {indicators.length > 0 && <span className="chp-v2-ind-count">{indicators.length}</span>}
              <ChevronDown size={12} aria-hidden="true" />
            </button>
          </div>

          <span className="chp-v2-sep" aria-hidden="true" />

          <button
            type="button"
            className="chp-v2-tool-btn"
            onClick={() => { setAlertPriceInput(String(activeInst.last)); setAlertModal(true) }}
          >
            <Bell size={15} aria-hidden="true" />
            <span>Alert</span>
          </button>

          <button
            type="button"
            className={`chp-v2-tool-btn ${replayOn ? 'is-active' : ''}`}
            aria-pressed={replayOn}
            onClick={() => {
              if (!replayOn) {
                setReplayOn(true)
                setReplayEnd(Math.max(40, allCandles.length - 32))
                setReplayPlaying(false)
              } else {
                setReplayOn(false)
                setReplayPlaying(false)
                setReplayEnd(allCandles.length)
              }
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Replay</span>
          </button>

        </div>

        <div className="chp-v2-top-right">
          <div className="chp-v2-pop-wrap chp-v2-layout-wrap">
            <button
              type="button"
              className={`chp-v2-icon-btn ${openMenu === 'layout' || chartLayout !== '1' ? 'is-active' : ''}`}
              aria-label="Chart layout"
              title="Chart layout"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'layout'}
              onClick={() => setOpenMenu((current) => current === 'layout' ? null : 'layout')}
            >
              <LayoutGrid size={16} aria-hidden="true" />
            </button>
            {openMenu === 'layout' && (
              <div className="chp-v2-popover chp-v2-layout-popover" role="menu" aria-label="Choose chart layout">
                <div className="chp-v2-pop-title">Chart layout</div>
                {CHART_LAYOUTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={chartLayout === item.id}
                    className={`chp-v2-layout-option ${chartLayout === item.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      setChartLayout(item.id)
                      setOpenMenu(null)
                    }}
                  >
                    <span className="chp-v2-layout-preview" style={{ gridTemplateColumns: `repeat(${item.columns}, 1fr)`, gridTemplateRows: `repeat(${item.rows}, 1fr)` }} aria-hidden="true">
                      {Array.from({ length: item.columns * item.rows }, (_, index) => <i key={index} />)}
                    </span>
                    <span className="chp-v2-layout-copy">
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                    </span>
                    {chartLayout === item.id && <Check size={14} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="chp-v2-pop-wrap chp-v2-save-wrap">
            <div className="chp-v2-save-control">
              <button
                type="button"
                className="chp-v2-tool-btn chp-v2-save-main"
                title="Save current chart layout"
                onClick={() => saveWorkspaceLayout()}
              >
                <Save size={14} aria-hidden="true" />
                <span>Save</span>
              </button>
              <button
                type="button"
                className={`chp-v2-tool-btn chp-v2-save-caret ${openMenu === 'save' ? 'is-active' : ''}`}
                aria-label="Open saved layouts"
                title="Saved layouts"
                aria-haspopup="dialog"
                aria-expanded={openMenu === 'save'}
                onClick={() => setOpenMenu((current) => current === 'save' ? null : 'save')}
              >
                <ChevronDown size={12} aria-hidden="true" />
              </button>
            </div>
            {openMenu === 'save' && (
              <div className="chp-v2-popover chp-v2-save-popover" role="dialog" aria-label="Save and restore chart layouts">
                <div className="chp-v2-save-heading">
                  <strong>Saved layouts</strong>
                  <span>Stored on this device</span>
                </div>
                <form
                  className="chp-v2-save-form"
                  onSubmit={(event: FormEvent<HTMLFormElement>) => {
                    event.preventDefault()
                    saveWorkspaceLayout(saveName)
                  }}
                >
                  <input
                    value={saveName}
                    onChange={(event) => setSaveName(event.target.value)}
                    maxLength={48}
                    aria-label="Layout name"
                    placeholder="Name this layout"
                  />
                  <button type="submit" aria-label="Save named layout" title="Save named layout">
                    <Save size={14} aria-hidden="true" />
                  </button>
                </form>
                <div className="chp-v2-save-list-heading">
                  <span>Your layouts</span>
                  <span>{savedLayouts.length}/20</span>
                </div>
                {savedLayouts.length ? (
                  <div className="chp-v2-save-list">
                    {savedLayouts.map((saved) => (
                      <div className="chp-v2-saved-layout" key={saved.id}>
                        <button type="button" className="chp-v2-saved-layout-load" onClick={() => loadWorkspaceLayout(saved)}>
                          <span className="chp-v2-saved-layout-name">{saved.name}</span>
                          <small>{saved.view.symbol} · {saved.view.interval} · {new Date(saved.updatedAt).toLocaleDateString()}</small>
                        </button>
                        <button
                          type="button"
                          className="chp-v2-saved-layout-delete"
                          aria-label={`Delete ${saved.name}`}
                          title={`Delete ${saved.name}`}
                          onClick={() => deleteWorkspaceLayout(saved.id)}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="chp-v2-save-empty">No saved layouts yet. Save one to keep this chart setup.</div>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            className="chp-v2-icon-btn"
            aria-label="Snapshot chart"
            title="Download chart snapshot"
            onClick={downloadChartSnapshot}
          >
            <Camera size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="chp-v2-icon-btn"
            aria-label="Publish idea"
            title="Share idea"
            onClick={openShareIdea}
          >
            <Lightbulb size={16} aria-hidden="true" />
          </button>
          <button type="button" className="chp-v2-trade-btn" onClick={() => setTradeModal(true)}>Trade</button>
          <button type="button" className="chp-v2-upgrade-btn" onClick={onOpenPricing}>Upgrade</button>
        </div>
      </header>

      {/* ── Main Workspace Grid ───────────────────────────────────────── */}
      <div className="chp-v2-body">
        {/* Center Chart Stage */}
        <section className="chp-v2-center" aria-label={`Chart: ${activeInst.name}, ${interval} interval`}>
          <div className="chp-v2-stage">
            {/* Floating Legend inside Chart (TV layout) */}
            <div className="chp-v2-legend">
              <div className="chp-v2-legend-row">
                <MarketInstrumentLogo key={`legend-${activeInst.symbol}`} symbol={activeInst.symbol} name={activeInst.name} quoteType={activeInst.group} size="legend" />
                <button type="button" className="chp-v2-legend-title" onClick={openSymbolSearch}>
                  {activeInst.name}
                </button>
                <span className="chp-v2-dot" aria-hidden="true">·</span>
                <span className="chp-v2-legend-meta">{interval}</span>
                <span className="chp-v2-dot" aria-hidden="true">·</span>
                <span className="chp-v2-legend-meta">{activeInst.exchange}</span>
                <span className="chp-v2-status-pill">
                  <i className={activeInst.status === 'open' ? 'chp-v2-status-dot' : 'chp-v2-status-dash'} aria-hidden="true" />
                  {activeInst.status === 'open' ? 'Open' : 'Closed'}
                </span>
                <span className="chp-v2-indicative-wrap">
                  <span className={`chp-v2-indicative ${marketStatus === 'live' ? 'is-live' : ''}`} title={marketChart ? `Source: ${marketChart.source}` : 'Yahoo Finance data is unavailable for this request'}>
                    {marketStatus === 'live' && marketChart ? marketChart.source : marketStatus === 'loading' ? 'Loading Yahoo data' : 'Yahoo unavailable · indicative data'}
                  </span>
                  {marketStatus !== 'live' && <button type="button" className="chp-v2-feed-btn" onClick={onOpenPricing}>Get primary feed</button>}
                </span>
                <span className="chp-v2-ohlc">
                  {hasChartData ? (
                    <>
                      <span><i>O</i>{fmt(active.o, activeInst.decimals)}</span>
                      <span><i>H</i>{fmt(active.h, activeInst.decimals)}</span>
                      <span><i>L</i>{fmt(active.l, activeInst.decimals)}</span>
                      <span><i>C</i>{fmt(active.c, activeInst.decimals)}</span>
                      <span className={delta >= 0 ? 'is-up' : 'is-dn'}>
                        {delta >= 0 ? '+' : '−'}{fmt(Math.abs(delta), activeInst.decimals)} ({deltaPct >= 0 ? '+' : '−'}{Math.abs(deltaPct).toFixed(2)}%)
                      </span>
                    </>
                  ) : <span>O — &nbsp; H — &nbsp; L — &nbsp; C —</span>}
                </span>
              </div>

              {showQuotes && (
                <div className="chp-v2-order-row">
                  <button type="button" className="chp-v2-qbox is-sell" onClick={onOpenAuth}>
                    <strong>{selectedMarketQuote ? fmt(activeInst.last, activeInst.decimals) : '—'}</strong>
                    <span>Sell</span>
                  </button>
                  <span className="chp-v2-spread">0.00</span>
                  <button type="button" className="chp-v2-qbox is-buy" onClick={onOpenAuth}>
                    <strong>{selectedMarketQuote ? fmt(activeInst.last, activeInst.decimals) : '—'}</strong>
                    <span>Buy</span>
                  </button>
                </div>
              )}

              <div className="chp-v2-ind-tags">
                {showVol && (
                  <div className="chp-v2-ind-pill">
                    <span>Vol</span>
                    <strong style={{ color: lastUp ? '#12c49e' : '#ff5565' }}>{hasChartData ? activeInst.volLabel : '—'}</strong>
                    <button type="button" aria-label="Hide volume" onClick={() => setShowVol(false)}>×</button>
                  </div>
                )}
                <button
                  type="button"
                  className="chp-v2-collapse"
                  aria-label={showQuotes ? 'Collapse quote boxes' : 'Show quote boxes'}
                  title={showQuotes ? 'Collapse quote boxes' : 'Show quote boxes'}
                  onClick={() => setShowQuotes((q) => !q)}
                >
                  <ChevronDown size={12} style={{ transform: showQuotes ? 'rotate(180deg)' : 'none' }} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Vela native renderer uses Yahoo candles and its native indicator engine. */}
            {hasChartData ? (
              <VelaChartSurface
                symbol={activeInst.symbol}
                marketKey={marketKey}
                data={chartVelaCandles}
                interval={interval}
                range={range}
                chartType={chartType}
                indicators={indicators}
                layout={chartLayout}
                showVolume={showVol}
                showGrid={showGrid}
                zoomDelta={zoomDelta}
                onLayoutChange={onVelaLayoutChange}
                onWorkspaceChange={onVelaWorkspaceChange}
                onCrosshairTime={onVelaCrosshairTime}
                onIndicatorCatalogChange={onVelaIndicatorCatalog}
                onIndicatorsChange={onVelaIndicatorsChange}
              />
            ) : (
              <div className="chp-v2-empty-chart" role="status" aria-live="polite">
                <strong>{marketStatus === 'loading' ? 'Loading market candles' : 'Chart data unavailable'}</strong>
                <span>
                  {marketStatus === 'loading'
                    ? `Waiting for Yahoo Finance data for ${activeInst.symbol}.`
                    : `Yahoo Finance did not return candles for ${activeInst.symbol} at this interval.`}
                </span>
              </div>
            )}
            {/* Replay Floating Controls */}
            {replayOn && (
              <div className="chp-v2-replay-bar" role="toolbar" aria-label="Bar replay controls">
                <button
                  type="button"
                  className="chp-v2-icon-btn is-sm is-active"
                  aria-label={replayPlaying ? 'Pause replay' : 'Play replay'}
                  onClick={() => setReplayPlaying((p) => !p)}
                >
                  {replayPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className="chp-v2-icon-btn is-sm"
                  aria-label="Step forward one bar"
                  onClick={() => setReplayEnd((cur) => Math.min(allCandles.length, cur + 1))}
                >
                  <SkipForward size={14} aria-hidden="true" />
                </button>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, color: '#cbd4e5' }}>
                  Bar {replayEnd}/{allCandles.length}
                </span>
                <button
                  type="button"
                  className="chp-v2-icon-btn is-sm"
                  aria-label="Exit replay"
                  onClick={() => { setReplayOn(false); setReplayPlaying(false); setReplayEnd(allCandles.length) }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Floating white Ctrl-zoom hint matching reference */}
            {!replayOn && showZoomTip && (
              <div className="chp-v2-zoom-tip" role="status">
                <span>Hold <kbd>Ctrl</kbd> while zooming to keep chart position</span>
                <button type="button" aria-label="Dismiss zoom tip" onClick={() => setShowZoomTip(false)}>
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Bottom-right axis settings gear */}
            <button
              type="button"
              className="chp-v2-axis-gear"
              aria-label="Scale settings"
              title="Chart settings"
              onClick={() => setSidePanel('settings')}
            >
              <Settings size={14} aria-hidden="true" />
            </button>

            {/* Hover Chart Navigation HUD (matching TV) */}
            {!replayOn && !showZoomTip && (
              <div className="chp-v2-nav-hud" role="toolbar" aria-label="Chart navigation">
                <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Zoom out" title="Zoom out" onClick={() => setZoomDelta((z) => Math.max(-36, z - 12))}>
                  <ZoomOut size={14} aria-hidden="true" />
                </button>
                <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Zoom in" title="Zoom in" onClick={() => setZoomDelta((z) => Math.min(54, z + 12))}>
                  <ZoomIn size={14} aria-hidden="true" />
                </button>
                <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Reset chart zoom" title="Reset view" onClick={() => setZoomDelta(0)}>
                  <Home size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Bottom Timeframe Bar */}
          <div className="chp-v2-bottombar">
            <div className="chp-v2-ranges" role="tablist" aria-label="Chart range">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={range === r}
                  className={`chp-v2-range-btn ${range === r ? 'is-active' : ''}`}
                  onClick={() => { setRange(r); setZoomDelta(0) }}
                >
                  {r}
                </button>
              ))}
            </div>
            <span className="chp-v2-bb-spacer" />
            <span className="chp-v2-clock">{clock}</span>
            <button
              type="button"
              className={`chp-v2-trd ${trdMode === 'ADJ' ? 'is-active' : ''}`}
              title="Toggle dividend-adjusted prices"
              onClick={() => setTrdMode((m) => (m === 'TRD' ? 'ADJ' : 'TRD'))}
            >
              {trdMode}
            </button>
          </div>
        </section>

        {/* Right Contextual Drawer */}
        <aside className="chp-v2-side" aria-label="Sidebar panel">
          {sidePanel === 'watchlist' && (
            <>
              <div className="chp-v2-watch">
                <div className="chp-v2-watch-head">
                  {terminalMode ? (
                    <details className="chp-v2-watch-menu">
                      <summary>Watchlist <ChevronDown size={13} aria-hidden="true" /></summary>
                      <div className="chp-v2-popover">
                        {(['All', ...GROUPS] as const).map((group) => (
                          <button key={group} type="button" className="chp-v2-pop-item" onClick={(e) => {
                            setWatchGroup(group)
                            e.currentTarget.closest('details')?.removeAttribute('open')
                          }}>{group === 'All' ? 'All symbols' : group}</button>
                        ))}
                        <button type="button" className="chp-v2-pop-item" onClick={onOpenScreenerTable}>Stock screener table</button>
                      </div>
                    </details>
                  ) : <strong>Watchlist <ChevronDown size={13} aria-hidden="true" /></strong>}
                  <div style={{ display: 'inline-flex', gap: 2 }}>
                    <span className={`chp-v2-watch-source is-${watchQuoteStatus}`} aria-live="polite">
                      {watchQuoteStatus === 'loading'
                        ? 'Loading quotes'
                        : watchQuoteStatus === 'unavailable'
                          ? 'Quotes unavailable'
                          : watchQuoteStatus === 'partial'
                            ? `Yahoo · ${Object.keys(watchQuotes).length}/${watchRequests.length}`
                            : 'Yahoo Finance'}
                    </span>
                    <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Add symbol" onClick={openSymbolSearch}>
                      <Plus size={15} aria-hidden="true" />
                    </button>
                    <button type="button" className="chp-v2-icon-btn is-sm" aria-label={terminalMode ? 'Open stock screener table' : 'Expand watchlist'} title={terminalMode ? 'Stock screener table' : 'Expand watchlist'} onClick={() => terminalMode ? onOpenScreenerTable?.() : notify('Watchlist view expanded')}>
                      <Maximize2 size={13} aria-hidden="true" />
                    </button>
                    <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Watchlist settings" onClick={() => setSidePanel('settings')}>
                      <MoreHorizontal size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="chp-v2-watch-cols" aria-hidden="true">
                  <span>Symbol</span>
                  <span>Last</span>
                  <span>Chg</span>
                  <span>Chg%</span>
                </div>
                <div className="chp-v2-watch-scroll">
                  {(terminalMode ? GROUPS.filter((g) => watchGroup === 'All' || g === watchGroup) : GROUPS).map((grp) => {
                    const rows = instruments.filter((i) => i.group === grp)
                    const closed = Boolean(collapsedGroups[grp])
                    return (
                      <div key={grp}>
                        <button
                          type="button"
                          className="chp-v2-group-btn"
                          aria-expanded={!closed}
                          onClick={() => setCollapsedGroups((prev) => ({ ...prev, [grp]: !prev[grp] }))}
                        >
                          {closed ? <ChevronRight size={12} aria-hidden="true" /> : <ChevronDown size={12} aria-hidden="true" />}
                          <span>{grp}</span>
                        </button>
                        {!closed && rows.map((row) => {
                          const selectedQuote = row.symbol === symbol ? selectedMarketQuote ?? undefined : undefined
                          const quote = watchQuotes[row.symbol] ?? selectedQuote
                          const livePrice = quote?.price ?? null
                          const liveChange = quote?.price !== null && quote?.price !== undefined
                            && quote.previousClose !== null && quote.previousClose > 0
                            ? quote.price - quote.previousClose
                            : null
                          const livePercent = liveChange !== null && quote?.previousClose
                            ? (liveChange / quote.previousClose) * 100
                            : null
                          const up = liveChange !== null && liveChange >= 0
                          return (
                            <button
                              key={row.symbol}
                              type="button"
                              className={`chp-v2-watch-row ${row.symbol === symbol ? 'is-active' : ''}`}
                              onClick={() => selectSymbol(row.symbol)}
                            >
                              <MarketInstrumentLogo key={row.symbol} symbol={row.symbol} name={row.name} quoteType={row.group} size={terminalMode ? 'watch' : 'watch-compact'} />
                              <span className="chp-v2-w-sym">
                                {row.symbol}
                                <sup className={quote ? 'is-live' : watchQuoteStatus === 'loading' ? 'is-loading' : 'is-unavailable'}>
                                  {quote ? 'LIVE' : watchQuoteStatus === 'loading' ? '…' : 'N/A'}
                                </sup>
                              </span>
                              <span className="chp-v2-w-num">{livePrice === null ? '—' : fmt(livePrice, row.decimals)}</span>
                              <span className={`chp-v2-w-num chp-v2-w-chg ${liveChange === null ? '' : up ? 'chp-v2-up' : 'chp-v2-dn'}`}>
                                {liveChange === null ? '—' : `${up ? '+' : '−'}${fmt(Math.abs(liveChange), row.decimals)}`}
                              </span>
                              <span className={`chp-v2-w-num ${livePercent === null ? '' : up ? 'chp-v2-up' : 'chp-v2-dn'}`}>
                                {livePercent === null ? '—' : `${up ? '+' : '−'}${Math.abs(livePercent).toFixed(2)}%`}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="chp-v2-detail">
                <div className="chp-v2-d-head">
                  <MarketInstrumentLogo key={`detail-${activeInst.symbol}`} symbol={activeInst.symbol} name={activeInst.name} quoteType={activeInst.group} size="detail" />
                  <div className="chp-v2-d-id">
                    <strong>{activeInst.symbol}</strong>
                    <span>{activeInst.name}</span>
                  </div>
                  <div style={{ display: 'inline-flex', gap: 2 }}>
                    <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Notes" onClick={() => setSidePanel('news')}>
                      <SquarePen size={14} aria-hidden="true" />
                    </button>
                    <button type="button" className="chp-v2-icon-btn is-sm" aria-label="More options" onClick={() => setSidePanel('data')}>
                      <MoreHorizontal size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="chp-v2-d-chips">
                  <span className="chp-v2-status-pill">{activeInst.exchange}</span>
                  <span className="chp-v2-status-pill">
                    <i className={activeInst.status === 'open' ? 'chp-v2-status-dot' : 'chp-v2-status-dash'} aria-hidden="true" />
                    {activeInst.status === 'open' ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="chp-v2-d-price">
                  <strong>{profilePrice === null ? '—' : fmt(profilePrice, activeInst.decimals)}{profilePrice !== null && <small>{activeInst.currency}</small>}</strong>
                  <span className={profileChange === null ? '' : profileChange >= 0 ? 'chp-v2-up' : 'chp-v2-dn'}>
                    {profileChange === null || profileChangePct === null
                      ? '—'
                      : `${profileChange >= 0 ? '+' : '−'}${fmt(Math.abs(profileChange), activeInst.decimals)} ${profileChangePct >= 0 ? '+' : '−'}${Math.abs(profileChangePct).toFixed(2)}%`}
                  </span>
                </div>
                <div className="chp-v2-d-close-time">
                  {selectedMarketQuote?.marketTime
                    ? `Yahoo quote · ${new Date(selectedMarketQuote.marketTime * 1000).toLocaleString()}`
                    : watchQuoteStatus === 'loading' ? 'Loading live quote…' : 'Live quote unavailable'}
                </div>

                <div className="chp-v2-fact">
                  <div className="chp-v2-fact-head">
                    <strong>News</strong>
                    <span>· yesterday</span>
                  </div>
                  <p>{activeInst.fact}</p>
                  <button type="button" className="chp-v2-fact-link" onClick={() => setSidePanel('news')}>
                    More events <ChevronRight size={13} aria-hidden="true" />
                  </button>
                </div>

                <h3>Key stats</h3>
                <dl className="chp-v2-stats">
                  <div><dt>Volume</dt><dd>{selectedMarketQuote ? activeInst.volLabel : '—'}</dd></div>
                  <div><dt>Market cap</dt><dd>{activeInst.cap}</dd></div>
                  <div><dt>Dividend yield</dt><dd>{activeInst.divYield}</dd></div>
                  <div><dt>P/E ratio (TTM)</dt><dd>{activeInst.pe}</dd></div>
                  <div><dt>EPS (TTM)</dt><dd>{activeInst.eps}</dd></div>
                </dl>

                <h3>Performance</h3>
                <div className="chp-v2-perf">
                  {activeInst.perf.map((p) => (
                    <div key={p.label} className={`chp-v2-perf-cell ${p.value >= 0 ? 'is-up' : 'is-dn'}`}>
                      <strong>{p.value >= 0 ? '+' : '−'}{Math.abs(p.value).toFixed(2)}%</strong>
                      <span>{p.label}</span>
                    </div>
                  ))}
                </div>

                <h3>Technicals</h3>
                <TechnicalGauge score={activeInst.gaugeScore} rating={activeInst.rating} />

                <h3>Analyst target</h3>
                <div className="chp-v2-mini-card">
                  <strong className={activeInst.gaugeScore >= 0 ? 'chp-v2-up' : 'chp-v2-dn'}>{activeInst.rating}</strong>
                  <p>1-year consensus target: {activeInst.target}</p>
                </div>
              </div>
            </>
          )}

          {sidePanel === 'alerts' && (
            <>
              <div className="chp-v2-watch-head">
                <strong>Alerts ({alerts.length})</strong>
                <button type="button" className="chp-v2-icon-btn is-sm" aria-label="New alert" onClick={() => { setAlertPriceInput(String(activeInst.last)); setAlertModal(true) }}>
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
              <div className="chp-v2-panel-body">
                {alerts.map((al) => (
                  <div key={al.id} className="chp-v2-mini-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <strong>{al.symbol} @ {al.price}</strong>
                      <p>{al.note}</p>
                    </div>
                    <button
                      type="button"
                      className="chp-v2-icon-btn is-sm"
                      aria-label="Delete alert"
                      onClick={() => setAlerts((prev) => prev.filter((x) => x.id !== al.id))}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {sidePanel === 'news' && (
            <>
              <div className="chp-v2-watch-head"><strong>News · {activeInst.symbol}</strong></div>
              <div className="chp-v2-panel-body">
                <div className="chp-v2-mini-card">
                  <strong>{activeInst.name} closes {activeInst.pct >= 0 ? 'higher' : 'lower'} on active institutional volume</strong>
                  <p>{activeInst.fact}</p>
                </div>
                <div className="chp-v2-mini-card">
                  <strong>Macro desks weigh Treasury yields ahead of next week&apos;s data</strong>
                  <p>Rate volatility softened after afternoon auctions drew solid indirect participation.</p>
                </div>
                <div className="chp-v2-mini-card">
                  <strong>Options dealers highlight key {activeInst.symbol} expiration pin zones</strong>
                  <p>Open interest clustered cleanly near round strikes with modest front-end IV skew.</p>
                </div>
              </div>
            </>
          )}

          {sidePanel === 'calendar' && (
            <>
              <div className="chp-v2-watch-head"><strong>Upcoming events</strong></div>
              <div className="chp-v2-panel-body">
                <div className="chp-v2-mini-card"><strong>US CPI YoY · High</strong><p>Jan 14 · Forecast 2.4% · Prior 2.4%</p></div>
                <div className="chp-v2-mini-card"><strong>FOMC Rate Decision · High</strong><p>Jan 29 · Forecast 4.25% · Prior 4.25%</p></div>
                <div className="chp-v2-mini-card"><strong>{activeInst.symbol} Quarterly Report</strong><p>Estimated in 40 days · EPS consensus {activeInst.eps !== '—' ? activeInst.eps : 'N/A'}</p></div>
              </div>
            </>
          )}

          {sidePanel === 'data' && (
            <>
              <div className="chp-v2-watch-head"><strong>Data window</strong></div>
              <div className="chp-v2-panel-body">
                <dl className="chp-v2-stats">
                  <div><dt>Date</dt><dd>{active.label}</dd></div>
                  <div><dt>Open</dt><dd>{fmt(active.o, activeInst.decimals)}</dd></div>
                  <div><dt>High</dt><dd>{fmt(active.h, activeInst.decimals)}</dd></div>
                  <div><dt>Low</dt><dd>{fmt(active.l, activeInst.decimals)}</dd></div>
                  <div><dt>Close</dt><dd>{fmt(active.c, activeInst.decimals)}</dd></div>
                  <div><dt>Change</dt><dd className={delta >= 0 ? 'chp-v2-up' : 'chp-v2-dn'}>{deltaPct.toFixed(2)}%</dd></div>
                  <div><dt>Volume</dt><dd>{active.v.toFixed(2)} M</dd></div>
                </dl>
              </div>
            </>
          )}

          {sidePanel === 'settings' && (
            <>
              <div className="chp-v2-watch-head"><strong>Chart settings</strong></div>
              <div className="chp-v2-panel-body">
                {([
                  ['Show gridlines', showGrid, () => setShowGrid((v) => !v)],
                  ['Show volume histogram', showVol, () => setShowVol((v) => !v)],
                  ['Show Sell / Buy boxes', showQuotes, () => setShowQuotes((v) => !v)],
                ] as const).map(([label, val, toggle]) => (
                  <button key={label} type="button" className="chp-v2-pop-item" onClick={toggle}>
                    <span>{label}</span>
                    <span className={val ? 'chp-v2-up' : ''} style={{ fontWeight: 700, fontSize: 11.5 }}>{val ? 'ON' : 'OFF'}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </aside>

        {/* Far-right vertical panel rail */}
        <aside className="chp-v2-right-rail" aria-label="Sidebar panels">
          {SIDE_RAIL_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className={`chp-v2-icon-btn ${sidePanel === item.id ? 'is-active' : ''}`}
                aria-label={item.label}
                aria-pressed={sidePanel === item.id}
                title={item.label}
                onClick={() => setSidePanel(item.id)}
              >
                <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
              </button>
            )
          })}
          <div style={{ flex: 1 }} />
          <button type="button" className="chp-v2-icon-btn is-products" aria-label={terminalMode ? 'Stock screener table' : 'All tools'} title={terminalMode ? 'Stock screener table' : 'All tools'} onClick={() => terminalMode ? onOpenScreenerTable?.() : setSidePanel('watchlist')}>
            <LayoutGrid size={15} strokeWidth={2} aria-hidden="true" />
          </button>
          <button type="button" className="chp-v2-icon-btn" aria-label="Help" title="Help" onClick={() => notify('Use the Vela toolbar on the chart’s left edge to draw lines, shapes, and measurements')}>
            <HelpCircle size={17} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </aside>
      </div>

      {openMenu === 'indicators' && (
        <div className="chp-v2-indicator-backdrop" role="presentation" onClick={() => setOpenMenu(null)}>
          <section
            className="chp-v2-indicator-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chp-v2-indicator-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="chp-v2-indicator-modal-head">
              <h2 id="chp-v2-indicator-title">Indicators, metrics, and strategies</h2>
              <button type="button" className="chp-v2-icon-btn" aria-label="Close indicator library" onClick={() => setOpenMenu(null)}>
                <X size={19} aria-hidden="true" />
              </button>
            </header>

            <label className="chp-v2-indicator-search">
              <Search size={22} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search Vela indicators"
                autoFocus
                value={indicatorQuery}
                onChange={(event) => setIndicatorQuery(event.target.value)}
              />
            </label>

            <div className="chp-v2-indicator-library-body">
              <aside className="chp-v2-indicator-library-nav" aria-label="Indicator library sections">
                {INDICATOR_LIBRARY_GROUPS.map((group) => (
                  <div className="chp-v2-indicator-nav-group" key={group.title}>
                    <div className="chp-v2-indicator-nav-label">{group.title}</div>
                    {group.items.map((item) => {
                      const Icon = item.icon
                      return (
                        <button
                          type="button"
                          key={item.id}
                          className={`chp-v2-indicator-nav-item ${indicatorLibrarySection === item.id ? 'is-active' : ''}`}
                          aria-current={indicatorLibrarySection === item.id ? 'page' : undefined}
                          onClick={() => setIndicatorLibrarySection(item.id)}
                        >
                          <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                          <span>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>
                ))}
              </aside>

              <main className="chp-v2-indicator-library-main">
                <div className="chp-v2-indicator-tabs" role="tablist" aria-label="Library type">
                  {INDICATOR_LIBRARY_TABS.map((tab) => (
                    <button
                      type="button"
                      role="tab"
                      key={tab}
                      aria-selected={indicatorLibraryTab === tab}
                      className={`chp-v2-indicator-tab ${indicatorLibraryTab === tab ? 'is-active' : ''}`}
                      onClick={() => setIndicatorLibraryTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="chp-v2-indicator-results-head">
                  <span>{indicatorQuery.trim() ? 'SEARCH RESULTS' : indicatorLibraryTab === 'Indicators' ? 'SCRIPT NAME' : indicatorLibraryTab.toUpperCase()}</span>
                  <span>{indicatorLibraryItems.length ? `${indicatorLibraryItems.length} studies` : ''}</span>
                </div>

                <div className="chp-v2-indicator-results" role="group" aria-label="Vela native indicators">
                  {!indicatorCatalog.length ? (
                    <div className="chp-v2-indicator-empty" role="status">Loading Vela’s native indicator library…</div>
                  ) : indicatorLibraryItems.length ? indicatorLibraryItems.map((indicator) => {
                    const on = indicators.includes(indicator.type) || indicator.present
                    return (
                      <button
                        type="button"
                        key={indicator.type}
                        role="menuitemcheckbox"
                        aria-checked={on}
                        disabled={!indicator.supported}
                        title={!indicator.supported ? `${indicator.title} is not available for this instrument` : undefined}
                        className={`chp-v2-indicator-result ${on ? 'is-selected' : ''}`}
                        onClick={() => toggleIndicator(indicator.type)}
                      >
                        <span className="chp-v2-indicator-result-name">{indicator.title}</span>
                        {indicator.beta && <span className="chp-v2-indicator-tag">BETA</span>}
                        {on && <Check size={16} aria-hidden="true" />}
                      </button>
                    )
                  }) : (
                    <div className="chp-v2-indicator-empty" role="status">
                      {indicatorLibrarySection !== 'technicals' && !indicatorQuery.trim()
                        ? indicatorLibrarySection === 'my-scripts' ? 'Your saved scripts will appear here.'
                          : indicatorLibrarySection === 'purchased' ? 'Purchased scripts will appear here.'
                            : indicatorLibrarySection === 'fundamentals' ? 'No fundamental studies are available in this Vela catalog.'
                              : 'Community collections are not connected to the Vela native catalog yet.'
                        : indicatorLibraryTab === 'Strategies' ? 'Vela’s built-in library provides chart indicators; strategies are not available here.'
                          : `No ${indicatorLibraryTab.toLowerCase()} match this search.`}
                    </div>
                  )}
                </div>
              </main>
            </div>
          </section>
        </div>
      )}

      {/* Symbol Search Modal */}
      {symbolModal && (
        <div className="chp-v2-modal-bg is-symbol-picker" role="dialog" aria-modal="true" aria-label="Symbol search" onClick={() => setSymbolModal(false)}>
          <div className="chp-v2-symbol-picker" onClick={(e) => e.stopPropagation()}>
            <div className="chp-v2-symbol-search">
              <Search size={22} aria-hidden="true" />
              <input
                className="chp-v2-input"
                autoFocus
                placeholder="Search symbol or company"
                value={symbolQuery}
                onChange={(e) => setSymbolQuery(e.target.value)}
                aria-label="Search symbol or company"
              />
              {symbolQuery && <button type="button" className="chp-v2-symbol-clear" onClick={() => setSymbolQuery('')}>Clear</button>}
            </div>
            <div className="chp-v2-symbol-categories" role="tablist" aria-label="Instrument categories">
              {SYMBOL_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={symbolCategory === category}
                  className={`chp-v2-symbol-category ${symbolCategory === category ? 'is-active' : ''}`}
                  onClick={() => setSymbolCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="chp-v2-symbol-results">
              {searchStatus === 'idle' && watchQuoteStatus === 'loading' && !displayedSearchResults.length ? (
                <div className="chp-v2-symbol-empty">
                  <span className="chp-v2-search-spinner" aria-hidden="true" />
                  <strong>Loading live symbols</strong>
                  <span>Waiting for Yahoo Finance quotes…</span>
                </div>
              ) : searchStatus === 'idle' && !displayedSearchResults.length && watchQuoteStatus === 'unavailable' ? (
                <div className="chp-v2-symbol-empty" role="status">
                  <Search size={20} aria-hidden="true" />
                  <strong>Live symbols are unavailable</strong>
                  <span>Search for a symbol to request it directly from Yahoo Finance.</span>
                </div>
              ) : searchStatus === 'loading' ? (
                <div className="chp-v2-symbol-empty" role="status">
                  <span className="chp-v2-search-spinner" aria-hidden="true" />
                  <strong>Searching Yahoo Finance</strong>
                  <span>Looking up live instruments…</span>
                </div>
              ) : searchStatus === 'unavailable' ? (
                <div className="chp-v2-symbol-empty" role="status">
                  <Search size={20} aria-hidden="true" />
                  <strong>Search is unavailable</strong>
                  <span>Yahoo Finance could not return results. Try again in a moment.</span>
                </div>
              ) : displayedSearchResults.length ? displayedSearchResults.map((item, index) => {
                const quote = watchQuotes[item.symbol]
                const itemName = item.shortName || item.longName || item.symbol
                const itemCategory = item.typeDisplay || symbolCategoryFor(item) || item.quoteType || 'Instrument'
                const itemPrice = item.regularMarketPrice ?? quote?.price ?? null
                const liveChange = item.regularMarketChangePercent
                  ?? (quote?.price != null && quote.previousClose != null && quote.previousClose > 0
                    ? (quote.price - quote.previousClose) / quote.previousClose * 100
                    : null)
                return (
                  <button
                    key={`${item.symbol}-${item.exchange || index}`}
                    type="button"
                    className={`chp-v2-symbol-result ${item.symbol === symbol ? 'is-selected' : ''}`}
                    onClick={() => selectSearchResult(item)}
                  >
                    <MarketInstrumentLogo symbol={item.symbol} name={itemName} quoteType={itemCategory} size="search" className="chp-v2-symbol-result-icon" />
                    <span className="chp-v2-symbol-result-copy">
                      <strong>{item.symbol}</strong>
                      <span>{itemName}<small>{itemCategory.toUpperCase()}</small></span>
                    </span>
                    <span className="chp-v2-symbol-result-market">
                      <strong>{item.exchangeDisplay || item.exchange || '—'}</strong>
                      <span>{itemPrice == null ? '—' : fmt(itemPrice, 2)}</span>
                      {liveChange !== null && <small className={liveChange >= 0 ? 'chp-v2-up' : 'chp-v2-dn'}>{liveChange >= 0 ? '+' : '−'}{Math.abs(liveChange).toFixed(2)}%</small>}
                    </span>
                    <ChevronRight size={15} className="chp-v2-symbol-result-arrow" aria-hidden="true" />
                  </button>
                )
              }) : (
                <div className="chp-v2-symbol-empty">
                  <Search size={20} aria-hidden="true" />
                  <strong>{searchStatus === 'idle' ? 'No live symbols found' : 'No Yahoo results found'}</strong>
                  <span>Try another symbol or choose a different category.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Alert Modal */}
      {alertModal && (
        <div className="chp-v2-modal-bg" role="dialog" aria-modal="true" aria-label="Create price alert" onClick={() => setAlertModal(false)}>
          <div className="chp-v2-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: 15 }}>Create alert on {activeInst.symbol}</strong>
              <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Close" onClick={() => setAlertModal(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={addAlertSubmit} style={{ display: 'grid', gap: 10 }}>
              <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
                <span style={{ color: '#8a94a8' }}>Target price ({activeInst.currency})</span>
                <input className="chp-v2-input" type="number" step="any" required value={alertPriceInput} onChange={(e) => setAlertPriceInput(e.target.value)} />
              </label>
              <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
                <span style={{ color: '#8a94a8' }}>Message</span>
                <input className="chp-v2-input" value={alertNoteInput} onChange={(e) => setAlertNoteInput(e.target.value)} />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="chp-v2-trade-btn" onClick={() => setAlertModal(false)}>Cancel</button>
                <button type="submit" className="chp-v2-upgrade-btn">Create alert</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {shareIdeaModal && (
        <div className="chp-v2-modal-bg" role="dialog" aria-modal="true" aria-labelledby="chp-v2-share-title" onClick={() => setShareIdeaModal(false)}>
          <section className="chp-v2-modal chp-v2-share-modal" onClick={(event) => event.stopPropagation()}>
            <div className="chp-v2-share-heading">
              <div>
                <span className="chp-v2-share-eyebrow">SHARE A MARKET IDEA</span>
                <h2 id="chp-v2-share-title">Write your thesis</h2>
                <p>Your idea includes a link back to this chart.</p>
              </div>
              <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Close" onClick={() => setShareIdeaModal(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="chp-v2-share-context">
              <strong>{symbol}</strong>
              <span>{selectedInst.name}</span>
              <span className="chp-v2-share-context-divider" aria-hidden="true">·</span>
              <span>{interval} chart</span>
              <span className="chp-v2-share-context-price">{fmt(activeInst.last, activeInst.decimals)} {activeInst.currency}</span>
            </div>
            <form className="chp-v2-share-form" onSubmit={submitShareIdea}>
              <label>
                <span>Title</span>
                <input
                  className="chp-v2-input"
                  value={shareIdeaTitle}
                  maxLength={100}
                  required
                  onChange={(event) => setShareIdeaTitle(event.target.value)}
                  placeholder="What’s your market idea?"
                />
              </label>
              <fieldset className="chp-v2-share-direction">
                <legend>Bias</legend>
                {(['Long', 'Short'] as const).map((direction) => (
                  <button
                    key={direction}
                    type="button"
                    aria-pressed={shareIdeaDirection === direction}
                    className={shareIdeaDirection === direction ? `is-active ${direction.toLowerCase()}` : ''}
                    onClick={() => setShareIdeaDirection(direction)}
                  >
                    {direction}
                  </button>
                ))}
              </fieldset>
              <label>
                <span>Why are you watching it?</span>
                <textarea
                  className="chp-v2-input chp-v2-share-textarea"
                  value={shareIdeaText}
                  maxLength={1200}
                  required
                  onChange={(event) => setShareIdeaText(event.target.value)}
                  placeholder="Describe the setup, levels, or conditions that would change your view…"
                  rows={5}
                />
                <small>{shareIdeaText.length}/1200</small>
              </label>
              <div className="chp-v2-share-actions">
                <button type="button" className="chp-v2-trade-btn" onClick={() => setShareIdeaModal(false)}>Cancel</button>
                <button type="submit" className="chp-v2-upgrade-btn">Share idea</button>
              </div>
              <p className="chp-v2-share-note">Opens your device’s share sheet, or copies the idea and chart link.</p>
            </form>
          </section>
        </div>
      )}

      {tradeModal && (
        <div className="chp-v2-modal-bg" role="dialog" aria-modal="true" aria-labelledby="chp-v2-trade-title" onClick={() => setTradeModal(false)}>
          <section className="chp-v2-modal chp-v2-trade-modal" onClick={(event) => event.stopPropagation()}>
            <div className="chp-v2-share-heading">
              <div>
                <span className="chp-v2-share-eyebrow">TRADE {symbol}</span>
                <h2 id="chp-v2-trade-title">Choose how to trade</h2>
                <p>Practice with virtual funds or continue with a broker.</p>
              </div>
              <button type="button" className="chp-v2-icon-btn is-sm" aria-label="Close" onClick={() => setTradeModal(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="chp-v2-trade-options">
              <button
                type="button"
                className="chp-v2-trade-option"
                onClick={() => {
                  setTradeModal(false)
                  if (onNavigate) onNavigate('#/trading')
                  else window.location.hash = '#/trading'
                }}
              >
                <span className="chp-v2-trade-option-icon is-paper"><CandlestickChart size={19} aria-hidden="true" /></span>
                <span className="chp-v2-trade-option-copy">
                  <strong>Paper trading</strong>
                  <small>Practice orders risk-free with virtual funds.</small>
                </span>
                <ChevronRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="chp-v2-trade-option"
                onClick={() => {
                  setTradeModal(false)
                  if (onNavigate) onNavigate('#/brokers')
                  else window.location.hash = '#/brokers'
                }}
              >
                <span className="chp-v2-trade-option-icon"><Plus size={19} aria-hidden="true" /></span>
                <span className="chp-v2-trade-option-copy">
                  <strong>Connect a broker</strong>
                  <small>Explore supported brokers and account options.</small>
                </span>
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
            <button type="button" className="chp-v2-trade-modal-cancel" onClick={() => setTradeModal(false)}>Cancel</button>
          </section>
        </div>
      )}

      {toast && <div className="chp-v2-toast" role="status">{toast}</div>}
    </div>
  )
}
