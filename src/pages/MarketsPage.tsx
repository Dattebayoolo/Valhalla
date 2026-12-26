import { useEffect, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ProductPageHeader } from '../components/ProductPageHeader'
import { MainSummaryChart } from '../components/Charts'
import { MacroSeriesExplorer } from '../components/MacroSeriesExplorer'
import { fetchMarketChart, fetchMarketQuotes, type MarketChart, type MarketQuote } from '../services/marketApi'
import {
  CRYPTO_TRENDS,
  ENERGY_FUTURES,
  FX_CROSS_ROWS,
  MAJOR_INDICES,
  METALS_FUTURES,
  STOCK_GAINERS,
  STOCK_LOSERS,
  type Timeframe,
} from '../data/marketData'
import { SCREENER_STOCKS } from '../data/terminalData'
import { ETF_ROWS } from '../data/navbarPagesData'
import './navbarPages.css'
import './morePages.css'

const MARKET_SECTIONS = [
  { id: 'indices', label: 'Indices' },
  { id: 'stocks', label: 'US stocks' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'bonds', label: 'Bonds' },
  { id: 'etfs', label: 'ETFs' },
  { id: 'economy', label: 'Economy' },
] as const

type MarketSectionId = (typeof MARKET_SECTIONS)[number]['id']

const TIMEFRAME_REQUEST: Record<Timeframe, { range: string; interval: string }> = {
  '1D': { range: '1d', interval: '5m' },
  '1M': { range: '1mo', interval: '1d' },
  '3M': { range: '3mo', interval: '1d' },
  '1Y': { range: '1y', interval: '1d' },
  '5Y': { range: '5y', interval: '1wk' },
  All: { range: 'max', interval: '1mo' },
}

function quoteChangePct(quote?: MarketQuote) {
  if (!quote || quote.price == null || quote.previousClose == null || quote.previousClose === 0) return null
  return (quote.price - quote.previousClose) / quote.previousClose * 100
}

function formatPrice(value: number | null | undefined, currency?: string | null) {
  if (value == null || !Number.isFinite(value)) return '—'
  const digits = value >= 100 ? 2 : value >= 1 ? 3 : 5
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: digits }).format(value)
  return currency ? `${formatted} ${currency}` : formatted
}

function formatChange(value: number | null) {
  if (value == null || !Number.isFinite(value)) return '—'
  return `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(2)}%`
}

function quoteTone(value: number | null) {
  return value == null ? '' : value >= 0 ? 'nv-up' : 'nv-dn'
}

const SECTION_HERO: Record<MarketSectionId, { eyebrow: string; title: string; sub: string; ctaLabel: string; ctaHref: string }> = {
  indices: {
    eyebrow: 'Global markets · Benchmarks',
    title: 'Indices',
    sub: 'Track major equity indices, sovereign yields, commodities, currencies, and digital assets inside one calm obsidian workspace.',
    ctaLabel: 'Open Supercharts',
    ctaHref: '#/chart',
  },
  stocks: {
    eyebrow: 'Equities · United States',
    title: 'US stocks',
    sub: 'Monitor mega-cap leaders, daily gainers and losers, valuation multiples, and sector breadth in real time.',
    ctaLabel: 'Stock screener',
    ctaHref: '#/screener',
  },
  crypto: {
    eyebrow: 'Digital assets · 24/7',
    title: 'Crypto markets',
    sub: 'Follow spot liquidity, momentum leaders, and macro dominance across major coins and perpetual benchmarks.',
    ctaLabel: 'Open Supercharts',
    ctaHref: '#/chart',
  },
  futures: {
    eyebrow: 'Commodities · Energy & Metals',
    title: 'Futures and commodities',
    sub: 'Compare front-month energy contracts, precious metals, and industrial bellwethers across global venues.',
    ctaLabel: 'Open Supercharts',
    ctaHref: '#/chart',
  },
  forex: {
    eyebrow: 'Foreign exchange · 24/5',
    title: 'Forex and currencies',
    sub: 'Measure major G10 momentum across daily to annual horizons with direct access to the full FX cross matrix.',
    ctaLabel: 'FX Cross Rates',
    ctaHref: '#/forex-cross-rates',
  },
  bonds: {
    eyebrow: 'Fixed income · Rates & Credit',
    title: 'Bonds and yields',
    sub: 'Inspect benchmark sovereign maturities and investment-grade corporate notes alongside basis-point daily shifts.',
    ctaLabel: 'Yield Curves',
    ctaHref: '#/yield-curves',
  },
  etfs: {
    eyebrow: 'Exchange-traded funds',
    title: 'ETFs',
    sub: 'Compare assets under management, expense ratios, dividend yields, and daily performance across flagship funds.',
    ctaLabel: 'Stock heatmap',
    ctaHref: '#/heatmap',
  },
  economy: {
    eyebrow: 'Macroeconomics · Global',
    title: 'World economy',
    sub: 'Benchmark GDP growth, inflation trends, central bank policy rates, and labor conditions across major economies.',
    ctaLabel: 'Inflation Map',
    ctaHref: '#/inflation-map',
  },
}

export function MarketsPage({
  initialSection = 'indices',
  world = false,
  onNavigate,
}: {
  initialSection?: MarketSectionId
  world?: boolean
  onNavigate: (hash: string) => void
}) {
  const [section, setSection] = useState<MarketSectionId>(initialSection)
  const [idxCode, setIdxCode] = useState(MAJOR_INDICES[0].code)
  const [tf, setTf] = useState<Timeframe>('1D')
  const [quotesBySymbol, setQuotesBySymbol] = useState<Record<string, MarketQuote>>({})
  const [quotesLoading, setQuotesLoading] = useState(false)
  const [quotesUnavailable, setQuotesUnavailable] = useState(false)
  const [activeChart, setActiveChart] = useState<MarketChart | null>(null)
  const [chartLoading, setChartLoading] = useState(false)

  useEffect(() => {
    setSection(initialSection)
  }, [initialSection])

  const activeIdx = MAJOR_INDICES.find((m) => m.code === idxCode) ?? MAJOR_INDICES[0]
  const hero = SECTION_HERO[section]

  const sectionSymbols = useMemo(() => {
    switch (section) {
      case 'indices': return MAJOR_INDICES.map((item) => item.code)
      case 'stocks': return [...new Set([...SCREENER_STOCKS.map((item) => item.symbol), ...STOCK_GAINERS.map((item) => item.symbol), ...STOCK_LOSERS.map((item) => item.symbol)])]
      case 'crypto': return CRYPTO_TRENDS.map((item) => item.symbol)
      case 'futures': return [...ENERGY_FUTURES, ...METALS_FUTURES].map((item) => item.symbol)
      case 'forex': return FX_CROSS_ROWS.map((item) => item.pair.replace(/\s*\/\s*/g, ''))
      case 'bonds': return ['US05Y', 'US10Y', 'US30Y']
      case 'etfs': return ETF_ROWS.map((item) => item.symbol)
      case 'economy': return []
    }
  }, [section])

  useEffect(() => {
    if (sectionSymbols.length === 0) return
    const controller = new AbortController()
    setQuotesLoading(true)
    setQuotesUnavailable(false)
    fetchMarketQuotes(sectionSymbols, controller.signal)
      .then((quotes) => {
        setQuotesBySymbol(Object.fromEntries(quotes.map((quote) => [quote.symbol, quote])))
        setQuotesUnavailable(quotes.length === 0)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setQuotesBySymbol({})
          setQuotesUnavailable(true)
        }
      })
      .finally(() => { if (!controller.signal.aborted) setQuotesLoading(false) })
    return () => controller.abort()
  }, [sectionSymbols])

  useEffect(() => {
    if (section !== 'indices') return
    const controller = new AbortController()
    const request = TIMEFRAME_REQUEST[tf]
    setChartLoading(true)
    setActiveChart(null)
    fetchMarketChart(activeIdx.code, request.range, request.interval, controller.signal)
      .then(setActiveChart)
      .catch(() => { if (!controller.signal.aborted) setActiveChart(null) })
      .finally(() => { if (!controller.signal.aborted) setChartLoading(false) })
    return () => controller.abort()
  }, [activeIdx.code, section, tf])

  const activeQuote = quotesBySymbol[activeIdx.code]
  const activeChange = quoteChangePct(activeQuote)
  const activeValues = activeChart?.candles.flatMap((candle) => candle.close == null ? [] : [candle.close]) ?? []
  const activeTimes = activeChart?.candles.flatMap((candle) => candle.close == null ? [] : [new Date(candle.time * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })]) ?? []
  const stockUniverse = useMemo(() => {
    const bySymbol = new Map(SCREENER_STOCKS.map((stock) => [stock.symbol, { symbol: stock.symbol, name: stock.name }]))
    for (const stock of [...STOCK_GAINERS, ...STOCK_LOSERS]) bySymbol.set(stock.symbol, { symbol: stock.symbol, name: stock.name })
    return [...bySymbol.values()]
  }, [])
  const liveStockMoves = useMemo(() => stockUniverse.flatMap((stock) => {
    const quote = quotesBySymbol[stock.symbol]
    const change = quoteChangePct(quote)
    return quote?.price != null && change != null ? [{ ...stock, quote, change }] : []
  }), [stockUniverse, quotesBySymbol])
  const liveGainers = useMemo(() => [...liveStockMoves].filter((item) => item.change > 0).sort((a, b) => b.change - a.change).slice(0, 5), [liveStockMoves])
  const liveLosers = useMemo(() => [...liveStockMoves].filter((item) => item.change < 0).sort((a, b) => a.change - b.change).slice(0, 5), [liveStockMoves])

  return (
    <main id="main-content" className="lp-page product-terminal market-terminal">
      <ProductPageHeader title={world ? 'Markets' : hero.title}>
        <div className="tv-pill-tabs" role="tablist" aria-label="Market asset class">
          {MARKET_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={section === s.id}
              className={section === s.id ? 'is-active' : ''}
              onClick={() => {
                setSection(s.id)
                onNavigate(`#/markets/${s.id}`)
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={() => onNavigate(hero.ctaHref)}>
              {hero.ctaLabel} <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => onNavigate('#/heatmap')}>
              Market heatmap
            </button>
          </div>
      </ProductPageHeader>

      <section className="lp-section">
        <div className="lp-wrap">
          {section !== 'economy' && <p className="lp-section-sub" role="status" style={{ margin: '0 0 18px' }}>
            {quotesLoading ? 'Loading live Yahoo Finance quotes…' : quotesUnavailable ? 'Live market data is unavailable right now.' : `Live market data · ${Object.keys(quotesBySymbol).length} Yahoo Finance quotes`}
          </p>}
          {section === 'indices' && (
            <section aria-label="Major indices">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Major indices</h2>
                  <p className="lp-section-sub">Select a benchmark card or table row to update the chart below.</p>
                </div>
              </div>

              <div className="lp-mk-strip">
                {MAJOR_INDICES.slice(0, 4).map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    className={`lp-mk-chip ${m.code === idxCode ? 'is-active' : ''}`}
                    onClick={() => setIdxCode(m.code)}
                  >
                    <span className="nv-sym-dot" style={{ background: m.badgeBg, width: 36, height: 36 }}>
                      {m.badge}
                    </span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>{m.name}</div>
                      <div style={{ fontSize: 12.5, display: 'flex', gap: 8, marginTop: 2 }}>
                        <span className="nv-mono">{formatPrice(quotesBySymbol[m.code]?.price, quotesBySymbol[m.code]?.currency)}</span>
                        <span className={`nv-mono ${quoteTone(quoteChangePct(quotesBySymbol[m.code]))}`}>{formatChange(quoteChangePct(quotesBySymbol[m.code]))}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="lp-card" style={{ padding: 24, marginBottom: 24 }}>
                <div className="nv-toolbar" style={{ marginBottom: 14 }}>
                  <div>
                    <strong style={{ fontSize: 18, color: '#fff' }}>{activeIdx.name} ({activeIdx.code})</strong>
                    <span className={`nv-mono ${quoteTone(activeChange)}`} style={{ marginLeft: 12, fontSize: 15 }}>
                      {formatPrice(activeQuote?.price, activeQuote?.currency)} · {formatChange(activeChange)}
                    </span>
                  </div>
                  <div className="tv-pill-tabs xs">
                    {(['1D', '1M', '3M', '1Y', '5Y', 'All'] as Timeframe[]).map((t) => (
                      <button key={t} type="button" className={tf === t ? 'is-active' : ''} onClick={() => setTf(t)}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                {chartLoading ? <div className="lp-muted" style={{ minHeight: 286, display: 'grid', placeItems: 'center' }}>Loading Yahoo Finance history…</div> : activeValues.length > 1 ? <MainSummaryChart values={activeValues} times={activeTimes} positive={activeChange == null || activeChange >= 0} code={activeIdx.code} theme="dark" /> : <div className="lp-muted" style={{ minHeight: 286, display: 'grid', placeItems: 'center' }}>Yahoo Finance history is unavailable for this index.</div>}
              </div>

              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Index</th>
                      <th>Symbol</th>
                      <th className="is-right">Last</th>
                      <th className="is-right">Change</th>
                      <th className="is-right">Currency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MAJOR_INDICES.map((m) => (
                      <tr key={m.code} className={m.code === idxCode ? 'is-row-active' : ''} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(m.code)}`)}>
                        <td><strong style={{ color: '#fff' }}>{m.name}</strong></td>
                        <td className="nv-mono" style={{ color: '#8eb2ff' }}>{m.code}</td>
                        <td className="is-right nv-mono">{formatPrice(quotesBySymbol[m.code]?.price, quotesBySymbol[m.code]?.currency)}</td>
                        <td className={`is-right nv-mono ${quoteTone(quoteChangePct(quotesBySymbol[m.code]))}`}>{formatChange(quoteChangePct(quotesBySymbol[m.code]))}</td>
                        <td className="is-right lp-muted">{quotesBySymbol[m.code]?.currency ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'stocks' && (
            <section aria-label="US stocks hub">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">US stocks overview</h2>
                  <p className="lp-section-sub">Daily top movers and large-cap equity snapshots.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/screener')}>
                  Screen all stocks <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-grid-2" style={{ marginBottom: 24 }}>
                <div className="lp-card">
                  <span className="lp-label-blue">MOMENTUM</span>
                  <h3 style={{ margin: '0 0 12px', fontSize: 18, color: '#fff' }}>Top gainers</h3>
                  {liveGainers.map((s) => (
                    <div key={s.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{s.symbol}</strong> <span className="lp-muted">{s.name}</span></span>
                      <span className="nv-mono nv-up">{formatPrice(s.quote.price, s.quote.currency)} ({formatChange(s.change)})</span>
                    </div>
                  ))}
                  {!quotesLoading && liveGainers.length === 0 && <p className="lp-muted">No live gainers are available for the current quote universe.</p>}
                </div>
                <div className="lp-card">
                  <span className="lp-label-blue">DRAWDOWNS</span>
                  <h3 style={{ margin: '0 0 12px', fontSize: 18, color: '#fff' }}>Top losers</h3>
                  {liveLosers.map((s) => (
                    <div key={s.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{s.symbol}</strong> <span className="lp-muted">{s.name}</span></span>
                      <span className="nv-mono nv-dn">{formatPrice(s.quote.price, s.quote.currency)} ({formatChange(s.change)})</span>
                    </div>
                  ))}
                  {!quotesLoading && liveLosers.length === 0 && <p className="lp-muted">No live losers are available for the current quote universe.</p>}
                </div>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Sector</th>
                      <th className="is-right">Last</th>
                      <th className="is-right">1D</th>
                      <th className="is-right">Volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SCREENER_STOCKS.slice(0, 12).map((s) => {
                      const quote = quotesBySymbol[s.symbol]
                      const change = quoteChangePct(quote)
                      return (
                      <tr key={s.symbol} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)}>
                        <td><strong style={{ color: '#fff' }}>{s.symbol}</strong> <span className="lp-muted">{s.name}</span></td>
                        <td><span className="lp-tag">{s.sector}</span></td>
                        <td className="is-right nv-mono">{formatPrice(quote?.price, quote?.currency)}</td>
                        <td className={`is-right nv-mono ${quoteTone(change)}`}>{formatChange(change)}</td>
                        <td className="is-right nv-mono">{quote?.volume == null ? '—' : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(quote.volume)}</td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'crypto' && (
            <section aria-label="Crypto markets">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Trending crypto assets</h2>
                  <p className="lp-section-sub">Active spot pairs trading around the clock.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/screener')}>
                  Screen crypto <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-grid-4">
                {CRYPTO_TRENDS.map((c) => {
                  const quote = quotesBySymbol[c.symbol]
                  const change = quoteChangePct(quote)
                  return (
                  <article key={c.symbol} className="lp-card lp-card--interactive" role="link" tabIndex={0} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(c.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(c.symbol)}`)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span className="lp-label-blue" style={{ marginBottom: 0 }}>{c.symbol}</span>
                      <span className={`nv-mono ${quoteTone(change)}`} style={{ fontSize: 13 }}>{formatChange(change)}</span>
                    </div>
                    <div className="lp-muted" style={{ fontSize: 13, marginBottom: 10 }}>{c.name}</div>
                    <div className="nv-mono" style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{formatPrice(quote?.price, quote?.currency)}</div>
                  </article>
                )})}
              </div>
            </section>
          )}

          {section === 'futures' && (
            <section aria-label="Futures and commodities">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Futures and commodities</h2>
                  <p className="lp-section-sub">Benchmark energy and metals contracts.</p>
                </div>
              </div>
              <div className="lp-grid-2">
                <div className="lp-card">
                  <span className="lp-label-blue">ENERGY</span>
                  <h3 style={{ margin: '0 0 14px', fontSize: 19, color: '#fff' }}>Energy futures</h3>
                  {ENERGY_FUTURES.map((f) => {
                    const quote = quotesBySymbol[f.symbol]
                    const change = quoteChangePct(quote)
                    return (
                    <div key={f.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{f.symbol}</strong> · <span className="lp-muted">{f.name}</span></span>
                      <span className={`nv-mono ${quoteTone(change)}`}>{formatPrice(quote?.price, quote?.currency)} ({formatChange(change)})</span>
                    </div>
                  )})}
                </div>
                <div className="lp-card">
                  <span className="lp-label-blue">METALS</span>
                  <h3 style={{ margin: '0 0 14px', fontSize: 19, color: '#fff' }}>Metals futures</h3>
                  {METALS_FUTURES.map((f) => {
                    const quote = quotesBySymbol[f.symbol]
                    const change = quoteChangePct(quote)
                    return (
                    <div key={f.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{f.symbol}</strong> · <span className="lp-muted">{f.name}</span></span>
                      <span className={`nv-mono ${quoteTone(change)}`}>{formatPrice(quote?.price, quote?.currency)} ({formatChange(change)})</span>
                    </div>
                  )})}
                </div>
              </div>
            </section>
          )}

          {section === 'forex' && (
            <section aria-label="Forex markets">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Major currency pairs</h2>
                  <p className="lp-section-sub">Multi-timeframe FX strength across key global pairs.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/forex-cross-rates')}>
                  Open FX Cross Matrix <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Pair</th>
                      <th className="is-right">Last</th>
                      <th className="is-right">1D</th>
                      <th className="is-right">Currency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FX_CROSS_ROWS.map((r) => {
                      const symbol = r.pair.replace(/\s*\/\s*/g, '')
                      const quote = quotesBySymbol[symbol]
                      const change = quoteChangePct(quote)
                      return <tr key={r.pair} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(symbol)}`)}>
                        <td><strong style={{ color: '#fff' }}>{r.pair}</strong></td>
                        <td className="is-right nv-mono">{formatPrice(quote?.price, quote?.currency)}</td>
                        <td className={`is-right nv-mono ${quoteTone(change)}`}>{formatChange(change)}</td>
                        <td className="is-right lp-muted">{quote?.currency ?? '—'}</td>
                      </tr>
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'bonds' && (
            <section aria-label="Government and corporate bonds">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Benchmark yields &amp; corporate notes</h2>
                  <p className="lp-section-sub">Compare sovereign benchmarks alongside high-grade corporate paper.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/yield-curves')}>
                  Interactive Yield Curves <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Benchmark</th>
                      <th>Yahoo symbol</th>
                      <th className="is-right">Yield</th>
                      <th className="is-right">1D (bps)</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[{ symbol: 'US05Y', maturity: 'US 5 year Treasury' }, { symbol: 'US10Y', maturity: 'US 10 year Treasury' }, { symbol: 'US30Y', maturity: 'US 30 year Treasury' }].map((bond) => {
                      const quote = quotesBySymbol[bond.symbol]
                      const yieldPct = quote?.price == null ? null : quote.price / 10
                      const moveBps = quote?.price == null || quote.previousClose == null ? null : (quote.price - quote.previousClose) * 10
                      return <tr key={bond.symbol} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(bond.symbol)}`)}>
                        <td><strong style={{ color: '#fff' }}>{bond.maturity}</strong></td>
                        <td className="nv-mono" style={{ color: '#8eb2ff' }}>{quote?.symbol ?? bond.symbol}</td>
                        <td className="is-right nv-mono">{yieldPct == null ? '—' : `${yieldPct.toFixed(3)}%`}</td>
                        <td className={`is-right nv-mono ${moveBps == null ? '' : moveBps >= 0 ? 'nv-up' : 'nv-dn'}`}>{moveBps == null ? '—' : `${moveBps >= 0 ? '+' : ''}${moveBps.toFixed(1)}`}</td>
                        <td><span className="lp-tag">Yahoo Finance</span></td>
                      </tr>
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'etfs' && (
            <section aria-label="ETFs overview">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Flagship ETFs</h2>
                  <p className="lp-section-sub">Low-cost index, sector, commodity, and digital asset funds.</p>
                </div>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Fund</th>
                      <th>Category</th>
                      <th className="is-right">Price</th>
                      <th className="is-right">1D</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ETF_ROWS.map((e) => {
                      const quote = quotesBySymbol[e.symbol]
                      const change = quoteChangePct(quote)
                      return <tr key={e.symbol} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(e.symbol)}`)}>
                        <td><strong className="nv-mono" style={{ color: '#8eb2ff' }}>{e.symbol}</strong></td>
                        <td><strong style={{ color: '#fff' }}>{e.name}</strong> <span className="lp-muted">· {e.issuer}</span></td>
                        <td><span className="lp-tag">{e.category}</span></td>
                        <td className="is-right nv-mono">{formatPrice(quote?.price, quote?.currency)}</td>
                        <td className={`is-right nv-mono ${quoteTone(change)}`}>{formatChange(change)}</td>
                      </tr>
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'economy' && <section aria-label="Live macroeconomic data">
            <div className="lp-section-head">
              <div><h2 className="lp-section-title">Macroeconomic series</h2><p className="lp-section-sub">Search and chart published observations from central banks and statistical agencies.</p></div>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/inflation-map')}>Global Inflation Map <ArrowRight size={14} aria-hidden="true" /></button>
            </div>
            <MacroSeriesExplorer />
          </section>}

          {/* Cross-tool landing CTA */}
          <div className="lp-compare-cta">
            <div>
              <h2>Go deeper on any instrument</h2>
              <p>Jump straight into Supercharts, screen across fundamentals, or inspect sector heatmaps.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={() => onNavigate('#/chart')}>
                Open Supercharts <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/screener')}>
                Screener
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
