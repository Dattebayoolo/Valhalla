import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronRight, Globe2, Search, SlidersHorizontal, Target, TrendingUp } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { WorldInflationMap } from '../components/WorldInflationMap'
import { INFLATION_BY_ISO } from '../data/marketData'
import './morePages.css'

type InflationCountry = { code: string; name: string; rate: number; region: string }
type InflationFilter = 'all' | 'near-target' | 'above-target' | 'high'

const REGION_COUNTRIES: Record<string, string[]> = {
  Americas: ['United States', 'Canada', 'Mexico', 'Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru', 'Venezuela', 'Ecuador', 'Bolivia', 'Uruguay', 'Paraguay', 'Cuba', 'Greenland'],
  Europe: ['United Kingdom', 'France', 'Germany', 'Italy', 'Spain', 'Portugal', 'Netherlands', 'Belgium', 'Switzerland', 'Austria', 'Poland', 'Czechia', 'Hungary', 'Romania', 'Sweden', 'Norway', 'Finland', 'Denmark', 'Ireland', 'Greece', 'Ukraine', 'Russia', 'Iceland'],
  'Asia Pacific': ['India', 'China', 'Japan', 'South Korea', 'Vietnam', 'Thailand', 'Malaysia', 'Indonesia', 'Philippines', 'Myanmar', 'Australia', 'New Zealand', 'Mongolia', 'Bangladesh', 'Pakistan', 'Taiwan', 'Papua New Guinea', 'Nepal', 'Cambodia', 'Laos', 'Sri Lanka'],
}

function countryRegion(name: string) {
  if (REGION_COUNTRIES.Americas.includes(name)) return 'Americas'
  if (REGION_COUNTRIES.Europe.includes(name)) return 'Europe'
  if (REGION_COUNTRIES['Asia Pacific'].includes(name)) return 'Asia Pacific'
  return 'Middle East & Africa'
}

function rateClass(rate: number) {
  if (rate < 2) return 'is-low'
  if (rate < 5) return 'is-moderate'
  return 'is-high'
}

function rateLabel(rate: number) {
  if (rate < 2) return 'Below 2%'
  if (rate < 5) return 'Near target'
  return 'Above 5%'
}

export function InflationMapPage() {
  const [selectedCountry, setSelectedCountry] = useState('United States')
  const [region, setRegion] = useState('All regions')
  const [filter, setFilter] = useState<InflationFilter>('all')
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)

  const countries = useMemo<InflationCountry[]>(() =>
    Object.entries(INFLATION_BY_ISO).map(([code, value]) => ({
      code,
      name: value.name,
      rate: value.rate,
      region: countryRegion(value.name),
    })), [])

  const selected = countries.find((country) => country.name === selectedCountry) ?? countries[0]
  const average = countries.reduce((sum, country) => sum + country.rate, 0) / countries.length
  const aboveFive = countries.filter((country) => country.rate >= 5).length
  const ranked = useMemo(() => [...countries].sort((a, b) => b.rate - a.rate), [countries])
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return countries
      .filter((country) => region === 'All regions' || country.region === region)
      .filter((country) => {
        if (filter === 'near-target') return country.rate >= 2 && country.rate < 5
        if (filter === 'above-target') return country.rate >= 2
        if (filter === 'high') return country.rate >= 5
        return true
      })
      .filter((country) => !query || country.name.toLowerCase().includes(query))
      .sort((a, b) => b.rate - a.rate)
  }, [countries, filter, region, search])

  return (
    <main id="main-content" className="im-page lp-page" style={{ paddingTop: 0 }}>
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <nav className="lp-breadcrumb" aria-label="Breadcrumb">
            <span>Markets</span><ChevronRight size={13} aria-hidden="true" /><span>Economy</span><ChevronRight size={13} aria-hidden="true" /><strong>Inflation</strong>
          </nav>
          <div className="lp-hero-eyebrow"><Globe2 size={13} aria-hidden="true" /> Economic trends · Illustrative</div>
          <h1>Global inflation map.</h1>
          <p className="lp-hero-sub">Compare consumer price growth across economies and see where inflation is running hottest.</p>
        </div>
      </section>

      <div className="tv-container im-container" style={{ paddingTop: 38 }}>

        <section className="im-stats" aria-label="Inflation overview">
          <article className="im-stat-card">
            <span className="im-stat-label">Average inflation</span>
            <strong>{average.toFixed(1)}<small>%</small></strong>
            <span className="im-stat-foot"><Globe2 size={13} /> Across {countries.length} tracked economies</span>
          </article>
          <article className="im-stat-card">
            <span className="im-stat-label">Above 5% inflation</span>
            <strong>{aboveFive}<small> economies</small></strong>
            <span className="im-stat-foot"><TrendingUp size={13} /> Higher pressure band</span>
          </article>
          <article className="im-stat-card im-stat-target">
            <span className="im-stat-label">Reference target</span>
            <strong>2.0<small>%</small></strong>
            <span className="im-stat-foot"><Target size={13} /> Common central bank benchmark</span>
          </article>
        </section>

        <section className="im-main-grid" aria-label="Inflation map and country snapshot">
          <article className="im-panel im-map-panel">
            <div className="im-panel-head">
              <div>
                <span className="im-kicker">COUNTRY COMPARISON</span>
                <h2>Inflation rate <span>·</span> year over year</h2>
              </div>
              <label className="im-select-wrap">
                <span className="sr-only">Filter country list by region</span>
                <select value={region} onChange={(event) => setRegion(event.target.value)}>
                  <option>All regions</option>
                  <option>Americas</option>
                  <option>Europe</option>
                  <option>Asia Pacific</option>
                  <option>Middle East & Africa</option>
                </select>
                <SlidersHorizontal size={14} aria-hidden="true" />
              </label>
            </div>
            <div className="im-map-frame">
              <WorldInflationMap
                theme="dark"
                selectedCountry={selectedCountry}
                onCountrySelect={({ name }) => setSelectedCountry(name)}
              />
            </div>
            <div className="im-map-foot">
              <span>Annual consumer price change</span>
              <span>Click a country to inspect</span>
            </div>
          </article>

          <aside className="im-side-stack">
            {selected && (
              <article className="im-panel im-selected-card">
                <div className="im-panel-head im-selected-head">
                  <div>
                    <span className="im-kicker">SELECTED ECONOMY</span>
                    <h2>{selected.name}</h2>
                  </div>
                  <span className={`im-rate-orb ${rateClass(selected.rate)}`}>{selected.name.slice(0, 2).toUpperCase()}</span>
                </div>
                <div className="im-selected-rate">
                  <strong>{selected.rate.toFixed(1)}%</strong>
                  <span className={`im-rate-state ${rateClass(selected.rate)}`}>
                    {selected.rate >= 2 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {rateLabel(selected.rate)}
                  </span>
                </div>
                <div className="im-target-meter" aria-label={`${selected.name} inflation compared with 2 percent reference target`}>
                  <div className="im-target-fill" style={{ width: `${Math.min((selected.rate / 30) * 100, 100)}%` }} />
                  <span className="im-target-marker" />
                </div>
                <div className="im-target-labels"><span>0%</span><span>2% reference</span><span>30%+</span></div>
                <div className="im-selected-meta"><span>Indicator</span><b>Inflation rate</b><span>Region</span><b>{selected.region}</b></div>
              </article>
            )}

            <article className="im-panel im-ranking-card">
              <div className="im-panel-head">
                <div>
                  <span className="im-kicker">GLOBAL RANKING</span>
                  <h2>Highest inflation</h2>
                </div>
                <span className="im-count-pill">TOP 5</span>
              </div>
              <div className="im-ranking-list">
                {ranked.slice(0, 5).map((country, index) => (
                  <button
                    type="button"
                    key={country.code}
                    className={`im-ranking-row ${selectedCountry === country.name ? 'is-selected' : ''}`}
                    onClick={() => setSelectedCountry(country.name)}
                  >
                    <span className="im-rank-num">{String(index + 1).padStart(2, '0')}</span>
                    <span className="im-rank-country">{country.name}<small>{country.region}</small></span>
                    <strong>{country.rate.toFixed(1)}%</strong>
                  </button>
                ))}
              </div>
            </article>
          </aside>
        </section>

        <section className="im-country-section">
          <div className="im-country-heading">
            <div>
              <span className="im-kicker">EXPLORE THE DATA</span>
              <h2>Inflation by country</h2>
              <p>Scan country readings, narrow the list, and select an economy to highlight it on the map.</p>
            </div>
            <div className="im-search">
              <Search size={15} aria-hidden="true" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search countries" aria-label="Search countries" />
              {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
            </div>
          </div>

          <div className="im-filter-row" role="tablist" aria-label="Filter inflation list">
            {([
              ['all', 'All economies'],
              ['near-target', '2–5%'],
              ['above-target', 'Above 2%'],
              ['high', 'Above 5%'],
            ] as [InflationFilter, string][]).map(([id, label]) => (
              <button type="button" role="tab" aria-selected={filter === id} className={filter === id ? 'is-active' : ''} key={id} onClick={() => setFilter(id)}>{label}</button>
            ))}
            <span className="im-result-count">{filtered.length} countries</span>
          </div>

          <div className="im-country-grid">
            {filtered.slice(0, showAll ? 48 : 12).map((country, index) => (
              <button
                type="button"
                className={`im-country-row ${selectedCountry === country.name ? 'is-selected' : ''}`}
                key={country.code}
                onClick={() => setSelectedCountry(country.name)}
              >
                <span className="im-country-rank">{String(index + 1).padStart(2, '0')}</span>
                <span className={`im-country-avatar ${rateClass(country.rate)}`}>{country.name.slice(0, 1)}</span>
                <span className="im-country-name">{country.name}<small>{country.region}</small></span>
                <span className="im-country-bar"><i style={{ width: `${Math.min((country.rate / 30) * 100, 100)}%` }} /></span>
                <strong className={rateClass(country.rate)}>{country.rate.toFixed(1)}%</strong>
              </button>
            ))}
            {filtered.length === 0 && <div className="im-empty">No countries match this search.</div>}
          </div>
          {filtered.length > 12 && (
            <button type="button" className="im-show-more" onClick={() => setShowAll((value) => !value)}>
              {showAll ? 'Show fewer economies' : 'Show more economies'} <ChevronRight size={15} className={showAll ? 'is-turned' : ''} />
            </button>
          )}
        </section>

        <aside className="im-disclaimer"><span>DATA NOTE</span> Values are illustrative sample data for this frontend demo and are not live economic releases or investment advice.</aside>
      </div>
    </main>
  )
}
