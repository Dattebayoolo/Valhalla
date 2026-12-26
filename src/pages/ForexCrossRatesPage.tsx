import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronRight, Search, SlidersHorizontal } from 'lucide-react'
import { ProductPageHeader } from '../components/ProductPageHeader'
import { FX_CROSS_ROWS, type FxTimeframe } from '../data/marketData'
import { fetchMarketChart } from '../services/marketApi'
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
type FxHistory = { timestamps: number[]; values: number[] }
type FxHistoryMap = Partial<Record<CurrencyCode, FxHistory>>
const CURRENCY_SYMBOLS: Partial<Record<CurrencyCode, string>> = {
  EUR: 'EURUSD', AUD: 'AUDUSD', GBP: 'GBPUSD', NZD: 'NZDUSD',
  CAD: 'USDCAD', CHF: 'USDCHF', JPY: 'USDJPY', CNY: 'USDCNY',
}

function usdPerUnit(code: CurrencyCode, histories: FxHistoryMap, offset = 0) {
  if (code === 'USD') return 1
  const history = histories[code]
  const index = history ? history.values.length - 1 - offset : -1
  const value = history && index >= 0 ? history.values[index] : null
  return value != null && Number.isFinite(value) && value > 0 ? value : null
}

function crossRate(base: CurrencyCode, quote: CurrencyCode, histories: FxHistoryMap, offset = 0) {
  const baseUsd = usdPerUnit(base, histories, offset)
  const quoteUsd = usdPerUnit(quote, histories, offset)
  return baseUsd == null || quoteUsd == null || quoteUsd === 0 ? null : baseUsd / quoteUsd
}

function historyOffset(period: FxTimeframe, history: FxHistory | undefined) {
  if (period === 'YTD' && history) {
    const yearStart = Date.UTC(new Date().getUTCFullYear(), 0, 1) / 1000
    const index = history.timestamps.findIndex((time) => time >= yearStart)
    return index < 0 ? history.values.length - 1 : Math.max(0, history.values.length - 1 - index)
  }
  if (period === 'YTD') return 126
  return ({ '1D': 1, '1W': 5, '1M': 21, '3M': 63, '6M': 126, '1Y': 252 } as Record<Exclude<FxTimeframe, 'YTD'>, number>)[period]
}

function pairChange(base: CurrencyCode, quote: CurrencyCode, period: FxTimeframe, histories: FxHistoryMap) {
  const current = crossRate(base, quote, histories)
  const referenceHistory = histories[base] ?? histories[quote]
  const offset = historyOffset(period, referenceHistory)
  const previous = crossRate(base, quote, histories, offset)
  return current == null || previous == null || previous === 0 ? null : ((current / previous) - 1) * 100
}

function formatRate(value: number | null) {
  if (value == null || !Number.isFinite(value)) return '—'
  if (value >= 100) return value.toFixed(3)
  if (value >= 10) return value.toFixed(3)
  if (value >= 1) return value.toFixed(4)
  return value.toFixed(5)
}

function heatColor(value: number | null) {
  if (value == null) return 'transparent'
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
  const [histories, setHistories] = useState<FxHistoryMap>({})
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    Promise.allSettled(Object.entries(CURRENCY_SYMBOLS).map(async ([rawCode, symbol]) => {
      const code = rawCode as CurrencyCode
      const chart = await fetchMarketChart(symbol, '1y', '1d', controller.signal)
      const inverted = ['CAD', 'CHF', 'JPY', 'CNY'].includes(code)
      const candles = chart.candles.filter((candle) => candle.close != null)
      const values = candles.map((candle) => inverted ? 1 / (candle.close as number) : candle.close as number)
      if (chart.price != null && values.length) values[values.length - 1] = inverted ? 1 / chart.price : chart.price
      return [code, { timestamps: candles.map((candle) => candle.time), values }] as const
    })).then((results) => {
      if (controller.signal.aborted) return
      const next: FxHistoryMap = {}
      for (const result of results) if (result.status === 'fulfilled') next[result.value[0]] = result.value[1]
      setHistories(next)
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [refresh])

  const activeCurrencies = GROUPS[group].filter((code) => {
    if (!query.trim()) return true
    const item = CURRENCIES.find((currency) => currency.code === code)
    return `${item?.code} ${item?.name}`.toLowerCase().includes(query.toLowerCase())
  })
  const activeRate = crossRate(base, quote, histories)
  const activeChange = pairChange(base, quote, period, histories)
  const positiveCount = useMemo(() => {
    let count = 0
    for (const first of GROUPS[group]) for (const second of GROUPS[group]) {
      const change = first === second ? null : pairChange(first, second, period, histories)
      if (change != null && change > 0) count += 1
    }
    return count
  }, [group, period, histories])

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
    <main id="main-content" className="fxr-page lp-page product-terminal">
      <ProductPageHeader title="Forex Cross Rates">

</ProductPageHeader>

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
            <div className="fxr-toolbar-meta"><span><i /> {loading ? 'Loading Yahoo Finance…' : `${Object.keys(histories).length} live currency histories`}</span><button type="button" onClick={() => { setRefresh((value) => value + 1); setQuery(''); setGroup('Overview'); setPeriod('1D'); setView('cross-rates') }}><SlidersHorizontal size={13} /> Refresh</button></div>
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
                      const move = pairChange(rowCode, columnCode, period, histories)
                      const rate = crossRate(rowCode, columnCode, histories)
                      const active = base === rowCode && quote === columnCode
                      return (
                        <td key={columnCode}>
                          <button type="button" className={`fxr-cell ${active ? 'is-selected' : ''} ${move == null ? '' : move >= 0 ? 'is-up' : 'is-down'}`} style={view === 'heatmap' ? { backgroundColor: heatColor(move) } : undefined} onClick={() => selectPair(rowCode, columnCode)} aria-label={`${rowCode} to ${columnCode}, ${formatRate(rate)}, ${move == null ? 'change unavailable' : `${move >= 0 ? 'up' : 'down'} ${Math.abs(move).toFixed(2)} percent`}`}>
                            {view === 'cross-rates' && <strong>{formatRate(rate)}</strong>}
                            <span>{move == null ? '—' : `${move >= 0 ? '+' : '−'}${Math.abs(move).toFixed(2)}%`}</span>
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
            <div className={`fxr-selected-move ${activeChange == null ? '' : activeChange >= 0 ? 'is-up' : 'is-down'}`}>{activeChange == null ? null : activeChange >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{activeChange == null ? '—' : `${activeChange >= 0 ? '+' : '−'}${Math.abs(activeChange).toFixed(2)}%`} <span>over {period}</span></div>
            <div className="fxr-selected-foot"><span>{CURRENCIES.find((currency) => currency.code === base)?.name}</span><span>quoted in</span><b>{CURRENCIES.find((currency) => currency.code === quote)?.name}</b></div>
          </article>
          <article className="fxr-majors-card">
            <div className="fxr-majors-heading"><div><span className="fxr-kicker">POPULAR PAIRS</span><h2>Major forex rates</h2></div><span>{positiveCount} advancing crosses</span></div>
            <div className="fxr-major-list">
              {FX_CROSS_ROWS.slice(0, 6).map((row) => {
                const [rowBase, rowQuote] = row.pair.split(' / ') as [CurrencyCode, CurrencyCode]
                const move = pairChange(rowBase, rowQuote, period, histories)
                const rate = crossRate(rowBase, rowQuote, histories)
                return <button type="button" key={row.pair} className={`fxr-major-row ${base === rowBase && quote === rowQuote ? 'is-selected' : ''}`} onClick={() => selectPair(rowBase, rowQuote)}><span className="fxr-major-code">{row.pair}</span><strong>{formatRate(rate)}</strong><span className={move == null ? '' : move >= 0 ? 'is-up' : 'is-down'}>{move == null ? '—' : `${move >= 0 ? '+' : '−'}${Math.abs(move).toFixed(2)}%`}</span><ChevronRight size={14} /></button>
              })}
            </div>
          </article>
        </section>
        <aside className="fxr-data-note"><span>DATA SOURCE</span> Yahoo Finance daily historical currency quotes. Cross rates and period changes are calculated from those published observations.</aside>
      </div>
    </main>
  )
}
