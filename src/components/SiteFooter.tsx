import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FOOTER_COLUMNS } from '../data/marketData'
import { FOOTER_ROUTES } from './footerLinks'
import { ValhallaLogo } from './ValhallaLogo'
import './siteFooter.css'

type FooterLink = { label: string; href: string }
type FooterGroup = { heading: string; links: FooterLink[] }

const WORKSPACE_GROUPS: FooterGroup[] = [
  { heading: 'Products', links: [
    { label: 'Ultra Charts', href: '#/chart' },
    { label: 'Stock screener', href: '#/screener' },
    { label: 'Heatmaps', href: '#/heatmap' },
    { label: 'Calendars', href: '#/calendar' },
    { label: 'News Flow', href: '#/news' },
  ] },
  { heading: 'Markets', links: [
    { label: 'Entire world', href: '#/markets' },
    { label: 'Stocks', href: '#/markets/stocks' },
    { label: 'Crypto', href: '#/markets/crypto' },
    { label: 'Forex', href: '#/markets/forex' },
    { label: 'Economy', href: '#/markets/economy' },
  ] },
  { heading: 'Community', links: [
    { label: 'Ideas', href: '#/ideas' },
    { label: 'Social network', href: '#/social-network' },
    { label: 'Indicators and strategies', href: '#/scripts' },
    { label: 'Wall of Love', href: '#/wall-of-love' },
  ] },
  { heading: 'Company', links: [
    { label: 'Knowledge base', href: '#/knowledge-base' },
    { label: 'Downloads', href: '#/desktop' },
    { label: 'For business', href: '#/business' },
    { label: 'About', href: '#/about' },
    { label: 'Accessibility', href: '#/accessibility' },
  ] },
]

function resolveLink(heading: string, label: string): FooterLink | null {
  if (label === 'Pricing') return { label, href: '#pricing' }
  if (heading === 'Screeners') return { label, href: '#/screener' }
  if (heading === 'Heatmaps') return { label, href: '#/heatmap' }
  const href = FOOTER_ROUTES[label]
  return href ? { label, href } : null
}

const FULL_GROUPS: FooterGroup[] = FOOTER_COLUMNS.flat().map((group) => ({
  heading: group.heading,
  links: group.links.map((label) => resolveLink(group.heading, label)).filter((link): link is FooterLink => link !== null),
})).filter((group) => group.links.length > 0)

const DATA_CREDITS = 'Select market data provided by ICE Data Services. Select reference data provided by FactSet. Copyright © 2026 FactSet Research Systems Inc. Copyright © 2026, American Bankers Association. CUSIP Database provided by FactSet Research Systems Inc. All rights reserved. SEC filings and other documents provided by Quartr.'

export function SiteFooter({ variant, onOpenPricing }: {
  variant: 'full' | 'compact'
  onOpenPricing: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const groups = variant === 'full' || expanded ? FULL_GROUPS : WORKSPACE_GROUPS

  return (
    <footer id="footer" className={`site-footer site-footer--${variant}`} data-expanded={expanded}>
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <ValhallaLogo />
            <span>Market workspaces</span>
          </div>
          {variant === 'compact' && (
            <button type="button" className="site-footer-expand" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Show fewer links' : 'All links'} <ChevronDown size={16} className={expanded ? 'is-open' : ''} aria-hidden="true" />
            </button>
          )}
        </div>
        <nav className="site-footer-grid" aria-label="Footer navigation">
          {groups.map((group) => (
            <section key={group.heading}>
              <h2>{group.heading}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} onClick={link.href === '#pricing' ? (event) => {
                      event.preventDefault()
                      onOpenPricing()
                    } : undefined}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <div className="site-footer-bottom">
          <p>© 2026 Valhalla Markets, Inc.</p>
          <a href="#/accessibility">Accessibility</a>
        </div>
        {variant === 'full' ? (
          <p className="site-footer-disclaimer">{DATA_CREDITS}</p>
        ) : (
          <details className="site-footer-credits">
            <summary>Data credits</summary>
            <p className="site-footer-disclaimer">{DATA_CREDITS}</p>
          </details>
        )}
      </div>
    </footer>
  )
}

