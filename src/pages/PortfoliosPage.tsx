import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Link2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  INITIAL_HOLDINGS,
  INITIAL_TRANSACTIONS,
  PORTFOLIO_PERF_SERIES,
  type PortfolioHolding,
  type PortfolioTx,
} from '../data/navbarPagesData'
import './navbarPages.css'

type PortfolioTab = 'overview' | 'holdings' | 'transactions' | 'analysis'

function fmtUsd(v: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2,
  }).format(v)
}

function fmtSignedUsd(v: number) {
  const sign = v > 0 ? '+' : v < 0 ? '−' : ''
  return `${sign}${fmtUsd(Math.abs(v))}`
}

function PerfChart({ mode }: { mode: 'value' | 'pct' }) {
  const pts = PORTFOLIO_PERF_SERIES
  const w = 720
  const h = 230
  const padL = 48
  const padR = 16
  const padT = 18
  const padB = 30
  const portVals = pts.map((p) => (mode === 'value' ? p.port * 1380 : p.port - 100))
  const spxVals = pts.map((p) => (mode === 'value' ? p.spx * 1380 : p.spx - 100))
  const all = [...portVals, ...spxVals]
  const min = Math.min(...all)
  const max = Math.max(...all)
  const span = Math.max(max - min, 1)
  const toX = (i: number) => padL + (i / (pts.length - 1)) * (w - padL - padR)
  const toY = (v: number) => padT + (1 - (v - min) / span) * (h - padT - padB)
  const portPath = portVals.map((v, i) => `${i ? 'L' : 'M'} ${toX(i)} ${toY(v)}`).join(' ')
  const spxPath = spxVals.map((v, i) => `${i ? 'L' : 'M'} ${toX(i)} ${toY(v)}`).join(' ')
  const area = `${portPath} L ${toX(pts.length - 1)} ${h - padB} L ${toX(0)} ${h - padB} Z`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Portfolio performance compared with S&P 500">
      <defs>
        <linearGradient id="pf-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#5c8dff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#5c8dff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.33, 0.66, 1].map((t) => {
        const y = padT + t * (h - padT - padB)
        const val = max - t * span
        return (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
            <text x={4} y={y + 4} fill="#7d869b" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
              {mode === 'value' ? `${Math.round(val / 1000)}k` : `+${val.toFixed(0)}%`}
            </text>
          </g>
        )
      })}
      <path d={area} fill="url(#pf-area)" />
      <path d={spxPath} fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 4" />
      <path d={portPath} fill="none" stroke="#5c8dff" strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <text key={p.label} x={toX(i)} y={h - 8} textAnchor="middle" fill="#7d869b" fontSize="10.5">
          {p.label}
        </text>
      ))}
    </svg>
  )
}

export function PortfoliosPage({
  onOpenChart,
  onOpenAuth,
}: {
  onOpenChart: () => void
  onOpenAuth: () => void
}) {
  const [tab, setTab] = useState<PortfolioTab>('overview')
  const [chartMode, setChartMode] = useState<'value' | 'pct'>('pct')
  const [holdings, setHoldings] = useState<PortfolioHolding[]>(INITIAL_HOLDINGS)
  const [txs, setTxs] = useState<PortfolioTx[]>(INITIAL_TRANSACTIONS)
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [formSym, setFormSym] = useState('TSLA')
  const [formShares, setFormShares] = useState('10')
  const [formPrice, setFormPrice] = useState('393.52')
  const [formSide, setFormSide] = useState<'Buy' | 'Sell'>('Buy')
  const [sortBy, setSortBy] = useState<'value' | 'symbol'>('value')

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setModalOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen])

  const sortedHoldings = useMemo(() => {
    return [...holdings].sort((a, b) =>
      sortBy === 'symbol' ? a.symbol.localeCompare(b.symbol) : b.shares * b.price - a.shares * a.price
    )
  }, [holdings, sortBy])

  const portReturnPct = PORTFOLIO_PERF_SERIES[PORTFOLIO_PERF_SERIES.length - 1].port - 100
  const spxReturnPct = PORTFOLIO_PERF_SERIES[PORTFOLIO_PERF_SERIES.length - 1].spx - 100

  const stats = useMemo(() => {
    const value = holdings.reduce((s, h) => s + h.shares * h.price, 0)
    const cost = holdings.reduce((s, h) => s + h.shares * h.avgCost, 0)
    const unrealized = value - cost
    const unrealizedPct = cost > 0 ? (unrealized / cost) * 100 : 0
    const dayPnl = holdings.reduce((s, h) => s + (h.shares * h.price * h.chg1dPct) / 100, 0)
    const annualDiv = holdings.reduce((s, h) => s + (h.shares * h.price * h.divYield) / 100, 0)
    const divYield = value > 0 ? (annualDiv / value) * 100 : 0
    return { value, cost, unrealized, unrealizedPct, dayPnl, annualDiv, divYield }
  }, [holdings])

  const sectors = useMemo(() => {
    const map = new Map<string, { name: string; value: number; color: string }>()
    for (const h of holdings) {
      const val = h.shares * h.price
      const prev = map.get(h.sector)
      if (prev) prev.value += val
      else map.set(h.sector, { name: h.sector, value: val, color: h.color })
    }
    return [...map.values()].sort((a, b) => b.value - a.value)
  }, [holdings])

  function notify(msg: string) {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2600)
  }

  function addTx(e: FormEvent) {
    e.preventDefault()
    const sym = formSym.trim().toUpperCase()
    const shares = Number.parseFloat(formShares)
    const price = Number.parseFloat(formPrice)
    if (!sym || !Number.isFinite(shares) || shares <= 0 || !Number.isFinite(price) || price <= 0) return

    setTxs((prev) => [
      { id: `tx-${Date.now()}`, date: 'Dec 26, 2026', symbol: sym, side: formSide, shares, price, fee: 0 },
      ...prev,
    ])
    setHoldings((prev) => {
      const existing = prev.find((h) => h.symbol === sym)
      if (existing) {
        const nextShares = formSide === 'Buy' ? existing.shares + shares : Math.max(0, existing.shares - shares)
        if (nextShares === 0) return prev.filter((h) => h.symbol !== sym)
        const nextCost =
          formSide === 'Buy'
            ? (existing.shares * existing.avgCost + shares * price) / nextShares
            : existing.avgCost
        return prev.map((h) => (h.symbol === sym ? { ...h, shares: nextShares, avgCost: nextCost, price } : h))
      }
      if (formSide === 'Sell') return prev
      return [
        { symbol: sym, name: `${sym} Holding`, sector: 'Custom', asset: 'Stock', shares, avgCost: price, price, chg1dPct: 0.42, divYield: 0, color: '#5c8dff' },
        ...prev,
      ]
    })
    setModalOpen(false)
    notify(`${formSide} ${shares} ${sym} @ ${fmtUsd(price)} added to demo portfolio`)
  }

  return (
    <main id="main-content" className="nv-page product-terminal">
      <div className="nv-wrap">
        <div className="nv-head-row">
          <div>
            <h1>Portfolios</h1>
            <p className="nv-head-sub">Track performance, allocation, dividends, and trade history in one obsidian workspace.</p>
          </div>
          <div className="nv-pills">
            <button type="button" className="nv-btn nv-btn--primary nv-btn--sm" onClick={() => setModalOpen(true)}>
              <Plus size={15} aria-hidden="true" /> Add transaction
            </button>
          </div>
        </div>

        {/* Onboarding Action Strip */}
        <section className="nv-grid-5" style={{ marginBottom: 24 }} aria-label="Portfolio import actions">
          <button type="button" className="nv-action-tile" onClick={onOpenAuth}>
            <Link2 size={20} aria-hidden="true" />
            <strong>Connect brokerage</strong>
            <span>Sync accounts automatically</span>
          </button>
          <button type="button" className="nv-action-tile" onClick={() => notify('CSV import preview ready — connect account to upload files')}>
            <Upload size={20} aria-hidden="true" />
            <strong>Upload CSV file</strong>
            <span>Transfer historical trades</span>
          </button>
          <button type="button" className="nv-action-tile" onClick={() => setModalOpen(true)}>
            <Plus size={20} aria-hidden="true" />
            <strong>Create manually</strong>
            <span>Select symbols &amp; cost basis</span>
          </button>
          <button type="button" className="nv-action-tile" onClick={() => notify('Loaded 8 demo watchlist symbols into Main Portfolio')}>
            <Bookmark size={20} aria-hidden="true" />
            <strong>Add from watchlist</strong>
            <span>Pull saved watchlist assets</span>
          </button>
          <button type="button" className="nv-action-tile" onClick={() => notify('Paper trading sync is available after signing in')}>
            <RefreshCw size={20} aria-hidden="true" />
            <strong>Import Paper Trading</strong>
            <span>Mirror simulated fills</span>
          </button>
        </section>

        {/* Summary KPIs */}
        <section className="nv-grid-4" style={{ marginBottom: 22 }} aria-label="Portfolio summary">
          <article className="nv-card">
            <span className="nv-kpi-label">Portfolio value</span>
            <div className="nv-kpi-val">{fmtUsd(stats.value)}</div>
            <span className="nv-kpi-sub">
              {stats.dayPnl >= 0 ? <ArrowUpRight size={14} className="nv-up" /> : <ArrowDownRight size={14} className="nv-dn" />}
              <span className={stats.dayPnl >= 0 ? 'nv-up' : 'nv-dn'}>{fmtSignedUsd(stats.dayPnl)} today</span>
            </span>
          </article>
          <article className="nv-card">
            <span className="nv-kpi-label">Unrealized gain</span>
            <div className={`nv-kpi-val ${stats.unrealized >= 0 ? 'nv-up' : 'nv-dn'}`}>{fmtSignedUsd(stats.unrealized)}</div>
            <span className="nv-kpi-sub">{stats.unrealizedPct >= 0 ? '+' : ''}{stats.unrealizedPct.toFixed(2)}% vs cost basis</span>
          </article>
          <article className="nv-card">
            <span className="nv-kpi-label">Realized gain (YTD)</span>
            <div className="nv-kpi-val nv-up">+$4,820</div>
            <span className="nv-kpi-sub">Includes closed swing trims</span>
          </article>
          <article className="nv-card">
            <span className="nv-kpi-label">Annual dividends</span>
            <div className="nv-kpi-val">{fmtUsd(stats.annualDiv)}</div>
            <span className="nv-kpi-sub">{stats.divYield.toFixed(2)}% weighted yield</span>
          </article>
        </section>

        {/* Tabs */}
        <div className="nv-toolbar">
          <div className="nv-pills" role="tablist" aria-label="Portfolio view">
            {([
              ['overview', 'Overview'],
              ['holdings', 'Holdings'],
              ['transactions', 'Transactions'],
              ['analysis', 'Analysis'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={`nv-pill ${tab === id ? 'is-active' : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="nv-badge">Demo data · Local session only</span>
        </div>

        {tab === 'overview' && (
          <div className="nv-grid-2" style={{ alignItems: 'start' }}>
            <div className="nv-card">
              <div className="nv-toolbar" style={{ marginBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>Portfolio change</strong>
                  <div style={{ fontSize: 12.5, color: '#8d96aa' }}>
                    <span style={{ color: '#5c8dff' }}>● Main portfolio (+{portReturnPct.toFixed(1)}%)</span>
                    {' · '}
                    <span style={{ color: '#64748b' }}>--- S&amp;P 500 (+{spxReturnPct.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="nv-pills">
                  <button type="button" className={`nv-pill ${chartMode === 'pct' ? 'is-active' : ''}`} onClick={() => setChartMode('pct')}>%</button>
                  <button type="button" className={`nv-pill ${chartMode === 'value' ? 'is-active' : ''}`} onClick={() => setChartMode('value')}>USD</button>
                </div>
              </div>
              <PerfChart mode={chartMode} />
            </div>

            <div className="nv-card">
              <strong style={{ fontSize: 15, display: 'block', marginBottom: 14 }}>Sector allocation</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {sectors.map((sec) => {
                  const pct = stats.value > 0 ? (sec.value / stats.value) * 100 : 0
                  return (
                    <div key={sec.name}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                        <span>{sec.name}</span>
                        <span className="nv-mono">{pct.toFixed(1)}% · {fmtUsd(sec.value)}</span>
                      </div>
                      <div className="nv-bar-track">
                        <div className="nv-bar-fill" style={{ width: `${pct}%`, background: sec.color }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {(tab === 'holdings' || tab === 'overview') && (
          <div className="nv-table-wrap" style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px 4px' }}>
              <strong style={{ fontSize: 13.5 }}>Holdings ({holdings.length})</strong>
              <div className="nv-pills">
                <button type="button" className={`nv-pill ${sortBy === 'value' ? 'is-active' : ''}`} style={{ height: 28, fontSize: 12 }} onClick={() => setSortBy('value')}>Sort: Value</button>
                <button type="button" className={`nv-pill ${sortBy === 'symbol' ? 'is-active' : ''}`} style={{ height: 28, fontSize: 12 }} onClick={() => setSortBy('symbol')}>Sort: Symbol</button>
              </div>
            </div>
            <table className="nv-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Sector</th>
                  <th className="is-right">Shares</th>
                  <th className="is-right">Avg cost</th>
                  <th className="is-right">Last</th>
                  <th className="is-right">1D</th>
                  <th className="is-right">Market value</th>
                  <th className="is-right">Unrealized P&amp;L</th>
                  <th className="is-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedHoldings.map((h) => {
                  const mktVal = h.shares * h.price
                  const pnl = mktVal - h.shares * h.avgCost
                  const pnlPct = ((h.price - h.avgCost) / h.avgCost) * 100
                  return (
                    <tr key={h.symbol}>
                      <td>
                        <div className="nv-sym-cell">
                          <span className="nv-sym-dot" style={{ background: h.color }}>{h.symbol.slice(0, 2)}</span>
                          <div>
                            <strong>{h.symbol}</strong>
                            <div className="nv-muted" style={{ fontSize: 12 }}>{h.name}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="nv-badge">{h.sector}</span></td>
                      <td className="is-right nv-mono">{h.shares}</td>
                      <td className="is-right nv-mono">{fmtUsd(h.avgCost)}</td>
                      <td className="is-right nv-mono">{fmtUsd(h.price)}</td>
                      <td className={`is-right nv-mono ${h.chg1dPct >= 0 ? 'nv-up' : 'nv-dn'}`}>
                        {h.chg1dPct >= 0 ? '+' : ''}{h.chg1dPct.toFixed(2)}%
                      </td>
                      <td className="is-right nv-mono"><strong>{fmtUsd(mktVal)}</strong></td>
                      <td className={`is-right nv-mono ${pnl >= 0 ? 'nv-up' : 'nv-dn'}`}>
                        {fmtSignedUsd(pnl)} ({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%)
                      </td>
                      <td className="is-center">
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button type="button" className="nv-pill" style={{ height: 28, padding: '0 10px', fontSize: 11.5 }} onClick={onOpenChart}>Chart</button>
                          <button
                            type="button"
                            className="nv-pill"
                            aria-label={`Remove ${h.symbol}`}
                            style={{ height: 28, padding: '0 8px' }}
                            onClick={() => setHoldings((prev) => prev.filter((item) => item.symbol !== h.symbol))}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'transactions' && (
          <div className="nv-table-wrap">
            <table className="nv-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Symbol</th>
                  <th>Type</th>
                  <th className="is-right">Shares</th>
                  <th className="is-right">Price</th>
                  <th className="is-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((tx) => (
                  <tr key={tx.id}>
                    <td className="nv-muted">{tx.date}</td>
                    <td><strong>{tx.symbol}</strong></td>
                    <td>
                      <span className={`nv-badge ${tx.side === 'Buy' ? 'nv-badge--up' : tx.side === 'Sell' ? 'nv-badge--dn' : 'nv-badge--blue'}`}>
                        {tx.side}
                      </span>
                    </td>
                    <td className="is-right nv-mono">{tx.shares}</td>
                    <td className="is-right nv-mono">{fmtUsd(tx.price)}</td>
                    <td className="is-right nv-mono">{fmtUsd(tx.shares * tx.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'analysis' && (
          <div className="nv-grid-3">
            <article className="nv-card">
              <span className="nv-kpi-label">Portfolio Beta</span>
              <div className="nv-kpi-val">1.14</div>
              <span className="nv-kpi-sub">Slightly higher volatility than S&amp;P 500</span>
            </article>
            <article className="nv-card">
              <span className="nv-kpi-label">Sharpe Ratio (12M)</span>
              <div className="nv-kpi-val nv-up">1.82</div>
              <span className="nv-kpi-sub">Strong risk-adjusted return profile</span>
            </article>
            <article className="nv-card">
              <span className="nv-kpi-label">Max Drawdown (12M)</span>
              <div className="nv-kpi-val nv-dn">−8.4%</div>
              <span className="nv-kpi-sub">Recovered within 27 trading sessions</span>
            </article>
            <article className="nv-card" style={{ gridColumn: '1 / -1' }}>
              <strong style={{ display: 'block', marginBottom: 14 }}>Asset-class split</strong>
              <div className="nv-grid-3">
                {(['Stock', 'ETF', 'Crypto'] as const).map((asset) => {
                  const val = holdings.filter((h) => h.asset === asset).reduce((s, h) => s + h.shares * h.price, 0)
                  const pct = stats.value > 0 ? (val / stats.value) * 100 : 0
                  return (
                    <div key={asset}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13.5 }}>
                        <strong>{asset}s</strong>
                        <span className="nv-mono">{pct.toFixed(1)}%</span>
                      </div>
                      <div className="nv-bar-track">
                        <div className="nv-bar-fill" style={{ width: `${pct}%`, background: asset === 'Stock' ? '#5c8dff' : asset === 'ETF' ? '#12c49e' : '#e9a14c' }} />
                      </div>
                      <div className="nv-muted" style={{ fontSize: 12, marginTop: 6 }}>{fmtUsd(val)}</div>
                    </div>
                  )
                })}
              </div>
            </article>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="nv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add transaction" onClick={() => setModalOpen(false)}>
          <div className="nv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="nv-modal-head">
              <h3>Log transaction</h3>
              <button type="button" className="nv-pill" aria-label="Close modal" onClick={() => setModalOpen(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={addTx} style={{ display: 'grid', gap: 14 }}>
              <div className="nv-grid-2">
                <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                  <span className="nv-muted">Side</span>
                  <select className="nv-select" value={formSide} onChange={(e) => setFormSide(e.target.value as 'Buy' | 'Sell')}>
                    <option value="Buy">Buy</option>
                    <option value="Sell">Sell</option>
                  </select>
                </label>
                <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                  <span className="nv-muted">Symbol</span>
                  <input className="nv-input" value={formSym} onChange={(e) => setFormSym(e.target.value)} required />
                </label>
              </div>
              <div className="nv-grid-2">
                <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                  <span className="nv-muted">Shares</span>
                  <input className="nv-input" type="number" step="any" min="0.001" value={formShares} onChange={(e) => setFormShares(e.target.value)} required />
                </label>
                <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                  <span className="nv-muted">Price (USD)</span>
                  <input className="nv-input" type="number" step="any" min="0.01" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} required />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="nv-btn nv-btn--sm" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="nv-btn nv-btn--blue nv-btn--sm">Save transaction</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="nv-toast" role="status">{toast}</div>}
    </main>
  )
}
