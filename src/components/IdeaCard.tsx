import { MessageSquare, Rocket } from 'lucide-react'
import type { ChartCardItem } from '../data/marketData'
import { ChartThumbnail } from './Charts'

export function authorInitials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function formatCompactCount(count: number) {
  if (count >= 1000) return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}K`
  return String(count)
}

export function IdeaCard({
  item,
  onOpen,
  theme,
  headingTag = 'h4',
}: {
  item: ChartCardItem
  onOpen: (item: ChartCardItem) => void
  theme: 'dark' | 'light'
  headingTag?: 'h3' | 'h4'
}) {
  const Heading = headingTag
  return (
    <article className="tv-idea-card">
      <button
        type="button"
        className="tv-idea-thumb-link"
        onClick={() => onOpen(item)}
        aria-label={`Preview ${item.title}`}
      >
        <ChartThumbnail item={item} theme={theme} brand />
      </button>
      <Heading className="tv-idea-title">
        <button type="button" className="tv-idea-title-btn" onClick={() => onOpen(item)}>
          {item.title}
        </button>
      </Heading>
      <p className="tv-idea-excerpt">{item.excerpt}</p>
      <div className="tv-idea-meta">
        <span className="tv-idea-author">
          <span>by {item.author}</span>
          <span className="tv-idea-date">{item.updated}</span>
        </span>
        <span className="tv-idea-stats">
          <span className="tv-idea-comments" title="Comments"><MessageSquare size={15} /> {formatCompactCount(item.comments)}</span>
          <span className="tv-idea-boost" title="Boosts"><Rocket size={15} /> {formatCompactCount(item.boosts)}</span>
        </span>
      </div>
    </article>
  )
}
