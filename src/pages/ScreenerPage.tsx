import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  LayoutGrid,
  Minus,
  Search,
  X,
} from 'lucide-react'
import {
  SCREENER_PRESETS,
  SCREENER_STOCKS,
  type AnalystRating,
  type ScreenerPresetId,
  type ScreenerStock,
} from '../data/terminalData'
import heroEarthImg from '../assets/hero-earth.jpg'
import './screenerHeatmap.css'
import './morePages.css'

type ViewTab = 'overview' | 'performance' | 'valuation' | 'profitability' | 'technicals' | 'dividends'
type IndexFilter = 'ALL' | 'SPX' | 'NDX' | 'DOW'
type RatingFilter = 'ALL' | AnalystRating

type ColumnDef = {
  key: keyof ScreenerStock
  label: string
  sub?: string
  align?: 'left' | 'right'
  render: (s: ScreenerStock) => React.ReactNode
}

function fmtSignedPct(v: number | null) {
  if (v === null) return <span className="scr-muted">—</span>
  const cls = v > 0 ? 'is-up' : v < 0 ? 'is-dn' : 'scr-muted'
  const sign = v > 0 ? '+' : v < 0 ? '−' : ''
  return <span className={cls}>{sign}{Math.abs(v).toFixed(2)}%</span>
}

function fmtCap(b: number) {
  if (b >= 1000) return `${(b / 1000).toFixed(2)} T`
  return `${b.toFixed(0)} B`
}

function fmtNum(v: number | null, suffix = '', decimals = 2) {
  if (v === null) return <span className="scr-muted">—</span>
  return <span>{v.toFixed(decimals)}{suffix}</span>
}

function RatingBadge({ rating }: { rating: AnalystRating }) {
  if (rating === 'Strong buy') {
    return (
      <span className="scr-rating is-strong-buy">
        <ArrowUp size={12} strokeWidth={2.5} aria-hidden="true" />
        <ArrowUp size={12} strokeWidth={2.5} className="scr-rating-dup" aria-hidden="true" />
        <span>Strong buy</span>
      </span>
    )
  }
  if (rating === 'Buy') {
    return (
      <span className="scr-rating is-buy">
        <ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />
        <span>Buy</span>
      </span>
    )
  }
  if (rating === 'Sell') {
    return (
      <span className="scr-rating is-sell">
        <ArrowDown size={12} strokeWidth={2.4} aria-hidden="true" />
        <span>Sell</span>
      </span>
    )
  }
  return (
    <span className="scr-rating is-neutral">
      <Minus size={12} strokeWidth={2.2} aria-hidden="true" />
      <span>Neutral</span>
    </span>
  )
}

const VIEW_TABS: { id: ViewTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'performance', label: 'Performance' },
  { id: 'valuation', label: 'Valuation' },
  { id: 'profitability', label: 'Profitability' },
  { id: 'technicals', label: 'Technicals' },
  { id: 'dividends', label: 'Dividends' },
]

const COLUMNS_BY_VIEW: Record<ViewTab, ColumnDef[]> = {
  overview: [
    { key: 'price', label: 'Price', render: (s) => <span>${s.price.toFixed(2)}</span> },
    { key: 'chg1d', label: 'Chg %', render: (s) => fmtSignedPct(s.chg1d) },
    { key: 'volumeM', label: 'Vol', render: (s) => <span>{s.volumeM.toFixed(2)} M</span> },
    { key: 'relVol', label: 'Rel vol', render: (s) => <span>{s.relVol.toFixed(2)}</span> },
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => <span>{fmtCap(s.mktCapB)}</span> },
    { key: 'pe', label: 'P/E', render: (s) => fmtNum(s.pe) },
    { key: 'eps', label: 'EPS dil', sub: 'TTM', render: (s) => (s.eps === null ? <span className="scr-muted">—</span> : <span>${s.eps.toFixed(2)}</span>) },
    { key: 'epsGrowth', label: 'EPS growth', sub: 'YoY', render: (s) => fmtSignedPct(s.epsGrowth) },
    { key: 'divYield', label: 'Div yield', sub: 'TTM', render: (s) => <span>{s.divYield.toFixed(2)}%</span> },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-sector-cell">{s.sector}</span> },
    { key: 'analystRating', label: 'Analyst rating', align: 'left', render: (s) => <RatingBadge rating={s.analystRating} /> },
  ],
  performance: [
    { key: 'price', label: 'Price', render: (s) => <span>${s.price.toFixed(2)}</span> },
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
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => <span>{fmtCap(s.mktCapB)}</span> },
    { key: 'price', label: 'Price', render: (s) => <span>${s.price.toFixed(2)}</span> },
    { key: 'pe', label: 'P/E', sub: 'TTM', render: (s) => fmtNum(s.pe) },
    { key: 'pb', label: 'P/B', render: (s) => fmtNum(s.pb) },
    { key: 'ps', label: 'P/S', render: (s) => fmtNum(s.ps) },
    { key: 'targetPrice', label: 'Avg target', render: (s) => <span>${s.targetPrice.toFixed(0)}</span> },
    { key: 'analystRating', label: 'Upside', render: (s) => fmtSignedPct(((s.targetPrice - s.price) / s.price) * 100) },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-sector-cell">{s.sector}</span> },
  ],
  profitability: [
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => <span>{fmtCap(s.mktCapB)}</span> },
    { key: 'grossMargin', label: 'Gross margin', render: (s) => fmtNum(s.grossMargin, '%', 1) },
    { key: 'netMargin', label: 'Net margin', render: (s) => fmtNum(s.netMargin, '%', 1) },
    { key: 'roe', label: 'ROE', render: (s) => fmtNum(s.roe, '%', 1) },
    { key: 'eps', label: 'EPS dil', render: (s) => (s.eps === null ? <span className="scr-muted">—</span> : <span>${s.eps.toFixed(2)}</span>) },
    { key: 'epsGrowth', label: 'EPS growth', render: (s) => fmtSignedPct(s.epsGrowth) },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-sector-cell">{s.sector}</span> },
  ],
  technicals: [
    { key: 'price', label: 'Price', render: (s) => <span>${s.price.toFixed(2)}</span> },
    { key: 'chg1d', label: 'Chg %', render: (s) => fmtSignedPct(s.chg1d) },
    {
      key: 'rsi14',
      label: 'RSI (14)',
      render: (s) => (
        <span className={s.rsi14 >= 65 ? 'is-dn' : s.rsi14 <= 40 ? 'is-up' : ''}>
          {s.rsi14.toFixed(1)}
        </span>
      ),
    },
    { key: 'beta', label: 'Beta (1Y)', render: (s) => <span>{s.beta.toFixed(2)}</span> },
    { key: 'relVol', label: 'Rel vol', render: (s) => <span>{s.relVol.toFixed(2)}</span> },
    { key: 'high52wDist', label: 'vs 52W High', render: (s) => fmtSignedPct(s.high52wDist) },
    { key: 'analystRating', label: 'Rating', align: 'left', render: (s) => <RatingBadge rating={s.analystRating} /> },
  ],
  dividends: [
    { key: 'price', label: 'Price', render: (s) => <span>${s.price.toFixed(2)}</span> },
    { key: 'divYield', label: 'Div yield', sub: 'TTM', render: (s) => <span>{s.divYield.toFixed(2)}%</span> },
    { key: 'pe', label: 'P/E', render: (s) => fmtNum(s.pe) },
    { key: 'netMargin', label: 'Net margin', render: (s) => fmtNum(s.netMargin, '%', 1) },
    { key: 'mktCapB', label: 'Mkt cap', render: (s) => <span>{fmtCap(s.mktCapB)}</span> },
    { key: 'sector', label: 'Sector', align: 'left', render: (s) => <span className="scr-sector-cell">{s.sector}</span> },
  ],
}

export function ScreenerPage({
  onOpenHeatmap,
  onOpenChart,
}: {
  onOpenHeatmap: () => void
  onOpenChart: (symbol: string) => void
}) {
  const [preset, setPreset] = useState<ScreenerPresetId>('all')
  const [view, setView] = useState<ViewTab>('overview')
  const [query, setQuery] = useState('')
  const [indexFilter, setIndexFilter] = useState<IndexFilter>('ALL')
  const [sectorFilter, setSectorFilter] = useState<string>('ALL')
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('ALL')
  const [sortKey, setSortKey] = useState<keyof ScreenerStock>('mktCapB')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const sectors = useMemo(
    () => Array.from(new Set(SCREENER_STOCKS.map((s) => s.sector))).sort(),
    [],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = SCREENER_STOCKS.filter((s) => {
      if (q && !s.symbol.toLowerCase().includes(q) && !s.name.toLowerCase().includes(q) && !s.sector.toLowerCase().includes(q)) {
        return false
      }
      if (indexFilter !== 'ALL' && !s.indexTags.includes(indexFilter)) return false
      if (sectorFilter !== 'ALL' && s.sector !== sectorFilter) return false
      if (ratingFilter !== 'ALL' && s.analystRating !== ratingFilter) return false

      switch (preset) {
        case 'most-cap':
          return s.mktCapB >= 500
        case 'high-growth':
          return (s.sector.includes('tech') || s.sector.includes('Technology')) && (s.epsGrowth ?? 0) >= 20
        case 'strong-buy':
          return s.analystRating === 'Strong buy'
        case 'dividends':
          return s.divYield >= 1.5
        case 'undervalued':
          return s.pe !== null && s.pe <= 20 && (s.netMargin ?? 0) > 10
        case 'high-vol':
          return s.relVol >= 1.05
        default:
          return true
      }
    })

    const mult = sortDir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av === null && bv === null) return 0
      if (av === null) return 1
      if (bv === null) return -1
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mult
      return String(av).localeCompare(String(bv)) * mult
    })
  }, [query, indexFilter, sectorFilter, ratingFilter, preset, sortKey, sortDir])

  const columns = COLUMNS_BY_VIEW[view]
  const activePresetLabel = SCREENER_PRESETS.find((p) => p.id === preset)?.label ?? 'All stocks'
  const hasFilters = Boolean(query.trim()) || indexFilter !== 'ALL' || sectorFilter !== 'ALL' || ratingFilter !== 'ALL' || preset !== 'all'

  function handleSort(key: keyof ScreenerStock) {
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

  return (
    <main id="main-content" className="scr-page lp-page" style={{ paddingTop: 0 }}>
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <span>Stock Screener · {filtered.length} equities</span>
          </div>
          <h1>{activePresetLabel}.</h1>
          <p className="lp-hero-sub">Filter US equities by valuation, profitability, dividends, technical ratings, and momentum.</p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={onOpenHeatmap}>
              <LayoutGrid size={15} aria-hidden="true" />
              <span>Open Bubble Heatmap</span>
            </button>
          </div>
        </div>
      </section>

      <div className="tv-container" style={{ paddingTop: 34 }}>

        {/* Presets pill strip */}
        <div className="scr-presets" role="tablist" aria-label="Screener presets">
          {SCREENER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={preset === p.id}
              className={preset === p.id ? 'is-active' : ''}
              onClick={() => setPreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Filter bar */}
        <div className="scr-filters">
          <div className="scr-search">
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter symbol, company, sector…"
              aria-label="Filter stocks"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear filter">
                <X size={13} />
              </button>
            )}
          </div>

          <label className="scr-select">
            <select
              aria-label="Index universe"
              value={indexFilter}
              onChange={(e) => setIndexFilter(e.target.value as IndexFilter)}
            >
              <option value="ALL">US Market (All)</option>
              <option value="SPX">S&amp;P 500</option>
              <option value="NDX">Nasdaq 100</option>
              <option value="DOW">Dow 30</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          <label className="scr-select">
            <select
              aria-label="Sector filter"
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
            >
              <option value="ALL">All sectors</option>
              {sectors.map((sec) => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          <label className="scr-select">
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
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          {hasFilters && (
            <button type="button" className="scr-reset-btn" onClick={resetAll}>
              Reset
            </button>
          )}
        </div>

        {/* Column preset tabs */}
        <div className="scr-view-bar">
          <div className="scr-view-tabs" role="tablist" aria-label="Column presets">
            {VIEW_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={view === t.id}
                className={view === t.id ? 'is-active' : ''}
                onClick={() => setView(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="scr-count">{filtered.length} {filtered.length === 1 ? 'stock' : 'stocks'}</span>
        </div>

        {/* Sortable Table */}
        <div className="scr-table-wrap">
          <table className="scr-table">
            <thead>
              <tr>
                <th className="scr-sticky-col is-left">
                  <button type="button" onClick={() => handleSort('symbol')}>
                    <span>Symbol</span>
                    {sortKey === 'symbol' ? (
                      sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                    ) : (
                      <ArrowUpDown size={12} className="scr-sort-idle" />
                    )}
                  </button>
                </th>
                {columns.map((col) => (
                  <th key={`${view}-${col.key}-${col.label}`} className={col.align === 'left' ? 'is-left' : 'is-right'}>
                    <button type="button" onClick={() => handleSort(col.key)}>
                      <span className="scr-th-text">
                        <span>{col.label}</span>
                        {col.sub && <small>{col.sub}</small>}
                      </span>
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="scr-sort-idle" />
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="scr-empty">
                    No equities match the active filters.{' '}
                    <button type="button" onClick={resetAll}>Clear filters</button>
                  </td>
                </tr>
              ) : (
                filtered.map((stock) => (
                  <tr key={stock.symbol} onClick={() => onOpenChart(stock.symbol)}>
                    <td className="scr-sticky-col is-left">
                      <div className="scr-sym-cell">
                        <span className="scr-sym-badge" style={{ background: stock.badgeBg }}>
                          {stock.badge}
                        </span>
                        <span className="scr-sym-meta">
                          <strong>{stock.symbol}</strong>
                          <small>{stock.name}</small>
                        </span>
                        <span className="scr-exch-pill">{stock.exchange}</span>
                      </div>
                    </td>
                    {columns.map((col) => (
                      <td
                        key={`${stock.symbol}-${col.key}-${col.label}`}
                        className={col.align === 'left' ? 'is-left' : 'is-right scr-num'}
                      >
                        {col.render(stock)}
                      </td>
                    ))}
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
