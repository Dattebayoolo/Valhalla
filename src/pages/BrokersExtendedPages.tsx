import { useState } from 'react'
import { ArrowRight, Award, Check, ChevronRight, ShieldCheck, Star, Trophy } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import footerRocketImg from '../assets/footer-rocket.jpg'
import { BROKERS } from '../data/marketData'
import { AWARD_CATEGORIES, BROKER_COMPARE_SPECS } from '../data/navbarPagesData'
import './navbarPages.css'
import './morePages.css'

const COMPARE_NAMES = Object.keys(BROKER_COMPARE_SPECS)

export function BrokerComparePage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [selected, setSelected] = useState<string[]>(['Equiti', 'Pepperstone', 'Interactive Brokers'])

  function toggleBroker(name: string) {
    setSelected((prev) => {
      if (prev.includes(name)) return prev.length > 1 ? prev.filter((n) => n !== name) : prev
      if (prev.length >= 4) return [...prev.slice(1), name]
      return [...prev, name]
    })
  }

  const rows: { label: string; key: keyof (typeof BROKER_COMPARE_SPECS)[string] }[] = [
    { label: 'Minimum deposit', key: 'minDeposit' },
    { label: 'Commissions', key: 'commissions' },
    { label: 'Typical spread', key: 'spread' },
    { label: 'Max leverage', key: 'leverage' },
    { label: 'Regulation', key: 'regulation' },
    { label: 'Supported platforms', key: 'platforms' },
    { label: 'Paper trading', key: 'paperTrading' },
    { label: 'Instruments', key: 'instruments' },
  ]

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <nav className="lp-breadcrumb" aria-label="Breadcrumb">
            <a href="#/brokers" onClick={(e) => { e.preventDefault(); onNavigate('#/brokers') }}>Brokers</a>
            <ChevronRight size={13} aria-hidden="true" />
            <strong>Compare</strong>
          </nav>
          <h1>Compare brokers.</h1>
          <p className="lp-hero-sub">
            Select up to four verified partners to compare fees, spreads, regulation, and platform coverage side by side.
          </p>
          <div className="tv-pill-tabs" style={{ justifyContent: 'center', flexWrap: 'wrap', marginTop: 26, marginBottom: 0 }}>
            {COMPARE_NAMES.map((name) => {
              const active = selected.includes(name)
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  className={active ? 'is-active' : ''}
                  onClick={() => toggleBroker(name)}
                >
                  {active && <Check size={13} aria-hidden="true" />}
                  {name}
                </button>
              )
            })}
          </div>
          <div className="lp-muted" style={{ marginTop: 12, fontSize: 13 }}>
            Comparing <strong style={{ color: '#ffffff' }}>{selected.length}</strong> of 4 max brokers
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Side-by-side matrix</h2>
              <p className="lp-section-sub">Account specs, commissions, and regulation from verified partner listings.</p>
            </div>
            <a href="#/brokers" className="lp-cta-secondary lp-cta-secondary--sm" onClick={(e) => { e.preventDefault(); onNavigate('#/brokers') }}>
              All brokers
            </a>
          </div>

          <div className="lp-table-surface">
            <table className="nv-table">
              <thead>
                <tr>
                  <th style={{ width: 210 }}>Specification</th>
                  {selected.map((name) => {
                    const meta = BROKERS.find((b) => b.name === name)
                    return (
                      <th key={name}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ color: '#ffffff', fontSize: 14, textTransform: 'none', letterSpacing: 0 }}>{name}</span>
                          {meta && (
                            <span className="lp-tag lp-tag--gold">
                              <Star size={11} fill="currentColor" aria-hidden="true" /> {meta.rating}
                            </span>
                          )}
                        </div>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td className="lp-muted"><strong>{row.label}</strong></td>
                    {selected.map((name) => (
                      <td key={name} className="nv-mono" style={{ fontSize: 13 }}>{BROKER_COMPARE_SPECS[name]?.[row.key] ?? '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lp-compare-cta">
            <div>
              <h2>Ready to execute straight from Supercharts?</h2>
              <p>Vote for this year&apos;s standout broker or practice risk-free inside the trading space.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={() => onNavigate('#/broker-awards')}>
                Broker Awards <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/trading')}>
                Trading space
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export function BrokerAwardsPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [year, setYear] = useState('2026')
  const [votes, setVotes] = useState<Record<string, string>>({})

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={footerRocketImg} alt="" className="lp-hero-bg lp-hero-bg--rocket" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Award size={13} aria-hidden="true" />
            <span>Community voted</span>
          </div>
          <h1>Broker Awards.</h1>
          <p className="lp-hero-sub">
            Celebrating the multi-asset brokerages recognized by traders for execution quality, reliability, and transparent pricing.
          </p>
          <div className="tv-pill-tabs" style={{ justifyContent: 'center', marginTop: 26, marginBottom: 0 }}>
            {['2026', '2025', '2024', '2023'].map((y) => (
              <button key={y} type="button" aria-pressed={year === y} className={year === y ? 'is-active' : ''} onClick={() => setYear(y)}>
                {y}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">{year} categories</h2>
              <p className="lp-section-sub">Select any category winner to preview community polling (demo session).</p>
            </div>
            {Object.keys(votes).length > 0 && (
              <span className="lp-tag lp-tag--up">{Object.keys(votes).length} / {AWARD_CATEGORIES.length} voted</span>
            )}
          </div>

          <div className="lp-grid-2">
            {AWARD_CATEGORIES.map((cat) => {
              const myVote = votes[cat.id]
              const totalVotes = cat.nominees.reduce((s, n) => s + n.votes + (myVote === n.name ? 1 : 0), 0)
              return (
                <article key={cat.id} className="lp-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="lp-label-blue" style={{ marginBottom: 0 }}>{year} FINALISTS</span>
                    <Trophy size={18} style={{ color: '#fbbf24' }} aria-hidden="true" />
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: 21, color: '#ffffff' }}>{cat.title}</h3>
                  <p className="lp-muted" style={{ margin: '0 0 20px', fontSize: 14 }}>{cat.subtitle}</p>
                  <div style={{ display: 'grid', gap: 14 }}>
                    {cat.nominees.map((nom) => {
                      const count = nom.votes + (myVote === nom.name ? 1 : 0)
                      const pct = totalVotes > 0 ? (count / totalVotes) * 100 : 0
                      const chosen = myVote === nom.name
                      return (
                        <div key={nom.name}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 13.5 }}>
                            <span>
                              <strong style={{ color: '#ffffff' }}>{nom.name}</strong>{' '}
                              <span className="lp-tag" style={{ marginLeft: 4 }}>{nom.tag}</span>
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span className="nv-mono lp-muted" style={{ fontSize: 12 }}>{pct.toFixed(1)}%</span>
                              <button
                                type="button"
                                className={chosen ? 'lp-cta-primary lp-cta-primary--sm' : 'lp-cta-secondary lp-cta-secondary--sm'}
                                style={chosen ? { height: 28, minWidth: 68, padding: '0 12px', fontSize: 11.5 } : { height: 28, padding: '0 12px', fontSize: 11.5 }}
                                onClick={() => setVotes((prev) => ({ ...prev, [cat.id]: nom.name }))}
                              >
                                {chosen ? 'Voted' : 'Vote'}
                              </button>
                            </div>
                          </div>
                          <div className="nv-bar-track">
                            <div className="nv-bar-fill" style={{ width: `${pct}%`, background: chosen ? '#f59e0b' : '#5c8dff' }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>

          <div className="lp-compare-cta">
            <div>
              <h2>Evaluate winning brokers side by side</h2>
              <p>Inspect spreads, commissions, leverage, and global regulation across all top contenders.</p>
            </div>
            <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={() => onNavigate('#/brokers-compare')}>
              Compare brokers <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

export function TradingSpacePage({
  onNavigate,
  onOpenAuth,
}: {
  onNavigate: (hash: string) => void
  onOpenAuth: () => void
}) {
  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <ShieldCheck size={13} aria-hidden="true" />
            <span>Direct chart execution</span>
          </div>
          <h1>Welcome to the trading space.</h1>
          <p className="lp-hero-sub">
            Practice risk-free with simulated paper fills or connect verified brokers to place orders directly from Supercharts.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={onOpenAuth}>
              Trade risk-free
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => onNavigate('#/brokers')}>
              Explore brokers <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Three ways to trade</h2>
              <p className="lp-section-sub">Move cleanly from simulation to competitive paper leagues to live execution.</p>
            </div>
          </div>

          <div className="lp-grid-3">
            <article className="lp-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="lp-label-blue">01 · PRACTICE</span>
              <h3 style={{ margin: '0 0 8px', fontSize: 21, color: '#ffffff' }}>Paper Trading</h3>
              <p className="lp-muted" style={{ margin: '0 0 22px', fontSize: 14.5, lineHeight: 1.55, flex: 1 }}>
                Test entries, bracket stops, and sizing rules with virtual capital before risking real funds.
              </p>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" style={{ alignSelf: 'flex-start' }} onClick={() => onNavigate('#/chart')}>
                Open Supercharts <ArrowRight size={14} aria-hidden="true" />
              </button>
            </article>
            <article className="lp-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="lp-label-blue">02 · COMPETE</span>
              <h3 style={{ margin: '0 0 8px', fontSize: 21, color: '#ffffff' }}>The Leap</h3>
              <p className="lp-muted" style={{ margin: '0 0 22px', fontSize: 14.5, lineHeight: 1.55, flex: 1 }}>
                Enter seasonal paper-trading competitions sponsored by global derivatives venues.
              </p>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" style={{ alignSelf: 'flex-start' }} onClick={() => onNavigate('#/the-leap')}>
                View contests <ArrowRight size={14} aria-hidden="true" />
              </button>
            </article>
            <article className="lp-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="lp-label-blue">03 · EXECUTE</span>
              <h3 style={{ margin: '0 0 8px', fontSize: 21, color: '#ffffff' }}>Verified Brokers</h3>
              <p className="lp-muted" style={{ margin: '0 0 22px', fontSize: 14.5, lineHeight: 1.55, flex: 1 }}>
                Compare spreads, fees, and multi-jurisdiction regulation across top connected brokerages.
              </p>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" style={{ alignSelf: 'flex-start' }} onClick={() => onNavigate('#/brokers-compare')}>
                Compare partners <ArrowRight size={14} aria-hidden="true" />
              </button>
            </article>
          </div>
        </div>
      </section>
    </main>
  )
}
