import { useEffect, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ProductPageHeader } from '../components/ProductPageHeader'
import { MainSummaryChart } from '../components/Charts'
import {
  CRYPTO_TRENDS,
  ENERGY_FUTURES,
  FX_CROSS_ROWS,
  MAJOR_INDICES,
  METALS_FUTURES,
  STOCK_GAINERS,
  STOCK_LOSERS,
  type Timeframe,
} from '../data/marketData'
import { SCREENER_STOCKS } from '../data/terminalData'
import { BOND_SCREENER_ROWS, ETF_ROWS, WORLD_MACRO_TABLE } from '../data/navbarPagesData'
import './navbarPages.css'
import './morePages.css'

const MARKET_SECTIONS = [
  { id: 'indices', label: 'Indices' },
  { id: 'stocks', label: 'US stocks' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'bonds', label: 'Bonds' },
  { id: 'etfs', label: 'ETFs' },
  { id: 'economy', label: 'Economy' },
] as const

type MarketSectionId = (typeof MARKET_SECTIONS)[number]['id']

const SECTION_HERO: Record<MarketSectionId, { eyebrow: string; title: string; sub: string; ctaLabel: string; ctaHref: string }> = {
  indices: {
    eyebrow: 'Global markets · Benchmarks',
    title: 'Indices',
    sub: 'Track major equity indices, sovereign yields, commodities, currencies, and digital assets inside one calm obsidian workspace.',
    ctaLabel: 'Open Supercharts',
    ctaHref: '#/chart',
  },
  stocks: {
    eyebrow: 'Equities · United States',
    title: 'US stocks',
    sub: 'Monitor mega-cap leaders, daily gainers and losers, valuation multiples, and sector breadth in real time.',
    ctaLabel: 'Stock screener',
    ctaHref: '#/screener',
  },
  crypto: {
    eyebrow: 'Digital assets · 24/7',
    title: 'Crypto markets',
    sub: 'Follow spot liquidity, momentum leaders, and macro dominance across major coins and perpetual benchmarks.',
    ctaLabel: 'Open Supercharts',
    ctaHref: '#/chart',
  },
  futures: {
    eyebrow: 'Commodities · Energy & Metals',
    title: 'Futures and commodities',
    sub: 'Compare front-month energy contracts, precious metals, and industrial bellwethers across global venues.',
    ctaLabel: 'Open Supercharts',
    ctaHref: '#/chart',
  },
  forex: {
    eyebrow: 'Foreign exchange · 24/5',
    title: 'Forex and currencies',
    sub: 'Measure major G10 momentum across daily to annual horizons with direct access to the full FX cross matrix.',
    ctaLabel: 'FX Cross Rates',
    ctaHref: '#/forex-cross-rates',
  },
  bonds: {
    eyebrow: 'Fixed income · Rates & Credit',
    title: 'Bonds and yields',
    sub: 'Inspect benchmark sovereign maturities and investment-grade corporate notes alongside basis-point daily shifts.',
    ctaLabel: 'Yield Curves',
    ctaHref: '#/yield-curves',
  },
  etfs: {
    eyebrow: 'Exchange-traded funds',
    title: 'ETFs',
    sub: 'Compare assets under management, expense ratios, dividend yields, and daily performance across flagship funds.',
    ctaLabel: 'Stock heatmap',
    ctaHref: '#/heatmap',
  },
  economy: {
    eyebrow: 'Macroeconomics · Global',
    title: 'World economy',
    sub: 'Benchmark GDP growth, inflation trends, central bank policy rates, and labor conditions across major economies.',
    ctaLabel: 'Inflation Map',
    ctaHref: '#/inflation-map',
  },
}

export function MarketsPage({
  initialSection = 'indices',
  world = false,
  onNavigate,
}: {
  initialSection?: MarketSectionId
  world?: boolean
  onNavigate: (hash: string) => void
}) {
  const [section, setSection] = useState<MarketSectionId>(initialSection)
  const [idxCode, setIdxCode] = useState(MAJOR_INDICES[0].code)
  const [tf, setTf] = useState<Timeframe>('1D')

  useEffect(() => {
    setSection(initialSection)
  }, [initialSection])

  const activeIdx = MAJOR_INDICES.find((m) => m.code === idxCode) ?? MAJOR_INDICES[0]
  const activeSeries = useMemo(() => activeIdx.series[tf] ?? activeIdx.series['1D'], [activeIdx, tf])
  const hero = SECTION_HERO[section]

  return (
    <main id="main-content" className="lp-page product-terminal market-terminal">
      <ProductPageHeader title={world ? 'Markets' : hero.title}>
        <div className="tv-pill-tabs" role="tablist" aria-label="Market asset class">
          {MARKET_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={section === s.id}
              className={section === s.id ? 'is-active' : ''}
              onClick={() => {
                setSection(s.id)
                onNavigate(`#/markets/${s.id}`)
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary" onClick={() => onNavigate(hero.ctaHref)}>
              {hero.ctaLabel} <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="lp-cta-secondary" onClick={() => onNavigate('#/heatmap')}>
              Market heatmap
            </button>
          </div>
      </ProductPageHeader>

      <section className="lp-section">
        <div className="lp-wrap">
          {section === 'indices' && (
            <section aria-label="Major indices">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Major indices</h2>
                  <p className="lp-section-sub">Select a benchmark card or table row to update the chart below.</p>
                </div>
              </div>

              <div className="lp-mk-strip">
                {MAJOR_INDICES.slice(0, 4).map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    className={`lp-mk-chip ${m.code === idxCode ? 'is-active' : ''}`}
                    onClick={() => setIdxCode(m.code)}
                  >
                    <span className="nv-sym-dot" style={{ background: m.badgeBg, width: 36, height: 36 }}>
                      {m.badge}
                    </span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>{m.name}</div>
                      <div style={{ fontSize: 12.5, display: 'flex', gap: 8, marginTop: 2 }}>
                        <span className="nv-mono">{m.price}</span>
                        <span className={`nv-mono ${m.positive ? 'nv-up' : 'nv-dn'}`}>{m.change}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="lp-card" style={{ padding: 24, marginBottom: 24 }}>
                <div className="nv-toolbar" style={{ marginBottom: 14 }}>
                  <div>
                    <strong style={{ fontSize: 18, color: '#fff' }}>{activeIdx.name} ({activeIdx.code})</strong>
                    <span className={`nv-mono ${activeIdx.positive ? 'nv-up' : 'nv-dn'}`} style={{ marginLeft: 12, fontSize: 15 }}>
                      {activeIdx.price} · {activeIdx.change}
                    </span>
                  </div>
                  <div className="tv-pill-tabs xs">
                    {(['1D', '1M', '3M', '1Y', '5Y', 'All'] as Timeframe[]).map((t) => (
                      <button key={t} type="button" className={tf === t ? 'is-active' : ''} onClick={() => setTf(t)}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <MainSummaryChart
                  values={activeSeries}
                  times={activeIdx.times[tf] ?? activeIdx.times['1D']}
                  positive={activeIdx.positive}
                  code={activeIdx.code}
                  theme="dark"
                />
              </div>

              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Index</th>
                      <th>Symbol</th>
                      <th className="is-right">Last</th>
                      <th className="is-right">Change</th>
                      <th className="is-right">Currency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MAJOR_INDICES.map((m) => (
                      <tr key={m.code} className={m.code === idxCode ? 'is-row-active' : ''} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(m.code)}`)}>
                        <td><strong style={{ color: '#fff' }}>{m.name}</strong></td>
                        <td className="nv-mono" style={{ color: '#8eb2ff' }}>{m.code}</td>
                        <td className="is-right nv-mono">{m.price}</td>
                        <td className={`is-right nv-mono ${m.positive ? 'nv-up' : 'nv-dn'}`}>{m.change}</td>
                        <td className="is-right lp-muted">{m.currency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'stocks' && (
            <section aria-label="US stocks hub">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">US stocks overview</h2>
                  <p className="lp-section-sub">Daily top movers and large-cap equity snapshots.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/screener')}>
                  Screen all stocks <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-grid-2" style={{ marginBottom: 24 }}>
                <div className="lp-card">
                  <span className="lp-label-blue">MOMENTUM</span>
                  <h3 style={{ margin: '0 0 12px', fontSize: 18, color: '#fff' }}>Top gainers</h3>
                  {STOCK_GAINERS.map((s) => (
                    <div key={s.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{s.symbol}</strong> <span className="lp-muted">{s.name}</span></span>
                      <span className="nv-mono nv-up">{s.price} ({s.change})</span>
                    </div>
                  ))}
                </div>
                <div className="lp-card">
                  <span className="lp-label-blue">DRAWDOWNS</span>
                  <h3 style={{ margin: '0 0 12px', fontSize: 18, color: '#fff' }}>Top losers</h3>
                  {STOCK_LOSERS.map((s) => (
                    <div key={s.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{s.symbol}</strong> <span className="lp-muted">{s.name}</span></span>
                      <span className="nv-mono nv-dn">{s.price} ({s.change})</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Sector</th>
                      <th className="is-right">Last</th>
                      <th className="is-right">1D</th>
                      <th className="is-right">Market cap</th>
                      <th className="is-right">P/E</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SCREENER_STOCKS.slice(0, 12).map((s) => (
                      <tr key={s.symbol} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(s.symbol)}`)}>
                        <td><strong style={{ color: '#fff' }}>{s.symbol}</strong> <span className="lp-muted">{s.name}</span></td>
                        <td><span className="lp-tag">{s.sector}</span></td>
                        <td className="is-right nv-mono">${s.price.toFixed(2)}</td>
                        <td className={`is-right nv-mono ${s.chg1d >= 0 ? 'nv-up' : 'nv-dn'}`}>{s.chg1d >= 0 ? '+' : ''}{s.chg1d.toFixed(2)}%</td>
                        <td className="is-right nv-mono">{s.mktCapB >= 1000 ? `${(s.mktCapB / 1000).toFixed(2)}T` : `${s.mktCapB.toFixed(0)}B`}</td>
                        <td className="is-right nv-mono">{s.pe?.toFixed(1) ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'crypto' && (
            <section aria-label="Crypto markets">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Trending crypto assets</h2>
                  <p className="lp-section-sub">Active spot pairs trading around the clock.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/screener')}>
                  Screen crypto <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-grid-4">
                {CRYPTO_TRENDS.map((c) => (
                  <article key={c.symbol} className="lp-card lp-card--interactive" role="link" tabIndex={0} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(c.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(c.symbol)}`)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span className="lp-label-blue" style={{ marginBottom: 0 }}>{c.symbol}</span>
                      <span className={`nv-mono ${c.positive ? 'nv-up' : 'nv-dn'}`} style={{ fontSize: 13 }}>{c.change}</span>
                    </div>
                    <div className="lp-muted" style={{ fontSize: 13, marginBottom: 10 }}>{c.name}</div>
                    <div className="nv-mono" style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{c.price}</div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {section === 'futures' && (
            <section aria-label="Futures and commodities">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Futures and commodities</h2>
                  <p className="lp-section-sub">Benchmark energy and metals contracts.</p>
                </div>
              </div>
              <div className="lp-grid-2">
                <div className="lp-card">
                  <span className="lp-label-blue">ENERGY</span>
                  <h3 style={{ margin: '0 0 14px', fontSize: 19, color: '#fff' }}>Energy futures</h3>
                  {ENERGY_FUTURES.map((f) => (
                    <div key={f.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{f.symbol}</strong> · <span className="lp-muted">{f.name}</span></span>
                      <span className={`nv-mono ${f.positive ? 'nv-up' : 'nv-dn'}`}>{f.price} ({f.change})</span>
                    </div>
                  ))}
                </div>
                <div className="lp-card">
                  <span className="lp-label-blue">METALS</span>
                  <h3 style={{ margin: '0 0 14px', fontSize: 19, color: '#fff' }}>Metals futures</h3>
                  {METALS_FUTURES.map((f) => (
                    <div key={f.symbol} className="lp-mk-row" role="link" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)} onKeyDown={(event) => event.key === 'Enter' && onNavigate(`#/instrument/${encodeURIComponent(f.symbol)}`)}>
                      <span><strong style={{ color: '#fff' }}>{f.symbol}</strong> · <span className="lp-muted">{f.name}</span></span>
                      <span className={`nv-mono ${f.positive ? 'nv-up' : 'nv-dn'}`}>{f.price} ({f.change})</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {section === 'forex' && (
            <section aria-label="Forex markets">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Major currency pairs</h2>
                  <p className="lp-section-sub">Multi-timeframe FX strength across key global pairs.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/forex-cross-rates')}>
                  Open FX Cross Matrix <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Pair</th>
                      <th className="is-right">1D</th>
                      <th className="is-right">1W</th>
                      <th className="is-right">1M</th>
                      <th className="is-right">YTD</th>
                      <th className="is-right">1Y</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FX_CROSS_ROWS.map((r) => (
                      <tr key={r.pair} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(r.pair.replace(/\s*\/\s*/g, ''))}`)}>
                        <td><strong style={{ color: '#fff' }}>{r.pair}</strong></td>
                        {(['1D', '1W', '1M', 'YTD', '1Y'] as const).map((k) => {
                          const v = r.changes[k]
                          return (
                            <td key={k} className={`is-right nv-mono ${v >= 0 ? 'nv-up' : 'nv-dn'}`}>
                              {v >= 0 ? '+' : ''}{v.toFixed(2)}%
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'bonds' && (
            <section aria-label="Government and corporate bonds">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Benchmark yields &amp; corporate notes</h2>
                  <p className="lp-section-sub">Compare sovereign benchmarks alongside high-grade corporate paper.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/yield-curves')}>
                  Interactive Yield Curves <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Issuer</th>
                      <th>Maturity</th>
                      <th>Coupon</th>
                      <th className="is-right">Yield</th>
                      <th className="is-right">1D (bps)</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BOND_SCREENER_ROWS.map((b) => (
                      <tr key={b.symbol} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(b.symbol)}`)}>
                        <td><strong className="nv-mono" style={{ color: '#8eb2ff' }}>{b.symbol}</strong></td>
                        <td style={{ color: '#fff' }}>{b.issuer}</td>
                        <td>{b.maturity}</td>
                        <td className="nv-mono">{b.coupon}</td>
                        <td className="is-right nv-mono">{b.yield.toFixed(2)}%</td>
                        <td className={`is-right nv-mono ${b.chgBps >= 0 ? 'nv-up' : 'nv-dn'}`}>{b.chgBps >= 0 ? '+' : ''}{b.chgBps.toFixed(1)}</td>
                        <td><span className="lp-tag">{b.rating}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'etfs' && (
            <section aria-label="ETFs overview">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Flagship ETFs</h2>
                  <p className="lp-section-sub">Low-cost index, sector, commodity, and digital asset funds.</p>
                </div>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Fund</th>
                      <th>Category</th>
                      <th className="is-right">Price</th>
                      <th className="is-right">1D</th>
                      <th className="is-right">AUM</th>
                      <th className="is-right">Expense</th>
                      <th className="is-right">Yield</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ETF_ROWS.map((e) => (
                      <tr key={e.symbol} style={{ cursor: 'pointer' }} onClick={() => onNavigate(`#/instrument/${encodeURIComponent(e.symbol)}`)}>
                        <td><strong className="nv-mono" style={{ color: '#8eb2ff' }}>{e.symbol}</strong></td>
                        <td><strong style={{ color: '#fff' }}>{e.name}</strong> <span className="lp-muted">· {e.issuer}</span></td>
                        <td><span className="lp-tag">{e.category}</span></td>
                        <td className="is-right nv-mono">${e.price.toFixed(2)}</td>
                        <td className={`is-right nv-mono ${e.chg >= 0 ? 'nv-up' : 'nv-dn'}`}>{e.chg >= 0 ? '+' : ''}{e.chg.toFixed(2)}%</td>
                        <td className="is-right nv-mono">{e.aum}</td>
                        <td className="is-right nv-mono">{e.expense}</td>
                        <td className="is-right nv-mono">{e.yield}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'economy' && (
            <section aria-label="World economy snapshot">
              <div className="lp-section-head">
                <div>
                  <h2 className="lp-section-title">Major economies snapshot</h2>
                  <p className="lp-section-sub">Core growth, inflation, policy rate, and labor indicators.</p>
                </div>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/inflation-map')}>
                  Global Inflation Map <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="lp-table-surface">
                <table className="nv-table">
                  <thead>
                    <tr>
                      <th>Country / Region</th>
                      <th className="is-right">GDP YoY</th>
                      <th className="is-right">Inflation</th>
                      <th className="is-right">Policy rate</th>
                      <th className="is-right">Unemployment</th>
                      <th className="is-right">10Y yield</th>
                    </tr>
                  </thead>
                  <tbody>
                    {WORLD_MACRO_TABLE.map((m) => (
                      <tr key={m.country}>
                        <td><strong style={{ color: '#fff' }}>{m.country}</strong></td>
                        <td className="is-right nv-mono nv-up">{m.gdp}</td>
                        <td className="is-right nv-mono">{m.inflation}</td>
                        <td className="is-right nv-mono">{m.rate}</td>
                        <td className="is-right nv-mono">{m.unemployment}</td>
                        <td className="is-right nv-mono">{m.bond10y}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Cross-tool landing CTA */}
          <div className="lp-compare-cta">
            <div>
              <h2>Go deeper on any instrument</h2>
              <p>Jump straight into Supercharts, screen across fundamentals, or inspect sector heatmaps.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={() => onNavigate('#/chart')}>
                Open Supercharts <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => onNavigate('#/screener')}>
                Screener
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
