import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ChevronDown, ShieldCheck, Star, Trophy } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { BROKERS, type BrokerCard } from '../data/marketData'
import './navbarPages.css'
import './morePages.css'

const TRADE_TARGET = 461_831_184
const ASSET_FILTERS = ['All brokers', 'Crypto', 'Forex', 'Futures', 'CFDs'] as const
type AssetFilter = (typeof ASSET_FILTERS)[number]
type SortId = 'rated' | 'reviews' | 'name'

const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: 'rated', label: 'Best rated' },
  { id: 'reviews', label: 'Most reviews' },
  { id: 'name', label: 'Name (A–Z)' },
]

function parseCount(text: string): number {
  const num = Number.parseFloat(text.replace(/[^0-9.]/g, '')) || 0
  if (/k/i.test(text)) return num * 1_000
  if (/m/i.test(text)) return num * 1_000_000
  return num
}

function useTradeCounter(): number {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(TRADE_TARGET)
      return
    }
    let raf = 0
    const start = performance.now()
    const duration = 2200
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(TRADE_TARGET * eased))
      if (t < 1) raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    const live = window.setInterval(() => {
      setValue((v) => (v >= TRADE_TARGET ? v + 2 + Math.floor(Math.random() * 5) : v))
    }, 1400)
    return () => {
      window.cancelAnimationFrame(raf)
      window.clearInterval(live)
    }
  }, [])

  return value
}

export function BrokersPage({
  onOpenAuth,
  onOpenPricing,
}: {
  onOpenAuth: () => void
  onOpenPricing: () => void
}) {
  const trades = useTradeCounter()
  const [asset, setAsset] = useState<AssetFilter>('All brokers')
  const [sort, setSort] = useState<SortId>('rated')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const list = useMemo(() => {
    let rows: BrokerCard[] = BROKERS.filter(
      (b) => asset === 'All brokers' || (b.assets ?? []).includes(asset)
    )
    rows = [...rows].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'reviews') return parseCount(b.reviews) - parseCount(a.reviews)
      const byRating = Number(b.rating) - Number(a.rating)
      return byRating !== 0 ? byRating : parseCount(b.reviews) - parseCount(a.reviews)
    })
    return rows
  }, [asset, sort])

  function toggleExpanded(name: string) {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  return (
    <main id="main-content" className="lp-page">
      {/* Full-bleed orbital hero matching landing page */}
      <section className="lp-hero" aria-labelledby="brk-title">
        <img src={heroEarthImg} alt="" aria-hidden="true" className="lp-hero-bg" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <ShieldCheck size={13} aria-hidden="true" />
            <span>Verified multi-asset brokerages</span>
          </div>
          <h1 id="brk-title">Made to trade.</h1>
          <p className="lp-hero-sub">
            Connect directly to top regulated brokers, compare commissions transparently, and execute straight from Supercharts.
          </p>
          <div className="lp-odometer">
            <strong aria-label={`${TRADE_TARGET.toLocaleString('en-US')} trades with real money`}>
              {trades.toLocaleString('en-US')}
            </strong>
            <span>Trades with real money</span>
          </div>
          <div className="lp-hero-actions">
            <a href="#/brokers-compare" className="lp-cta-primary">
              Compare brokers <ArrowRight size={15} aria-hidden="true" />
            </a>
            <a href="#/broker-awards" className="lp-cta-secondary">
              <Trophy size={15} aria-hidden="true" /> Broker Awards 2026
            </a>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          {/* Broker Awards banner wired to #/broker-awards */}
          <div className="lp-award-banner" role="region" aria-label="Broker Awards 2026">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Trophy size={20} style={{ color: '#fbbf24', flexShrink: 0 }} aria-hidden="true" />
              <p>Time to crown this year&apos;s best brokers. Cast your vote in the Broker Awards 2026.</p>
            </div>
            <a href="#/broker-awards" className="lp-cta-secondary lp-cta-secondary--sm">
              Vote now <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>

          <div className="lp-section-head">
            <div>
              <h2 className="lp-section-title">Top brokers</h2>
              <p className="lp-section-sub">Filter by asset class and sort by verified client rating or review volume.</p>
            </div>
            <span className="lp-tag">{list.length} brokers</span>
          </div>

          {/* Filters */}
          <div className="lp-broker-toolbar">
            <div className="tv-pill-tabs xs" role="tablist" aria-label="Broker asset filter" style={{ flexWrap: 'wrap' }}>
              {ASSET_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={asset === filter}
                  className={asset === filter ? 'is-active' : ''}
                  onClick={() => setAsset(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <select
                className="nv-select"
                style={{ paddingRight: 32, appearance: 'none' }}
                value={sort}
                onChange={(e) => setSort(e.target.value as SortId)}
                aria-label="Sort brokers"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={14} aria-hidden="true" style={{ position: 'absolute', right: 11, pointerEvents: 'none', color: '#8f99ad' }} />
            </div>
          </div>

          {/* Broker cards */}
          <div className="lp-broker-list" id="brk-list">
            {list.map((b, index) => {
              const isOpen = Boolean(expanded[b.name])
              const starsOn = Math.round(Number(b.rating))
              return (
                <article
                  key={b.name}
                  className={`lp-broker-card ${b.featured ? 'is-featured' : ''}`}
                >
                  <span className="lp-broker-rank">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="lp-broker-head">
                      <span className="lp-broker-logo" style={{ background: b.logoBg }}>
                        {b.monogram}
                      </span>
                      <div>
                        <div className="lp-broker-title">
                          <h3>{b.name}</h3>
                          {b.featured && <span className="lp-tag lp-tag--blue">Featured</span>}
                          {b.tier && <span className={`lp-tag ${b.tier === 'Gold' ? 'lp-tag--gold' : ''}`}>{b.tier}</span>}
                          {b.badge === 'BEST 2022' && <span className="lp-tag lp-tag--gold">{b.badge}</span>}
                        </div>
                        <p className="lp-broker-assets">
                          Tradable assets: <strong>{(b.assets ?? [b.tagline]).join(', ')}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="lp-broker-meta">
                      <div className="lp-broker-stat">
                        <strong style={{ display: 'inline-flex', alignItems: 'center' }}>
                          {b.rating}
                          <span className="lp-stars" aria-hidden="true">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                size={12}
                                fill="currentColor"
                                stroke="none"
                                className={n <= starsOn ? '' : 'is-off'}
                              />
                            ))}
                          </span>
                        </strong>
                        <span>{b.ratingText ?? 'Excellent'} · Verified</span>
                      </div>
                      <div className="lp-broker-stat">
                        <strong>{b.reviews}</strong>
                        <span>Reviews</span>
                      </div>
                      {b.accounts && (
                        <div className="lp-broker-stat">
                          <strong>{b.accounts}</strong>
                          <span>Accounts</span>
                        </div>
                      )}
                    </div>

                    {b.promotion && (
                      <div className="lp-broker-promo">Promotion: <strong>{b.promotion}</strong></div>
                    )}

                    {isOpen && (
                      <p className="lp-broker-detail">
                        {b.highlight} Ratings come from verified client reviews.
                      </p>
                    )}
                  </div>

                  <div className="lp-broker-actions">
                    {!b.learnOnly && (
                      <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={onOpenAuth}>
                        Open account
                      </button>
                    )}
                    <button
                      type="button"
                      className="lp-cta-secondary lp-cta-secondary--sm"
                      aria-expanded={isOpen}
                      onClick={() => toggleExpanded(b.name)}
                    >
                      {isOpen ? 'Show less' : 'Learn more'}
                    </button>
                  </div>
                </article>
              )
            })}
            {list.length === 0 && (
              <div className="lp-card nv-empty">
                <strong>No brokers found for this filter</strong>
                <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => setAsset('All brokers')}>
                  Show all brokers
                </button>
              </div>
            )}
          </div>

          {/* Compare CTA */}
          <section className="lp-compare-cta" aria-label="Compare brokers">
            <div>
              <h2>Compare brokers side by side</h2>
              <p>Inspect ratings, spreads, commissions, regulation, and account features across up to 4 partners.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a href="#/brokers-compare" className="lp-cta-primary lp-cta-primary--sm">
                Compare now <ArrowRight size={14} aria-hidden="true" />
              </a>
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={onOpenPricing}>
                See plans
              </button>
            </div>
          </section>

          <p className="lp-muted" style={{ marginTop: 22, fontSize: 12.5, textAlign: 'center' }}>
            Broker ratings come from verified client reviews. Trading involves risk. Past performance does not guarantee future results.
          </p>
        </div>
      </section>
    </main>
  )
}
