import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Download,
  Laptop,
  Monitor,
  Rocket,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react'
import footerRocketImg from '../assets/footer-rocket.jpg'
import heroEarthImg from '../assets/hero-earth.jpg'
import {
  ABOUT_TIMELINE,
  BRAND_SWATCHES,
  BUSINESS_LIBRARIES,
  CAREER_ROLES,
  SHORTCUT_GROUPS,
} from '../data/navbarPagesData'
import './navbarPages.css'
import './morePages.css'

export function DesktopPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [linuxPkg, setLinuxPkg] = useState('.deb (Ubuntu / Debian)')
  const [toast, setToast] = useState('')

  function triggerPreview(platform: string) {
    setToast(`Valhalla Desktop ${platform} installer preview (frontend demo — no file downloaded)`)
    window.setTimeout(() => setToast(''), 2800)
  }

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow"><Monitor size={13} aria-hidden="true" /> Native multi-monitor workspace</div>
          <h1>Extra power. Extra speed. Valhalla Desktop.</h1>
          <p className="lp-hero-sub">
            Dedicated GPU acceleration, detached multi-monitor layouts, and the exact obsidian workspace you already know.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={() => triggerPreview('Windows (x64 / ARM)')}>
              <Download size={16} aria-hidden="true" /> Download for Windows
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => triggerPreview('macOS (Universal)')}>
              <Laptop size={16} aria-hidden="true" /> macOS
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => onNavigate('#/chart')}>
              Launch in browser
            </button>
          </div>
          <div className="lp-sys-row">
            <span>Windows 10/11 (x64 &amp; ARM)</span>
            <span>·</span>
            <span>macOS 13+ (Apple Silicon &amp; Intel)</span>
            <span>·</span>
            <label htmlFor="linux-pkg" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span>Linux:</span>
              <select id="linux-pkg" className="nv-select" style={{ height: 30, fontSize: 12 }} value={linuxPkg} onChange={(e) => setLinuxPkg(e.target.value)}>
                <option>.deb (Ubuntu / Debian)</option>
                <option>AppImage (Universal)</option>
                <option>.rpm (Fedora / RHEL)</option>
              </select>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" style={{ height: 30, padding: '0 12px', fontSize: 12 }} onClick={() => triggerPreview(`Linux ${linuxPkg}`)}>
                Get
              </button>
            </label>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-window" style={{ marginBottom: 34 }} aria-label="Multi-monitor desktop preview">
            <div className="lp-window-bar">
              <span className="lp-window-dot" />
              <span className="lp-window-dot" />
              <span className="lp-window-dot" />
              <span className="lp-window-title">Valhalla Desktop · 3-display synced workspace</span>
            </div>
            <div className="lp-window-body">
              <div className="lp-window-pane">
                <span className="lp-label-blue">DISPLAY 01 · PRIMARY</span>
                <strong style={{ display: 'block', fontSize: 15, marginBottom: 8 }}>Supercharts · AAPL 1D</strong>
                <svg viewBox="0 0 220 56" style={{ width: '100%', height: 56 }} aria-hidden="true">
                  <path d="M0 44 L28 36 L58 40 L90 22 L122 26 L156 12 L190 18 L220 8" fill="none" stroke="#12c49e" strokeWidth="2.2" />
                </svg>
              </div>
              <div className="lp-window-pane">
                <span className="lp-label-blue">DISPLAY 02 · SCAN</span>
                <strong style={{ display: 'block', fontSize: 15, marginBottom: 8 }}>Stock Screener &amp; Heatmap</strong>
                <svg viewBox="0 0 220 56" style={{ width: '100%', height: 56 }} aria-hidden="true">
                  <rect x="0" y="6" width="94" height="44" rx="4" fill="rgba(18,196,158,0.28)" />
                  <rect x="100" y="6" width="60" height="22" rx="4" fill="rgba(18,196,158,0.18)" />
                  <rect x="100" y="32" width="60" height="18" rx="4" fill="rgba(255,85,101,0.24)" />
                  <rect x="166" y="6" width="54" height="44" rx="4" fill="rgba(92,141,255,0.24)" />
                </svg>
              </div>
              <div className="lp-window-pane">
                <span className="lp-label-blue">DISPLAY 03 · OPTIONS</span>
                <strong style={{ display: 'block', fontSize: 15, marginBottom: 8 }}>Options Chain · SPY OPRA</strong>
                <svg viewBox="0 0 220 56" style={{ width: '100%', height: 56 }} aria-hidden="true">
                  <path d="M0 46 L68 46 L112 10 L156 46 L220 46" fill="none" stroke="#5c8dff" strokeWidth="2.2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="lp-grid-3">
            <article className="lp-card">
              <Monitor size={22} style={{ color: '#5c8dff', marginBottom: 12 }} aria-hidden="true" />
              <h2 style={{ margin: '0 0 8px', fontSize: 19 }}>Native multi-monitor sync</h2>
              <p className="lp-muted" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>Link watchlists, symbols, and crosshairs across up to 8 detached windows with zero browser tab clutter.</p>
            </article>
            <article className="lp-card">
              <ShieldCheck size={22} style={{ color: '#12c49e', marginBottom: 12 }} aria-hidden="true" />
              <h2 style={{ margin: '0 0 8px', fontSize: 19 }}>Focused obsidian chrome</h2>
              <p className="lp-muted" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>Dedicated window framing keeps Supercharts, Screeners, and Options calm, responsive, and distraction-free.</p>
            </article>
            <article className="lp-card">
              <Smartphone size={22} style={{ color: '#a5c6ff', marginBottom: 12 }} aria-hidden="true" />
              <h2 style={{ margin: '0 0 8px', fontSize: 19 }}>Cloud-synced everywhere</h2>
              <p className="lp-muted" style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>Layouts, drawings, alerts, and portfolios stay aligned seamlessly across Desktop, Web, iOS, and Android.</p>
            </article>
          </div>
        </div>
      </section>
      {toast && <div className="nv-toast" role="status">{toast}</div>}
    </main>
  )
}

export function BusinessPage() {
  const [filter, setFilter] = useState('All')
  const [copied, setCopied] = useState(false)
  const embedCode = `<script src="https://cdn.valhalla.example/embed/ticker-tape.js" data-theme="obsidian" async></script>`

  const filtered = BUSINESS_LIBRARIES.filter((lib) => {
    if (filter === 'All') return true
    if (filter === 'Open-source') return lib.id === 'lightweight'
    if (filter === 'Widgets') return lib.id === 'widgets'
    return lib.id === 'advanced' || lib.id === 'platform'
  })

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow"><Code2 size={13} aria-hidden="true" /> Enterprise &amp; developer APIs</div>
          <h1>Pulse of the financial web.</h1>
          <p className="lp-hero-sub">
            Embed Valhalla charting libraries, ticker tapes, and execution terminals inside brokerages, exchanges, and fintech apps.
          </p>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Libraries &amp; embeds</h2>
              <p className="lp-section-sub">Choose the integration tier built for your product stack.</p>
            </div>
            <div className="tv-pill-tabs xs" role="tablist" aria-label="Filter library type">
              {['All', 'Open-source', 'Enterprise', 'Widgets'].map((c) => (
                <button key={c} type="button" role="tab" aria-selected={filter === c} className={filter === c ? 'is-active' : ''} onClick={() => setFilter(c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="lp-grid-2" style={{ marginBottom: 24 }}>
            {filtered.map((lib) => (
              <article key={lib.id} className="lp-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="lp-label-blue" style={{ marginBottom: 0 }}>{lib.tag}</span>
                  <span className="nv-mono lp-muted" style={{ fontSize: 12.5 }}>{lib.price}</span>
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: 22, color: '#fff' }}>{lib.name}</h3>
                <p className="lp-muted" style={{ margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.55 }}>{lib.bestFor}</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                  {lib.features.map((f) => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5, color: '#d7dce8' }}>
                      <Check size={14} className="nv-up" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="lp-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <strong style={{ fontSize: 15 }}>Quick embed snippet (illustration)</strong>
              <button
                type="button"
                className="lp-cta-secondary lp-cta-secondary--sm"
                onClick={() => {
                  navigator.clipboard?.writeText(embedCode).catch(() => {})
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                }}
              >
                <Copy size={13} aria-hidden="true" /> {copied ? 'Copied' : 'Copy snippet'}
              </button>
            </div>
            <pre className="lp-code">{embedCode}</pre>
          </div>
        </div>
      </section>
    </main>
  )
}

export function AboutPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">About Valhalla</div>
          <h1>Look first. Then leap.</h1>
          <p className="lp-hero-sub">
            Institutional-grade clarity, calm obsidian surfaces, and disciplined preparation before every market decision.
          </p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={() => onNavigate('#/careers')}>
              Explore careers <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => onNavigate('#/space-mission')}>
              Space mission
            </button>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Our manifesto</h2>
              <p className="lp-section-sub">High-frequency market intelligence shouldn&apos;t feel like clutter.</p>
            </div>
          </div>
          <div className="lp-card" style={{ padding: 34, marginBottom: 40 }}>
            <p style={{ margin: 0, maxWidth: 820, fontSize: 18, lineHeight: 1.65, color: '#d7dce8' }}>
              Valhalla crafts fast, legible workspaces so every trader sees signal before noise — whether
              reading a single intraday candle, scanning sovereign yield curves, or stress-testing an options payoff.
            </p>
          </div>

          <div className="lp-section-head">
            <h2 className="lp-section-title">Milestones</h2>
          </div>
          <div className="lp-grid-4">
            {ABOUT_TIMELINE.map((step) => (
              <article key={step.year} className="lp-card">
                <span className="lp-label-blue">{step.year}</span>
                <h3 style={{ margin: '0 0 8px', fontSize: 18, color: '#fff' }}>{step.title}</h3>
                <p className="lp-muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export function SpaceMissionPage() {
  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero" style={{ minHeight: 590 }}>
        <img src={footerRocketImg} alt="Rocket ascending into low Earth orbit" className="lp-hero-bg lp-hero-bg--rocket" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow"><Rocket size={13} aria-hidden="true" /> Low Earth Orbit · Telemetry preview</div>
          <h1>350 km above the tape.</h1>
          <p className="lp-hero-sub">
            Celebrating global curiosity, engineering ambition, and taking the long view on markets.
          </p>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap lp-grid-3">
          <div className="lp-card">
            <span className="lp-label-blue">PEAK ALTITUDE</span>
            <div className="lp-kpi">350 km</div>
            <p className="lp-muted" style={{ margin: 0, fontSize: 13.5 }}>Sustained low Earth orbit horizon benchmark.</p>
          </div>
          <div className="lp-card">
            <span className="lp-label-blue">COMMUNITY OBSERVERS</span>
            <div className="lp-kpi">4.2M+</div>
            <p className="lp-muted" style={{ margin: 0, fontSize: 13.5 }}>Traders and engineers following launch telemetry.</p>
          </div>
          <div className="lp-card">
            <span className="lp-label-blue">ORBITAL VELOCITY</span>
            <div className="lp-kpi">7.7 km/s</div>
            <p className="lp-muted" style={{ margin: 0, fontSize: 13.5 }}>Continuous real-time trajectory tracking.</p>
          </div>
        </div>
      </section>
    </main>
  )
}

export function CareersPage() {
  const [dept, setDept] = useState('All')
  const [applyRole, setApplyRole] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const depts = ['All', 'Engineering', 'Data', 'Design', 'Research', 'Partnerships']
  const list = CAREER_ROLES.filter((r) => dept === 'All' || r.dept === dept)

  useEffect(() => {
    if (!applyRole) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setApplyRole(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applyRole])

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">{list.length} open roles · Remote-friendly</div>
          <h1>Careers at Valhalla.</h1>
          <p className="lp-hero-sub">Build fast, resilient market tooling used across timezones and asset classes.</p>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-section-head">
            <h2 className="lp-section-title">Open positions</h2>
            <div className="tv-pill-tabs xs" role="tablist" aria-label="Filter department">
              {depts.map((d) => (
                <button key={d} type="button" role="tab" aria-selected={dept === d} className={dept === d ? 'is-active' : ''} onClick={() => setDept(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            {list.map((role) => (
              <article key={role.id} className="lp-row-card">
                <div style={{ flex: '1 1 360px' }}>
                  <span className="lp-label-blue">{role.dept} · {role.type}</span>
                  <h3 style={{ margin: '0 0 6px', fontSize: 20, color: '#fff' }}>{role.title}</h3>
                  <p className="lp-muted" style={{ margin: 0, fontSize: 14 }}>{role.location} · {role.summary}</p>
                </div>
                <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={() => { setApplyRole(role.title); setSubmitted(false) }}>
                  Apply now
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {applyRole && (
        <div className="nv-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Apply for ${applyRole}`} onClick={() => setApplyRole(null)}>
          <div className="nv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="nv-modal-head">
              <h3>{applyRole}</h3>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" aria-label="Close modal" onClick={() => setApplyRole(null)}><X size={16} aria-hidden="true" /></button>
            </div>
            {submitted ? (
              <p className="nv-up" style={{ margin: 0 }}>Application preview recorded for this session (no data transmitted).</p>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }} style={{ display: 'grid', gap: 12 }}>
                <label className="nv-label">
                  <span>Full name</span>
                  <input className="nv-input" required />
                </label>
                <label className="nv-label">
                  <span>Email address</span>
                  <input className="nv-input" type="email" required />
                </label>
                <label className="nv-label">
                  <span>Portfolio or GitHub URL</span>
                  <input className="nv-input" />
                </label>
                <button type="submit" className="lp-cta-primary lp-cta-primary--sm" style={{ justifySelf: 'end', marginTop: 6 }}>Submit preview</button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export function MediaKitPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null)

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">Brand guidelines &amp; tokens</div>
          <h1>Media kit.</h1>
          <p className="lp-hero-sub">Official Valhalla wordmark guidance, palette hex codes, and typography references.</p>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-card" style={{ padding: 48, textAlign: 'center', marginBottom: 40 }}>
            <span className="tv-brand" style={{ fontSize: 42, letterSpacing: '0.16em' }}>VALHALLA</span>
            <p className="lp-muted" style={{ marginTop: 20, fontSize: 14 }}>
              Always preserve the Valhalla blue underline accent and generous clear-space around the wordmark.
            </p>
          </div>

          <div className="lp-section-head">
            <h2 className="lp-section-title">Color palette</h2>
          </div>
          <div className="lp-grid-3" style={{ marginBottom: 40 }}>
            {BRAND_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                className="lp-card lp-card--interactive"
                onClick={() => {
                  navigator.clipboard?.writeText(sw.hex).catch(() => {})
                  setCopiedHex(sw.hex)
                  window.setTimeout(() => setCopiedHex(null), 1500)
                }}
              >
                <div className="nv-swatch" style={{ background: sw.hex }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{sw.name}</strong>
                  <span className="nv-mono" style={{ fontSize: 12.5, color: copiedHex === sw.hex ? '#12c49e' : '#8eb2ff' }}>
                    {copiedHex === sw.hex ? 'Copied!' : sw.hex}
                  </span>
                </div>
                <div className="lp-muted" style={{ fontSize: 13, marginTop: 4 }}>{sw.role}</div>
              </button>
            ))}
          </div>

          <div className="lp-section-head">
            <h2 className="lp-section-title">Typography</h2>
          </div>
          <div className="lp-grid-3">
            <div className="lp-card">
              <span className="lp-label-blue">DISPLAY</span>
              <div style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif", fontSize: 24, fontWeight: 700, color: '#fff' }}>Plus Jakarta Sans</div>
              <p className="lp-muted" style={{ margin: '6px 0 0', fontSize: 13 }}>Headlines &amp; hero wordmarks</p>
            </div>
            <div className="lp-card">
              <span className="lp-label-blue">INTERFACE</span>
              <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 600, color: '#fff' }}>Inter</div>
              <p className="lp-muted" style={{ margin: '6px 0 0', fontSize: 13 }}>Menus, tables &amp; prose</p>
            </div>
            <div className="lp-card">
              <span className="lp-label-blue">MARKET DATA</span>
              <div className="nv-mono" style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>7,430.93</div>
              <p className="lp-muted" style={{ margin: '6px 0 0', fontSize: 13 }}>JetBrains Mono · tabular numerals</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export function AccessibilityPage() {
  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">WCAG 2.1 AA target</div>
          <h1>Accessibility statement.</h1>
          <p className="lp-hero-sub">High-contrast obsidian surfaces, keyboard-first navigation, and full reduced-motion support.</p>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="lp-card" style={{ padding: 30, marginBottom: 32 }}>
            <h2 className="lp-section-title" style={{ marginBottom: 18 }}>Our standards</h2>
            <p className="lp-muted" style={{ margin: 0, maxWidth: 820, fontSize: 15.5, lineHeight: 1.65 }}>
              Valhalla supports keyboard-only navigation across top-level dropdown menus, searchable tables,
              options chains, and interactive modals. High-contrast obsidian surfaces maintain readable text
              ratios, and animations automatically honor <code>prefers-reduced-motion</code>.
            </p>
          </div>

          <div className="lp-grid-3">
            {SHORTCUT_GROUPS.map((g) => (
              <article key={g.title} className="lp-card">
                <h3 style={{ margin: '0 0 16px', fontSize: 17, color: '#fff' }}>{g.title}</h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  {g.items.map(([key, desc]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
                      <kbd style={{ padding: '3px 8px', borderRadius: 6, background: '#111622', border: '1px solid rgba(255,255,255,0.14)', fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>{key}</kbd>
                      <span className="lp-muted" style={{ textAlign: 'right' }}>{desc}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

