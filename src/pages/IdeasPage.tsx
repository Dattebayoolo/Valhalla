import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, MessageSquare, Play, RefreshCw, Rocket } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { ChartThumbnail } from '../components/Charts'
import { authorInitials, formatCompactCount } from '../components/IdeaCard'
import './morePages.css'
import {
  COMMUNITY_IDEAS,
  CRYPTO_IDEAS,
  FOREX_IDEAS,
  FUTURES_IDEAS,
  INDICATORS_AND_STRATEGIES,
  US_STOCK_IDEAS,
  type ChartCardItem,
} from '../data/marketData'

type FeedSource = 'community' | 'scripts' | 'stocks' | 'crypto' | 'futures' | 'forex'
type FeedItem = ChartCardItem & { source: FeedSource; video: boolean }
type CategoryId = 'all' | 'long' | 'short' | 'forex' | 'crypto' | 'stocks' | 'futures'
type SortId = 'recent' | 'popular'

const CATEGORY_OPTIONS: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All ideas' },
  { id: 'long', label: 'Long' },
  { id: 'short', label: 'Short' },
  { id: 'forex', label: 'Forex' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'stocks', label: 'Stocks' },
  { id: 'futures', label: 'Futures' },
]

const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: 'recent', label: 'Most recent' },
  { id: 'popular', label: 'Most popular' },
]

function buildFeed(editorsFirst: boolean): FeedItem[] {
  const seen = new Set<string>()
  const out: FeedItem[] = []
  const add = (items: ChartCardItem[], source: FeedSource) => {
    for (const item of items) {
      if (seen.has(item.id)) continue
      seen.add(item.id)
      out.push({ ...item, source, video: item.badge === 'VIDEO' || out.length % 4 === 2 })
    }
  }
  if (editorsFirst) {
    add(INDICATORS_AND_STRATEGIES.editors, 'scripts')
    add(COMMUNITY_IDEAS.editors, 'community')
    add(INDICATORS_AND_STRATEGIES.popular, 'scripts')
    add(US_STOCK_IDEAS, 'stocks')
    add(CRYPTO_IDEAS, 'crypto')
    add(FUTURES_IDEAS, 'futures')
    add(FOREX_IDEAS, 'forex')
    add(COMMUNITY_IDEAS.popular, 'community')
  } else {
    add(COMMUNITY_IDEAS.popular, 'community')
    add(US_STOCK_IDEAS, 'stocks')
    add(CRYPTO_IDEAS, 'crypto')
    add(FUTURES_IDEAS, 'futures')
    add(FOREX_IDEAS, 'forex')
    add(INDICATORS_AND_STRATEGIES.popular, 'scripts')
    add(COMMUNITY_IDEAS.editors, 'community')
    add(INDICATORS_AND_STRATEGIES.editors, 'scripts')
  }
  return out
}

const POPULAR_FEED = buildFeed(false)
const EDITORS_FEED = buildFeed(true)

function matchesCategory(item: FeedItem, category: CategoryId) {
  if (category === 'all') return true
  if (category === 'long') return item.positive
  if (category === 'short') return !item.positive
  if (category === 'stocks') return item.source === 'stocks' || item.source === 'community' || item.source === 'scripts'
  return item.source === category
}

function IdeaFeedCard({
  item,
  theme,
  boosted,
  onToggleBoost,
  onOpen,
}: {
  item: FeedItem
  theme: 'dark' | 'light'
  boosted: boolean
  onToggleBoost: () => void
  onOpen: (item: ChartCardItem) => void
}) {
  return (
    <article className="idp-card">
      <button
        type="button"
        className="idp-thumb"
        onClick={() => onOpen(item)}
        aria-label={`Open idea: ${item.title}`}
      >
        <ChartThumbnail item={item} theme={theme} large brand />
        <span className={`idp-side ${item.positive ? 'is-long' : 'is-short'}`}>
          {item.positive ? 'Long' : 'Short'}
        </span>
        {item.video && (
          <span className="idp-video-pill">
            <Play size={10} fill="currentColor" stroke="none" aria-hidden="true" /> Video
          </span>
        )}
      </button>
      <h3 className="idp-title">
        <button type="button" onClick={() => onOpen(item)}>{item.title}</button>
      </h3>
      <p className="idp-excerpt">{item.excerpt}</p>
      <div className="idp-meta">
        <span className="idp-author">
          <span className="tv-author-avatar" aria-hidden="true">{authorInitials(item.author)}</span>
          <span className="idp-author-name">by <b>{item.author}</b></span>
          <span className="idp-dot" aria-hidden="true">·</span>
          <span className="idp-time">Updated {item.updated}</span>
        </span>
        <span className="idp-stats">
          <button
            type="button"
            className="idp-stat-btn"
            onClick={() => onOpen(item)}
            title="Comments"
            aria-label={`${item.comments} comments`}
          >
            <MessageSquare size={15} aria-hidden="true" /> {formatCompactCount(item.comments)}
          </button>
          <button
            type="button"
            className={`idp-stat-btn idp-boost ${boosted ? 'is-boosted' : ''}`}
            onClick={onToggleBoost}
            aria-pressed={boosted}
            title="Boost this idea"
          >
            <Rocket size={15} aria-hidden="true" /> {formatCompactCount(item.boosts + (boosted ? 1 : 0))}
          </button>
        </span>
      </div>
    </article>
  )
}

export function IdeasPage({
  theme,
  onOpenIdea,
}: {
  theme: 'dark' | 'light'
  onOpenIdea: (item: ChartCardItem) => void
}) {
  const [tab, setTab] = useState<'popular' | 'editors'>('popular')
  const [category, setCategory] = useState<CategoryId>('all')
  const [videosOnly, setVideosOnly] = useState(false)
  const [sort, setSort] = useState<SortId>('recent')
  const [visible, setVisible] = useState(12)
  const [boosted, setBoosted] = useState<Record<string, boolean>>({})
  const [refreshing, setRefreshing] = useState(false)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    setVisible(12)
  }, [tab, category, videosOnly, sort])

  useEffect(() => {
    if (!refreshing) return
    const timer = window.setTimeout(() => setRefreshing(false), 700)
    return () => window.clearTimeout(timer)
  }, [refreshing])

  const items = useMemo(() => {
    const base = tab === 'editors' ? EDITORS_FEED : POPULAR_FEED
    let list = base.filter((item) => matchesCategory(item, category) && (!videosOnly || item.video))
    if (sort === 'popular') {
      list = [...list].sort(
        (a, b) => b.boosts + (boosted[b.id] ? 1 : 0) - (a.boosts + (boosted[a.id] ? 1 : 0))
      )
    }
    return list
  }, [tab, category, videosOnly, sort, boosted])

  function resetFilters() {
    setCategory('all')
    setVideosOnly(false)
  }

  return (
    <main id="main-content" className="lp-page">
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <MessageSquare size={13} aria-hidden="true" />
            <span>Community analysis &amp; setups</span>
          </div>
          <h1>Community ideas.</h1>
          <p className="lp-hero-sub">
            Trade ideas, technical analysis, and market forecasts from the Valhalla community.
          </p>
          <div className="tv-pill-tabs" role="tablist" aria-label="Idea feed" style={{ justifyContent: 'center', marginTop: 26, marginBottom: 0 }}>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'popular'}
              className={tab === 'popular' ? 'is-active' : ''}
              onClick={() => setTab('popular')}
            >
              Popular
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'editors'}
              className={tab === 'editors' ? 'is-active' : ''}
              onClick={() => setTab('editors')}
            >
              Editors&apos; picks
            </button>
          </div>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <div className="idp-toolbar">
          <label className="idp-select">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              aria-label="Idea category"
            >
              {CATEGORY_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <button
            type="button"
            className={`idp-chip ${videosOnly ? 'is-active' : ''}`}
            aria-pressed={videosOnly}
            onClick={() => setVideosOnly((v) => !v)}
          >
            <Play size={11} fill="currentColor" stroke="none" aria-hidden="true" /> Videos only
          </button>
          <span className="idp-toolbar-spacer" />
          <label className="idp-select">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              aria-label="Sort ideas"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <button
            type="button"
            className={`idp-refresh ${refreshing ? 'is-spinning' : ''}`}
            onClick={() => {
              if (refreshing) return
              setRefreshing(true)
              setNonce((n) => n + 1)
            }}
            aria-label="Refresh ideas"
            title="Refresh ideas"
          >
            <RefreshCw size={16} aria-hidden="true" />
          </button>
        </div>

        {items.length > 0 ? (
          <>
            <div
              className="idp-grid"
              key={`${tab}-${category}-${videosOnly}-${sort}-${nonce}`}
            >
              {items.slice(0, visible).map((item) => (
                <IdeaFeedCard
                  key={item.id}
                  item={item}
                  theme={theme}
                  boosted={Boolean(boosted[item.id])}
                  onToggleBoost={() => setBoosted((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  onOpen={onOpenIdea}
                />
              ))}
            </div>
            {visible < items.length ? (
              <div className="idp-more-wrap">
                <button type="button" className="idp-more-btn" onClick={() => setVisible((v) => v + 12)}>
                  Show more ideas
                </button>
                <span>{items.length - visible} more ideas</span>
              </div>
            ) : (
              <p className="idp-end">You reached the end of the feed.</p>
            )}
          </>
        ) : (
          <div className="idp-empty">
            <strong>No ideas match these filters</strong>
            <span>Try another category or turn off the video filter.</span>
            <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={resetFilters}>Reset filters</button>
          </div>
        )}
        </div>
      </section>
    </main>
  )
}
