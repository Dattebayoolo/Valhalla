import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Database,
  Globe2,
  Rocket,
  Search,
  Sparkles,
} from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { DottedGlobeCanvas } from '../components/PricingPage'
import {
  EXCHANGE_COVERAGE,
  FEATURE_CATEGORIES,
  WHATS_NEW_ITEMS,
  type ExchangeRow,
} from '../data/navbarPagesData'
import './navbarPages.css'
import './morePages.css'

export function FeaturesPage({
  onOpenPricing,
  onNavigate,
}: {
  onOpenPricing: () => void
  onNavigate: (hash: string) => void
}) {
  const [activeId, setActiveId] = useState(FEATURE_CATEGORIES[0].id)
  const active = FEATURE_CATEGORIES.find((c) => c.id === activeId) ?? FEATURE_CATEGORIES[0]

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            <span>Platform capabilities</span>
          </div>
          <h1>Supercharged Supercharts.</h1>
          <p className="lp-hero-sub">
            Every charting surface, screener, options payoff tool, macro map, and community script unified inside one calm obsidian terminal.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={() => onNavigate('#/chart')}>
              Open Supercharts <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="lp-cta-secondary" onClick={onOpenPricing}>
              View plans
            </button>
          </div>
          <div className="tv-pill-tabs" role="tablist" aria-label="Feature categories" style={{ justifyContent: 'center', flexWrap: 'wrap', marginTop: 28, marginBottom: 0 }}>
            {FEATURE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={cat.id === activeId}
                className={cat.id === activeId ? 'is-active' : ''}
                onClick={() => setActiveId(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-card" style={{ padding: 34, marginBottom: 46 }}>
            <div className="lp-grid-2" style={{ alignItems: 'center', gap: 32 }}>
              <div>
                <span className="lp-label-blue">{active.accent.toUpperCase()}</span>
                <h2 style={{ margin: '0 0 12px', fontSize: 'clamp(26px, 2.8vw, 38px)', letterSpacing: '-0.025em', color: '#fff' }}>
                  {active.title}
                </h2>
                <p className="lp-muted" style={{ margin: '0 0 22px', lineHeight: 1.62, fontSize: 15.5 }}>
                  {active.summary}
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 26px', display: 'grid', gap: 10 }}>
                  {active.bullets.map((b) => (
                    <li key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 14.5, color: '#d7dce8' }}>
                      <Check size={16} className="nv-up" style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="lp-cta-primary lp-cta-primary--sm"
                  onClick={() => onNavigate(active.route)}
                >
                  {active.cta} <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div
                style={{
                  borderRadius: 16,
                  padding: 40,
                  background: 'radial-gradient(circle at 32% 26%, rgba(92,141,255,0.22), rgba(9,11,16,0.96) 72%)',
                  border: '1px solid rgba(92,141,255,0.28)',
                  textAlign: 'center',
                }}
              >
                <span className="lp-label-blue">{active.metricLabel.toUpperCase()}</span>
                <div style={{ fontSize: 'clamp(44px, 5vw, 68px)', fontWeight: 800, letterSpacing: '-0.03em', margin: '6px 0', color: '#fff' }}>
                  {active.metricValue}
                </div>
                <span className="lp-muted" style={{ fontSize: 13.5 }}>Ready inside {active.label}</span>
              </div>
            </div>
          </div>

          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Explore all modules</h2>
              <p className="lp-section-sub">Jump straight into any Valhalla workspace.</p>
            </div>
          </div>
          <div className="lp-grid-4">
            {FEATURE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="lp-card lp-card--interactive"
                onClick={() => onNavigate(cat.route)}
              >
                <span className="lp-label-blue">{cat.label.toUpperCase()}</span>
                <strong style={{ display: 'block', fontSize: 16, marginBottom: 6, color: '#fff' }}>{cat.title}</strong>
                <p className="lp-muted" style={{ margin: '0 0 14px', fontSize: 13.5, lineHeight: 1.5 }}>
                  {cat.summary}
                </p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: '#8eb2ff', fontWeight: 600 }}>
                  {cat.cta} <ArrowRight size={13} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export function WhatsNewPage() {
  const [cat, setCat] = useState<'All' | (typeof WHATS_NEW_ITEMS)[number]['category']>('All')
  const categories = ['All', 'Options', 'Platform', 'Screeners', 'Charts', 'Data', 'Brokers'] as const
  const list = useMemo(
    () => (cat === 'All' ? WHATS_NEW_ITEMS : WHATS_NEW_ITEMS.filter((n) => n.category === cat)),
    [cat]
  )

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Rocket size={13} aria-hidden="true" />
            <span>Showing {list.length} of {WHATS_NEW_ITEMS.length} · Latest v4.12</span>
          </div>
          <h1>What&apos;s new.</h1>
          <p className="lp-hero-sub">
            Recent platform releases, workspace upgrades, and global market data expansions.
          </p>
          <div className="tv-pill-tabs" role="tablist" aria-label="Filter releases" style={{ justifyContent: 'center', flexWrap: 'wrap', marginTop: 26, marginBottom: 0 }}>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cat === c}
                className={cat === c ? 'is-active' : ''}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap" style={{ display: 'grid', gap: 16 }}>
          {list.map((item) => (
            <article key={item.id} className="lp-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span className="lp-tag lp-tag--blue">{item.category}</span>
                <span className="lp-tag nv-mono">{item.version}</span>
                <span className="lp-muted" style={{ fontSize: 12.5 }}>{item.date}</span>
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 22, letterSpacing: '-0.02em', color: '#fff' }}>{item.title}</h2>
              <p className="lp-muted" style={{ margin: '0 0 16px', fontSize: 15, lineHeight: 1.58 }}>{item.summary}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                {item.highlights.map((h) => (
                  <li key={h} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, color: '#d7dce8' }}>
                    <Check size={14} className="nv-up" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export function DataCoveragePage({ onOpenPricing }: { onOpenPricing: () => void }) {
  const [region, setRegion] = useState<'All' | ExchangeRow['region']>('All')
  const [asset, setAsset] = useState<'All' | ExchangeRow['asset']>('All')
  const [tier, setTier] = useState<'free' | 'pro'>('pro')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EXCHANGE_COVERAGE.filter((row) => {
      if (region !== 'All' && row.region !== region) return false
      if (asset !== 'All' && row.asset !== asset) return false
      if (q && !`${row.code} ${row.name} ${row.country}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [region, asset, query])

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Database size={13} aria-hidden="true" />
            <span>Global market data</span>
          </div>
          <h1>Markets, all of them.</h1>
          <p className="lp-hero-sub">
            Your single entry point to global equities, futures, options, sovereign yields, FX composites, and on-chain crypto liquidity.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={onOpenPricing}>
              Subscribe to real-time data
            </button>
            <a href="#exchange-directory" className="lp-cta-secondary">
              Browse exchanges
            </a>
          </div>
          <div className="nv-globe-wrap" aria-hidden="true" style={{ marginTop: 28 }}>
            <DottedGlobeCanvas />
          </div>
        </div>
      </section>

      <section id="exchange-directory" className="lp-section">
        <div className="lp-wrap">
          <div className="lp-grid-4" style={{ marginBottom: 40 }}>
            <article className="lp-card">
              <span className="lp-label-blue">GLOBAL VENUES</span>
              <div className="lp-kpi">100+</div>
              <span className="lp-muted" style={{ fontSize: 13 }}><Globe2 size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 5 }} />Across 50+ countries</span>
            </article>
            <article className="lp-card">
              <span className="lp-label-blue">TRACKED SYMBOLS</span>
              <div className="lp-kpi">150K+</div>
              <span className="lp-muted" style={{ fontSize: 13 }}>Equities, FX, rates &amp; crypto</span>
            </article>
            <article className="lp-card">
              <span className="lp-label-blue">MACRO SERIES</span>
              <div className="lp-kpi">90+</div>
              <span className="lp-muted" style={{ fontSize: 13 }}>Inflation, GDP &amp; policy rates</span>
            </article>
            <article className="lp-card">
              <span className="lp-label-blue">UPTIME TARGET</span>
              <div className="lp-kpi nv-up">99.99%</div>
              <span className="lp-muted" style={{ fontSize: 13 }}>Direct venue feed specs</span>
            </article>
          </div>

          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Exchange directory</h2>
              <p className="lp-section-sub">Showing <strong style={{ color: '#fff' }}>{filtered.length}</strong> of {EXCHANGE_COVERAGE.length} venues.</p>
            </div>
            {(query || region !== 'All' || asset !== 'All') && (
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => { setQuery(''); setRegion('All'); setAsset('All') }}>
                Reset filters
              </button>
            )}
          </div>

          <div className="nv-toolbar" style={{ marginBottom: 18 }}>
            <div className="nv-search-box">
              <Search size={15} aria-hidden="true" />
              <input
                className="nv-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search exchange code, venue, or country..."
                aria-label="Search exchange coverage"
              />
            </div>

            <div className="nv-pills">
              <select className="nv-select" aria-label="Filter by region" value={region} onChange={(e) => setRegion(e.target.value as 'All' | ExchangeRow['region'])}>
                <option value="All">All regions</option>
                <option value="Americas">Americas</option>
                <option value="Europe">Europe</option>
                <option value="Asia-Pacific">Asia-Pacific</option>
                <option value="Global">Global</option>
              </select>
              <select className="nv-select" aria-label="Filter by asset class" value={asset} onChange={(e) => setAsset(e.target.value as 'All' | ExchangeRow['asset'])}>
                <option value="All">All asset classes</option>
                <option value="Stocks">Stocks</option>
                <option value="ETFs">ETFs</option>
                <option value="Futures">Futures</option>
                <option value="Forex">Forex</option>
                <option value="Crypto">Crypto</option>
                <option value="Bonds">Bonds</option>
              </select>
              <div className="tv-pill-tabs xs">
                <button type="button" className={tier === 'free' ? 'is-active' : ''} onClick={() => setTier('free')}>Free tier</button>
                <button type="button" className={tier === 'pro' ? 'is-active' : ''} onClick={() => setTier('pro')}>Real-time</button>
              </div>
            </div>
          </div>

          <div className="lp-table-surface">
            <table className="nv-table">
              <thead>
                <tr>
                  <th>Prefix</th>
                  <th>Exchange / Feed</th>
                  <th>Region</th>
                  <th>Asset</th>
                  <th className="is-right">Symbols</th>
                  <th>Feed status ({tier === 'pro' ? 'Real-time' : 'Free'})</th>
                  <th>Trading hours</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const status = tier === 'pro' ? row.feedPro : row.feedFree
                  return (
                    <tr key={row.code}>
                      <td><strong className="nv-mono" style={{ color: '#8eb2ff' }}>{row.code}</strong></td>
                      <td>
                        <strong style={{ color: '#fff' }}>{row.name}</strong>
                        <div className="lp-muted" style={{ fontSize: 12 }}>{row.country}</div>
                      </td>
                      <td>{row.region}</td>
                      <td><span className="lp-tag">{row.asset}</span></td>
                      <td className="is-right nv-mono">{row.symbols}</td>
                      <td>
                        <span className={`lp-tag ${status === 'Real-time' ? 'lp-tag--up' : status === 'Delayed 15m' ? 'lp-tag--gold' : ''}`}>
                          {status}
                        </span>
                      </td>
                      <td className="lp-muted nv-mono" style={{ fontSize: 12 }}>{row.hours}</td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <div className="nv-empty">
                        <span>No exchanges match your current filters.</span>
                        <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => { setQuery(''); setRegion('All'); setAsset('All') }}>
                          Clear filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}
