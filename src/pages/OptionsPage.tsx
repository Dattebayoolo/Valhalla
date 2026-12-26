import { Fragment, useMemo, useState } from 'react'
import { BarChart3, Layers, TrendingUp } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import {
  OPTION_EXPIRATIONS,
  OPTION_UNDERLYINGS,
  STRATEGY_PRESETS,
  type StrategyPresetId,
} from '../data/navbarPagesData'
import './navbarPages.css'
import './morePages.css'

type OptTab = 'chain' | 'builder' | 'volatility' | 'volume'
type SideView = 'both' | 'calls' | 'puts'

type ChainRow = {
  strike: number
  callBid: number
  callAsk: number
  callTheo: number
  callIv: number
  callVol: number
  callOi: number
  callBe: number
  putBid: number
  putAsk: number
  putTheo: number
  putIv: number
  putVol: number
  putOi: number
  putBe: number
}

function buildChain(spot: number, step: number, baseIv: number, dte: number, count = 6): ChainRow[] {
  const center = Math.round(spot / step) * step
  const t = Math.max(dte, 1) / 365
  const rows: ChainRow[] = []
  for (let i = -count; i <= count; i++) {
    const strike = Number((center + i * step).toFixed(2))
    const moneyness = (strike - spot) / spot
    const smile = baseIv + Math.abs(moneyness) * 1.45 + (moneyness < 0 ? Math.abs(moneyness) * 0.7 : 0)
    const timeVal = spot * smile * Math.sqrt(t) * 0.398 * Math.exp(-Math.pow(moneyness / (smile * Math.sqrt(t) + 0.02), 2) * 0.36)
    const callIntrinsic = Math.max(0, spot - strike)
    const putIntrinsic = Math.max(0, strike - spot)
    const callTheo = Math.max(0.05, callIntrinsic + timeVal)
    const putTheo = Math.max(0.05, putIntrinsic + timeVal)
    const spread = Math.max(0.02, callTheo * 0.018)
    const nearAtm = Math.exp(-Math.pow(i * 0.42, 2))
    rows.push({
      strike,
      callBid: Math.max(0.01, callTheo - spread * 0.5),
      callAsk: callTheo + spread * 0.5,
      callTheo,
      callIv: smile * 100,
      callVol: Math.round(1400 + nearAtm * 112000 + (i <= 0 ? 12000 : 4000)),
      callOi: Math.round(900 + nearAtm * 7600 + Math.abs(i % 3) * 1100),
      callBe: strike + callTheo,
      putBid: Math.max(0.01, putTheo - spread * 0.5),
      putAsk: putTheo + spread * 0.5,
      putTheo,
      putIv: (smile + 0.002) * 100,
      putVol: Math.round(1100 + nearAtm * 84000 + (i >= 0 ? 9000 : 6000)),
      putOi: Math.round(520 + nearAtm * 4800 + Math.abs((i + 1) % 3) * 900),
      putBe: strike - putTheo,
    })
  }
  return rows
}

function payoffAtExpiry(spot: number, s: number, preset: StrategyPresetId, step: number, basePrice: number) {
  const kAtm = Math.round(spot / step) * step
  const prem = basePrice
  if (preset === 'long-call') return Math.max(0, s - kAtm) - prem
  if (preset === 'bull-call-spread') {
    const kShort = kAtm + step * 3
    return Math.max(0, s - kAtm) - Math.max(0, s - kShort) - prem * 0.52
  }
  if (preset === 'long-straddle') return Math.max(0, s - kAtm) + Math.max(0, kAtm - s) - prem * 1.92
  if (preset === 'iron-condor') {
    const pLong = kAtm - step * 5
    const pShort = kAtm - step * 2
    const cShort = kAtm + step * 2
    const cLong = kAtm + step * 5
    const shortLoss = Math.max(0, pShort - s) + Math.max(0, s - cShort)
    const longGain = Math.max(0, pLong - s) + Math.max(0, s - cLong)
    return prem * 0.45 - shortLoss + longGain
  }
  // covered-call
  return (s - spot) + prem * 0.72 - Math.max(0, s - (kAtm + step * 2))
}

export function OptionsPage() {
  const [tab, setTab] = useState<OptTab>('chain')
  const [symIdx, setSymIdx] = useState(0)
  const [expIdx, setExpIdx] = useState(0)
  const [side, setSide] = useState<SideView>('both')
  const [strikesCount, setStrikesCount] = useState<6 | 10>(6)
  const [preset, setPreset] = useState<StrategyPresetId>('iron-condor')
  const [selectedNote, setSelectedNote] = useState('')

  const underlying = OPTION_UNDERLYINGS[symIdx]
  const exp = OPTION_EXPIRATIONS[expIdx]
  const chain = useMemo(
    () => buildChain(underlying.spot, underlying.step, underlying.baseIv, exp.dte, strikesCount),
    [underlying, exp, strikesCount]
  )
  const maxOi = useMemo(() => Math.max(...chain.flatMap((r) => [r.callOi, r.putOi]), 1), [chain])
  const atmRow = chain[Math.floor(chain.length / 2)] ?? chain[0]

  const payoffPoints = useMemo(() => {
    const lo = underlying.spot - underlying.step * 8
    const hi = underlying.spot + underlying.step * 8
    const steps = 40
    const pts: { s: number; p: number }[] = []
    for (let i = 0; i <= steps; i++) {
      const s = lo + (i / steps) * (hi - lo)
      pts.push({ s, p: payoffAtExpiry(underlying.spot, s, preset, underlying.step, atmRow.callTheo) * 100 })
    }
    return pts
  }, [underlying, preset, atmRow])

  const pMin = Math.min(...payoffPoints.map((p) => p.p), -50)
  const pMax = Math.max(...payoffPoints.map((p) => p.p), 50)
  const pSpan = Math.max(pMax - pMin, 1)
  const zeroY = 24 + (1 - (0 - pMin) / pSpan) * 172

  const spotSplitIndex = chain.findIndex((r) => r.strike > underlying.spot)

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Layers size={13} aria-hidden="true" />
            <span>Illustrative delayed chain · 15 min</span>
          </div>
          <h1>Options.</h1>
          <p className="lp-hero-sub">
            Explore call and put chains, open interest depth, volatility skew, and multi-leg strategy payoffs.
          </p>
          <div className="tv-pill-tabs" role="tablist" aria-label="Options workspace view" style={{ justifyContent: 'center', marginTop: 26, marginBottom: 0 }}>
            {([
              ['chain', 'Chain'],
              ['builder', 'Strategy builder'],
              ['volatility', 'Volatility'],
              ['volume', 'Volume'],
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

        {/* Underlying + Expiration controls */}
        <div className="nv-toolbar">
          <div className="nv-pills">
            {OPTION_UNDERLYINGS.map((u, idx) => (
              <button
                key={u.symbol}
                type="button"
                className={`nv-pill ${idx === symIdx ? 'is-active' : ''}`}
                onClick={() => setSymIdx(idx)}
              >
                {u.symbol}
                <span className={idx === symIdx ? '' : u.chgPct >= 0 ? 'nv-up' : 'nv-dn'} style={{ fontSize: 11.5 }}>
                  {u.spot.toFixed(2)}
                </span>
              </button>
            ))}
          </div>

          <div className="nv-pills">
            {OPTION_EXPIRATIONS.map((e, idx) => (
              <button
                key={e.id}
                type="button"
                className={`nv-pill ${idx === expIdx ? 'is-active' : ''}`}
                onClick={() => setExpIdx(idx)}
              >
                {e.label} <span style={{ opacity: 0.72 }}>{e.dte}d</span>
              </button>
            ))}
          </div>
        </div>

        {tab === 'chain' && (
          <>
            <div className="nv-toolbar" style={{ marginTop: -4 }}>
              <div className="nv-pills">
                <button type="button" className={`nv-pill ${strikesCount === 6 ? 'is-active' : ''}`} onClick={() => setStrikesCount(6)}>±6 strikes</button>
                <button type="button" className={`nv-pill ${strikesCount === 10 ? 'is-active' : ''}`} onClick={() => setStrikesCount(10)}>±10 strikes</button>
                {selectedNote && (
                  <button type="button" className="nv-badge nv-badge--blue" style={{ border: 0, cursor: 'pointer' }} onClick={() => setSelectedNote('')}>
                    {selectedNote} ×
                  </button>
                )}
              </div>
              <div className="nv-pills">
                {(['calls', 'puts', 'both'] as const).map((s) => (
                  <button key={s} type="button" className={`nv-pill ${side === s ? 'is-active' : ''}`} onClick={() => setSide(s)}>
                    {s === 'both' ? 'Calls and puts' : s === 'calls' ? 'Calls' : 'Puts'}
                  </button>
                ))}
              </div>
            </div>

            <div className="nv-table-wrap">
              <table className="opt-chain-table">
                <thead>
                  <tr className="opt-group-band">
                    {side !== 'puts' && <th colSpan={6} className="is-calls">Calls</th>}
                    <th className="is-strike">{exp.label} · {exp.dte}D</th>
                    {side !== 'calls' && <th colSpan={6} className="is-puts">Puts</th>}
                  </tr>
                  <tr>
                    {side !== 'puts' && (
                      <>
                        <th>Breakeven</th>
                        <th>IV</th>
                        <th>Theo</th>
                        <th>Bid × Ask</th>
                        <th>Volume</th>
                        <th>Open int</th>
                      </>
                    )}
                    <th className="is-strike">Strike</th>
                    {side !== 'calls' && (
                      <>
                        <th className="is-left">Open int</th>
                        <th className="is-left">Volume</th>
                        <th className="is-left">Bid × Ask</th>
                        <th className="is-left">Theo</th>
                        <th className="is-left">IV</th>
                        <th className="is-left">Breakeven</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {chain.map((r, idx) => {
                    const showSpot = idx === spotSplitIndex
                    const callItm = r.strike < underlying.spot
                    const putItm = r.strike > underlying.spot
                    return (
                      <Fragment key={r.strike}>
                        {showSpot && (
                          <tr className="opt-spot-row">
                            <td colSpan={side === 'both' ? 13 : 7}>
                              <span className="opt-spot-pill">
                                {underlying.symbol} {underlying.spot.toFixed(2)} USD
                                <span className={underlying.chgPct >= 0 ? 'nv-up' : 'nv-dn'}>
                                  {underlying.chgPct >= 0 ? '+' : ''}{underlying.chgPct.toFixed(2)}%
                                </span>
                              </span>
                            </td>
                          </tr>
                        )}
                        <tr>
                          {side !== 'puts' && (
                            <>
                              <td className={callItm ? 'is-itm-call' : ''}>{r.callBe.toFixed(2)}</td>
                              <td className={callItm ? 'is-itm-call' : ''}>{r.callIv.toFixed(2)}%</td>
                              <td className={callItm ? 'is-itm-call' : ''}>{r.callTheo.toFixed(2)}</td>
                              <td className={callItm ? 'is-itm-call' : ''}>
                                <button
                                  type="button"
                                  className="opt-leg-btn"
                                  onClick={() => {
                                    setSelectedNote(`Selected ${underlying.symbol} ${exp.label} ${r.strike} Call @ ${r.callAsk.toFixed(2)}`)
                                    setTab('builder')
                                  }}
                                >
                                  {r.callBid.toFixed(2)} × {r.callAsk.toFixed(2)}
                                </button>
                              </td>
                              <td className={callItm ? 'is-itm-call' : ''}>{r.callVol.toLocaleString()}</td>
                              <td className={`opt-oi-cell ${callItm ? 'is-itm-call' : ''}`}>
                                <span style={{ color: '#60a5fa' }}>{r.callOi.toLocaleString()}</span>
                                <div className="opt-oi-bar is-call" style={{ width: `${Math.max(6, (r.callOi / maxOi) * 100)}%` }} />
                              </td>
                            </>
                          )}
                          <td className="is-strike">{r.strike}</td>
                          {side !== 'calls' && (
                            <>
                              <td className={`is-left opt-oi-cell ${putItm ? 'is-itm-put' : ''}`}>
                                <span style={{ color: '#f87171' }}>{r.putOi.toLocaleString()}</span>
                                <div className="opt-oi-bar is-put" style={{ width: `${Math.max(6, (r.putOi / maxOi) * 100)}%` }} />
                              </td>
                              <td className={`is-left ${putItm ? 'is-itm-put' : ''}`}>{r.putVol.toLocaleString()}</td>
                              <td className={`is-left ${putItm ? 'is-itm-put' : ''}`}>
                                <button
                                  type="button"
                                  className="opt-leg-btn"
                                  onClick={() => {
                                    setSelectedNote(`Selected ${underlying.symbol} ${exp.label} ${r.strike} Put @ ${r.putAsk.toFixed(2)}`)
                                    setTab('builder')
                                  }}
                                >
                                  {r.putBid.toFixed(2)} × {r.putAsk.toFixed(2)}
                                </button>
                              </td>
                              <td className={`is-left ${putItm ? 'is-itm-put' : ''}`}>{r.putTheo.toFixed(2)}</td>
                              <td className={`is-left ${putItm ? 'is-itm-put' : ''}`}>{r.putIv.toFixed(2)}%</td>
                              <td className={`is-left ${putItm ? 'is-itm-put' : ''}`}>{r.putBe.toFixed(2)}</td>
                            </>
                          )}
                        </tr>
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'builder' && (
          <div className="nv-grid-2" style={{ alignItems: 'start' }}>
            <div className="nv-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Layers size={18} style={{ color: '#5c8dff' }} aria-hidden="true" />
                <strong>Strategy presets</strong>
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {STRATEGY_PRESETS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`nv-card ${preset === st.id ? '' : 'nv-card--hover'}`}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: 14,
                      borderColor: preset === st.id ? 'rgba(92,141,255,0.65)' : undefined,
                      background: preset === st.id ? '#111625' : '#090b10',
                    }}
                    onClick={() => setPreset(st.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong>{st.name}</strong>
                      <span className="nv-badge nv-badge--blue">{st.outlook}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: '#8d96aa' }}>{st.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="nv-card">
              <div className="nv-toolbar" style={{ marginBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>Payoff at expiration ({exp.label})</strong>
                  <div className="nv-muted" style={{ fontSize: 12.5 }}>{underlying.symbol} spot {underlying.spot.toFixed(2)} · 100-share contract multiplier</div>
                </div>
                <span className="nv-badge nv-badge--up">IV Rank {underlying.ivRank}</span>
              </div>

              <svg viewBox="0 0 640 230" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Options strategy payoff diagram">
                <line x1="48" x2="620" y1={zeroY} y2={zeroY} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
                <text x="8" y={zeroY + 4} fill="#8d96aa" fontSize="10.5" fontFamily="JetBrains Mono, monospace">$0</text>
                {(() => {
                  const coords = payoffPoints.map((pt, i) => ({
                    x: 48 + (i / (payoffPoints.length - 1)) * 572,
                    y: 24 + (1 - (pt.p - pMin) / pSpan) * 172,
                    ...pt,
                  }))
                  const d = coords.map((c, i) => `${i ? 'L' : 'M'} ${c.x} ${c.y}`).join(' ')
                  const spotX = 48 + 0.5 * 572
                  return (
                    <>
                      <line x1={spotX} x2={spotX} y1="18" y2="202" stroke="rgba(92,141,255,0.45)" strokeDasharray="3 3" />
                      <path d={d} fill="none" stroke="#12c49e" strokeWidth="2.8" strokeLinejoin="round" />
                      <text x={coords[0].x} y="220" fill="#7d869b" fontSize="10.5">{coords[0].s.toFixed(0)}</text>
                      <text x={spotX} y="220" textAnchor="middle" fill="#90b4ff" fontSize="10.5">Spot {underlying.spot.toFixed(0)}</text>
                      <text x={coords[coords.length - 1].x} y="220" textAnchor="end" fill="#7d869b" fontSize="10.5">{coords[coords.length - 1].s.toFixed(0)}</text>
                    </>
                  )
                })()}
              </svg>

              <div className="nv-grid-3" style={{ marginTop: 14 }}>
                <div className="nv-card" style={{ padding: 12 }}>
                  <span className="nv-kpi-label">Simulated max profit</span>
                  <strong className="nv-up nv-mono">${Math.round(pMax).toLocaleString()}</strong>
                </div>
                <div className="nv-card" style={{ padding: 12 }}>
                  <span className="nv-kpi-label">Simulated max loss</span>
                  <strong className="nv-dn nv-mono">${Math.round(pMin).toLocaleString()}</strong>
                </div>
                <div className="nv-card" style={{ padding: 12 }}>
                  <span className="nv-kpi-label">ATM Implied Vol</span>
                  <strong className="nv-mono">{atmRow.callIv.toFixed(1)}%</strong>
                </div>
              </div>
              <div className="nv-grid-3" style={{ marginTop: 10 }}>
                <div className="nv-card" style={{ padding: 10 }}>
                  <span className="nv-kpi-label" style={{ marginBottom: 2 }}>Est. Delta (ATM)</span>
                  <strong className="nv-mono" style={{ fontSize: 13.5 }}>{preset === 'long-straddle' ? '0.02' : preset === 'iron-condor' ? '0.00' : '+0.52'}</strong>
                </div>
                <div className="nv-card" style={{ padding: 10 }}>
                  <span className="nv-kpi-label" style={{ marginBottom: 2 }}>Est. Theta / day</span>
                  <strong className="nv-mono" style={{ fontSize: 13.5 }}>{preset === 'iron-condor' || preset === 'covered-call' ? '+$14.20' : '−$18.60'}</strong>
                </div>
                <div className="nv-card" style={{ padding: 10 }}>
                  <span className="nv-kpi-label" style={{ marginBottom: 2 }}>Est. Gamma</span>
                  <strong className="nv-mono" style={{ fontSize: 13.5 }}>{preset === 'iron-condor' ? '−0.014' : '+0.028'}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'volatility' && (
          <div className="nv-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <TrendingUp size={18} style={{ color: '#c193ff' }} aria-hidden="true" />
              <strong>Implied volatility smile — {underlying.symbol} ({exp.label})</strong>
            </div>
            <svg viewBox="0 0 760 260" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Implied volatility smile curve">
              {(() => {
                const ivs = chain.map((r) => r.callIv)
                const min = Math.min(...ivs) - 1
                const max = Math.max(...ivs) + 1
                const span = Math.max(max - min, 1)
                const pts = chain.map((r, i) => ({
                  x: 54 + (i / (chain.length - 1)) * 684,
                  y: 26 + (1 - (r.callIv - min) / span) * 190,
                  strike: r.strike,
                  iv: r.callIv,
                }))
                const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ')
                return (
                  <>
                    {[0, 0.5, 1].map((t) => {
                      const y = 26 + t * 190
                      const v = max - t * span
                      return (
                        <g key={t}>
                          <line x1="54" x2="738" y1={y} y2={y} stroke="rgba(255,255,255,0.07)" strokeDasharray="3 4" />
                          <text x="6" y={y + 4} fill="#7d869b" fontSize="11" fontFamily="JetBrains Mono, monospace">{v.toFixed(1)}%</text>
                        </g>
                      )
                    })}
                    <path d={d} fill="none" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    {pts.map((p) => (
                      <g key={p.strike}>
                        <circle cx={p.x} cy={p.y} r="4" fill="#c193ff" />
                        <text x={p.x} y="242" textAnchor="middle" fill="#7d869b" fontSize="10.5">{p.strike}</text>
                      </g>
                    ))}
                  </>
                )
              })()}
            </svg>
          </div>
        )}

        {tab === 'volume' && (
          <div className="nv-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <BarChart3 size={18} style={{ color: '#5c8dff' }} aria-hidden="true" />
              <strong>Calls vs Puts volume by strike — {underlying.symbol} ({exp.label})</strong>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {chain.map((r) => {
                const maxV = Math.max(...chain.flatMap((x) => [x.callVol, x.putVol]), 1)
                return (
                  <div key={r.strike} style={{ display: 'grid', gridTemplateColumns: '1fr 74px 1fr', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                      <span className="nv-mono nv-muted" style={{ fontSize: 11.5 }}>{r.callVol.toLocaleString()}</span>
                      <div style={{ width: `${(r.callVol / maxV) * 70}%`, height: 12, borderRadius: '4px 0 0 4px', background: '#3b82f6' }} />
                    </div>
                    <strong className="nv-mono" style={{ textAlign: 'center', fontSize: 12.5 }}>{r.strike}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: `${(r.putVol / maxV) * 70}%`, height: 12, borderRadius: '0 4px 4px 0', background: '#ef4444' }} />
                      <span className="nv-mono nv-muted" style={{ fontSize: 11.5 }}>{r.putVol.toLocaleString()}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
      </section>
    </main>
  )
}
