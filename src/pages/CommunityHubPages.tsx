import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Award,
  Code2,
  Copy,
  Lock,
  MessageSquare,
  Rocket,
  Search,
  Star,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import {
  COMMUNITY_STATS,
  CONTEST_EVENTS,
  LEAP_LEADERBOARD,
  SCRIPTS_LIBRARY,
  WALL_OF_LOVE_POSTS,
  type ScriptItem,
} from '../data/navbarPagesData'
import heroEarthImg from '../assets/hero-earth.jpg'
import footerRocketImg from '../assets/footer-rocket.jpg'
import './navbarPages.css'
import './morePages.css'

export function ScriptsPage({
  initialTab = 'popular',
  onOpenChart,
}: {
  initialTab?: 'popular' | 'marketplace' | 'editors'
  onOpenChart: () => void
}) {
  const [tab, setTab] = useState<'popular' | 'marketplace' | 'editors'>(initialTab)
  const [kind, setKind] = useState<'All' | ScriptItem['kind']>('All')
  const [openSourceOnly, setOpenSourceOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [activeScript, setActiveScript] = useState<ScriptItem | null>(null)
  const [boosts, setBoosts] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (!activeScript) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActiveScript(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeScript])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SCRIPTS_LIBRARY.filter((sc) => {
      if (tab === 'marketplace' && sc.access !== 'Marketplace') return false
      if (tab === 'editors' && !sc.editorsPick) return false
      if (kind !== 'All' && sc.kind !== kind) return false
      if (openSourceOnly && sc.access !== 'Open-source') return false
      if (q && !`${sc.title} ${sc.author} ${sc.excerpt}`.toLowerCase().includes(q)) return false
      return true
    }).sort((a, b) => b.boosts - a.boosts)
  }, [tab, kind, openSourceOnly, query])

  function copyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Code2 size={13} aria-hidden="true" />
            <span>{tab === 'marketplace' ? 'Verified authors · ValScript' : 'Created by traders · ValScript'}</span>
          </div>
          <h1>{tab === 'marketplace' ? 'Indicator marketplace.' : 'Indicators and strategies.'}</h1>
          <p className="lp-hero-sub">
            {tab === 'marketplace'
              ? 'Discover audited indicator suites and algorithmic bundles published by verified quant authors.'
              : 'Explore open-source studies, automated strategies, and reusable libraries ready for Supercharts.'}
          </p>
          <div className="tv-pill-tabs" style={{ justifyContent: 'center', marginTop: 26, marginBottom: 0 }} role="tablist" aria-label="Scripts catalog tab">
            {([
              ['popular', 'Popular'],
              ['marketplace', 'Marketplace'],
              ['editors', "Editors' picks"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={tab === id ? 'is-active' : ''}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="nv-toolbar" style={{ marginBottom: 24 }}>
            <div className="nv-search-box">
              <Search size={15} aria-hidden="true" />
              <input
                className="nv-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search indicators, strategies, or authors..."
                aria-label="Search scripts"
              />
            </div>
            <div className="nv-pills">
              <select
                className="nv-select"
                aria-label="Script type"
                value={kind}
                onChange={(e) => setKind(e.target.value as 'All' | ScriptItem['kind'])}
              >
                <option value="All">All types</option>
                <option value="Indicator">Indicators</option>
                <option value="Strategy">Strategies</option>
                <option value="Library">Libraries</option>
              </select>
              <button
                type="button"
                className={`lp-cta-secondary lp-cta-secondary--sm`}
                style={openSourceOnly ? { background: 'rgba(92,141,255,0.2)', borderColor: 'rgba(92,141,255,0.6)', color: '#fff' } : undefined}
                aria-pressed={openSourceOnly}
                onClick={() => setOpenSourceOnly((v) => !v)}
              >
                <Lock size={13} aria-hidden="true" /> Open-source only
              </button>
            </div>
          </div>

          <div className="lp-grid-3">
            {list.length === 0 && (
              <div className="lp-card nv-empty" style={{ gridColumn: '1 / -1' }}>
                <span>No scripts match your current search or filters.</span>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => { setQuery(''); setKind('All'); setOpenSourceOnly(false); setTab('popular') }}>
                  Reset filters
                </button>
              </div>
            )}
            {list.map((sc) => {
              const isBoosted = Boolean(boosts[sc.id])
              return (
                <article key={sc.id} className="lp-card" style={{ display: 'flex', flexDirection: 'column', padding: 20 }}>
                  <div className={`nv-script-thumb is-${sc.tone}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="lp-tag lp-tag--blue">{sc.kind}</span>
                      <span className={`lp-tag ${sc.access === 'Marketplace' ? 'lp-tag--gold' : 'lp-tag--up'}`}>
                        {sc.price ?? sc.access}
                      </span>
                    </div>
                    <svg viewBox="0 0 240 52" style={{ width: '100%', height: 52 }} aria-hidden="true">
                      <path
                        d={
                          sc.tone === 'purple'
                            ? 'M0 40 L28 32 L54 36 L86 18 L118 24 L152 10 L186 20 L214 8 L240 14'
                            : sc.tone === 'teal'
                              ? 'M0 36 L34 38 L66 20 L98 26 L130 14 L162 28 L196 12 L240 18'
                              : sc.tone === 'amber'
                                ? 'M0 28 L30 34 L62 18 L94 22 L126 12 L158 30 L192 16 L240 10'
                                : 'M0 44 L36 30 L72 34 L108 16 L144 20 L180 12 L212 18 L240 6'
                        }
                        fill="none"
                        stroke={sc.tone === 'purple' ? '#a855f7' : sc.tone === 'teal' ? '#12c49e' : sc.tone === 'amber' ? '#f59e0b' : '#5c8dff'}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <h2 style={{ margin: '0 0 8px', fontSize: 18, lineHeight: 1.3, color: '#fff' }}>{sc.title}</h2>
                  <p className="lp-muted" style={{ margin: '0 0 16px', fontSize: 13.5, lineHeight: 1.55, flex: 1 }}>
                    {sc.excerpt}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5, color: '#8f99ad', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <strong style={{ color: '#e2e7f2' }}>{sc.author}</strong> · {sc.date}
                      {sc.rating && (
                        <span style={{ marginLeft: 8, color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Star size={11} fill="currentColor" aria-hidden="true" /> {sc.rating}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MessageSquare size={13} aria-hidden="true" /> {sc.comments}
                      </span>
                      <button
                        type="button"
                        aria-pressed={isBoosted}
                        aria-label={`Boost ${sc.title}`}
                        className={`lp-tag ${isBoosted ? 'lp-tag--blue' : ''}`}
                        style={{ border: 0, cursor: 'pointer', padding: '4px 9px' }}
                        onClick={() => setBoosts((prev) => ({ ...prev, [sc.id]: !prev[sc.id] }))}
                      >
                        <Rocket size={12} aria-hidden="true" /> {sc.boosts + (isBoosted ? 1 : 0)}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" style={{ flex: 1 }} onClick={() => setActiveScript(sc)}>
                      <Code2 size={14} aria-hidden="true" /> Inspect script
                    </button>
                    <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={onOpenChart}>
                      Use on chart
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {activeScript && (
        <div className="nv-modal-backdrop" role="dialog" aria-modal="true" aria-label={activeScript.title} onClick={() => setActiveScript(null)}>
          <div className="nv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="nv-modal-head">
              <div>
                <h3>{activeScript.title}</h3>
                <div className="lp-muted" style={{ fontSize: 13 }}>by {activeScript.author} · {activeScript.access}</div>
              </div>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" aria-label="Close modal" onClick={() => setActiveScript(null)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="lp-muted" style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.55 }}>{activeScript.excerpt}</p>
            <pre className="lp-code">{activeScript.code}</pre>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => copyCode(activeScript.code)}>
                <Copy size={14} aria-hidden="true" /> {copied ? 'Copied' : 'Copy snippet'}
              </button>
              <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={() => { setActiveScript(null); onOpenChart() }}>
                Apply to Supercharts
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export function LeapPage({ onOpenAuth }: { onOpenAuth: () => void }) {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Upcoming' | 'Completed'>('All')
  const [registered, setRegistered] = useState<string[]>([])

  const filtered = CONTEST_EVENTS.filter((c) => statusFilter === 'All' || c.status === statusFilter)

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={footerRocketImg} alt="" className="lp-hero-bg lp-hero-bg--rocket" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Trophy size={13} aria-hidden="true" />
            <span>Risk-free paper competitions</span>
          </div>
          <h1>The Leap.</h1>
          <p className="lp-hero-sub">
            Compete against traders worldwide in zero-risk simulated tournaments with real cash prize pools and verified leaderboards.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={onOpenAuth}>
              Join the next contest <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Featured competitions</h2>
              <p className="lp-section-sub">Browse active, upcoming, and completed community tournaments.</p>
            </div>
            <div className="tv-pill-tabs xs" role="tablist" aria-label="Filter contest status">
              {(['All', 'Active', 'Upcoming', 'Completed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === st}
                  className={statusFilter === st ? 'is-active' : ''}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="lp-grid-3" style={{ marginBottom: 48 }}>
            {filtered.map((c) => {
              const isJoined = registered.includes(c.id)
              return (
                <article key={c.id} className="lp-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="lp-muted" style={{ fontSize: 12 }}>{c.dates}</span>
                    <span className={`lp-tag ${c.status === 'Active' ? 'lp-tag--up' : c.status === 'Upcoming' ? 'lp-tag--gold' : ''}`}>
                      {c.status}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 21, color: '#fff' }}>{c.title}</h3>
                  <div className="lp-muted" style={{ fontSize: 13.5 }}>{c.sponsor} · {c.asset}</div>
                  <div className="lp-grid-2" style={{ marginTop: 4 }}>
                    <div>
                      <span className="lp-label-blue" style={{ marginBottom: 2 }}>PRIZE POOL</span>
                      <div className="nv-mono" style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{c.prizePool}</div>
                    </div>
                    <div>
                      <span className="lp-label-blue" style={{ marginBottom: 2 }}>FIELD</span>
                      <div style={{ fontSize: 14, color: '#d7dce8', fontWeight: 600 }}>{c.participants}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={c.status === 'Completed' ? 'lp-cta-secondary lp-cta-secondary--sm' : 'lp-cta-primary lp-cta-primary--sm'}
                    style={{ marginTop: 8, width: '100%' }}
                    disabled={c.status === 'Completed'}
                    onClick={() => setRegistered((prev) => (prev.includes(c.id) ? prev : [...prev, c.id]))}
                  >
                    {c.status === 'Completed' ? 'Results finalized' : isJoined ? 'Registered (demo)' : 'Register free'}
                  </button>
                </article>
              )
            })}
          </div>

          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Top leaderboard standings</h2>
              <p className="lp-section-sub">Illustrative results from the Autumn Multi-Asset Cup.</p>
            </div>
          </div>
          <div className="lp-table-surface">
            <table className="nv-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Trader</th>
                  <th>Country</th>
                  <th className="is-right">Return</th>
                  <th className="is-right">Trades</th>
                  <th className="is-right">Win rate</th>
                  <th className="is-right">Sharpe</th>
                  <th className="is-right">Prize</th>
                </tr>
              </thead>
              <tbody>
                {LEAP_LEADERBOARD.map((row) => (
                  <tr key={row.rank}>
                    <td>
                      <span className={`lp-tag ${row.rank <= 3 ? 'lp-tag--gold' : ''}`}>
                        #{row.rank}
                      </span>
                    </td>
                    <td><strong style={{ color: '#fff' }}>{row.trader}</strong></td>
                    <td className="lp-muted">{row.country}</td>
                    <td className="is-right nv-mono nv-up"><strong>{row.profitPct}</strong></td>
                    <td className="is-right nv-mono">{row.trades}</td>
                    <td className="is-right nv-mono">{row.winRate}</td>
                    <td className="is-right nv-mono">{row.sharpe}</td>
                    <td className="is-right nv-mono">{row.prize}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}

export function SocialNetworkPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Users size={13} aria-hidden="true" />
            <span>Global trading community</span>
          </div>
          <h1>Trading, never alone.</h1>
          <p className="lp-hero-sub">
            Join over 100 million traders, chartists, and script authors sharing market theses, backtests, and open-source tools across every asset class.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={() => onNavigate('#/ideas')}>
              Explore ideas <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => onNavigate('#/scripts')}>
              Browse scripts
            </button>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-grid-4" style={{ marginBottom: 44 }}>
            {COMMUNITY_STATS.map((s) => (
              <article key={s.label} className="lp-card" style={{ textAlign: 'center', padding: 28 }}>
                <div className="lp-kpi">{s.value}</div>
                <div className="lp-muted" style={{ fontSize: 13.5 }}>{s.label}</div>
              </article>
            ))}
          </div>

          <div className="lp-section-head">
            <h2 className="lp-section-title">Built by traders</h2>
          </div>
          <div className="lp-grid-3" style={{ marginBottom: 48 }}>
            <button type="button" className="lp-card lp-card--interactive" onClick={() => onNavigate('#/ideas')}>
              <MessageSquare size={22} style={{ color: '#5c8dff', marginBottom: 12 }} aria-hidden="true" />
              <h3 style={{ margin: '0 0 8px', fontSize: 20, color: '#fff' }}>Trading ideas</h3>
              <p className="lp-muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>Follow live setups, macro playbooks, and chart markups with transparent outcome tracking.</p>
            </button>
            <button type="button" className="lp-card lp-card--interactive" onClick={() => onNavigate('#/scripts')}>
              <Code2 size={22} style={{ color: '#12c49e', marginBottom: 12 }} aria-hidden="true" />
              <h3 style={{ margin: '0 0 8px', fontSize: 20, color: '#fff' }}>ValScript indicators</h3>
              <p className="lp-muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>Audit open-source formulas or discover verified tools inside the Indicator Marketplace.</p>
            </button>
            <button type="button" className="lp-card lp-card--interactive" onClick={() => onNavigate('#/the-leap')}>
              <Award size={22} style={{ color: '#fbbf24', marginBottom: 12 }} aria-hidden="true" />
              <h3 style={{ margin: '0 0 8px', fontSize: 20, color: '#fff' }}>The Leap contests</h3>
              <p className="lp-muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>Test discipline in seasonal paper-trading competitions with public leaderboards.</p>
            </button>
          </div>

          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Voices from #Valhalla</h2>
              <p className="lp-section-sub">What systematic, macro, and discretionary traders say.</p>
            </div>
            <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/wall-of-love')}>
              See all posts <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="lp-grid-4">
            {WALL_OF_LOVE_POSTS.slice(0, 4).map((p) => (
              <article key={p.id} className="lp-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <strong style={{ fontSize: 14, color: '#fff' }}>{p.handle}</strong>
                  <span className="lp-label-blue" style={{ marginBottom: 0 }}>{p.category}</span>
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 13.5, color: '#cbd2e1', lineHeight: 1.58 }}>&ldquo;{p.quote}&rdquo;</p>
                <span className="lp-muted" style={{ fontSize: 12 }}>{p.role}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export function WallOfLovePage() {
  const [cat, setCat] = useState('All')
  const cats = ['All', 'Charts', 'Data', 'ValScript', 'Brokers', 'Mobile']
  const list = WALL_OF_LOVE_POSTS.filter((p) => cat === 'All' || p.category === cat)

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">#Valhalla</div>
          <h1>Wall of Love.</h1>
          <p className="lp-hero-sub">Real workflows and community highlights from traders building their edge on Valhalla.</p>
          <div className="tv-pill-tabs" style={{ justifyContent: 'center', marginTop: 26, marginBottom: 0 }}>
            {cats.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} className={cat === c ? 'is-active' : ''} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
          <div className="lp-muted" style={{ marginTop: 14, fontSize: 13 }}>
            Showing {list.length} of {WALL_OF_LOVE_POSTS.length} community highlights
          </div>
        </div>
      </section>
      <section className="lp-section">
        <div className="lp-wrap lp-grid-3">
          {list.map((p) => (
            <article key={p.id} className="lp-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <strong style={{ display: 'block', fontSize: 15, color: '#fff' }}>{p.handle}</strong>
                  <span className="lp-muted" style={{ fontSize: 12.5 }}>{p.role}</span>
                </div>
                <span className="lp-label-blue" style={{ marginBottom: 0 }}>{p.category}</span>
              </div>
              <p style={{ margin: 0, fontSize: 14.5, color: '#d7dce8', lineHeight: 1.62 }}>&ldquo;{p.quote}&rdquo;</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
