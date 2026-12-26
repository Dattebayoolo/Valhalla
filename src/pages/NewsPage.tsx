import { useEffect, useMemo, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { ProductPageHeader } from '../components/ProductPageHeader'
import { fetchFinnhubNews, type FinnhubArticle, type FinnhubCategory } from '../services/finnhubApi'
import './morePages.css'
import {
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

type LiveNewsStory = NewsStory & { url?: string; summary?: string }

const LIVE_NEWS_CATEGORIES: FinnhubCategory[] = ['general', 'forex', 'crypto', 'merger']
const LIVE_MARKET_FILTERS = [
  { id: 'all', label: 'All markets' },
  { id: 'general', label: 'General' },
  { id: 'forex', label: 'Forex' },
  { id: 'crypto', label: 'Crypto' },
]
const LIVE_CORP_FILTERS = [{ id: 'all', label: 'All' }, { id: 'merger', label: 'Mergers & acquisitions' }]

function timeAgo(timestamp: number) {
  if (!timestamp) return 'Latest'
  const elapsed = Math.max(0, Date.now() - timestamp * 1000)
  const minutes = Math.floor(elapsed / 60_000)
  if (minutes < 60) return `${Math.max(1, minutes)} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

function toStory(article: FinnhubArticle, category: FinnhubCategory, index: number): LiveNewsStory {
  const source = article.source || 'Finnhub'
  return {
    id: `${category}-${article.id ?? `${article.datetime}-${index}`}`,
    time: timeAgo(article.datetime),
    source,
    sourceColor: category === 'crypto' ? '#7761d8' : category === 'forex' ? '#3d83d6' : category === 'merger' ? '#b16adc' : '#12a88b',
    glyph: source.slice(0, 2).toUpperCase(),
    headline: article.headline,
    tag: category,
    url: article.url ?? undefined,
    summary: article.summary ?? undefined,
  }
}

function StoryCard({ story }: { story: LiveNewsStory }) {
  return (
    <article className="nws-item">
      <div className="nws-meta">
        <span className="nws-badge" style={{ background: story.sourceColor }} aria-hidden="true">{story.glyph}</span>
        <span>{story.time} · {story.source}</span>
      </div>
      <h3 className="nws-headline">
        <a href={story.url || '#/news'} target={story.url ? '_blank' : undefined} rel={story.url ? 'noreferrer' : undefined}>{story.headline}</a>
      </h3>
      {story.summary && <p className="nws-summary">{story.summary}</p>}
    </article>
  )
}

function StoryGrid({ items }: { items: LiveNewsStory[] }) {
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
  const [newsByCategory, setNewsByCategory] = useState<Record<FinnhubCategory, LiveNewsStory[]>>({ general: [], forex: [], crypto: [], merger: [] })
  const [newsLoading, setNewsLoading] = useState(true)
  const [newsError, setNewsError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setNewsLoading(true)
    Promise.allSettled(LIVE_NEWS_CATEGORIES.map(async (category) => {
      const response = await fetchFinnhubNews(category, controller.signal)
      return [category, response.articles.map((article, index) => toStory(article, category, index))] as const
    })).then((results) => {
      if (controller.signal.aborted) return
      const next: Record<FinnhubCategory, LiveNewsStory[]> = { general: [], forex: [], crypto: [], merger: [] }
      let failed = 0
      for (const result of results) {
        if (result.status === 'fulfilled') next[result.value[0]] = result.value[1]
        else failed += 1
      }
      setNewsByCategory(next)
      setNewsError(failed === LIVE_NEWS_CATEGORIES.length ? 'Finnhub news is unavailable. Check the backend key and try again.' : '')
    }).finally(() => { if (!controller.signal.aborted) setNewsLoading(false) })
    return () => controller.abort()
  }, [])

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
    () => {
      const all = [...newsByCategory.general, ...newsByCategory.forex, ...newsByCategory.crypto]
      return marketTag === 'all' ? all : all.filter((story) => story.tag === marketTag)
    },
    [marketTag, newsByCategory]
  )

  const corpStories = useMemo(
    () => (corpTag === 'all' ? newsByCategory.merger : newsByCategory.merger),
    [corpTag, newsByCategory]
  )

  const allNews = LIVE_NEWS_CATEGORIES.flatMap((category) => newsByCategory[category])
  const providers = [...new Set(allNews.map((story) => story.source).filter(Boolean))].sort()

  function goToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main id="main-content" className="nws-page lp-page product-terminal" style={{ paddingBottom: 80 }}>
      <ProductPageHeader title="News Flow">

</ProductPageHeader>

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
        <p className="nws-data-status" role="status">{newsLoading ? 'Loading current headlines from Finnhub…' : newsError || `Finnhub news · ${allNews.length} articles loaded`}</p>
        <section id="nws-top" className="nws-section">
          <h2 className="nws-h2">Top stories <ChevronRight size={20} aria-hidden="true" /></h2>
          {newsByCategory.general.length ? <StoryGrid items={newsByCategory.general.slice(0, 12)} /> : <p className="nws-empty">{newsLoading ? 'Loading headlines…' : 'No Finnhub headlines are available.'}</p>}
          <a href="#/news" className="tv-blue-link nws-more">
            Keep reading <ChevronRight size={15} aria-hidden="true" />
          </a>
        </section>

        <section id="nws-markets" className="nws-section">
          <h2 className="nws-h2">Markets <ChevronRight size={20} aria-hidden="true" /></h2>
          <FilterPills options={LIVE_MARKET_FILTERS} value={marketTag} onChange={setMarketTag} label="Markets news filters" />
          {marketStories.length > 0 ? (
            <StoryGrid items={marketStories} />
          ) : (
            <p className="nws-empty">{newsLoading ? 'Loading market headlines…' : 'No Finnhub stories for this filter right now.'}</p>
          )}
        </section>

        <section id="nws-corporate" className="nws-section">
          <h2 className="nws-h2">Corporate activity <ChevronRight size={20} aria-hidden="true" /></h2>
          <FilterPills options={LIVE_CORP_FILTERS} value={corpTag} onChange={setCorpTag} label="Corporate activity filters" />
          {corpStories.length > 0 ? (
            <StoryGrid items={corpStories} />
          ) : (
            <p className="nws-empty">{newsLoading ? 'Loading corporate headlines…' : 'No merger headlines are available right now.'}</p>
          )}
        </section>

        <section id="nws-crypto" className="nws-section">
          <h2 className="nws-h2">Crypto <ChevronRight size={20} aria-hidden="true" /></h2>
          {newsByCategory.crypto.length ? <StoryGrid items={newsByCategory.crypto} /> : <p className="nws-empty">{newsLoading ? 'Loading crypto headlines…' : 'No Finnhub crypto headlines are available.'}</p>}
        </section>

        <section id="nws-economics" className="nws-section">
          <h2 className="nws-h2">Economics <ChevronRight size={20} aria-hidden="true" /></h2>
          <p className="nws-data-note">Finnhub general market headlines appear here. Historical macroeconomic observations are in Calendar → Macro data.</p>
          {newsByCategory.general.length ? <StoryGrid items={newsByCategory.general.slice(0, 12)} /> : <p className="nws-empty">{newsLoading ? 'Loading economic headlines…' : 'No Finnhub headlines are available.'}</p>}
        </section>

        <section id="nws-providers" className="nws-section">
          <h2 className="nws-h2">Top providers <ChevronRight size={20} aria-hidden="true" /></h2>
          <div className="nws-providers">
            {providers.map((provider) => (
              <span key={provider} className="nws-provider">
                <span className="nws-provider-logo" style={{ background: '#168e78' }} aria-hidden="true">{provider.slice(0, 2).toUpperCase()}</span>
                <strong>{provider}</strong>
              </span>
            ))}
          </div>
          {allNews.length ? <StoryGrid items={allNews.slice(0, 12)} /> : <p className="nws-empty">Finnhub has not returned any providers yet.</p>}
          <a href="#/news" className="tv-blue-link nws-more">
            More <ChevronRight size={15} aria-hidden="true" />
          </a>
        </section>
      </div>
    </main>
  )
}
