import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Database, Search } from 'lucide-react'
import {
  fetchDbnomicsSeries,
  searchDbnomicsSeries,
  type DbnomicsSeries,
  type DbnomicsSeriesMatch,
} from '../services/dbnomicsApi'
import './macroSeriesExplorer.css'

function formatValue(value: number | null, unit?: string | null) {
  if (value == null || !Number.isFinite(value)) return '—'
  const formatted = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 7 }).format(value)
  return unit ? `${formatted} ${unit}` : formatted
}

function MacroLine({ observations }: { observations: DbnomicsSeries['observations'] }) {
  const points = observations.flatMap((item, index) => item.value == null ? [] : [{ index, value: item.value }])
  if (points.length < 2) return <div className="macro-series-empty-chart">Not enough observations to draw a line.</div>
  const min = Math.min(...points.map((point) => point.value))
  const max = Math.max(...points.map((point) => point.value))
  const span = max - min || Math.abs(max) * 0.08 || 1
  const path = points.map((point, index) => {
    const x = 8 + (index / (points.length - 1)) * 624
    const y = 158 - ((point.value - min) / span) * 142
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
  return (
    <svg className="macro-series-chart" viewBox="0 0 640 170" role="img" aria-label="Historical macroeconomic observations">
      {[20, 65, 110, 155].map((y) => <line key={y} x1="0" y1={y} x2="640" y2={y} />)}
      <polyline points={path} />
    </svg>
  )
}

export function MacroSeriesExplorer() {
  const [query, setQuery] = useState('United States consumer price index')
  const [results, setResults] = useState<DbnomicsSeriesMatch[]>([])
  const [selected, setSelected] = useState<DbnomicsSeriesMatch | null>(null)
  const [series, setSeries] = useState<DbnomicsSeries | null>(null)
  const [searching, setSearching] = useState(false)
  const [loadingSeries, setLoadingSeries] = useState(false)
  const [error, setError] = useState('')
  const searchController = useRef<AbortController | null>(null)
  const seriesController = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    searchController.current = controller
    setSearching(true)
    searchDbnomicsSeries('United States consumer price index', controller.signal)
      .then(setResults)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not search DBnomics.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setSearching(false)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => () => {
    searchController.current?.abort()
    seriesController.current?.abort()
  }, [])

  async function runSearch(event?: FormEvent) {
    event?.preventDefault()
    const term = query.trim()
    if (!term) return
    setSearching(true)
    setError('')
    setResults([])
    setSelected(null)
    setSeries(null)
    setLoadingSeries(false)
    searchController.current?.abort()
    seriesController.current?.abort()
    const controller = new AbortController()
    searchController.current = controller
    try {
      setResults(await searchDbnomicsSeries(term, controller.signal))
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not search DBnomics.')
    } finally {
      if (!controller.signal.aborted) setSearching(false)
    }
  }

  async function chooseSeries(match: DbnomicsSeriesMatch) {
    setSelected(match)
    setSeries(null)
    setLoadingSeries(true)
    setError('')
    seriesController.current?.abort()
    const controller = new AbortController()
    seriesController.current = controller
    try {
      setSeries(await fetchDbnomicsSeries(match, controller.signal))
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not load this series.')
    } finally {
      if (!controller.signal.aborted) setLoadingSeries(false)
    }
  }

  const recentObservations = useMemo(
    () => series?.observations.slice(-8).reverse() ?? [],
    [series],
  )
  const latest = series?.observations.slice().reverse().find((observation) => observation.value != null)
  const sourceUrl = selected
    ? `https://db.nomics.world/${encodeURIComponent(selected.providerCode)}/${encodeURIComponent(selected.datasetCode)}/${encodeURIComponent(selected.seriesCode)}`
    : null

  return (
    <section className="macro-explorer" aria-labelledby="macro-explorer-title">
      <div className="macro-explorer-heading">
        <div>
          <span className="macro-explorer-kicker"><Database size={14} /> DBNOMICS DATA</span>
          <h2 id="macro-explorer-title">Historical macro indicators</h2>
          <p>Search official series from central banks and statistical agencies, then inspect their published history.</p>
        </div>
      </div>

      <div className="macro-explorer-grid">
        <section className="macro-explorer-browser" aria-label="Search macroeconomic series">
          <form className="macro-explorer-search" onSubmit={runSearch}>
            <Search size={17} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search DBnomics series" placeholder="Search GDP, CPI, interest rates…" />
            <button type="submit" disabled={searching}>{searching ? 'Searching' : 'Search'}</button>
          </form>
          <div className="macro-explorer-results" aria-live="polite">
            {searching && results.length === 0 && <p className="macro-explorer-message">Searching DBnomics…</p>}
            {!searching && !error && results.length === 0 && <p className="macro-explorer-message">No series found. Try a country, indicator, or provider.</p>}
            {results.map((match) => (
              <button
                type="button"
                key={`${match.providerCode}/${match.datasetCode}/${match.seriesCode}`}
                className={`macro-result ${selected?.seriesCode === match.seriesCode && selected.providerCode === match.providerCode ? 'is-selected' : ''}`}
                onClick={() => void chooseSeries(match)}
              >
                <span className="macro-result-main"><strong>{match.seriesName}</strong><small>{match.providerName || match.providerCode} · {match.datasetName || match.datasetCode}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        <section className="macro-series-detail" aria-label="Selected macroeconomic series">
          {!selected && !loadingSeries && <div className="macro-series-placeholder"><Database size={22} /><span>Choose a series to view its observations.</span></div>}
          {loadingSeries && <div className="macro-series-placeholder">Loading observations…</div>}
          {series && (
            <>
              <div className="macro-series-title-row">
                <div>
                  <span className="macro-explorer-kicker">{series.providerName || series.providerCode} · {series.datasetCode}</span>
                  <h3>{series.seriesName}</h3>
                </div>
                {sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer" aria-label="Open this series on DBnomics"><ArrowUpRight size={17} /></a>}
              </div>
              <div className="macro-series-summary">
                <span><small>Latest observation</small><strong>{formatValue(latest?.value ?? null, series.unit)}</strong></span>
                <span><small>Period</small><strong>{latest?.period ?? '—'}</strong></span>
                <span><small>Frequency</small><strong>{series.frequency || 'Varies by source'}</strong></span>
              </div>
              <MacroLine observations={series.observations} />
              <div className="macro-series-table" role="table" aria-label="Recent macroeconomic observations">
                <div className="macro-series-table-head" role="row"><span>Period</span><span>Value</span></div>
                {recentObservations.map((observation) => (
                  <div className="macro-series-table-row" role="row" key={observation.period}>
                    <span>{observation.period}</span><strong>{formatValue(observation.value, series.unit)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {error && <p className="macro-explorer-error" role="status">{error}</p>}
      <p className="macro-explorer-attribution">Data served by DBnomics. Underlying series remain subject to the original provider’s terms.</p>
    </section>
  )
}
