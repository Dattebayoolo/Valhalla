import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, BarChart3, Camera, ChevronRight, Clock3, Code2, Expand, Info, LoaderCircle } from 'lucide-react'
import { MarketInstrumentLogo } from '../components/MarketInstrumentLogo'
import {
  fetchMarketChart,
  fetchSecCompany,
  searchMarketInstrument,
  type MarketChart,
  type MarketSearchResult,
  type SecCompanyData,
} from '../services/marketApi'
import { fetchFinnhubCompanyNews, type FinnhubArticle } from '../services/finnhubApi'
import './instrumentProfile.css'

const RANGES = [
  { id: '1D', range: '1d', interval: '5m' },
  { id: '5D', range: '5d', interval: '15m' },
  { id: '1M', range: '1mo', interval: '1d' },
  { id: '3M', range: '3mo', interval: '1d' },
  { id: '6M', range: '6mo', interval: '1d' },
  { id: 'YTD', range: 'ytd', interval: '1d' },
  { id: '1Y', range: '1y', interval: '1d' },
  { id: '5Y', range: '5y', interval: '1wk' },
  { id: 'All', range: 'max', interval: '1mo' },
] as const

type ProfileRange = typeof RANGES[number]['id']
type ProfileStatus = 'loading' | 'live' | 'unavailable'
type FilingFilter = 'All' | '10-K' | '10-Q' | '8-K' | 'Form 4'
export type InstrumentProfileTab = 'overview' | 'chart' | 'stats' | 'financials' | 'filings' | 'details'

const PROFILE_TABS: { id: InstrumentProfileTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'chart', label: 'Chart' },
  { id: 'stats', label: 'Key stats' },
  { id: 'financials', label: 'Financials' },
  { id: 'filings', label: 'Filings & insider trades' },
  { id: 'details', label: 'Instrument details' },
]

function priceText(value: number | null, currency?: string | null) {
  if (value === null || !Number.isFinite(value)) return '—'
  return `${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value)}${currency ? ` ${currency}` : ''}`
}

function signedText(value: number | null, decimals = 2, suffix = '') {
  if (value === null || !Number.isFinite(value)) return '—'
  return `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(decimals)}${suffix}`
}

function timeText(value: number | null) {
  if (value === null) return 'Market time unavailable'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(value * 1000))
}

function secFactValueText(value: number, unit: string) {
  if (unit === 'USD / shares') return priceText(value, 'USD')
  const amount = new Intl.NumberFormat('en-US', {
    notation: unit === 'USD' ? 'compact' : 'standard',
    maximumFractionDigits: 3,
  }).format(value)
  return unit === 'USD' ? `${amount} USD` : `${amount} ${unit}`
}

function ProfileChart({ chart, symbol, range }: { chart: MarketChart | null; symbol: string; range: ProfileRange }) {
  const points = useMemo(() => {
    const values = (chart?.candles ?? []).flatMap((candle) => candle.close === null ? [] : [{ time: candle.time, close: candle.close }])
    if (values.length < 2) return null
    const width = 1100
    const height = 300
    const left = 4
    const right = width - 5
    const top = 15
    const bottom = height - 18
    const min = Math.min(...values.map((point) => point.close))
    const max = Math.max(...values.map((point) => point.close))
    const span = Math.max(max - min, Math.abs(max) * 0.0001, 0.0001)
    const coords = values.map((point, index) => ({
      x: left + (index / (values.length - 1)) * (right - left),
      y: bottom - ((point.close - min) / span) * (bottom - top),
    }))
    const line = coords.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')
    const area = `${line} L${right},${bottom} L${left},${bottom} Z`
    return { line, area, up: values[values.length - 1].close >= values[0].close }
  }, [chart])

  if (!points) {
    return (
      <div className="instrument-profile-chart-empty" role="status">
        <BarChart3 size={25} aria-hidden="true" />
        <strong>{chart ? 'Chart data is unavailable for this range' : 'Waiting for live chart data'}</strong>
        <span>{symbol} · {range}</span>
      </div>
    )
  }

  const color = points.up ? '#089981' : '#f23645'
  return (
    <svg className="instrument-profile-chart-svg" viewBox="0 0 1100 300" role="img" aria-label={`${symbol} live ${range} price chart`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="instrument-profile-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.2, 0.4, 0.6, 0.8].map((level) => (
        <line key={level} x1="0" x2="1100" y1={15 + level * 267} y2={15 + level * 267} stroke="#242428" strokeDasharray="3 6" />
      ))}
      <path d={points.area} fill="url(#instrument-profile-fill)" />
      <path d={points.line} fill="none" stroke={color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function InstrumentProfilePage({
  symbol,
  activeTab,
  onSelectTab,
  onOpenChart,
  onNavigate,
}: {
  symbol: string
  activeTab: InstrumentProfileTab
  onSelectTab: (tab: InstrumentProfileTab) => void
  onOpenChart: (symbol: string) => void
  onNavigate: (hash: string) => void
}) {
  const [range, setRange] = useState<ProfileRange>('1D')
  const [chart, setChart] = useState<MarketChart | null>(null)
  const [instrument, setInstrument] = useState<MarketSearchResult | null>(null)
  const [status, setStatus] = useState<ProfileStatus>('loading')
  const [profileError, setProfileError] = useState('')
  const [secData, setSecData] = useState<SecCompanyData | null>(null)
  const [secStatus, setSecStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [secError, setSecError] = useState('')
  const [companyNews, setCompanyNews] = useState<FinnhubArticle[]>([])
  const [companyNewsStatus, setCompanyNewsStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle')
  const [filingFilter, setFilingFilter] = useState<FilingFilter>('All')
  const [embedCopied, setEmbedCopied] = useState(false)
  const activeRange = RANGES.find((item) => item.id === range) ?? RANGES[0]

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    setChart(null)
    setInstrument(null)
    setProfileError('')

    Promise.allSettled([
      fetchMarketChart(symbol, activeRange.range, activeRange.interval, controller.signal),
      searchMarketInstrument(symbol, controller.signal),
    ]).then(([chartResult, instrumentResult]) => {
      if (controller.signal.aborted) return
      if (chartResult.status === 'fulfilled') {
        setChart(chartResult.value)
        setStatus('live')
      } else {
        setChart(null)
        setStatus('unavailable')
        setProfileError('Yahoo Finance did not return chart data for this symbol.')
      }
      if (instrumentResult.status === 'fulfilled') {
        const match = instrumentResult.value.results.find((result) => result.symbol.toUpperCase() === symbol.toUpperCase())
          ?? instrumentResult.value.results[0]
        setInstrument(match ?? null)
      } else {
        setInstrument(null)
      }
    })

    return () => controller.abort()
  }, [activeRange.interval, activeRange.range, symbol])

  useEffect(() => {
    const controller = new AbortController()
    setSecStatus('loading')
    setSecData(null)
    setSecError('')
    fetchSecCompany(symbol, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setSecData(data)
        setSecStatus('ready')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setSecData(null)
        setSecStatus('unavailable')
        setSecError(error instanceof Error ? error.message : 'SEC EDGAR data is unavailable.')
      })
    return () => controller.abort()
  }, [symbol])

  useEffect(() => {
    if (activeTab !== 'overview' || instrument?.quoteType?.toUpperCase() !== 'EQUITY') {
      setCompanyNewsStatus('idle')
      setCompanyNews([])
      return
    }
    const controller = new AbortController()
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    setCompanyNewsStatus('loading')
    setCompanyNews([])
    fetchFinnhubCompanyNews(symbol, from, to, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return
        setCompanyNews(response.articles)
        setCompanyNewsStatus('ready')
      })
      .catch(() => { if (!controller.signal.aborted) setCompanyNewsStatus('unavailable') })
    return () => controller.abort()
  }, [activeTab, instrument?.quoteType, symbol])

  const price = chart?.price ?? instrument?.regularMarketPrice ?? null
  const previousClose = chart?.previousClose ?? null
  const change = price !== null && previousClose !== null ? price - previousClose : instrument?.regularMarketChange ?? null
  const changePercent = change !== null && previousClose !== null && previousClose !== 0
    ? change / previousClose * 100
    : instrument?.regularMarketChangePercent ?? null
  const candles = chart?.candles ?? []
  const sessionHigh = candles.reduce<number | null>((best, candle) => candle.high === null ? best : best === null ? candle.high : Math.max(best, candle.high), null)
  const sessionLow = candles.reduce<number | null>((best, candle) => candle.low === null ? best : best === null ? candle.low : Math.min(best, candle.low), null)
  const volume = candles.reduce((total, candle) => total + (candle.volume ?? 0), 0)
  const name = instrument?.longName || instrument?.shortName || symbol
  const exchange = instrument?.exchangeDisplay || chart?.exchange || instrument?.exchange || '—'
  const quoteType = instrument?.typeDisplay || instrument?.quoteType || 'Market instrument'
  const currency = chart?.currency || instrument?.currency
  const up = (changePercent ?? 0) >= 0
  const visibleFilings = useMemo(() => (secData?.filings ?? []).filter((filing) => {
    if (filingFilter === 'All') return true
    if (filingFilter === 'Form 4') return filing.form === '4' || filing.form === '4/A'
    return filing.form === filingFilter
  }), [filingFilter, secData])

  function saveChartSnapshot() {
    const source = document.querySelector<SVGSVGElement>('#instrument-profile-chart .instrument-profile-chart-svg')
    if (!source) return
    const svg = source.cloneNode(true) as SVGSVGElement
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${symbol}-${range.toLowerCase()}-chart.svg`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function copyChartEmbed() {
    const embedUrl = new URL(window.location.href)
    embedUrl.hash = `/instrument/${encodeURIComponent(symbol)}`
    const embed = `<iframe src="${embedUrl.toString()}" title="${symbol} market chart" width="100%" height="560" loading="lazy"></iframe>`
    try {
      await navigator.clipboard.writeText(embed)
      setEmbedCopied(true)
      window.setTimeout(() => setEmbedCopied(false), 1800)
    } catch {
      setEmbedCopied(false)
    }
  }

  return (
    <main id="main-content" className="instrument-profile-page">
      <div className="instrument-profile-wrap">
        <div className="instrument-profile-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={() => onNavigate('#/markets')}>Markets</button>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{quoteType}</span>
          <ChevronRight size={14} aria-hidden="true" />
          <strong>{symbol}</strong>
        </div>

        <section className="instrument-profile-heading" aria-labelledby="instrument-profile-title">
          <MarketInstrumentLogo key={`${symbol}-${quoteType}`} symbol={symbol} name={name} quoteType={quoteType} size="profile" />
          <div className="instrument-profile-heading-copy">
            <h1 id="instrument-profile-title">{name}</h1>
            <div className="instrument-profile-badges">
              <span>{symbol}</span>
              <span>{exchange}</span>
              <span className={status === 'live' ? 'is-live' : 'is-muted'}>{status === 'live' ? 'Yahoo live data' : status === 'loading' ? 'Loading quote' : 'Quote unavailable'}</span>
            </div>
            <div className="instrument-profile-price-line">
              <strong>{priceText(price, currency)}</strong>
              <span className={change === null ? 'is-muted' : up ? 'is-up' : 'is-down'}>{signedText(change, 2, currency ? ` ${currency}` : '')}</span>
              <span className={changePercent === null ? 'is-muted' : up ? 'is-up' : 'is-down'}>{signedText(changePercent, 2, '%')}</span>
            </div>
            <span className="instrument-profile-time"><Clock3 size={13} aria-hidden="true" /> {timeText(chart?.marketTime ?? instrument?.regularMarketTime ?? null)}</span>
          </div>
        </section>

        <nav className="instrument-profile-nav" aria-label="Instrument profile sections">
          {PROFILE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? 'is-active' : ''}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
            >{tab.label}</button>
          ))}
        </nav>

        {(activeTab === 'overview' || activeTab === 'chart') && (
        <section className="instrument-profile-section">
          <div className="instrument-profile-section-heading">
            <div>
              <span className="instrument-profile-eyebrow">{symbol} · {quoteType}</span>
              <h2>{activeTab === 'chart' ? 'Chart' : 'Market overview'}</h2>
            </div>
          </div>
          <div className="instrument-profile-chart-card" id="instrument-profile-chart">
            <div className="instrument-profile-chart-toolbar">
              <div className="instrument-profile-range-list" role="tablist" aria-label="Chart timeframe">
                {RANGES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={range === item.id}
                    className={range === item.id ? 'is-active' : ''}
                    onClick={() => setRange(item.id)}
                  >{item.id}</button>
                ))}
              </div>
              <span className={`instrument-profile-live-state ${status === 'live' ? 'is-live' : ''}`}>
                {status === 'loading' ? <LoaderCircle size={13} className="is-spinning" aria-hidden="true" /> : <span className="instrument-profile-live-dot" />}
                {status === 'live' ? 'Live market data' : status === 'loading' ? 'Updating' : 'Unavailable'}
              </span>
              <div className="instrument-profile-chart-actions" aria-label="Chart actions">
                <button
                  type="button"
                  className="instrument-profile-chart-tool"
                  aria-label="Save chart snapshot as SVG"
                  title="Save chart snapshot"
                  onClick={saveChartSnapshot}
                  disabled={!chart?.candles.length}
                >
                  <Camera size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="instrument-profile-chart-tool"
                  aria-label={embedCopied ? 'Chart embed code copied' : 'Copy chart embed code'}
                  title={embedCopied ? 'Embed code copied' : 'Copy chart embed code'}
                  onClick={copyChartEmbed}
                >
                  <Code2 size={17} aria-hidden="true" />
                </button>
                <button type="button" className="instrument-profile-chart-tool is-full" onClick={() => onOpenChart(symbol)}>
                  <Expand size={15} aria-hidden="true" /> Full chart
                </button>
              </div>
            </div>
            <ProfileChart chart={chart} symbol={symbol} range={range} />
            {status === 'unavailable' && <p className="instrument-profile-error" role="status">{profileError}</p>}
          </div>
        </section>
        )}

        {(activeTab === 'overview' || activeTab === 'stats') && (
        <section className="instrument-profile-section">
          <div className="instrument-profile-section-heading">
            <div>
              <span className="instrument-profile-eyebrow">Yahoo Finance data</span>
              <h2>Key stats</h2>
            </div>
            <span className="instrument-profile-section-note">Current chart range: {range}</span>
          </div>
          <div className="instrument-profile-stat-grid">
            {[
              ['Last price', priceText(price, currency)],
              ['Change', signedText(change, 2, currency ? ` ${currency}` : '')],
              ['Previous close', priceText(previousClose, currency)],
              ['Range high', priceText(sessionHigh, currency)],
              ['Range low', priceText(sessionLow, currency)],
              ['Volume', volume ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(volume) : '—'],
            ].map(([label, value], index) => (
              <article className="instrument-profile-stat" key={label}>
                <span>{label}</span>
                <strong className={index === 1 && change !== null ? (up ? 'is-up' : 'is-down') : ''}>{value}</strong>
              </article>
            ))}
          </div>
        </section>
        )}

        {activeTab === 'overview' && instrument?.quoteType?.toUpperCase() === 'EQUITY' && (
        <section className="instrument-profile-section">
          <div className="instrument-profile-section-heading">
            <div>
              <span className="instrument-profile-eyebrow">Finnhub · company news</span>
              <h2>Latest headlines</h2>
            </div>
            <span className="instrument-profile-section-note">Recent stories about {symbol}</span>
          </div>
          {companyNewsStatus === 'loading' || companyNewsStatus === 'idle' ? (
            <div className="instrument-profile-data-state" role="status"><LoaderCircle size={16} className="is-spinning" /> Loading company news…</div>
          ) : companyNewsStatus === 'unavailable' ? (
            <div className="instrument-profile-data-state is-error" role="status">Company news is unavailable right now.</div>
          ) : companyNews.length === 0 ? (
            <div className="instrument-profile-data-state">No recent company headlines were returned.</div>
          ) : (
            <div className="instrument-profile-news-list">
              {companyNews.slice(0, 8).map((article, index) => (
                <article className="instrument-profile-news-row" key={article.id ?? `${article.datetime}-${index}`}>
                  <div className="instrument-profile-news-copy">
                    <strong>{article.headline}</strong>
                    <span>{article.source || 'Finnhub'} · {article.datetime ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(article.datetime * 1000)) : 'Latest'}</span>
                    {article.summary && <p>{article.summary}</p>}
                  </div>
                  {article.url && <a href={article.url} target="_blank" rel="noreferrer" aria-label={`Read: ${article.headline}`}><ArrowUpRight size={16} aria-hidden="true" /></a>}
                </article>
              ))}
            </div>
          )}
        </section>
        )}

        {activeTab === 'financials' && (
        <section className="instrument-profile-section">
          <div className="instrument-profile-section-heading">
            <div>
              <span className="instrument-profile-eyebrow">SEC companyfacts · {secData?.cik ? `CIK ${secData.cik}` : 'US filer data'}</span>
              <h2>Financial statements</h2>
            </div>
            {secStatus === 'ready' && <span className="instrument-profile-section-note">Latest filed value per reported period</span>}
          </div>
          {secStatus === 'loading' ? (
            <div className="instrument-profile-data-state" role="status"><LoaderCircle size={16} className="is-spinning" /> Loading SEC company facts…</div>
          ) : secStatus === 'unavailable' ? (
            <div className="instrument-profile-data-state is-error" role="status">{secError}</div>
          ) : !secData?.factsAvailable || secData.financials.length === 0 ? (
            <div className="instrument-profile-data-state">SEC has no standardized company facts for this filer.</div>
          ) : (
            <div className="instrument-profile-data-table-wrap">
              <table className="instrument-profile-data-table">
                <thead><tr><th>Metric</th><th>Reported value</th><th>Period</th><th>Form</th><th>Filed</th></tr></thead>
                <tbody>
                  {secData.financials.map((fact, index) => (
                    <tr key={`${fact.metric}-${fact.form}-${fact.periodEnd}-${fact.filed}-${index}`}>
                      <td>{fact.metric}</td>
                      <td className="is-numeric">{secFactValueText(fact.value, fact.unit)}</td>
                      <td>{fact.periodLabel}<small>{fact.periodStart ? `${fact.periodStart} – ${fact.periodEnd}` : fact.periodEnd}</small></td>
                      <td><span className="instrument-profile-form-chip">{fact.form}</span></td>
                      <td>{fact.filed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="instrument-profile-source"><Info size={14} aria-hidden="true" /> Values use the first available standard US-GAAP tag in the backend fallback map. Repeated periods keep the latest filed version; cumulative quarterly periods are labeled as filed.</p>
            </div>
          )}
        </section>
        )}

        {activeTab === 'filings' && (
        <section className="instrument-profile-section">
          <div className="instrument-profile-section-heading">
            <div>
              <span className="instrument-profile-eyebrow">SEC submissions</span>
              <h2>Filings &amp; insider trades</h2>
            </div>
            <span className="instrument-profile-section-note">10-K · 10-Q · 8-K · Form 4</span>
          </div>
          <div className="instrument-profile-filing-filters" role="group" aria-label="Filter SEC filings">
            {(['All', '10-K', '10-Q', '8-K', 'Form 4'] as const).map((filter) => (
              <button key={filter} type="button" className={filingFilter === filter ? 'is-active' : ''} aria-pressed={filingFilter === filter} onClick={() => setFilingFilter(filter)}>
                {filter}
              </button>
            ))}
          </div>
          {secStatus === 'loading' ? (
            <div className="instrument-profile-data-state" role="status"><LoaderCircle size={16} className="is-spinning" /> Loading SEC submissions…</div>
          ) : secStatus === 'unavailable' ? (
            <div className="instrument-profile-data-state is-error" role="status">{secError}</div>
          ) : visibleFilings.length === 0 ? (
            <div className="instrument-profile-data-state">No filings match this filter.</div>
          ) : (
            <div className="instrument-profile-filing-list">
              {visibleFilings.map((filing) => (
                <article className="instrument-profile-filing-row" key={`${filing.accessionNumber}-${filing.form}`}>
                  <span className="instrument-profile-form-chip">{filing.form === '4' || filing.form === '4/A' ? 'Form 4' : filing.form}</span>
                  <div className="instrument-profile-filing-main">
                    <strong>{filing.form === '4' || filing.form === '4/A' ? 'Insider ownership filing' : filing.form === '8-K' ? 'Current report' : filing.form === '10-K' ? 'Annual report' : 'Quarterly report'}</strong>
                    <span>Filed {filing.filed}{filing.reportDate ? ` · Period ended ${filing.reportDate}` : ''}</span>
                  </div>
                  {filing.url ? <a href={filing.url} target="_blank" rel="noreferrer">View SEC filing <ArrowUpRight size={14} aria-hidden="true" /></a> : <span className="instrument-profile-no-document">Document unavailable</span>}
                </article>
              ))}
            </div>
          )}
          {secStatus === 'ready' && <p className="instrument-profile-source"><Info size={14} aria-hidden="true" /> Form 4 and 8-K entries link to the filed SEC documents. Insider transaction line items are not parsed from the filing documents.</p>}
        </section>
        )}

        {activeTab === 'details' && (
        <section className="instrument-profile-section">
          <div className="instrument-profile-section-heading">
            <div>
              <span className="instrument-profile-eyebrow">Quote details</span>
              <h2>Instrument information</h2>
            </div>
          </div>
          <div className="instrument-profile-detail-grid">
            {[
              ['Symbol', symbol], ['Instrument type', quoteType], ['Exchange', exchange], ['Currency', currency || '—'],
              ['SEC CIK', secData?.cik || '—'], ['SEC filer name', secData?.name || '—'],
            ].map(([label, value]) => (
              <div className="instrument-profile-detail" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <p className="instrument-profile-source"><Info size={14} aria-hidden="true" /> Quote and chart values are supplied by Yahoo Finance. Financial statements and filing history come from SEC EDGAR when available.</p>
        </section>
        )}
      </div>
    </main>
  )
}
