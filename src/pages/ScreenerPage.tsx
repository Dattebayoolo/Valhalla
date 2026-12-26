import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ChevronsUp,
  Expand,
  ExternalLink,
  Minus,
  MoreHorizontal,
  Plus,
  Redo2,
  RotateCw,
  Search,
  Settings,
  Sparkles,
  Table2,
  Undo2,
  X,
} from 'lucide-react'
import { FlagCircle } from '../components/FlagCircle'
import { StockLogo } from '../components/StockLogo'
import { fetchMarketQuotes, fetchSecCompany, type MarketQuote, type SecCompanyData } from '../services/marketApi'
import {
  SCREENER_PRESETS,
  SCREENER_STOCKS,
  type AnalystRating,
  type ScreenerPresetId,
  type ScreenerStock,
} from '../data/terminalData'
import './screenerRef.css'

type ViewTab = 'overview' | 'performance' | 'valuation' | 'profitability' | 'technicals' | 'dividends' | 'extended' | 'forecasts' | 'income'
type PresetId = ScreenerPresetId | 'net-income' | 'cash' | 'new-high' | 'capital' | 'small-cap'
type IndexFilter = 'ALL' | 'SPX' | 'NDX' | 'DOW'
type RatingFilter = 'ALL' | AnalystRating

type LiveMetrics = {
  price: number | null
  chg1d: number | null
  chg1w: number | null
  chg1m: number | null
  chg3m: number | null
  chgYtd: number | null
  chg1y: number | null
  volumeM: number | null
  relVol: number | null
  mktCapB: number | null
  pe: number | null
  pb: number | null
  ps: number | null
  eps: number | null
  epsGrowth: number | null
  divYield: number | null
  roe: number | null
  grossMargin: number | null
  netMargin: number | null
  rsi14: number | null
  beta: number | null
  analystRating: AnalystRating | null
  targetPrice: number | null
  high52wDist: number | null
  latestRevenue: number | null
  latestNetIncome: number | null
  totalAssets: number | null
  cashAndEquivalents: number | null
  operatingCashFlow: number | null
}
type LiveScreenerStock = Omit<ScreenerStock, keyof LiveMetrics> & LiveMetrics

type ColumnDef = {
  key: keyof LiveScreenerStock
  label: string
  sub?: string
  align?: 'left' | 'right'
  render: (s: LiveScreenerStock) => React.ReactNode
}

function fmtSignedPct(v: number | null) {
  if (v === null) return <span className="scr-ref-muted">—</span>
  const cls = v > 0 ? 'scr-ref-up' : v < 0 ? 'scr-ref-dn' : 'scr-ref-muted'
  const sign = v > 0 ? '+' : v < 0 ? '−' : ''
  return <span className={cls}>{sign}{Math.abs(v).toFixed(2)}%</span>
}

function fmtCapWithUnit(b: number | null) {
  if (b === null) return <span className="scr-ref-muted">—</span>
  if (b >= 1000) {
    return (
      <>
        {(b / 1000).toFixed(2).replace(/0$/, '').replace(/\.$/, '')} T<span className="scr-ref-unit">USD</span>
      </>
    )
  }
  return (
    <>
      {b.toFixed(0)}<span className="scr-ref-unit">B USD</span>
    </>
  )
}

function fmtNum(v: number | null, suffix = '', decimals = 2) {
  if (v === null) return <span className="scr-ref-muted">—</span>
  return <span>{v.toFixed(decimals)}{suffix}</span>
}

function RatingBadge({ rating }: { rating: AnalystRating | null }) {
  if (rating === null) return <span className="scr-ref-muted">—</span>
  if (rating === 'Strong buy') {
    return (
      <span className="scr-ref-rating is-strong-buy">
        <ChevronsUp size={14} strokeWidth={2.4} aria-hidden="true" />
        <span>Strong buy</span>
      </span>
    )
  }
  if (rating === 'Buy') {
    return (
      <span className="scr-ref-rating is-buy">
        <ChevronUp size={14} strokeWidth={2.5} aria-hidden="true" />
        <span>Buy</span>
      </span>
    )
  }
  if (rating === 'Sell') {
    return (
      <span className="scr-ref-rating is-sell">
        <ArrowDown size={13} strokeWidth={2.4} aria-hidden="true" />
        <span>Sell</span>
      </span>
    )
  }
  return (
    <span className="scr-ref-rating is-neutral">
      <Minus size={13} strokeWidth={2.2} aria-hidden="true" />
      <span>Neutral</span>
    </span>
  )
}

function fmtMoney(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return <span className="scr-ref-muted">—</span>
  return <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(value)}</span>
}

function latestSecValue(company: SecCompanyData | undefined, metric: string) {
  return company?.financials
    .filter((fact) => fact.metric === metric)
    .sort((left, right) => right.periodEnd.localeCompare(left.periodEnd))[0]?.value ?? null
}

const VIEW_TABS: { id: ViewTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'performance', label: 'Performance' },
  { id: 'technicals', label: 'Technicals' },
  { id: 'extended', label: 'Extended hours' },
  { id: 'forecasts', label: 'Forecasts' },
  { id: 'valuation', label: 'Valuation' },
  { id: 'dividends', label: 'Dividends' },
  { id: 'profitability', label: 'Profitability' },
  { id: 'income', label: 'Income statement' },
]

const PRIMARY_PRESETS: { id: PresetId; label: string; short?: string }[] = [
  { id: 'all', label: 'All stocks' },
  { id: 'most-cap', label: 'Most capitalized' },
  { id: 'net-income', label: 'Highest net income' },
  { id: 'cash', label: 'Highest cash' },
  { id: 'new-high', label: 'Close to new-high and undervalued', short: 'Close to new-high and undervalu...' },
  { id: 'high-growth', label: 'Healthy growth technology stocks' },
  { id: 'capital', label: 'High capital efficiency stocks' },
  { id: 'small-cap', label: 'Strong performance small caps' },
]

const COLUMNS_BY_VIEW: Record<ViewTab, ColumnDef[]> = {
  extended: [
    { key: 'price', label: 'Last price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'chg1d', label: 'Regular session', render: (s) => fmtSignedPct(s.chg1d) },
    { key: 'volumeM', label: 'Volume', render: (s) => fmtNum(s.volumeM, ' M') },
  ],
  forecasts: [
    { key: 'price', label: 'Price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'targetPrice', label: 'Avg target', render: (s) => fmtNum(s.targetPrice, ' USD') },
    { key: 'analystRating', label: 'Upside', render: () => fmtSignedPct(null) },
    { key: 'analystRating', label: 'Analyst rating', align: 'left', render: (s) => <RatingBadge rating={s.analystRating} /> },
  ],
  income: [
    { key: 'latestRevenue', label: 'Latest revenue', render: (s) => fmtMoney(s.latestRevenue) },
    { key: 'latestNetIncome', label: 'Latest net income', render: (s) => fmtMoney(s.latestNetIncome) },
    { key: 'eps', label: 'Diluted EPS', render: (s) => fmtNum(s.eps, ' USD') },
    { key: 'totalAssets', label: 'Total assets', render: (s) => fmtMoney(s.totalAssets) },
    { key: 'operatingCashFlow', label: 'Operating cash flow', render: (s) => fmtMoney(s.operatingCashFlow) },
  ],
  overview: [
    { key: 'price', label: 'Price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'chg1d', label: 'Chg %', render: (s) => fmtSignedPct(s.chg1d) },
    { key: 'volumeM', label: 'Vol', render: (s) => fmtNum(s.volumeM, ' M') },
    { key: 'relVol', label: 'Rel vol', render: (s) => fmtNum(s.relVol) },
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => fmtCapWithUnit(s.mktCapB) },
    { key: 'pe', label: 'P/E', render: (s) => fmtNum(s.pe) },
    {
      key: 'eps',
      label: 'EPS dil',
      sub: 'TTM',
      render: (s) => (s.eps === null ? <span className="scr-ref-muted">—</span> : <>{s.eps.toFixed(2)}<span className="scr-ref-unit">USD</span></>),
    },
    { key: 'epsGrowth', label: 'EPS dil growth', sub: 'TTM YoY', render: (s) => fmtSignedPct(s.epsGrowth) },
    { key: 'divYield', label: 'Div yield %', sub: 'TTM', render: (s) => fmtNum(s.divYield, '%') },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-ref-sector">{s.sector}</span> },
    { key: 'analystRating', label: 'Analyst rating', align: 'left', render: (s) => <RatingBadge rating={s.analystRating} /> },
  ],
  performance: [
    { key: 'price', label: 'Price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'chg1d', label: '1D %', render: (s) => fmtSignedPct(s.chg1d) },
    { key: 'chg1w', label: '1W %', render: (s) => fmtSignedPct(s.chg1w) },
    { key: 'chg1m', label: '1M %', render: (s) => fmtSignedPct(s.chg1m) },
    { key: 'chg3m', label: '3M %', render: (s) => fmtSignedPct(s.chg3m) },
    { key: 'chgYtd', label: 'YTD %', render: (s) => fmtSignedPct(s.chgYtd) },
    { key: 'chg1y', label: '1Y %', render: (s) => fmtSignedPct(s.chg1y) },
    { key: 'high52wDist', label: 'vs 52W High', render: (s) => fmtSignedPct(s.high52wDist) },
    { key: 'analystRating', label: 'Analyst rating', align: 'left', render: (s) => <RatingBadge rating={s.analystRating} /> },
  ],
  valuation: [
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => fmtCapWithUnit(s.mktCapB) },
    { key: 'price', label: 'Price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'pe', label: 'P/E', sub: 'TTM', render: (s) => fmtNum(s.pe) },
    { key: 'pb', label: 'P/B', render: (s) => fmtNum(s.pb) },
    { key: 'ps', label: 'P/S', render: (s) => fmtNum(s.ps) },
    { key: 'targetPrice', label: 'Avg target', render: (s) => fmtNum(s.targetPrice, ' USD', 0) },
    { key: 'analystRating', label: 'Upside', render: () => fmtSignedPct(null) },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-ref-sector">{s.sector}</span> },
  ],
  profitability: [
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => fmtCapWithUnit(s.mktCapB) },
    { key: 'grossMargin', label: 'Gross margin', render: (s) => fmtNum(s.grossMargin, '%', 1) },
    { key: 'netMargin', label: 'Net margin', render: (s) => fmtNum(s.netMargin, '%', 1) },
    { key: 'roe', label: 'ROE', render: (s) => fmtNum(s.roe, '%', 1) },
    { key: 'eps', label: 'EPS dil', render: (s) => (s.eps === null ? <span className="scr-ref-muted">—</span> : <>{s.eps.toFixed(2)}<span className="scr-ref-unit">USD</span></>) },
    { key: 'epsGrowth', label: 'EPS growth', render: (s) => fmtSignedPct(s.epsGrowth) },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-ref-sector">{s.sector}</span> },
  ],
  technicals: [
    { key: 'price', label: 'Price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'chg1d', label: 'Chg %', render: (s) => fmtSignedPct(s.chg1d) },
    { key: 'rsi14', label: 'RSI (14)', render: (s) => fmtNum(s.rsi14, '', 1) },
    { key: 'beta', label: 'Beta (1Y)', render: (s) => fmtNum(s.beta) },
    { key: 'relVol', label: 'Rel vol', render: (s) => fmtNum(s.relVol) },
    { key: 'high52wDist', label: 'vs 52W High', render: (s) => fmtSignedPct(s.high52wDist) },
    { key: 'analystRating', label: 'Rating', align: 'left', render: (s) => <RatingBadge rating={s.analystRating} /> },
  ],
  dividends: [
    { key: 'price', label: 'Price', render: (s) => fmtNum(s.price, ' USD') },
    { key: 'divYield', label: 'Div yield %', sub: 'TTM', render: (s) => fmtNum(s.divYield, '%') },
    { key: 'pe', label: 'P/E', render: (s) => fmtNum(s.pe) },
    { key: 'netMargin', label: 'Net margin', render: (s) => fmtNum(s.netMargin, '%', 1) },
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => fmtCapWithUnit(s.mktCapB) },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-ref-sector">{s.sector}</span> },
  ],
}

export function ScreenerPage({
  onOpenHeatmap,
  onOpenChart,
  onOpenInstrument,
}: {
  onOpenHeatmap: () => void
  onOpenChart: (symbol: string) => void
  onOpenInstrument: (symbol: string) => void
}) {
  const [preset, setPreset] = useState<PresetId>('all')
  const [view, setView] = useState<ViewTab>('overview')
  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showColumns, setShowColumns] = useState(false)
  const [hiddenColumns, setHiddenColumns] = useState<Set<keyof LiveScreenerStock>>(new Set())
  const searchRef = useRef<HTMLInputElement>(null)
  const [indexFilter, setIndexFilter] = useState<IndexFilter>('ALL')
  const [sectorFilter, setSectorFilter] = useState<string>('ALL')
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('ALL')
  const [sortKey, setSortKey] = useState<keyof LiveScreenerStock>('symbol')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [refreshTick, setRefreshTick] = useState(180)
  const [spinning, setSpinning] = useState(false)
  const [quoteRefresh, setQuoteRefresh] = useState(0)
  const [quoteStatus, setQuoteStatus] = useState<'loading' | 'live' | 'unavailable'>('loading')
  const [quotesBySymbol, setQuotesBySymbol] = useState<Record<string, MarketQuote>>({})
  const [secBySymbol, setSecBySymbol] = useState<Record<string, SecCompanyData>>({})
  const secRequested = useRef(new Set<string>())

  useEffect(() => {
    const t = window.setInterval(() => {
      setRefreshTick((n) => {
        if (n <= 1) {
          setQuoteRefresh((refresh) => refresh + 1)
          return 180
        }
        return n - 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setQuoteStatus('loading')
    const firstLoad = window.setTimeout(() => {
      fetchMarketQuotes(SCREENER_STOCKS.map((stock) => stock.symbol), controller.signal)
        .then((quotes) => {
          setQuotesBySymbol(Object.fromEntries(quotes.map((quote) => [quote.symbol, quote])))
          setQuoteStatus(quotes.length ? 'live' : 'unavailable')
        })
        .catch(() => {
          if (!controller.signal.aborted) setQuoteStatus('unavailable')
        })
    }, 0)
    return () => {
      controller.abort()
      window.clearTimeout(firstLoad)
    }
  }, [quoteRefresh])

  useEffect(() => {
    if (view !== 'income') return
    const controller = new AbortController()
    const batch = SCREENER_STOCKS.slice(0, 12).filter((stock) => !secRequested.current.has(stock.symbol))
    for (const stock of batch) secRequested.current.add(stock.symbol)
    Promise.all(batch.map(async (stock) => {
      try {
        return await fetchSecCompany(stock.symbol, controller.signal)
      } catch {
        secRequested.current.delete(stock.symbol)
        return null
      }
    })).then((companies) => {
      if (controller.signal.aborted) return
      setSecBySymbol((current) => ({
        ...current,
        ...Object.fromEntries(companies.filter((company): company is SecCompanyData => company !== null).map((company) => [company.symbol, company])),
      }))
    })
    return () => controller.abort()
  }, [view])

  useEffect(() => {
    if (showSearch) searchRef.current?.focus()
  }, [showSearch])

  const sectors = useMemo(
    () => Array.from(new Set(SCREENER_STOCKS.map((s) => s.sector))).sort(),
    [],
  )

  const liveStocks = useMemo(() => SCREENER_STOCKS.map((stock) => {
    const quote = quotesBySymbol[stock.symbol]
    const price = quote?.price ?? null
    const chg1d = quote?.price != null && quote.previousClose !== null && quote.previousClose > 0
      ? ((quote.price - quote.previousClose) / quote.previousClose) * 100
      : null
    const secCompany = secBySymbol[stock.symbol]
    const liveStock: LiveScreenerStock = {
      ...stock,
      price,
      chg1d,
      volumeM: quote?.volume != null ? quote.volume / 1_000_000 : null,
      chg1w: null,
      chg1m: null,
      chg3m: null,
      chgYtd: null,
      chg1y: null,
      relVol: null,
      mktCapB: null,
      pe: null,
      pb: null,
      ps: null,
      eps: latestSecValue(secCompany, 'Diluted EPS'),
      epsGrowth: null,
      divYield: null,
      roe: null,
      grossMargin: null,
      netMargin: null,
      rsi14: null,
      beta: null,
      analystRating: null,
      targetPrice: null,
      high52wDist: null,
      latestRevenue: latestSecValue(secCompany, 'Revenue'),
      latestNetIncome: latestSecValue(secCompany, 'Net income'),
      totalAssets: latestSecValue(secCompany, 'Total assets'),
      cashAndEquivalents: latestSecValue(secCompany, 'Cash and equivalents'),
      operatingCashFlow: latestSecValue(secCompany, 'Operating cash flow'),
    }
    return liveStock
  }), [quotesBySymbol, secBySymbol])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = liveStocks.filter((s) => {
      if (q && !s.symbol.toLowerCase().includes(q) && !s.name.toLowerCase().includes(q) && !s.sector.toLowerCase().includes(q)) {
        return false
      }
      if (indexFilter !== 'ALL' && !s.indexTags.includes(indexFilter)) return false
      if (sectorFilter !== 'ALL' && s.sector !== sectorFilter) return false
      if (ratingFilter !== 'ALL' && s.analystRating !== ratingFilter) return false

      switch (preset) {
        case 'most-cap':
          return false
        case 'net-income':
          return false
        case 'cash':
          return false
        case 'new-high':
          return false
        case 'capital':
          return false
        case 'small-cap':
          return false
        case 'high-growth':
          return false
        case 'strong-buy':
          return false
        case 'dividends':
          return false
        case 'undervalued':
          return false
        case 'high-vol':
          return false
        default:
          return true
      }
    })

    const mult = sortDir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av == null && bv == null) return 0
      if (av == null) return 1
      if (bv == null) return -1
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mult
      return String(av).localeCompare(String(bv)) * mult
    })
  }, [liveStocks, query, indexFilter, sectorFilter, ratingFilter, preset, sortKey, sortDir])

  const columns = COLUMNS_BY_VIEW[view].filter((col) => !hiddenColumns.has(col.key))
  const activePresetLabel = PRIMARY_PRESETS.find((p) => p.id === preset)?.label ?? SCREENER_PRESETS.find((p) => p.id === preset)?.label ?? 'All stocks'
  const hasFilters = Boolean(query.trim()) || indexFilter !== 'ALL' || sectorFilter !== 'ALL' || ratingFilter !== 'ALL' || preset !== 'all'

  function handleSort(key: keyof LiveScreenerStock) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'symbol' || key === 'sector' ? 'asc' : 'desc')
    }
  }

  function resetAll() {
    setPreset('all')
    setQuery('')
    setIndexFilter('ALL')
    setSectorFilter('ALL')
    setRatingFilter('ALL')
  }

  function triggerRefresh() {
    setSpinning(true)
    setRefreshTick(180)
    setQuoteRefresh((refresh) => refresh + 1)
    window.setTimeout(() => setSpinning(false), 620)
  }

  return (
    <main id="main-content" className="scr-ref product-terminal">
      <div className="scr-ref-inner">
        {/* Row 1: Stock Screener breadcrumb & title */}
        <h1 className="scr-ref-page-title">Stock Screener</h1>
        <p className={`scr-ref-data-status is-${quoteStatus}`} aria-live="polite">
          {quoteStatus === 'loading'
            ? 'Loading Yahoo Finance quotes…'
            : quoteStatus === 'live'
              ? `Yahoo Finance quotes connected · ${Object.keys(quotesBySymbol).length} symbols live · unsupported metrics are blank`
              : 'Yahoo Finance unavailable · quote fields are blank until live data returns'}
        </p>

        <div className="scr-ref-title-row">
          <details className="scr-ref-title-menu">
            <summary className="scr-ref-title-btn">
              <h2>{activePresetLabel}</h2>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className="scr-ref-menu">
              {[...PRIMARY_PRESETS, ...SCREENER_PRESETS.filter((p) => !PRIMARY_PRESETS.some((q) => q.id === p.id))].map((p) => (
                <button key={p.id} type="button" onClick={(e) => {
                  setPreset(p.id)
                  e.currentTarget.closest('details')?.removeAttribute('open')
                }}>{p.label}</button>
              ))}
            </div>
          </details>
          <div className="scr-ref-title-actions">
            <button type="button" className="scr-ref-icon-btn" disabled aria-label="Undo">
              <Undo2 size={16} aria-hidden="true" />
            </button>
            <button type="button" className="scr-ref-icon-btn" disabled aria-label="Redo">
              <Redo2 size={16} aria-hidden="true" />
            </button>
            <button type="button" className="scr-ref-icon-btn is-framed" aria-label="Screener settings" onClick={() => setShowFilters((f) => !f)}>
              <Settings size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Row 2: Solid-white active / hairline inactive preset chips */}
        <div className="scr-ref-presets" role="tablist" aria-label="Screener presets">
          {PRIMARY_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={preset === p.id}
              className={`scr-ref-preset ${preset === p.id ? 'is-active' : ''}`}
              onClick={() => setPreset(p.id)}
            >
              <span className={p.short ? 'scr-ref-preset-short' : undefined}>{p.short ?? p.label}</span>
            </button>
          ))}
          <details className="scr-ref-more">
            <summary className="scr-ref-preset">More <ChevronDown size={14} /></summary>
            <div className="scr-ref-menu">
              {SCREENER_PRESETS.filter((p) => !PRIMARY_PRESETS.some((q) => q.id === p.id)).map((p) => (
                <button key={p.id} type="button" onClick={(e) => { setPreset(p.id); e.currentTarget.closest('details')?.removeAttribute('open') }}>{p.label}</button>
              ))}
            </div>
          </details>
        </div>

        {/* Row 3: AI / US / Sector / + Add filter toolbar */}
        <div className="scr-ref-filters">
          <button
            type="button"
            className="scr-ref-ai-btn"
            onClick={() => { setPreset('strong-buy'); setShowFilters(true) }}
            title="Highlight Strong buy candidates"
          >
            <Sparkles size={13} style={{ color: '#a5b4fc' }} aria-hidden="true" />
            <span>AI</span>
          </button>

          <label className="scr-ref-dd">
            <FlagCircle code="US" size={22} />
            <select
              aria-label="Market universe"
              value={indexFilter}
              onChange={(e) => setIndexFilter(e.target.value as IndexFilter)}
            >
              <option value="ALL">US</option>
              <option value="SPX">US · S&amp;P 500</option>
              <option value="NDX">US · Nasdaq 100</option>
              <option value="DOW">US · Dow 30</option>
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>

          <label className="scr-ref-dd">
            <select
              aria-label="Sector filter"
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
            >
              <option value="ALL">Watchlist</option>
              {sectors.map((sec) => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>

          <span className="scr-ref-vdiv" aria-hidden="true" />

          <button
            type="button"
            className={`scr-ref-add-btn ${showFilters ? 'is-active' : ''}`}
            onClick={() => setShowFilters((f) => !f)}
          >
            <Plus size={14} aria-hidden="true" />
            <span>Add filter</span>
          </button>

          {(showFilters || showSearch) && (
            <>
              <div className="scr-ref-inline-search">
                <Search size={13} style={{ color: '#8c8c96' }} aria-hidden="true" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Symbol or company..."
                  aria-label="Filter symbol or company"
                />
                {(query || showSearch) && (
                  <button type="button" style={{ border: 0, background: 'none', color: '#8c8c96', cursor: 'pointer', display: 'grid' }} onClick={() => { setQuery(''); setShowSearch(false) }} aria-label="Clear search">
                    <X size={13} />
                  </button>
                )}
              </div>

              <label className="scr-ref-dd">
                <select
                  aria-label="Analyst rating filter"
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value as RatingFilter)}
                >
                  <option value="ALL">All ratings</option>
                  <option value="Strong buy">Strong buy</option>
                  <option value="Buy">Buy</option>
                  <option value="Neutral">Neutral</option>
                  <option value="Sell">Sell</option>
                </select>
                <ChevronDown size={13} aria-hidden="true" />
              </label>
            </>
          )}

          {hasFilters && (
            <button type="button" className="scr-ref-add-btn" style={{ borderColor: 'transparent', color: '#7ea8ff' }} onClick={resetAll}>
              Reset
            </button>
          )}

          <button type="button" className="scr-ref-icon-btn" aria-label="Open in Bubble Heatmap" title="Open Bubble Heatmap" onClick={onOpenHeatmap}>
            <MoreHorizontal size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Row 4: Table mode / Column view tabs / Refresh countdown / Maximize */}
        <div className="scr-ref-viewbar">
          <div className="scr-ref-viewbar-left">
            <details className="scr-ref-title-menu">
              <summary className="scr-ref-mode-btn">
                <Table2 size={15} aria-hidden="true" />
                <span>Table</span>
                <ChevronDown size={12} aria-hidden="true" />
              </summary>
              <div className="scr-ref-menu">
                <button type="button" onClick={(e) => e.currentTarget.closest('details')?.removeAttribute('open')}>Table</button>
                <button type="button" onClick={onOpenHeatmap}>Bubble heatmap</button>
              </div>
            </details>
            <span className="scr-ref-vdiv" aria-hidden="true" />
            <div className="scr-ref-tabs" role="tablist" aria-label="Column presets">
              {VIEW_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={view === t.id}
                  className={`scr-ref-tab ${view === t.id ? 'is-active' : ''}`}
                  onClick={() => setView(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="scr-ref-viewbar-right">
            <div className="scr-ref-refresh-wrap" style={{ overflow: 'visible' }}>
              <span className="scr-ref-refresh-badge">{Math.ceil(refreshTick / 60)}m</span>
              <button type="button" className="scr-ref-refresh-btn" aria-label="Refresh screener" onClick={triggerRefresh}>
                <RotateCw size={14} className={spinning ? 'scr-ref-spin' : ''} aria-hidden="true" />
                <ChevronDown size={11} aria-hidden="true" />
              </button>
            </div>
            <button type="button" className="scr-ref-icon-btn is-framed" aria-label="Fullscreen" title="Fullscreen" onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}>
              <Expand size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Dense Terminal Data Table */}
        <div className="scr-ref-table-wrap">
          <table className="scr-ref-table">
            <thead>
              <tr>
                <th className="scr-ref-sticky is-left">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button type="button" aria-label="Search symbols" onClick={() => { setShowSearch(true); searchRef.current?.focus() }}>
                      <Search size={21} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => handleSort('symbol')}>
                      <span className="scr-ref-th-stack">
                        <span>Symbol</span>
                        <small>{filtered.length}</small>
                      </span>
                      {sortKey === 'symbol' && (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                    </button>
                  </div>
                </th>
                {columns.map((col) => {
                  const isSorted = sortKey === col.key
                  return (
                    <th
                      key={`${view}-${col.key}-${col.label}`}
                      className={`${col.align === 'left' ? 'is-left' : 'is-right'} ${isSorted ? 'is-sorted' : ''}`}
                    >
                      <button type="button" onClick={() => handleSort(col.key)}>
                        {isSorted && (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                        <span className="scr-ref-th-stack">
                          <span>{col.label}</span>
                          {col.sub && <small>{col.sub}</small>}
                        </span>
                      </button>
                    </th>
                  )
                })}
                <th className="scr-ref-plus-col">
                  <button type="button" aria-label="Choose columns" onClick={() => setShowColumns((v) => !v)}><Plus size={22} aria-hidden="true" /></button>
                  {showColumns && <div className="scr-ref-column-menu">
                    <strong>Columns</strong>
                    {COLUMNS_BY_VIEW[view].map((col) => <label key={col.label}>
                      <input type="checkbox" checked={!hiddenColumns.has(col.key)} onChange={() => setHiddenColumns((prev) => {
                        const next = new Set(prev)
                        if (next.has(col.key)) next.delete(col.key)
                        else next.add(col.key)
                        return next
                      })} /> {col.label}
                    </label>)}
                    <button type="button" onClick={() => { setHiddenColumns(new Set()); setShowColumns(false) }}>Reset and close</button>
                  </div>}
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} style={{ textAlign: 'center', padding: 40, color: '#9696a0' }}>
                    {preset === 'cash' ? 'Cash balance data is unavailable for this stock list.' : 'No equities match the active filters.'}{' '}
                    <button type="button" style={{ border: 0, background: 'none', color: '#7ea8ff', fontWeight: 600, cursor: 'pointer' }} onClick={resetAll}>
                      Clear filters
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((stock) => (
                  <tr key={stock.symbol} onClick={() => onOpenInstrument(stock.symbol)}>
                    <td className="scr-ref-sticky is-left">
                      <div className="scr-ref-sym-cell">
                        <StockLogo stock={stock} />
                        <span className="scr-ref-ticker-pill">{stock.symbol}</span>
                        <span className="scr-ref-name">{stock.name}</span>
                        <span className={`scr-ref-delay ${quotesBySymbol[stock.symbol] ? 'is-live' : ''}`} aria-label={quotesBySymbol[stock.symbol] ? 'Live Yahoo quote' : 'Quote unavailable'}>
                          {quotesBySymbol[stock.symbol] ? 'LIVE' : '—'}
                        </span>
                      </div>
                    </td>
                    {columns.map((col) => (
                      <td
                        key={`${stock.symbol}-${col.key}-${col.label}`}
                        className={col.align === 'left' ? 'is-left' : 'is-right'}
                      >
                        {col.render(stock)}
                      </td>
                    ))}
                    <td className="scr-ref-plus-col">
                      <button
                        type="button"
                        className="scr-ref-chart-open"
                        aria-label={`Open ${stock.symbol} chart`}
                        title={`Open ${stock.symbol} chart`}
                        onClick={(event) => {
                          event.stopPropagation()
                          onOpenChart(stock.symbol)
                        }}
                      >
                        <ExternalLink size={15} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
