import { useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { ChevronRight, Pause, Play, Search, X } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import {
  KB_MORE_TOPICS,
  KB_POPULAR_TOPICS,
  KB_TUTORIALS,
  KB_TUTORIAL_TABS,
  KB_UPDATES,
  type KbTutorial,
} from '../data/extraPagesData'
import './kbPage.css'
import './morePages.css'

function noop(e: ReactMouseEvent<HTMLAnchorElement>) {
  e.preventDefault()
}

function TutorialCard({ tutorial }: { tutorial: KbTutorial }) {
  const [playing, setPlaying] = useState(false)
  return (
    <article className="kb-tut">
      <button
        type="button"
        className={`kb-thumb is-${tutorial.tone} ${playing ? 'is-playing' : ''}`}
        aria-pressed={playing}
        aria-label={playing ? `Pause ${tutorial.title}` : `Play ${tutorial.title}`}
        onClick={() => setPlaying((p) => !p)}
      >
        <span className="kb-thumb-cover">{tutorial.coverTitle}</span>
        <span className="kb-thumb-brand">Valhalla <small>Tutorials</small></span>
        <span className="kb-thumb-play">
          {playing
            ? <Pause size={18} fill="currentColor" stroke="none" aria-hidden="true" />
            : <Play size={18} fill="currentColor" stroke="none" aria-hidden="true" />}
        </span>
        <span className="kb-thumb-duration">{tutorial.duration}</span>
      </button>
      <h3 className="kb-tut-title">
        <a href="#/knowledge-base" onClick={noop}>{tutorial.title}</a>
      </h3>
      <p className="kb-tut-excerpt">{tutorial.excerpt}</p>
    </article>
  )
}

export function KbPage() {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('supercharts')
  const [showAll, setShowAll] = useState(false)

  const q = query.trim().toLowerCase()
  const tutorials = KB_TUTORIALS[tab] ?? []

  const results = useMemo(() => {
    if (!q) return null
    const allTutorials = KB_TUTORIAL_TABS.flatMap((t) => KB_TUTORIALS[t.id] ?? [])
    const topicHits = [...KB_POPULAR_TOPICS, ...KB_MORE_TOPICS]
      .filter((t) => t.name.toLowerCase().includes(q))
      .map((t) => ({ kind: 'Topic', title: t.name, meta: `${t.count} articles` }))
    const tutorialHits = allTutorials
      .filter((t) => t.title.toLowerCase().includes(q) || t.excerpt.toLowerCase().includes(q) || t.coverTitle.toLowerCase().includes(q))
      .map((t) => ({ kind: 'Tutorial', title: t.title, meta: t.duration }))
    const updateHits = KB_UPDATES
      .filter((u) => u.title.toLowerCase().includes(q))
      .map((u) => ({ kind: 'Update', title: u.title, meta: u.date }))
    return [...topicHits, ...tutorialHits, ...updateHits]
  }, [q])

  const visibleTopics = showAll ? KB_MORE_TOPICS : KB_MORE_TOPICS.slice(0, 9)

  return (
    <main id="main-content" className="kb-page">
      <header className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">Support &amp; tutorials</div>
          <h1>Knowledge base.</h1>
          <p className="lp-hero-sub">Find answers to your questions and learn how Valhalla works.</p>
          <div className="kb-search" style={{ width: '100%', marginTop: 28 }}>
            <Search size={18} aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for answers..."
              aria-label="Search the knowledge base"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="tv-container kb-body">
        {results ? (
          <section className="kb-results" aria-live="polite">
            <h2 className="kb-sec-title">
              Search results <span className="kb-result-count">{results.length} found</span>
            </h2>
            {results.length === 0 ? (
              <p className="kb-none">No answers found for “{query.trim()}”. Try another word.</p>
            ) : (
              <ul className="kb-result-list">
                {results.map((r) => (
                  <li key={`${r.kind}-${r.title}`}>
                    <a href="#/knowledge-base" onClick={noop}>
                      <span className="kb-result-kind">{r.kind}</span>
                      <strong>{r.title}</strong>
                      <span className="kb-result-meta">{r.meta}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <>
            <section className="kb-section">
              <h2 className="kb-sec-title">Top features to get started <ChevronRight size={20} aria-hidden="true" /></h2>
              <div className="tv-pill-tabs kb-tabs" role="tablist" aria-label="Feature tutorials">
                {KB_TUTORIAL_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    className={tab === t.id ? 'is-active' : ''}
                    onClick={() => setTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="kb-tutorials" key={tab}>
                {tutorials.map((t) => <TutorialCard key={t.title} tutorial={t} />)}
              </div>
              <a href="#/knowledge-base" className="tv-blue-link kb-link" onClick={noop}>
                See all tutorials <ChevronRight size={15} aria-hidden="true" />
              </a>
            </section>

            <section className="kb-section">
              <h2 className="kb-sec-title">Popular topics</h2>
              <div className="kb-pop-topics">
                {KB_POPULAR_TOPICS.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    className="kb-pop-topic"
                    onClick={() => setQuery(t.name)}
                  >
                    <strong>{t.name}</strong>
                    <span>·</span>
                    <small>{t.count} articles</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="kb-section">
              <h2 className="kb-sec-title">More topics to explore</h2>
              <div className="kb-more-topics">
                {visibleTopics.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    className="kb-topic-card"
                    onClick={() => setQuery(t.name)}
                  >
                    <strong>{t.name}</strong>
                    <span>{t.count} articles</span>
                  </button>
                ))}
              </div>
              {!showAll && (
                <button type="button" className="kb-show-more" onClick={() => setShowAll(true)}>
                  Show more topics
                </button>
              )}
            </section>

            <section className="kb-section">
              <h2 className="kb-sec-title">Latest updates</h2>
              <ul className="kb-updates">
                {KB_UPDATES.map((u) => (
                  <li key={u.title}>
                    <a href="#/knowledge-base" onClick={noop}>{u.title}</a>
                    <time>{u.date}</time>
                  </li>
                ))}
              </ul>
              <a href="#/knowledge-base" className="tv-blue-link kb-link" onClick={noop}>
                See all updates <ChevronRight size={15} aria-hidden="true" />
              </a>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
