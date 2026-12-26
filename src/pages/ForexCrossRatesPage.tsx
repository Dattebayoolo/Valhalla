import { useMemo, useState, type CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronRight, Globe2, Search, SlidersHorizontal } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { FX_CROSS_ROWS, type FxTimeframe } from '../data/marketData'
import './morePages.css'

type CurrencyCode = 'EUR' | 'USD' | 'AUD' | 'GBP' | 'NZD' | 'CAD' | 'CHF' | 'JPY' | 'CNY'
type CurrencyGroup = 'Overview' | 'Europe & Americas' | 'Asia-Pacific, Middle East & Africa' | 'G7 & BRICS'
type MatrixView = 'cross-rates' | 'heatmap'

const CURRENCIES: { code: CurrencyCode; name: string; region: string; color: string }[] = [
  { code: 'EUR', name: 'Euro', region: 'Europe', color: '#5c8dff' },
  { code: 'USD', name: 'US Dollar', region: 'Americas', color: '#12c49e' },
  { code: 'AUD', name: 'Australian Dollar', region: 'Asia-Pacific', color: '#e9a14c' },
  { code: 'GBP', name: 'British Pound', region: 'Europe', color: '#c193ff' },
  { code: 'NZD', name: 'New Zealand Dollar', region: 'Asia-Pacific', color: '#4dc2df' },
  { code: 'CAD', name: 'Canadian Dollar', region: 'Americas', color: '#ef7181' },
  { code: 'CHF', name: 'Swiss Franc', region: 'Europe', color: '#fc6d7b' },
  { code: 'JPY', name: 'Japanese Yen', region: 'Asia-Pacific', color: '#e68145' },
  { code: 'CNY', name: 'Chinese Yuan', region: 'Asia-Pacific', color: '#e5c246' },
]

const GROUPS: Record<CurrencyGroup, CurrencyCode[]> = {
  Overview: ['EUR', 'USD', 'AUD', 'GBP', 'NZD', 'CAD', 'CHF', 'JPY', 'CNY'],
  'Europe & Americas': ['EUR', 'USD', 'GBP', 'CAD', 'CHF'],
  'Asia-Pacific, Middle East & Africa': ['AUD', 'NZD', 'JPY', 'CNY', 'USD', 'EUR'],
  'G7 & BRICS': ['USD', 'EUR', 'GBP', 'CAD', 'CHF', 'JPY', 'CNY'],
}

const PERIODS: FxTimeframe[] = ['1D', '1W', '1M', '3M', '6M', 'YTD', '1Y']
const USD_PER_UNIT: Record<CurrencyCode, number> = {
  EUR: 1.0492,
  USD: 1,
  AUD: 0.6248,
  GBP: 1.2548,
  NZD: 0.5642,
  CAD: 1 / 1.4382,
  CHF: 1 / 0.8964,
  JPY: 1 / 156.92,
  CNY: 1 / 7.20,
}
const CNY_STRENGTH: Record<FxTimeframe, number> = { '1D': -0.03, '1W': 0.12, '1M': -0.44, '3M': -1.1, '6M': -0.82, YTD: -1.24, '1Y': -1.7 }

function crossRate(base: CurrencyCode, quote: CurrencyCode) {
  return USD_PER_UNIT[base] / USD_PER_UNIT[quote]
}

function currencyStrength(code: CurrencyCode, period: FxTimeframe) {
  if (code === 'USD') return 0
  if (code === 'CNY') return CNY_STRENGTH[period]
  const direct = FX_CROSS_ROWS.find((row) => {
    const [base, quote] = row.pair.split(' / ')
    return (base === code && quote === 'USD') || (base === 'USD' && quote === code)
  })
  if (!direct) return 0
  const [base, quote] = direct.pair.split(' / ')
  return base === code && quote === 'USD' ? direct.changes[period] : -direct.changes[period]
}

function pairChange(base: CurrencyCode, quote: CurrencyCode, period: FxTimeframe) {
  return currencyStrength(base, period) - currencyStrength(quote, period)
}

function formatRate(value: number) {
  if (value >= 100) return value.toFixed(3)
  if (value >= 10) return value.toFixed(3)
  if (value >= 1) return value.toFixed(4)
  return value.toFixed(5)
}

function heatColor(value: number) {
  const alpha = Math.min(0.27, 0.07 + Math.abs(value) * 0.045)
  return value >= 0 ? `rgba(18, 196, 158, ${alpha})` : `rgba(255, 85, 101, ${alpha})`
}

export function ForexCrossRatesPage() {
  const [group, setGroup] = useState<CurrencyGroup>('Overview')
  const [view, setView] = useState<MatrixView>('cross-rates')
  const [period, setPeriod] = useState<FxTimeframe>('1D')
  const [base, setBase] = useState<CurrencyCode>('EUR')
  const [quote, setQuote] = useState<CurrencyCode>('USD')
  const [query, setQuery] = useState('')
  const activeCurrencies = GROUPS[group].filter((code) => {
    if (!query.trim()) return true
    const item = CURRENCIES.find((currency) => currency.code === code)
    return `${item?.code} ${item?.name}`.toLowerCase().includes(query.toLowerCase())
  })
  const activeRate = crossRate(base, quote)
  const activeChange = pairChange(base, quote, period)
  const positiveCount = useMemo(() => {
    let count = 0
    for (const first of GROUPS[group]) for (const second of GROUPS[group]) if (first !== second && pairChange(first, second, period) > 0) count += 1
    return count
  }, [group, period])

  function selectPair(nextBase: CurrencyCode, nextQuote: CurrencyCode) {
    if (nextBase === nextQuote) return
    setBase(nextBase)
    setQuote(nextQuote)
  }

  function selectGroup(nextGroup: CurrencyGroup) {
    setGroup(nextGroup)
    const groupCurrencies = GROUPS[nextGroup]
    if (!groupCurrencies.includes(base) || !groupCurrencies.includes(quote)) {
      setBase(groupCurrencies[0])
      setQuote(groupCurrencies[1])
    }
  }

  return (
    <main id="main-content" className="fxr-page lp-page" style={{ paddingTop: 0 }}>
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <nav className="lp-breadcrumb" aria-label="Breadcrumb">
            <span>Markets</span><ChevronRight size={13} aria-hidden="true" /><span>Forex market</span><ChevronRight size={13} aria-hidden="true" /><strong>Cross rates</strong>
          </nav>
          <div className="lp-hero-eyebrow"><Globe2 size={13} aria-hidden="true" /> Foreign exchange · Currency matrix</div>
          <h1>Forex cross rates.</h1>
          <p className="lp-hero-sub">Compare major currency pairs at a glance and track relative strength across every region.</p>
        </div>
      </section>

      <div className="tv-container fxr-container" style={{ paddingTop: 38 }}>

        <nav className="fxr-group-tabs" aria-label="Currency regions">
          {(Object.keys(GROUPS) as CurrencyGroup[]).map((item) => (
            <button type="button" className={group === item ? 'is-active' : ''} aria-current={group === item ? 'page' : undefined} key={item} onClick={() => selectGroup(item)}>{item}</button>
          ))}
        </nav>

        <section className="fxr-board">
          <div className="fxr-board-head">
            <div className="fxr-view-tabs" role="tablist" aria-label="Cross rates display">
              <button type="button" role="tab" aria-selected={view === 'cross-rates'} className={view === 'cross-rates' ? 'is-active' : ''} onClick={() => setView('cross-rates')}>Cross rates</button>
              <button type="button" role="tab" aria-selected={view === 'heatmap'} className={view === 'heatmap' ? 'is-active' : ''} onClick={() => setView('heatmap')}>Heatmap</button>
            </div>
            <label className="fxr-search"><Search size={14} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find currency" aria-label="Find currency" />{query && <button type="button" aria-label="Clear currency search" onClick={() => setQuery('')}>×</button>}</label>
          </div>

          <div className="fxr-toolbar">
            <div className="fxr-periods" role="tablist" aria-label="Performance period">
              {PERIODS.map((item) => <button type="button" role="tab" aria-selected={period === item} className={period === item ? 'is-active' : ''} key={item} onClick={() => setPeriod(item)}>{item}</button>)}
            </div>
            <div className="fxr-toolbar-meta"><span><i /> Market session snapshot</span><button type="button" onClick={() => { setQuery(''); setGroup('Overview'); setPeriod('1D'); setView('cross-rates') }}><SlidersHorizontal size={13} /> Reset</button></div>
          </div>

          <div className={`fxr-matrix-scroll ${view === 'heatmap' ? 'is-heatmap' : ''}`}>
            {activeCurrencies.length ? (
              <table className="fxr-matrix">
                <thead><tr><th scope="col" className="fxr-corner"><span>BASE / QUOTE</span></th>{activeCurrencies.map((code) => <th scope="col" key={code}><span className="fxr-code-badge" style={{ '--currency-color': CURRENCIES.find((currency) => currency.code === code)?.color } as CSSProperties}>{code}</span></th>)}</tr></thead>
                <tbody>{activeCurrencies.map((rowCode) => (
                  <tr key={rowCode}>
                    <th scope="row"><span className="fxr-row-name"><span className="fxr-code-badge" style={{ '--currency-color': CURRENCIES.find((currency) => currency.code === rowCode)?.color } as CSSProperties}>{rowCode}</span><span>{CURRENCIES.find((currency) => currency.code === rowCode)?.name}</span></span></th>
                    {activeCurrencies.map((columnCode) => {
                      if (rowCode === columnCode) return <td key={columnCode} className="fxr-diagonal"><span>—</span></td>
                      const move = pairChange(rowCode, columnCode, period)
                      const active = base === rowCode && quote === columnCode
                      return (
                        <td key={columnCode}>
                          <button type="button" className={`fxr-cell ${active ? 'is-selected' : ''} ${move >= 0 ? 'is-up' : 'is-down'}`} style={view === 'heatmap' ? { backgroundColor: heatColor(move) } : undefined} onClick={() => selectPair(rowCode, columnCode)} aria-label={`${rowCode} to ${columnCode}, ${formatRate(crossRate(rowCode, columnCode))}, ${move >= 0 ? 'up' : 'down'} ${Math.abs(move).toFixed(2)} percent`}>
                            {view === 'cross-rates' && <strong>{formatRate(crossRate(rowCode, columnCode))}</strong>}
                            <span>{move >= 0 ? '+' : '−'}{Math.abs(move).toFixed(2)}%</span>
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}</tbody>
              </table>
            ) : <div className="fxr-empty">No currencies match “{query}”.</div>}
          </div>

          <div className="fxr-board-foot"><span>{activeCurrencies.length} currencies · {activeCurrencies.length * Math.max(activeCurrencies.length - 1, 0)} quoted pairs</span><span><i className="is-positive" /> Gaining <i className="is-negative" /> Losing</span></div>
        </section>

        <section className="fxr-detail-grid" aria-label="Selected pair and popular currency pairs">
          <article className="fxr-selected-card">
            <span className="fxr-kicker">SELECTED PAIR</span>
            <div className="fxr-selected-title"><div><span className="fxr-code-badge" style={{ '--currency-color': CURRENCIES.find((currency) => currency.code === base)?.color } as CSSProperties}>{base}</span><b>{base} / {quote}</b><span className="fxr-pair-period">{period}</span></div><strong>{formatRate(activeRate)}</strong></div>
            <div className={`fxr-selected-move ${activeChange >= 0 ? 'is-up' : 'is-down'}`}>{activeChange >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{activeChange >= 0 ? '+' : '−'}{Math.abs(activeChange).toFixed(2)}% <span>over {period}</span></div>
            <div className="fxr-selected-foot"><span>{CURRENCIES.find((currency) => currency.code === base)?.name}</span><span>quoted in</span><b>{CURRENCIES.find((currency) => currency.code === quote)?.name}</b></div>
          </article>
          <article className="fxr-majors-card">
            <div className="fxr-majors-heading"><div><span className="fxr-kicker">POPULAR PAIRS</span><h2>Major forex rates</h2></div><span>{positiveCount} advancing crosses</span></div>
            <div className="fxr-major-list">
              {FX_CROSS_ROWS.slice(0, 6).map((row) => {
                const [rowBase, rowQuote] = row.pair.split(' / ') as [CurrencyCode, CurrencyCode]
                const move = row.changes[period]
                return <button type="button" key={row.pair} className={`fxr-major-row ${base === rowBase && quote === rowQuote ? 'is-selected' : ''}`} onClick={() => selectPair(rowBase, rowQuote)}><span className="fxr-major-code">{row.pair}</span><strong>{row.price}</strong><span className={move >= 0 ? 'is-up' : 'is-down'}>{move >= 0 ? '+' : '−'}{Math.abs(move).toFixed(2)}%</span><ChevronRight size={14} /></button>
              })}
            </div>
          </article>
        </section>
        <aside className="fxr-data-note"><span>DATA NOTE</span> Currency quotes and performance values are illustrative frontend sample data, not live exchange rates.</aside>
      </div>
    </main>
  )
}
