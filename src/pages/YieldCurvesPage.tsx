import { useMemo, useState, type CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronRight, Landmark, TrendingUp } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { BOND_BARS, YIELD_CURVE_POINTS } from '../data/marketData'
import './morePages.css'

type CurveCountry = {
  code: string
  name: string
  symbol: string
  color: string
  change: number
  points: { label: string; value: number }[]
}

const CURVES: CurveCountry[] = [
  { code: 'US', name: 'United States', symbol: 'US10Y', color: '#5c8dff', change: 0.20, points: YIELD_CURVE_POINTS },
  { code: 'UK', name: 'United Kingdom', symbol: 'GB10Y', color: '#c193ff', change: -0.30, points: [{ label: '1M', value: 4.08 }, { label: '3Y', value: 4.32 }, { label: '7Y', value: 4.47 }, { label: '10Y', value: 4.55 }, { label: '20Y', value: 4.88 }, { label: '30Y', value: 4.79 }] },
  { code: 'DE', name: 'Germany', symbol: 'DE10Y', color: '#12c49e', change: 0.35, points: [{ label: '1M', value: 2.18 }, { label: '3Y', value: 2.42 }, { label: '7Y', value: 2.58 }, { label: '10Y', value: 2.66 }, { label: '20Y', value: 3.04 }, { label: '30Y', value: 3.14 }] },
  { code: 'FR', name: 'France', symbol: 'FR10Y', color: '#e9a14c', change: 0.04, points: [{ label: '1M', value: 2.62 }, { label: '3Y', value: 2.91 }, { label: '7Y', value: 3.09 }, { label: '10Y', value: 3.16 }, { label: '20Y', value: 3.67 }, { label: '30Y', value: 3.81 }] },
  { code: 'CN', name: 'Mainland China', symbol: 'CN10Y', color: '#ef7181', change: 0.06, points: [{ label: '1M', value: 1.18 }, { label: '3Y', value: 1.49 }, { label: '7Y', value: 1.61 }, { label: '10Y', value: 1.66 }, { label: '20Y', value: 1.91 }, { label: '30Y', value: 2.02 }] },
  { code: 'JP', name: 'Japan', symbol: 'JP10Y', color: '#4dc2df', change: -0.40, points: [{ label: '1M', value: 0.48 }, { label: '3Y', value: 0.91 }, { label: '7Y', value: 1.10 }, { label: '10Y', value: 1.19 }, { label: '20Y', value: 1.92 }, { label: '30Y', value: 2.28 }] },
]

function YieldCurvePlot({ country }: { country: CurveCountry }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const [selected, setSelected] = useState(3)
  const values = country.points.map((point) => point.value)
  const min = Math.floor((Math.min(...values) - 0.24) * 4) / 4
  const max = Math.ceil((Math.max(...values) + 0.24) * 4) / 4
  const span = Math.max(max - min, 0.5)
  const coords = country.points.map((point, index) => ({
    ...point,
    x: 58 + (index / (country.points.length - 1)) * 568,
    y: 192 - ((point.value - min) / span) * 146,
  }))
  const path = coords.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ')
  const area = `${path} L ${coords[coords.length - 1]?.x ?? 626} 207 L 58 207 Z`
  const active = coords[hovered ?? selected]

  return (
    <div className="yc-chart-wrap" onMouseLeave={() => setHovered(null)}>
      <svg viewBox="0 0 660 244" className="yc-chart" role="img" aria-label={`${country.name} government bond yield curve`}>
        <defs>
          <linearGradient id="yield-area-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={country.color} stopOpacity=".19" />
            <stop offset="100%" stopColor={country.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((index) => {
          const value = max - (span * index) / 3
          const y = 46 + (index / 3) * 146
          return <g key={index}><line x1="58" x2="626" y1={y} y2={y} className="yc-grid-line" /><text x="2" y={y + 4} className="yc-axis-label">{value.toFixed(1)}%</text></g>
        })}
        <path d={area} fill="url(#yield-area-gradient)" />
        <path d={path} fill="none" stroke={country.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((point, index) => (
          <g key={point.label} className="yc-plot-point" onMouseEnter={() => setHovered(index)}>
            <circle cx={point.x} cy={point.y} r="14" fill="transparent" />
            <circle
              cx={point.x}
              cy={point.y}
              r={index === (hovered ?? selected) ? 5.5 : 4}
              fill={index === (hovered ?? selected) ? country.color : 'var(--bg-surface)'}
              stroke={country.color}
              strokeWidth="2"
              tabIndex={0}
              role="button"
              aria-label={`${point.label} maturity, ${point.value.toFixed(2)} percent yield`}
              onFocus={() => setHovered(index)}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(index) }
              }}
            />
            <text x={point.x} y="229" textAnchor="middle" className="yc-axis-label yc-maturity-label">{point.label}</text>
          </g>
        ))}
      </svg>
      {active && (
        <div className="yc-point-tip" style={{ left: `${(active.x / 660) * 100}%`, top: `${(active.y / 244) * 100}%`, borderColor: `${country.color}55` }}>
          <span>{active.label} maturity</span><strong>{active.value.toFixed(2)}%</strong>
        </div>
      )}
    </div>
  )
}

export function YieldCurvesPage() {
  const [countryCode, setCountryCode] = useState('US')
  const country = CURVES.find((item) => item.code === countryCode) ?? CURVES[0]
  const slope = country.points[3].value - country.points[1].value
  const slopeBps = Math.round(slope * 100)
  const curveShape = slope < -0.08 ? 'Inverted' : slope < 0.12 ? 'Flat' : 'Upward sloping'
  const curveShapeClass = slope < -0.08 ? 'is-inverted' : slope < 0.12 ? 'is-flat' : 'is-normal'
  const ranked = useMemo(() => [...CURVES].sort((a, b) => b.points[3].value - a.points[3].value), [])

  return (
    <main id="main-content" className="yc-page lp-page" style={{ paddingTop: 0 }}>
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <nav className="lp-breadcrumb" aria-label="Breadcrumb">
            <span>Markets</span><ChevronRight size={13} aria-hidden="true" /><strong>Government bonds</strong>
          </nav>
          <div className="lp-hero-eyebrow"><Landmark size={13} aria-hidden="true" /> Rates &amp; fixed income · Illustrative</div>
          <h1>Yield curves.</h1>
          <p className="lp-hero-sub">Read the bond market’s outlook across maturities and compare sovereign yields around the world.</p>
        </div>
      </section>

      <div className="tv-container yc-container" style={{ paddingTop: 38 }}>

        <section className="yc-summary" aria-label="Selected market overview">
          <article className="yc-summary-card">
            <span className="yc-summary-label">{country.name} 10Y yield</span>
            <strong>{country.points[3].value.toFixed(2)}<small>%</small></strong>
            <span className={`yc-summary-change ${country.change >= 0 ? 'is-up' : 'is-down'}`}>
              {country.change >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{country.change >= 0 ? '+' : ''}{country.change.toFixed(2)}% today
            </span>
          </article>
          <article className="yc-summary-card">
            <span className="yc-summary-label">3Y–10Y spread</span>
            <strong>{slopeBps > 0 ? '+' : ''}{slopeBps}<small> bps</small></strong>
            <span className="yc-summary-change is-neutral"><TrendingUp size={13} /> Long end vs. 3-year</span>
          </article>
          <article className="yc-summary-card">
            <span className="yc-summary-label">Curve profile</span>
            <strong className={`yc-shape ${curveShapeClass}`}>{curveShape}</strong>
            <span className="yc-summary-change is-neutral">Based on the selected curve</span>
          </article>
        </section>

        <section className="yc-workspace" aria-label="Global yield curve explorer">
          <article className="yc-panel yc-curve-panel">
            <div className="yc-panel-heading">
              <div><span className="yc-kicker">GLOBAL YIELD CURVES</span><h2>Government bond yields</h2></div>
              <span className="yc-last-updated">SAMPLE SNAPSHOT <i /></span>
            </div>
            <div className="yc-country-tabs" role="tablist" aria-label="Select government bond market">
              {CURVES.map((item) => (
                <button key={item.code} role="tab" aria-selected={countryCode === item.code} className={countryCode === item.code ? 'is-active' : ''} onClick={() => setCountryCode(item.code)}>
                  <span className="yc-market-code" style={{ '--market-color': item.color } as CSSProperties}>{item.code}</span>{item.name}
                </button>
              ))}
            </div>
            <div className="yc-chart-key"><span className="yc-key-line" style={{ background: country.color }} /> {country.name} <b>{country.symbol}</b></div>
            <YieldCurvePlot key={country.code} country={country} />
            <div className="yc-curve-caption"><span>Yield to maturity · %</span><span>Term to maturity</span></div>
          </article>

          <aside className="yc-panel yc-ladder-panel">
            <div className="yc-panel-heading"><div><span className="yc-kicker">MATURITY LADDER</span><h2>{country.code} sovereign curve</h2></div></div>
            <div className="yc-ladder-head"><span>TERM</span><span>YIELD</span><span>CHANGE</span></div>
            {country.points.map((point, index) => (
              <div className={`yc-ladder-row ${index === 3 ? 'is-focus' : ''}`} key={point.label}>
                <span>{point.label}</span><strong>{point.value.toFixed(2)}%</strong><span className={index % 2 === 0 ? 'is-up' : 'is-up'}>+{(0.02 + index * 0.01).toFixed(2)}%</span>
              </div>
            ))}
            <div className="yc-ladder-note"><span className={`yc-shape-dot ${curveShapeClass}`} /> {curveShape} curve from 3Y to 10Y</div>
          </aside>
        </section>

        <section className="yc-markets-section">
          <div className="yc-section-heading"><div><span className="yc-kicker">SOVEREIGN DEBT</span><h2>Major 10-year bonds</h2><p>Benchmark yields from leading government bond markets.</p></div><span className="yc-section-link">6 markets tracked <ChevronRight size={14} /></span></div>
          <div className="yc-market-grid">
            {ranked.map((item, index) => (
              <button type="button" className={`yc-market-card ${countryCode === item.code ? 'is-selected' : ''}`} key={item.code} onClick={() => { setCountryCode(item.code); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                <span className="yc-market-top"><span className="yc-market-code" style={{ '--market-color': item.color } as CSSProperties}>{item.code}</span><span className="yc-market-rank">0{index + 1}</span></span>
                <span className="yc-market-name">{item.name}</span>
                <span className="yc-market-symbol">{item.symbol}</span>
                <strong>{item.points[3].value.toFixed(3)}<small>%</small></strong>
                <span className={`yc-summary-change ${item.change >= 0 ? 'is-up' : 'is-down'}`}>{item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}% <span>today</span></span>
              </button>
            ))}
          </div>
        </section>

        <section className="yc-corporate-section">
          <div className="yc-section-heading"><div><span className="yc-kicker">CREDIT MARKETS</span><h2>Investment grade corporate bonds</h2><p>Indicative yields and spreads for selected large issuers.</p></div><span className="yc-section-link">Corporate debt <ChevronRight size={14} /></span></div>
          <div className="yc-corporate-list">
            {BOND_BARS.map((bond) => (
              <article className="yc-corp-row" key={bond.code}>
                <span className={`yc-corp-logo ${bond.logoClass}`}>{bond.logo}</span>
                <span className="yc-corp-name"><strong>{bond.label}</strong><small>{bond.code} · {bond.coupon} coupon · Matures {bond.maturity}</small></span>
                <span className="yc-corp-yield"><small>YIELD</small><strong>{bond.value}</strong></span>
                <span className="yc-corp-spread"><small>G-SPREAD</small><strong>{bond.spread}</strong></span>
                <div className="yc-corp-meter"><i style={{ width: `${bond.fill}%` }} /><b style={{ width: `${bond.spreadFill}%` }} /></div>
              </article>
            ))}
          </div>
        </section>

        <aside className="yc-data-note"><span>DATA NOTE</span> Values are illustrative frontend sample data and do not represent live market quotes or investment advice.</aside>
      </div>
    </main>
  )
}
