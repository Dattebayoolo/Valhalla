import { Fragment, useEffect, useRef, useState } from 'react'
import { geoNaturalEarth1, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, Geometry } from 'geojson'
import worldAtlas from 'world-atlas/countries-110m.json'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gift,
  GraduationCap,
  Info,
  Monitor,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react'
import {
  COMPARE_GROUPS,
  COMPARE_PLANS,
  PAID_PLANS,
  PRESS_SLIDES,
  PRICING_FAQ,
  type BillingCycle,
  type CompareCell,
  type PlanId,
} from '../data/pricingData'

export function DottedGlobeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name?: string }> }>
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name?: string }>

    // Precompute land mask in equirectangular grid for razor-fast dotted rendering
    const maskW = 360
    const maskH = 180
    const off = document.createElement('canvas')
    off.width = maskW
    off.height = maskH
    const octx = off.getContext('2d')
    if (!octx) return
    const flatProj = geoNaturalEarth1().fitSize([maskW, maskH], fc)
    const flatPath = geoPath(flatProj, octx)
    octx.fillStyle = '#fff'
    octx.beginPath()
    flatPath(fc)
    octx.fill()
    const maskData = octx.getImageData(0, 0, maskW, maskH).data

    const isLand = (latDeg: number, lonDeg: number) => {
      const [px, py] = flatProj([lonDeg, latDeg]) ?? [-1, -1]
      const x = Math.round(px)
      const y = Math.round(py)
      if (x < 0 || x >= maskW || y < 0 || y >= maskH) return false
      return maskData[(y * maskW + x) * 4 + 3] > 120
    }

    const landDots: [number, number][] = []
    for (let lat = -60; lat <= 78; lat += 2.6) {
      const lonStep = Math.max(2.6, 2.6 / Math.max(0.28, Math.cos((lat * Math.PI) / 180)))
      for (let lon = -180; lon < 180; lon += lonStep) {
        if (isLand(lat, lon)) landDots.push([lon, lat])
      }
    }

    const hubs: [number, number][] = [
      [-74.0, 40.7],   // NYC
      [-87.6, 41.8],   // Chicago
      [-0.1, 51.5],    // London
      [8.7, 50.1],     // Frankfurt
      [55.3, 25.2],    // Dubai
      [72.8, 19.1],    // Mumbai
      [103.8, 1.3],    // Singapore
      [114.2, 22.3],   // Hong Kong
      [139.7, 35.7],   // Tokyo
      [151.2, -33.8],  // Sydney
      [-46.6, -23.5],  // Sao Paulo
    ]

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let rot = -28
    let raf: number | null = null

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const render = () => {
      ctx.clearRect(0, 0, w, h)
      const cx = w * 0.5
      const r = Math.min(w * 0.44, h * 0.46)
      const cy = h * 0.52

      const proj = geoOrthographic().scale(r).translate([cx, cy]).rotate([rot, -18, 0]).clipAngle(90)

      // Outer atmospheric glow (cool cobalt left, warm solar amber right)
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      const glowBlue = ctx.createRadialGradient(cx - r * 0.48, cy - r * 0.25, r * 0.35, cx - r * 0.2, cy, r * 1.32)
      glowBlue.addColorStop(0, 'rgba(65, 132, 255, 0.28)')
      glowBlue.addColorStop(0.6, 'rgba(42, 92, 210, 0.08)')
      glowBlue.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glowBlue
      ctx.fillRect(0, 0, w, h)

      const glowGold = ctx.createRadialGradient(cx + r * 0.54, cy - r * 0.56, 2, cx + r * 0.44, cy - r * 0.42, r * 0.96)
      glowGold.addColorStop(0, 'rgba(255, 240, 206, 0.65)')
      glowGold.addColorStop(0.24, 'rgba(255, 186, 108, 0.26)')
      glowGold.addColorStop(0.62, 'rgba(220, 128, 48, 0.05)')
      glowGold.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glowGold
      ctx.fillRect(0, 0, w, h)
      ctx.restore()

      // Sphere body
      const sphere = ctx.createRadialGradient(cx + r * 0.28, cy - r * 0.38, r * 0.08, cx, cy, r * 1.04)
      sphere.addColorStop(0, '#101624')
      sphere.addColorStop(0.58, '#06090f')
      sphere.addColorStop(1, '#020408')
      ctx.fillStyle = sphere
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()

      // Dots across visible hemisphere
      for (let i = 0; i < landDots.length; i++) {
        const pt = proj(landDots[i])
        if (!pt) continue
        const nx = (pt[0] - cx) / r
        const ny = (pt[1] - cy) / r
        const edge = Math.max(0, 1 - Math.hypot(nx, ny))
        const warmTint = Math.max(0, nx * 0.6 - ny * 0.55)
        const alpha = 0.24 + edge * 0.45 + warmTint * 0.28
        ctx.fillStyle =
          warmTint > 0.35
            ? `rgba(255, 224, 178, ${Math.min(0.9, alpha).toFixed(3)})`
            : `rgba(195, 214, 245, ${Math.min(0.75, alpha * 0.72).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(pt[0], pt[1], 1.15, 0, Math.PI * 2)
        ctx.fill()
      }

      // Exchange hub beacons
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      for (let i = 0; i < hubs.length; i++) {
        const pt = proj(hubs[i])
        if (!pt) continue
        const hg = ctx.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], 10)
        hg.addColorStop(0, 'rgba(255, 246, 220, 0.95)')
        hg.addColorStop(0.4, 'rgba(255, 186, 102, 0.48)')
        hg.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = hg
        ctx.beginPath()
        ctx.arc(pt[0], pt[1], 10, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // Atmospheric crescent rim stroke
      const rim = ctx.createLinearGradient(cx - r, cy, cx + r, cy - r * 0.8)
      rim.addColorStop(0, 'rgba(92, 152, 255, 0.62)')
      rim.addColorStop(0.45, 'rgba(130, 190, 255, 0.32)')
      rim.addColorStop(0.78, 'rgba(255, 232, 192, 0.92)')
      rim.addColorStop(1, 'rgba(255, 190, 118, 0.75)')
      ctx.strokeStyle = rim
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()
    }

    resize()
    render()
    const ro = new ResizeObserver(() => {
      resize()
      render()
    })
    ro.observe(canvas)

    let last = performance.now()
    const tick = (now: number) => {
      if (reducedMotion) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      rot += dt * 4.5
      render()
      raf = requestAnimationFrame(tick)
    }
    if (!reducedMotion) raf = requestAnimationFrame(tick)

    return () => {
      if (raf !== null) cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="tv-pr-globe-canvas" aria-hidden="true" />
}

function formatPrice(val: number) {
  return val.toFixed(2)
}

function renderCell(val: CompareCell) {
  if (val === true) return <Check size={16} className="tv-pr-check" aria-label="Included" />
  if (val === false) return <X size={15} className="tv-pr-cross" aria-label="Not included" />
  return <span>{val}</span>
}

export function PricingPage({
  onBack,
  onSelectPlan,
  hasAccount,
}: {
  onBack: () => void
  onSelectPlan: (planId: PlanId, cycle: BillingCycle) => void
  hasAccount: boolean
}) {
  const [cycle, setCycle] = useState<BillingCycle>('annual')
  const [showAllCompare, setShowAllCompare] = useState(false)
  const [openFaqId, setOpenFaqId] = useState<string | null>(null)
  const [slideIdx, setSlideIdx] = useState(0)
  const [feedback, setFeedback] = useState('')

  const visibleGroups = showAllCompare ? COMPARE_GROUPS : [COMPARE_GROUPS[0]]
  const slide = PRESS_SLIDES[slideIdx]

  function choosePlan(planId: PlanId) {
    setFeedback('')
    onSelectPlan(planId, cycle)
  }

  return (
    <div className="tv-pr-page">
      <main className="tv-pr-main">
        {/* Top Free Tier Banner */}
        <section className="tv-pr-container tv-pr-free-section" aria-labelledby="pr-free-title">
          <div className="tv-pr-free-copy">
            <h2 id="pr-free-title">Free, until you’re ready</h2>
            <p>
              Look first at how all global markets are performing. Then leap into them on the workspace built for clarity.
            </p>
          </div>
          <div className="tv-pr-free-card">
            <div className="tv-pr-free-price">
              <strong>$0</strong>
              <span>forever</span>
            </div>
            <button
              type="button"
              className="tv-pr-free-cta"
              aria-label={hasAccount ? 'Free Basic plan active' : 'Get started with the free Basic plan'}
              disabled={hasAccount}
              onClick={() => choosePlan('basic')}
            >
              {hasAccount ? 'Free plan active' : 'Get started'}
            </button>
            <small>No credit card needed</small>
          </div>
        </section>

        {/* Hero Heading + Billing Toggle + 4-Tier Grid */}
        <section id="pr-plans" className="tv-pr-plans-section" aria-labelledby="pr-hero-title">
          <div className="tv-pr-ambient" aria-hidden="true" />
          <div className="tv-pr-container">
            <div className="tv-pr-hero">
              <h1 id="pr-hero-title">Plans for every level of ambition</h1>
              <div className="tv-pr-toggle" role="tablist" aria-label="Billing cycle">
                <button
                  type="button"
                  role="tab"
                  aria-selected={cycle === 'monthly'}
                  className={cycle === 'monthly' ? 'is-active' : ''}
                  onClick={() => setCycle('monthly')}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={cycle === 'annual'}
                  className={cycle === 'annual' ? 'is-active' : ''}
                  onClick={() => setCycle('annual')}
                >
                  <span>Annually</span>
                  <span className="tv-pr-save-badge">SAVE UP TO 17%</span>
                </button>
              </div>
            </div>

            <div className="tv-pr-grid">
              {PAID_PLANS.map((plan) => {
                const shownPrice = cycle === 'annual' ? plan.annualMonthlyPrice : plan.monthlyPrice
                return (
                  <article
                    key={plan.id}
                    className={`tv-pr-card ${plan.id === 'premium' ? 'is-featured' : ''}`}
                  >
                    <div className="tv-pr-card-head">
                      <div className="tv-pr-card-title-row">
                        <h2>{plan.name}</h2>
                        {plan.badge && <span className="tv-pr-plan-badge">{plan.badge}</span>}
                      </div>
                      <div className="tv-pr-price">
                        <strong>${formatPrice(shownPrice)}</strong>
                        <span>/ mo</span>
                      </div>
                      <p className="tv-pr-billed">
                        {cycle === 'annual' ? 'billed annually' : 'billed monthly'}
                      </p>
                      <p className="tv-pr-savings">
                        {cycle === 'annual' ? (
                          <>
                            Save <b>${plan.annualSavings}</b> a year{' '}
                            <span
                              className="tv-pr-info"
                              title={`Full annual total $${plan.annualTotal.toFixed(2)} vs $${plan.regularAnnualTotal.toFixed(2)} billed monthly`}
                            >
                              <Info size={13} />
                            </span>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="tv-pr-switch-annual"
                            onClick={() => setCycle('annual')}
                          >
                            Switch to annual &amp; save ${plan.annualSavings}
                          </button>
                        )}
                      </p>
                      <button
                        type="button"
                        className="tv-pr-start-btn"
                        onClick={() => choosePlan(plan.id)}
                      >
                        Start now
                      </button>
                    </div>

                    <div className="tv-pr-card-body">
                      {plan.groups.map((grp) => (
                        <div key={grp.title} className="tv-pr-feat-group">
                          <h3>{grp.title}</h3>
                          <ul>
                            {grp.items.map((item) => (
                              <li key={item.label} className={item.included ? '' : 'is-off'}>
                                {item.included ? (
                                  <Check size={14} className="tv-pr-check" aria-hidden="true" />
                                ) : (
                                  <X size={14} className="tv-pr-cross" aria-hidden="true" />
                                )}
                                <span>{item.label}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="tv-pr-card-foot">
                      <button
                        type="button"
                        className="tv-pr-start-btn"
                        onClick={() => choosePlan(plan.id)}
                      >
                        Start now
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            {/* Enterprise strip */}
            <div className="tv-pr-enterprise">
              <div>
                <h3>Enterprise plans</h3>
                <p>Need 100+ subscriptions? Get in touch to tailor access and institutional data for your desk.</p>
              </div>
              <button
                type="button"
                className="tv-pr-outline-btn"
                onClick={() => setFeedback('Enterprise sales inquiry preview — no request was sent.')}
              >
                Contact sales
              </button>
            </div>

            {feedback && (
              <p className="tv-pr-banner-feedback" role="status">
                <Info size={14} aria-hidden="true" />
                <span>{feedback}</span>
              </p>
            )}

            <div className="tv-pr-footnotes">
              <p>1. Sales tax or VAT may apply depending on your billing jurisdiction.</p>
              <p>2. Professional market data entitlements require the Ultimate tier.</p>
            </div>
          </div>
        </section>

        {/* Global Markets Dotted Globe Section */}
        <section className="tv-pr-globe-section" aria-labelledby="pr-globe-title">
          <div className="tv-pr-container tv-pr-globe-inner">
            <h2 id="pr-globe-title">Global markets in your hand</h2>
            <p>
              We reliably connect you to hundreds of data feeds, with direct access to 3,539,722 instruments from around the world, sourced from institutional-grade data partners.
            </p>
            <button type="button" className="tv-pr-pill-outline" onClick={onBack}>
              Explore available markets
            </button>
            <div className="tv-pr-globe-stage">
              <DottedGlobeCanvas />
            </div>
          </div>
        </section>

        {/* Compare Plans Matrix */}
        <section id="pr-compare" className="tv-pr-container tv-pr-compare-section" aria-labelledby="pr-compare-title">
          <div className="tv-pr-compare-wrap">
            <table className="tv-pr-table">
              <thead>
                <tr>
                  <th className="tv-pr-table-lead">
                    <h2 id="pr-compare-title">Compare plans</h2>
                  </th>
                  {COMPARE_PLANS.map((col) => (
                    <th key={col.id} className={col.id === 'premium' ? 'is-featured' : ''}>
                      <strong>{col.name}</strong>
                      <button
                        type="button"
                        disabled={hasAccount && col.id === 'basic'}
                        onClick={() => choosePlan(col.id)}
                      >
                        {hasAccount && col.id === 'basic' ? 'Active' : col.cta}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleGroups.map((group) => (
                  <Fragment key={group.title}>
                    <tr className="tv-pr-table-group">
                      <th colSpan={6}>{group.title}</th>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.label}>
                        <td className="tv-pr-row-label">{row.label}</td>
                        {row.values.map((val, idx) => (
                          <td key={idx} className={idx === 3 ? 'is-featured' : ''}>
                            {renderCell(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="tv-pr-expand-btn"
            aria-expanded={showAllCompare}
            onClick={() => setShowAllCompare((open) => !open)}
          >
            {showAllCompare ? 'Show fewer features' : 'Show all features'}
          </button>
        </section>

        {/* Institutional Press / On every street */}
        <section className="tv-pr-container tv-pr-street-section" aria-labelledby="pr-street-title">
          <div className="tv-pr-street-head">
            <h2 id="pr-street-title">On every street</h2>
            <p>
              From the opening bell to the close, keep the same clear view across desks, teams, and global markets.
            </p>
          </div>
          <div className="tv-pr-street-card">
            <div className="tv-pr-street-copy">
              <span className="tv-pr-street-kicker">{slide.kicker}</span>
              <h3>{slide.title}</h3>
              <p>{slide.copy}</p>
              <div className="tv-pr-street-capabilities" aria-label="Platform capabilities">
                <span><i /> Global coverage</span>
                <span><i /> Reliable market data</span>
                <span><i /> One connected workspace</span>
              </div>
              <div className="tv-pr-street-controls">
                <button
                  type="button"
                  aria-label="Previous highlight"
                  onClick={() => setSlideIdx((i) => (i - 1 + PRESS_SLIDES.length) % PRESS_SLIDES.length)}
                >
                  <ChevronLeft size={16} />
                </button>
                <span>{slideIdx + 1} / {PRESS_SLIDES.length}</span>
                <button
                  type="button"
                  aria-label="Next highlight"
                  onClick={() => setSlideIdx((i) => (i + 1) % PRESS_SLIDES.length)}
                >
                  <ChevronRight size={16} />
                </button>
                <div className="tv-pr-street-progress" aria-hidden="true">
                  <i style={{ width: `${((slideIdx + 1) / PRESS_SLIDES.length) * 100}%` }} />
                </div>
              </div>
            </div>
            <div className="tv-pr-street-visual">
              <div className="tv-pr-network-topline">
                <span className="tv-pr-street-tag">{slide.tag}</span>
                <span className="tv-pr-network-status"><i /> CONNECTED</span>
              </div>
              <svg className="tv-pr-network-map" viewBox="0 0 560 250" role="img" aria-label="Global market data routes connecting major financial centers">
                <defs>
                  <linearGradient id="pr-network-route" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#7f9dff" stopOpacity="0.12" />
                    <stop offset="0.48" stopColor="#9ab8ff" stopOpacity="0.92" />
                    <stop offset="1" stopColor="#6be4d0" stopOpacity="0.28" />
                  </linearGradient>
                  <radialGradient id="pr-network-glow">
                    <stop offset="0" stopColor="#a5c3ff" stopOpacity="0.38" />
                    <stop offset="1" stopColor="#6b89ff" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <path className="tv-pr-network-continent" d="M40 72l26-18 34 5 14 21 28 5 13 20-16 15-8 29-21 10-20-14-18 4-8-18-19-12 4-20-18-12zm128-22 32-15 35 10 18 20 31 2 24 16-10 17-27 5-18 21-27-6-13 17-22-8-7-23-24-10-6-20 20-13zm90 90 25-14 22 8 18 23-3 34-18 17-19-11-8-25-20-10zm95-76 26-11 37 7 31 21 36 4 11 18-29 10-26-9-15 12-29-5-18 15-23-8-10-18-21-9 2-21z" />
                <path className="tv-pr-network-route" d="M87 93 C 162 28, 216 165, 290 103 S 420 58, 492 118" />
                <path className="tv-pr-network-route is-secondary" d="M87 93 C 180 211, 315 24, 402 113 S 455 178, 492 118" />
                <path className="tv-pr-network-route is-tertiary" d="M203 78 C 250 58, 296 63, 334 109 S 381 145, 402 113" />
                {[{ x: 87, y: 93, label: 'NYC' }, { x: 203, y: 78, label: 'LON' }, { x: 334, y: 109, label: 'DXB' }, { x: 402, y: 113, label: 'SIN' }, { x: 492, y: 118, label: 'TYO' }].map((node) => (
                  <g className="tv-pr-network-node" key={node.label}>
                    <circle className="tv-pr-network-halo" cx={node.x} cy={node.y} r="19" fill="url(#pr-network-glow)" />
                    <circle className="tv-pr-network-ping" cx={node.x} cy={node.y} r="5" />
                    <circle cx={node.x} cy={node.y} r="2" />
                    <text x={node.x} y={node.y + 24}>{node.label}</text>
                  </g>
                ))}
              </svg>
              <div className="tv-pr-street-stat-strip">
                <div className="tv-pr-street-stat">
                  <strong>{slide.stat}</strong>
                  <small>{slide.statLabel}</small>
                </div>
                <div className="tv-pr-network-footnote">
                  <span><i /> Americas</span>
                  <span><i /> Europe</span>
                  <span><i /> Asia Pacific</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* On any device */}
        <section className="tv-pr-devices-section" aria-labelledby="pr-devices-title">
          <div className="tv-pr-container tv-pr-devices-announcement">
            <div className="tv-pr-coming-soon-card">
              <div className="tv-pr-coming-soon-orbit" aria-hidden="true">
                <span className="tv-pr-orbit-ring tv-pr-orbit-ring-one" />
                <span className="tv-pr-orbit-ring tv-pr-orbit-ring-two" />
                <span className="tv-pr-orbit-core"><Monitor size={27} /><Smartphone size={19} /></span>
              </div>
              <div className="tv-pr-coming-soon-copy">
                <span className="tv-pr-device-kicker">DESKTOP &amp; MOBILE</span>
                <h2 id="pr-devices-title">On any device</h2>
                <p>Valhalla is coming to desktop and mobile. We’re building a seamless way to follow your markets wherever you are.</p>
                <div className="tv-pr-coming-soon-status"><i /> Coming soon to devices</div>
              </div>
              <div className="tv-pr-coming-soon-platforms" aria-label="Planned platforms">
                <span><Monitor size={16} /> Desktop</span>
                <span><Smartphone size={16} /> iOS &amp; Android</span>
              </div>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section id="pr-faq" className="tv-pr-container tv-pr-faq-section" aria-labelledby="pr-faq-title">
          <h2 id="pr-faq-title">Frequently asked questions</h2>
          <div className="tv-pr-faq-list">
            {PRICING_FAQ.map((item) => {
              const isOpen = openFaqId === item.id
              return (
                <div key={item.id} className={`tv-pr-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown size={18} className="tv-pr-faq-chev" aria-hidden="true" />
                  </button>
                  {isOpen && <p className="tv-pr-faq-answer">{item.answer}</p>}
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom Promo Trio */}
        <section className="tv-pr-container tv-pr-promo-section" aria-label="Additional options">
          <article className="tv-pr-promo-card">
            <span className="tv-pr-promo-icon"><Gift size={20} /></span>
            <h3>Gift a subscription</h3>
            <p>The easiest way to give something genuinely useful to a trader.</p>
            <button type="button" onClick={() => setFeedback('Gift subscriptions are a frontend preview in this demo.')}>
              Gift now <ChevronRight size={14} />
            </button>
          </article>
          <article className="tv-pr-promo-card">
            <span className="tv-pr-promo-icon"><GraduationCap size={20} /></span>
            <h3>Become an educational partner</h3>
            <p>Bring real-world market analysis tools straight into your classroom.</p>
            <button type="button" onClick={() => setFeedback('Educational partner program preview — no application was sent.')}>
              Learn more <ChevronRight size={14} />
            </button>
          </article>
          <article className="tv-pr-promo-card">
            <span className="tv-pr-promo-icon"><Sparkles size={20} /></span>
            <h3>Discover what&apos;s possible</h3>
            <p>A complete toolkit for market tracking, charting, and research done right.</p>
            <button type="button" onClick={onBack}>
              Explore features <ChevronRight size={14} />
            </button>
          </article>
        </section>
      </main>
    </div>
  )
}
