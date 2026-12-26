import { useEffect, useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { ChevronRight, Newspaper } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import './morePages.css'
import {
  NEWS_CORPORATE,
  NEWS_CORP_FILTERS,
  NEWS_CRYPTO,
  NEWS_ECONOMY,
  NEWS_MARKET_FILTERS,
  NEWS_MARKETS,
  NEWS_PROVIDERS,
  NEWS_PROVIDER_STORIES,
  NEWS_TOP,
  type NewsStory,
} from '../data/extraPagesData'

const NEWS_TABS = [
  { id: 'nws-top', label: 'Top stories' },
  { id: 'nws-markets', label: 'Markets' },
  { id: 'nws-corporate', label: 'Corporate activity' },
  { id: 'nws-crypto', label: 'Crypto' },
  { id: 'nws-economics', label: 'Economics' },
  { id: 'nws-providers', label: 'Top providers' },
]

function noop(e: ReactMouseEvent<HTMLAnchorElement>) {
  e.preventDefault()
}

function StoryCard({ story }: { story: NewsStory }) {
  return (
    <article className="nws-item">
      <div className="nws-meta">
        <span className="nws-badge" style={{ background: story.sourceColor }} aria-hidden="true">{story.glyph}</span>
        <span>{story.time} · {story.source}</span>
      </div>
      <h3 className="nws-headline">
        <a href="#/news" onClick={noop}>{story.headline}</a>
      </h3>
    </article>
  )
}

function StoryGrid({ items }: { items: NewsStory[] }) {
  return (
    <div className="nws-grid">
      {items.map((story) => <StoryCard key={story.id} story={story} />)}
    </div>
  )
}

function FilterPills({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
  label: string
}) {
  return (
    <div className="nws-pills" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          className={value === o.id ? 'is-active' : ''}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function NewsPage() {
  const [activeTab, setActiveTab] = useState('nws-top')
  const [marketTag, setMarketTag] = useState('all')
  const [corpTag, setCorpTag] = useState('all')

  useEffect(() => {
    function onScroll() {
      let current = NEWS_TABS[0].id
      for (const tab of NEWS_TABS) {
        const el = document.getElementById(tab.id)
        if (el && el.getBoundingClientRect().top <= 190) current = tab.id
      }
      setActiveTab(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const marketStories = useMemo(
    () => (marketTag === 'all' ? NEWS_MARKETS : NEWS_MARKETS.filter((s) => s.tag === marketTag)),
    [marketTag]
  )

  const corpStories = useMemo(
    () => (corpTag === 'all' ? NEWS_CORPORATE : NEWS_CORPORATE.filter((s) => s.tag === corpTag)),
    [corpTag]
  )

  function goToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main id="main-content" className="nws-page lp-page" style={{ paddingBottom: 80 }}>
      <header className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <Newspaper size={13} aria-hidden="true" />
            <span>Global market wire</span>
          </div>
          <h1>News Flow.</h1>
          <p className="lp-hero-sub">Don&apos;t miss a trick with global market headlines across equities, macro, FX, and crypto.</p>
        </div>
      </header>

      <nav className="nws-tabs" aria-label="News sections">
        <div className="tv-container nws-tabs-inner">
          {NEWS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? 'is-active' : ''}
              onClick={() => goToSection(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="tv-container nws-body">
        <section id="nws-top" className="nws-section">
          <h2 className="nws-h2">Top stories <ChevronRight size={20} aria-hidden="true" /></h2>
          <StoryGrid items={NEWS_TOP} />
          <a href="#/news" className="tv-blue-link nws-more" onClick={noop}>
            Keep reading <ChevronRight size={15} aria-hidden="true" />
          </a>
        </section>

        <section id="nws-markets" className="nws-section">
          <h2 className="nws-h2">Markets <ChevronRight size={20} aria-hidden="true" /></h2>
          <FilterPills options={NEWS_MARKET_FILTERS} value={marketTag} onChange={setMarketTag} label="Markets news filters" />
          {marketStories.length > 0 ? (
            <StoryGrid items={marketStories} />
          ) : (
            <p className="nws-empty">No stories for this filter right now.</p>
          )}
        </section>

        <section id="nws-corporate" className="nws-section">
          <h2 className="nws-h2">Corporate activity <ChevronRight size={20} aria-hidden="true" /></h2>
          <FilterPills options={NEWS_CORP_FILTERS} value={corpTag} onChange={setCorpTag} label="Corporate activity filters" />
          {corpStories.length > 0 ? (
            <StoryGrid items={corpStories} />
          ) : (
            <p className="nws-empty">No stories for this filter right now.</p>
          )}
        </section>

        <section id="nws-crypto" className="nws-section">
          <h2 className="nws-h2">Crypto <ChevronRight size={20} aria-hidden="true" /></h2>
          <StoryGrid items={NEWS_CRYPTO} />
        </section>

        <section id="nws-economics" className="nws-section">
          <h2 className="nws-h2">Economics <ChevronRight size={20} aria-hidden="true" /></h2>
          <StoryGrid items={NEWS_ECONOMY} />
        </section>

        <section id="nws-providers" className="nws-section">
          <h2 className="nws-h2">Top providers <ChevronRight size={20} aria-hidden="true" /></h2>
          <div className="nws-providers">
            {NEWS_PROVIDERS.map((p) => (
              <a key={p.name} href="#/news" className="nws-provider" onClick={noop}>
                <span className="nws-provider-logo" style={{ background: p.color }} aria-hidden="true">{p.glyph}</span>
                <strong>{p.name}</strong>
              </a>
            ))}
          </div>
          <StoryGrid items={NEWS_PROVIDER_STORIES} />
          <a href="#/news" className="tv-blue-link nws-more" onClick={noop}>
            More <ChevronRight size={15} aria-hidden="true" />
          </a>
        </section>
      </div>
    </main>
  )
}
