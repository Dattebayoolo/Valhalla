import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  Eye,
  EyeOff,
  Info,
  Layers,
  Lock,
  Magnet,
  Mail,
  Maximize2,
  MessageSquare,
  Pause,
  PenTool,
  Play,
  Plus,
  Redo2,
  Rocket,
  RotateCcw,
  Ruler,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  Telescope,
  TrendingUp,
  Type,
  Undo2,
  X,
  ZoomIn,
  type LucideIcon,
} from 'lucide-react'
import heroEarthImg from './assets/hero-earth.jpg'
import {
  BOND_BARS,
  BROKERS,
  COMMUNITY_IDEAS,
  CRYPTO_CAP_SERIES,
  CRYPTO_GAINERS,
  CRYPTO_IDEAS,
  CRYPTO_LOSERS,
  CRYPTO_TRENDS,
  DXY_SERIES,
  EARNINGS_CALENDAR,
  ENERGY_FUTURES,
  FEATURED_IPOS,
  FOREX_IDEAS,
  FUTURES_IDEAS,
  FX_CROSS_ROWS,
  HIGHEST_VOLUME_STOCKS,
  INDICATORS_AND_STRATEGIES,
  MAJOR_INDICES,
  METALS_FUTURES,
  MOST_VOLATILE_STOCKS,
  SNAPSHOT_COL1_ROWS,
  STOCK_GAINERS,
  STOCK_LOSERS,
  US_STOCK_IDEAS,
  US_STOCK_TRENDS,
  YIELD_CURVE_POINTS,
  type ChartCardItem,
  type CompactAsset,
  type NewsItem,
} from './data/marketData'
import {
  ChartThumbnail,
  MainSummaryChart,
  MiniAreaChart,
  Sparkline,
  YieldCurveChart,
} from './components/Charts'
import { WorldInflationMap } from './components/WorldInflationMap'
import { FlagCircle } from './components/FlagCircle'
import { AuthCinematicCanvas } from './components/AuthCinematicCanvas'
import { PricingPage } from './components/PricingPage'
import { SiteHeader } from './components/SiteHeader'
import { ValhallaLogo } from './components/ValhallaLogo'
import { LANGUAGES } from './components/headerNavigation'
import { SiteFooter } from './components/SiteFooter'
import { AccountActions } from './components/AccountActions'
import { MarketInstrumentLogo } from './components/MarketInstrumentLogo'
import { fetchMarketChart, fetchMarketQuotes, fetchSecCompany, searchMarketInstrument, type MarketChart, type MarketQuote, type MarketSearchResult } from './services/marketApi'
import { fetchFinnhubNews, type FinnhubArticle, type FinnhubCategory } from './services/finnhubApi'
import { IdeaCard, authorInitials } from './components/IdeaCard'
import { IdeasPage } from './pages/IdeasPage'
import { BrokersPage } from './pages/BrokersPage'
import { ChartPage } from './pages/ChartPage'
import { InstrumentProfilePage, type InstrumentProfileTab } from './pages/InstrumentProfilePage'
import { NewsPage } from './pages/NewsPage'
import { CalendarPage } from './pages/CalendarPage'
import { KbPage } from './pages/KbPage'
import { ScreenerPage } from './pages/ScreenerPage'
import { HeatmapPage } from './pages/HeatmapPage'
import { InflationMapPage } from './pages/InflationMapPage'
import { YieldCurvesPage } from './pages/YieldCurvesPage'
import { ForexCrossRatesPage } from './pages/ForexCrossRatesPage'
import { PortfoliosPage } from './pages/PortfoliosPage'
import { OptionsPage } from './pages/OptionsPage'
import { DataCoveragePage, FeaturesPage, WhatsNewPage } from './pages/ProductInfoPages'
import { LeapPage, ScriptsPage, SocialNetworkPage, WallOfLovePage } from './pages/CommunityHubPages'
import { MarketsPage } from './pages/MarketsPage'
import { BrokerAwardsPage, BrokerComparePage, TradingSpacePage } from './pages/BrokersExtendedPages'
import {
  AboutPage,
  AccessibilityPage,
  BusinessPage,
  CareersPage,
  DesktopPage,
  MediaKitPage,
  SpaceMissionPage,
} from './pages/CompanyPages'
import './pages/pages.css'
import './pages/landingWorkspace.css'
import type { BillingCycle, PlanId } from './data/pricingData'

const SNAPSHOT_FUTURES = [ENERGY_FUTURES[0], ENERGY_FUTURES[1], METALS_FUTURES[0], METALS_FUTURES[2]]
const HOME_LIVE_SYMBOLS = [...new Set([
  ...MAJOR_INDICES.map((item) => item.code),
  ...US_STOCK_TRENDS.map((item) => item.symbol),
  ...HIGHEST_VOLUME_STOCKS.map((item) => item.symbol),
  ...MOST_VOLATILE_STOCKS.map((item) => item.symbol),
  ...STOCK_GAINERS.map((item) => item.symbol),
  ...STOCK_LOSERS.map((item) => item.symbol),
  ...CRYPTO_TRENDS.map((item) => item.symbol),
  ...CRYPTO_GAINERS.map((item) => item.symbol),
  ...CRYPTO_LOSERS.map((item) => item.symbol),
  ...ENERGY_FUTURES.map((item) => item.symbol),
  ...METALS_FUTURES.map((item) => item.symbol),
  ...FX_CROSS_ROWS.map((item) => item.pair.replace(/\s*\/\s*/g, '')),
])]
const HOME_STOCK_ASSETS = [...new Map([
  ...US_STOCK_TRENDS,
  ...HIGHEST_VOLUME_STOCKS,
  ...MOST_VOLATILE_STOCKS,
  ...STOCK_GAINERS,
  ...STOCK_LOSERS,
].map((item) => [item.symbol, item])).values()]
const HOME_CRYPTO_ASSETS = [...new Map([...CRYPTO_TRENDS, ...CRYPTO_GAINERS, ...CRYPTO_LOSERS].map((item) => [item.symbol, item])).values()]

const SECTION_LINKS = [
  { id: 'stocks', label: 'US stocks' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'economy', label: 'Economy' },
  { id: 'brokers', label: 'Brokers' },
]

const SEARCH_CHIPS: { id: string; label: string; kinds?: string[] }[] = [
  { id: 'all', label: 'All' },
  { id: 'stocks', label: 'Stocks', kinds: ['Stock'] },
  { id: 'funds', label: 'Funds', kinds: ['Fund'] },
  { id: 'futures', label: 'Futures', kinds: ['Futures', 'Metals'] },
  { id: 'forex', label: 'Forex', kinds: ['Forex'] },
  { id: 'crypto', label: 'Crypto', kinds: ['Crypto'] },
  { id: 'indices', label: 'Indices', kinds: ['Index'] },
  { id: 'bonds', label: 'Bonds', kinds: ['Bonds'] },
  { id: 'economy', label: 'Economy', kinds: ['Economy'] },
  { id: 'options', label: 'Options', kinds: ['Options'] },
]

const NAVBAR_YAHOO_SYMBOLS: Record<string, string> = {
  SPX: '^GSPC', NDQ: '^NDX', NDX: '^NDX', DJI: '^DJI', VIX: '^VIX', DXY: 'DX-Y.NYB',
  USOIL: 'CL=F', GOLD: 'GC=F', SILVER: 'SI=F', EURUSD: 'EURUSD=X', GBPUSD: 'GBPUSD=X',
  USDJPY: 'USDJPY=X', BTCUSD: 'BTC-USD', BTCUSDT: 'BTC-USD', ETHUSD: 'ETH-USD', ETHUSDT: 'ETH-USD',
}

type NavbarSymbolResult = {
  symbol: string
  name: string
  kind: string
  quoteType: string
  price: string
  change: string
  positive: boolean
}
type HomeSecReport = { symbol: string; name: string; filed: string; form: string; reportDate: string | null; eps: number | null }

function searchKind(result: MarketSearchResult) {
  switch ((result.quoteType ?? '').toUpperCase()) {
    case 'EQUITY': return 'Stock'
    case 'ETF':
    case 'MUTUALFUND': return 'Fund'
    case 'INDEX': return 'Index'
    case 'FUTURE': return 'Futures'
    case 'CURRENCY': return 'Forex'
    case 'CRYPTOCURRENCY': return 'Crypto'
    case 'OPTION': return 'Options'
    case 'BOND': return 'Bonds'
    default: return result.typeDisplay || result.quoteType || 'Instrument'
  }
}

function searchPriceText(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value)
}

function searchChangeText(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return '—'
  return `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(2)}%`
}

function liveQuoteChange(quote?: MarketQuote) {
  if (quote?.price == null || quote.previousClose == null || quote.previousClose === 0) return null
  return (quote.price - quote.previousClose) / quote.previousClose * 100
}

function liveQuotePrice(quote?: MarketQuote) {
  if (quote?.price == null) return '—'
  const price = new Intl.NumberFormat('en-US', { maximumFractionDigits: quote.price >= 100 ? 2 : 5 }).format(quote.price)
  return quote.currency ? `${price} ${quote.currency}` : price
}

function finnhubStories(articles: FinnhubArticle[], category: FinnhubCategory): NewsItem[] {
  return articles.slice(0, 12).map((article, index) => ({
    id: `${category}-${article.id ?? `${article.datetime}-${index}`}`,
    source: article.source || 'Finnhub',
    sourceColor: category === 'crypto' ? '#7761d8' : category === 'forex' ? '#3d83d6' : '#12a88b',
    sourceGlyph: (article.source || 'FH').slice(0, 1).toUpperCase(),
    time: article.datetime ? new Date(article.datetime * 1000).toLocaleString() : 'Latest',
    headline: article.headline,
    url: article.url ?? undefined,
    summary: article.summary ?? undefined,
  }))
}

function SuperchartsShowcase({ onExplore }: { onExplore: () => void }) {
  const btcCandles = Array.from({ length: 30 }, (_, i) => {
    const wave = Math.sin(i * 0.42) * 34 + Math.cos(i * 0.19) * 20
    const base = 186 + wave - i * 1.15
    const open = base + Math.sin(i * 1.9) * 14
    const close = base + Math.cos(i * 1.4) * 15
    const high = Math.min(open, close) - (8 + (i % 5) * 3)
    const low = Math.max(open, close) + (8 + (i % 4) * 3)
    return { x: 14 + i * 12.2, open, close, high, low, up: close < open }
  })
  const tpoRows = [
    { y: 74, w: 34, c: '#c84b6b' },
    { y: 86, w: 58, c: '#c84b6b' },
    { y: 98, w: 92, c: '#c84b6b' },
    { y: 110, w: 124, c: '#a259d8' },
    { y: 122, w: 162, c: '#3a78ff' },
    { y: 134, w: 204, c: '#3a78ff' },
    { y: 146, w: 242, c: '#e5e9f2' },
    { y: 158, w: 192, c: '#26a69a' },
    { y: 170, w: 154, c: '#26a69a' },
    { y: 182, w: 126, c: '#2f8f83' },
    { y: 194, w: 146, c: '#c58b2c' },
    { y: 206, w: 110, c: '#c58b2c' },
    { y: 218, w: 86, c: '#c58b2c' },
    { y: 230, w: 68, c: '#8b3a4a' },
    { y: 242, w: 48, c: '#8b3a4a' },
    { y: 254, w: 34, c: '#3d6399' },
  ]
  const vpBars = Array.from({ length: 18 }, (_, i) => ({
    y: 66 + i * 11.5,
    w: 22 + ((i * 47 + 13) % 9) * 10,
    c: i % 3 === 0 ? '#2f6bff' : i % 3 === 1 ? '#c58b2c' : '#586787',
  }))
  const railIcons: LucideIcon[] = [
    Crosshair,
    PenTool,
    SlidersHorizontal,
    Layers,
    Type,
    Ruler,
    ZoomIn,
    Magnet,
    Activity,
    Star,
  ]

  return (
    <>
      <h2 id="supercharts-title" className="tv-supercharts-title">
        Ultracharged
        <br />
        Ultra Charts
      </h2>
      <div className="tv-supercharts-window" aria-hidden="true">
        <div className="tv-sc-toolbar">
          <span className="tv-sc-logo">V</span>
          <span className="tv-sc-symbol">
            <Search size={11} /> BTCUSD
          </span>
          <span className="tv-sc-pill is-subtle">15m</span>
          <span className="tv-sc-pill">
            <BarChart3 size={12} /> Indicators
          </span>
          <span className="tv-sc-pill">
            <Bell size={12} /> Alert
          </span>
          <span className="tv-sc-pill">
            <RotateCcw size={12} /> Replay
          </span>
          <span className="tv-sc-pill">
            <Undo2 size={12} />
          </span>
          <span className="tv-sc-pill">
            <Redo2 size={12} />
          </span>
          <span className="tv-sc-spacer" />
          <span className="tv-sc-pill is-subtle">Ultra Charts</span>
          <span className="tv-sc-pill">
            <Settings size={12} />
          </span>
          <span className="tv-sc-pill">
            <Maximize2 size={12} />
          </span>
          <span className="tv-sc-pill">
            <Camera size={12} />
          </span>
          <span className="tv-sc-pill is-light">Trade</span>
        </div>
        <div className="tv-sc-body">
          <div className="tv-sc-rail">
            {railIcons.map((Icon, idx) => (
              <span key={idx} className={idx === 0 ? 'is-active' : ''}>
                <Icon size={14} strokeWidth={1.7} />
              </span>
            ))}
          </div>

          <div className="tv-sc-chart">
            <div className="tv-sc-chart-head">
              <span className="tv-sc-dot-green" />
              <span className="tv-sc-chart-title">Apple Inc · 30 · NASDAQ · TPO</span>
              <span className="tv-sc-chart-price is-dn">357.91</span>
            </div>
            <svg viewBox="0 0 420 320" preserveAspectRatio="none" className="tv-sc-svg">
              <g opacity="0.22" stroke="#9fb0cc" strokeWidth="0.6">
                {[52, 98, 144, 190, 236, 282].map((y) => (
                  <line key={y} x1="0" y1={y} x2="420" y2={y} strokeDasharray="2 5" />
                ))}
              </g>
              <g>
                {vpBars.map((b, i) => (
                  <rect key={i} x={420 - b.w} y={b.y} width={b.w} height="8" rx="1.5" fill={b.c} opacity="0.52" />
                ))}
              </g>
              <g>
                {tpoRows.map((r, i) => (
                  <rect key={i} x="76" y={r.y} width={r.w} height="9" rx="1.5" fill={r.c} opacity={r.c === '#e5e9f2' ? 0.92 : 0.78} />
                ))}
              </g>
              <line x1="20" y1="150.5" x2="420" y2="150.5" stroke="#ff5565" strokeWidth="1" strokeDasharray="3 3" opacity="0.85" />
              <line x1="60" y1="110" x2="310" y2="110" stroke="#9fb0cc" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.5" />
              <line x1="60" y1="206" x2="310" y2="206" stroke="#9fb0cc" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.5" />
              <text x="52" y="113" fontSize="8" fill="#8fa0bd" fontFamily="monospace">VAH</text>
              <text x="52" y="153" fontSize="8" fill="#f3f5f8" fontFamily="monospace" fontWeight="700">POC</text>
              <text x="52" y="209" fontSize="8" fill="#8fa0bd" fontFamily="monospace">VAL</text>
              <rect x="364" y="142" width="50" height="16" rx="3" fill="#ff5565" />
              <text x="389" y="153" textAnchor="middle" fontSize="9.5" fill="#fff" fontFamily="monospace">357.91</text>
            </svg>
          </div>

          <div className="tv-sc-chart">
            <div className="tv-sc-chart-head">
              <span className="tv-sc-dot-green" />
              <span className="tv-sc-chart-title">Bitcoin / U.S. Dollar · 15 · Valhalla</span>
              <span className="tv-sc-chart-price">65,420.00</span>
            </div>
            <svg viewBox="0 0 400 320" preserveAspectRatio="none" className="tv-sc-svg">
              <g opacity="0.22" stroke="#9fb0cc" strokeWidth="0.6">
                {[52, 98, 144, 190, 236, 282].map((y) => (
                  <line key={y} x1="0" y1={y} x2="400" y2={y} strokeDasharray="2 5" />
                ))}
              </g>
              {Array.from({ length: 8 }, (_, band) => {
                const pathD = btcCandles
                  .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x + 3},${((c.open + c.close) / 2 + 12 + band * 4.5 + Math.sin(i * 0.25 + band * 0.35) * 14).toFixed(1)}`)
                  .join(' ')
                return (
                  <path
                    key={band}
                    d={pathD}
                    fill="none"
                    stroke={band < 4 ? '#4c86ff' : '#9c5cff'}
                    strokeWidth="0.9"
                    opacity={0.28 + band * 0.05}
                  />
                )
              })}
              <g>
                {btcCandles.map((c, i) => {
                  const top = Math.min(c.open, c.close)
                  const height = Math.max(2.5, Math.abs(c.close - c.open))
                  const color = c.up ? '#12c49e' : '#ff5565'
                  return (
                    <g key={i}>
                      <line x1={c.x + 3} y1={c.high} x2={c.x + 3} y2={c.low} stroke={color} strokeWidth="1.2" />
                      <rect x={c.x} y={top} width="6" height={height} rx="1" fill={color} />
                    </g>
                  )
                })}
              </g>
              <line x1="0" y1="126" x2="400" y2="126" stroke="#12c49e" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.7" />
              <rect x="338" y="118" width="56" height="16" rx="3" fill="#12c49e" />
              <text x="366" y="129" textAnchor="middle" fontSize="9" fill="#041410" fontFamily="monospace" fontWeight="700">65,420</text>
            </svg>
          </div>

          <div className="tv-sc-side">
            <div className="tv-sc-side-head">
              Ultra Charts <Plus size={12} />
            </div>
            <div className="tv-sc-layout-grid">
              {Array.from({ length: 16 }, (_, i) => (
                <span key={i} className={i === 1 ? 'is-active' : ''}>
                  <i />
                </span>
              ))}
            </div>
            <div className="tv-sc-side-label">Sync in layout</div>
            {['Symbol', 'Interval', 'Crosshair', 'Time'].map((row) => (
              <div key={row} className="tv-sc-toggle-row">
                <span>{row}</span>
                <i />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="tv-supercharts-cta-wrap">
        <button type="button" className="tv-supercharts-cta" onClick={onExplore}>
          <span className="tv-supercharts-cta-icon">
            <TrendingUp size={18} />
          </span>
          <span>
            <strong>
              Explore all features <ChevronRight size={16} />
            </strong>
            <small>For every level of analysis</small>
          </span>
        </button>
      </div>
    </>
  )
}

function IpoLogo({ ticker }: { ticker: string }) {
  if (ticker === 'OPENAI') {
    return (
      <span className="tv-ipo-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="21" height="21">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="12"
              cy="7.2"
              rx="3.6"
              ry="5.4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
        </svg>
      </span>
    )
  }
  if (ticker === 'ANDURIL') {
    return (
      <span className="tv-ipo-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path d="M3.5 19.5 12 4l8.5 15.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M8.2 19.5 12 12.6l3.8 6.9Z" fill="currentColor" />
        </svg>
      </span>
    )
  }
  const mark = ticker === 'ANT' ? 'AI' : ticker === 'REVOLUT' ? 'R' : ticker === 'STRIPE' ? 'S' : ticker.slice(0, 2)
  return (
    <span className={`tv-ipo-logo is-letter ${ticker === 'ANT' ? 'is-ai' : ''}`} aria-hidden="true">
      {mark}
    </span>
  )
}

function SectionHeading({
  title,
  id,
  prefix,
  href = '#market-summary',
  aside,
}: {
  title: string
  id?: string
  prefix?: ReactNode
  href?: string
  aside?: ReactNode
}) {
  return (
    <div className="tv-section-head">
      <h2 id={id} className="tv-section-title">
        <a href={href}>
          {prefix}
          <span>{title}</span>
          <ChevronRight size={22} className="tv-chevron" />
        </a>
      </h2>
      {aside}
    </div>
  )
}

function SubHeading({ title, href = '#' }: { title: string; href?: string }) {
  return (
    <h3 className="tv-sub-title">
      <a href={href}>
        <span>{title}</span>
        <ChevronRight size={18} className="tv-chevron" />
      </a>
    </h3>
  )
}

function NewsGrid({
  items,
  moreLabel = 'Keep reading',
  headingTag = 'h4',
}: {
  items: NewsItem[]
  moreLabel?: string
  headingTag?: 'h3' | 'h4'
}) {
  const Heading = headingTag
  return (
    <>
      <div className="tv-news-grid">
        {items.map((n) => (
          <article key={n.id} className="tv-news-item">
            <div className="tv-news-meta">
              <span className="tv-news-badge" style={{ background: n.sourceColor }} aria-hidden="true">
                {n.sourceGlyph}
              </span>
              <span>{n.source}</span>
              <span>·</span>
              <time className="tv-news-time">{n.time}</time>
            </div>
            <Heading className="tv-news-headline">
              <a href={n.url || '#top-stories'} target={n.url ? '_blank' : undefined} rel={n.url ? 'noreferrer' : undefined}>{n.headline}</a>
            </Heading>
            {n.summary && <p className="tv-news-summary">{n.summary}</p>}
          </article>
        ))}
      </div>
      <a href="#top-stories" className="tv-blue-link tv-news-more">
        {moreLabel} <ChevronRight size={15} />
      </a>
    </>
  )
}

function CompactMiniGrid({
  title,
  items,
  linkLabel,
  href,
  liveQuotes,
}: {
  title: string
  items: CompactAsset[]
  linkLabel: string
  href: string
  liveQuotes?: Record<string, MarketQuote>
}) {
  return (
    <div className="tv-list-block">
      <SubHeading title={title} href={href} />
      <div className="tv-mini-pair-grid">
        {items.map((item) => (
          <a key={item.symbol} href={href} className="tv-mini-asset-row">
            {(() => {
              const quote = liveQuotes?.[item.symbol]
              const change = liveQuoteChange(quote)
              return <>
            <span
              className="tv-circle-icon"
              style={{ background: item.badgeBg, color: item.badgeFg ?? '#fff' }}
            >
              {item.badge}
            </span>
            <span className="tv-asset-info">
              <strong>{item.name}</strong>
              <span className="tv-ticker-pill">{item.symbol}</span>
            </span>
            <span className="tv-asset-quote">
              <strong>{liveQuotes ? liveQuotePrice(quote) : item.price} {!liveQuotes && item.unit && <small className="tv-quote-unit">{item.unit}</small>}</strong>
              <span className={change == null ? 'muted' : change >= 0 ? 'is-up' : 'is-dn'}>{liveQuotes ? searchChangeText(change) : item.change}</span>
            </span>
              </>
            })()}
          </a>
        ))}
      </div>
      <a href={href} className="tv-blue-link">
        {linkLabel} <ChevronRight size={15} />
      </a>
    </div>
  )
}

function ScrollStrip({
  children,
  className = '',
  label,
}: {
  children: ReactNode
  className?: string
  label: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  function sync() {
    const el = trackRef.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }

  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  function slide(dir: -1 | 1) {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(280, Math.round(el.clientWidth * 0.72)), behavior: 'smooth' })
  }

  return (
    <div className="tv-scroll-strip-wrap">
      {canPrev && (
        <button
          type="button"
          className="tv-strip-arrow is-prev"
          onClick={() => slide(-1)}
          aria-label={`Scroll ${label} left`}
        >
          <ChevronLeft size={18} />
        </button>
      )}
      <div
        ref={trackRef}
        className={`tv-scroll-strip ${className}`}
        onScroll={sync}
      >
        {children}
      </div>
      {canNext && (
        <button
          type="button"
          className="tv-strip-arrow is-next"
          onClick={() => slide(1)}
          aria-label={`Scroll ${label} right`}
        >
          <ChevronRight size={18} />
        </button>
      )}
    </div>
  )
}

function TrendCarousel({
  items,
  showSparkline = false,
  label,
  theme,
  liveQuotes,
}: {
  items: CompactAsset[]
  showSparkline?: boolean
  label: string
  theme: 'dark' | 'light'
  liveQuotes?: Record<string, MarketQuote>
}) {
  return (
    <ScrollStrip className="tv-trend-strip" label={label}>
      {items.map((item) => (
        <a key={item.symbol} href="#market-summary" className="tv-trend-card">
          {(() => {
            const quote = liveQuotes?.[item.symbol]
            const change = liveQuoteChange(quote)
            return <>
          <span
            className="tv-circle-icon"
            style={{ background: item.badgeBg, color: item.badgeFg ?? '#fff' }}
          >
            {item.badge}
          </span>
          <div className="tv-trend-info">
            <div className="tv-trend-top">
              <strong>{item.symbol}</strong>
              {showSparkline && item.sparkline && (
                <Sparkline values={item.sparkline} positive={change == null ? item.positive : change >= 0} theme={theme} />
              )}
            </div>
            <span className="tv-trend-name">{item.name}</span>
            <div className="tv-trend-price">
              <b>{liveQuotes ? liveQuotePrice(quote) : item.price}</b>
              <span className={change == null ? 'muted' : change >= 0 ? 'is-up' : 'is-dn'}>{liveQuotes ? searchChangeText(change) : item.change}</span>
            </div>
          </div>
            </>
          })()}
        </a>
      ))}
    </ScrollStrip>
  )
}

type PageId =
  | 'home'
  | 'ideas'
  | 'brokers'
  | 'chart'
  | 'instrument'
  | 'news'
  | 'calendar'
  | 'knowledge-base'
  | 'screener'
  | 'heatmap'
  | 'inflation-map'
  | 'yield-curves'
  | 'forex-cross-rates'
  | 'portfolios'
  | 'options'
  | 'features'
  | 'whats-new'
  | 'data-coverage'
  | 'the-leap'
  | 'scripts'
  | 'marketplace'
  | 'social-network'
  | 'wall-of-love'
  | 'markets'
  | 'markets/indices'
  | 'markets/stocks'
  | 'markets/crypto'
  | 'markets/futures'
  | 'markets/forex'
  | 'markets/bonds'
  | 'markets/etfs'
  | 'markets/economy'
  | 'brokers-compare'
  | 'broker-awards'
  | 'trading'
  | 'desktop'
  | 'business'
  | 'about'
  | 'space-mission'
  | 'careers'
  | 'media-kit'
  | 'accessibility'

const PAGE_IDS: PageId[] = [
  'ideas', 'brokers', 'chart', 'instrument', 'news', 'calendar', 'knowledge-base',
  'screener', 'heatmap', 'inflation-map', 'yield-curves', 'forex-cross-rates',
  'portfolios', 'options', 'features', 'whats-new', 'data-coverage',
  'the-leap', 'scripts', 'marketplace', 'social-network', 'wall-of-love',
  'markets', 'markets/indices', 'markets/stocks', 'markets/crypto', 'markets/futures',
  'markets/forex', 'markets/bonds', 'markets/etfs', 'markets/economy',
  'brokers-compare', 'broker-awards', 'trading',
  'desktop', 'business', 'about', 'space-mission', 'careers', 'media-kit', 'accessibility',
]

function pageFromHash(hash: string): PageId {
  const clean = hash.replace(/^#\//, '').split('?')[0]
  if (clean.startsWith('instrument/')) return 'instrument'
  if (PAGE_IDS.includes(clean as PageId)) return clean as PageId
  return 'home'
}

function chartSymbolFromHash(hash: string): string | null {
  const clean = hash.replace(/^#\//, '')
  if (!clean.startsWith('chart')) return null
  const [route, query = ''] = clean.split('?')
  const querySymbol = new URLSearchParams(query).get('symbol')
  const pathSymbol = route.split('/')[1]
  const symbol = querySymbol ?? pathSymbol
  return symbol?.trim() ? symbol.trim().toUpperCase() : null
}

function instrumentSymbolFromHash(hash: string): string | null {
  const clean = hash.replace(/^#\//, '').split('?')[0]
  if (!clean.startsWith('instrument/')) return null
  try {
    const symbol = decodeURIComponent(clean.slice('instrument/'.length).split('/')[0]).trim()
    return symbol ? symbol.toUpperCase() : null
  } catch {
    return null
  }
}

function instrumentTabFromHash(hash: string): InstrumentProfileTab {
  const clean = hash.replace(/^#\//, '').split('?')[0]
  const requested = clean.startsWith('instrument/') ? clean.slice('instrument/'.length).split('/')[1] : undefined
  return requested === 'chart' || requested === 'stats' || requested === 'financials' || requested === 'filings' || requested === 'details'
    ? requested
    : 'overview'
}

export default function App() {
  const [page, setPage] = useState<PageId>(() => pageFromHash(window.location.hash))
  const [chartSymbol, setChartSymbol] = useState(() => chartSymbolFromHash(window.location.hash) ?? 'PLTR')
  const [profileSymbol, setProfileSymbol] = useState(() => instrumentSymbolFromHash(window.location.hash) ?? 'PLTR')
  const [profileTab, setProfileTab] = useState<InstrumentProfileTab>(() => instrumentTabFromHash(window.location.hash))
  const [selectedIndexCode, setSelectedIndexCode] = useState<string>('SPX')
  const [ideaTab, setIdeaTab] = useState<'editors' | 'popular'>('editors')
  const [indicatorTab, setIndicatorTab] = useState<'editors' | 'popular'>('editors')
  const [moversSession, setMoversSession] = useState<'regular' | 'extended'>('regular')
  const [menuOpen, setMenuOpen] = useState(false)
  const [openNav, setOpenNav] = useState<string | null>(null)
  const [openUtility, setOpenUtility] = useState<'lang' | 'account' | null>(null)
  const [language, setLanguage] = useState(() => {
    try {
      const saved = window.localStorage.getItem('valhalla-language')
      return LANGUAGES.find((item) => item.label === saved) ?? LANGUAGES[0]
    } catch {
      return LANGUAGES[0]
    }
  })
  useEffect(() => {
    try { window.localStorage.setItem('valhalla-language', language.label) } catch { /* Storage may be unavailable. */ }
  }, [language])
  const [scrolled, setScrolled] = useState(false)
  const [showSectionNav, setShowSectionNav] = useState(false)
  const [activeSection, setActiveSection] = useState('stocks')
  const navRef = useRef<HTMLElement>(null)
  const heroSeqRef = useRef<HTMLElement>(null)
  const utilitiesRef = useRef<HTMLDivElement>(null)
  const pendingNavFocus = useRef<string | null>(null)
  const pendingAnchorRef = useRef<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchTab, setSearchTab] = useState<'symbols' | 'ideas' | 'scripts'>('symbols')
  const [searchCategory, setSearchCategory] = useState('all')
  const [liveNavbarResults, setLiveNavbarResults] = useState<MarketSearchResult[]>([])
  const [liveNavbarQuotes, setLiveNavbarQuotes] = useState<Record<string, MarketQuote>>({})
  const [featuredNavbarQuotes, setFeaturedNavbarQuotes] = useState<Record<string, MarketQuote>>({})
  const [homeQuotes, setHomeQuotes] = useState<Record<string, MarketQuote>>({})
  const [homeIndexChart, setHomeIndexChart] = useState<MarketChart | null>(null)
  const [homeChartLoading, setHomeChartLoading] = useState(false)
  const [homeSecReports, setHomeSecReports] = useState<HomeSecReport[]>([])
  const [homeFinnhubNews, setHomeFinnhubNews] = useState<Partial<Record<FinnhubCategory, FinnhubArticle[]>>>({})
  const [navbarSearchStatus, setNavbarSearchStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle')
  const theme: 'dark' = 'dark'
  const [signupOpen, setSignupOpen] = useState(false)
  const [signupCompleted, setSignupCompleted] = useState(() => {
    try {
      return window.sessionStorage.getItem('valhalla-signup-completed') === 'true'
    } catch {
      return false
    }
  })
  const [pricingOpen, setPricingOpen] = useState(() => window.location.hash === '#pricing')
  const [selectedPlanNote, setSelectedPlanNote] = useState<string | null>(null)
  const [activeIdea, setActiveIdea] = useState<ChartCardItem | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup')
  const [authStep, setAuthStep] = useState<'methods' | 'email'>('methods')
  const [moreOptions, setMoreOptions] = useState(false)
  const [authMotionPaused, setAuthMotionPaused] = useState(false)
  const [authFeedback, setAuthFeedback] = useState('')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    if (page !== 'home') return
    const controller = new AbortController()
    fetchMarketQuotes(HOME_LIVE_SYMBOLS, controller.signal)
      .then((quotes) => {
        if (!controller.signal.aborted) setHomeQuotes(Object.fromEntries(quotes.map((quote) => [quote.symbol, quote])))
      })
      .catch(() => { if (!controller.signal.aborted) setHomeQuotes({}) })
    return () => controller.abort()
  }, [page])

  useEffect(() => {
    if (page !== 'home') return
    const controller = new AbortController()
    Promise.allSettled((['general', 'forex', 'crypto', 'merger'] as FinnhubCategory[]).map(async (category) => {
      const response = await fetchFinnhubNews(category, controller.signal)
      return [category, response.articles] as const
    })).then((results) => {
      if (controller.signal.aborted) return
      const next: Partial<Record<FinnhubCategory, FinnhubArticle[]>> = {}
      for (const result of results) if (result.status === 'fulfilled') next[result.value[0]] = result.value[1]
      setHomeFinnhubNews(next)
    })
    return () => controller.abort()
  }, [page])

  useEffect(() => {
    if (page !== 'home') return
    const controller = new AbortController()
    setHomeIndexChart(null)
    setHomeChartLoading(true)
    fetchMarketChart(selectedIndexCode, '1d', '5m', controller.signal)
      .then(setHomeIndexChart)
      .catch(() => { if (!controller.signal.aborted) setHomeIndexChart(null) })
      .finally(() => { if (!controller.signal.aborted) setHomeChartLoading(false) })
    return () => controller.abort()
  }, [page, selectedIndexCode])

  useEffect(() => {
    if (page !== 'home') return
    const controller = new AbortController()
    Promise.all(EARNINGS_CALENDAR.slice(0, 8).map(async (item): Promise<HomeSecReport | null> => {
      try {
        const company = await fetchSecCompany(item.symbol, controller.signal)
        const filing = company.filings.find((candidate) => candidate.form === '10-Q' || candidate.form === '10-K')
        if (!filing) return null
        const facts = company.financials.filter((fact) => fact.metric === 'Diluted EPS')
        const eps = facts.find((fact) => fact.periodEnd === filing.reportDate)?.value ?? facts.sort((left, right) => right.periodEnd.localeCompare(left.periodEnd))[0]?.value ?? null
        return { symbol: item.symbol, name: company.name || item.name, filed: filing.filed, form: filing.form, reportDate: filing.reportDate, eps }
      } catch {
        return null
      }
    })).then((rows) => {
      if (!controller.signal.aborted) setHomeSecReports(rows.filter((row): row is HomeSecReport => row !== null).sort((a, b) => b.filed.localeCompare(a.filed)))
    })
    return () => controller.abort()
  }, [page])

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash
      if (hash === '#pricing') {
        setPricingOpen(true)
        window.scrollTo({ top: 0 })
        return
      }
      setPricingOpen(false)
      setPage(pageFromHash(hash))
      const chartSymbol = chartSymbolFromHash(hash)
      if (chartSymbol) setChartSymbol(chartSymbol)
      const instrumentSymbol = instrumentSymbolFromHash(hash)
      if (instrumentSymbol) {
        setProfileSymbol(instrumentSymbol)
        setProfileTab(instrumentTabFromHash(hash))
      }
      if (hash.startsWith('#/')) {
        setSignupOpen(false)
        setAuthMotionPaused(false)
        setActiveIdea(null)
        window.scrollTo({ top: 0 })
      }
    }
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [])

  useEffect(() => {
    if (page !== 'home' || !pendingAnchorRef.current) return
    const anchorId = pendingAnchorRef.current
    pendingAnchorRef.current = null
    const timer = window.setTimeout(() => {
      document.getElementById(anchorId)?.scrollIntoView()
    }, 80)
    return () => window.clearTimeout(timer)
  }, [page])

  useEffect(() => {
    if (!signupOpen && !pricingOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [signupOpen, pricingOpen])

  const selectedIndex =
    MAJOR_INDICES.find((m) => m.code === selectedIndexCode) ?? MAJOR_INDICES[0]
  const homeIndexQuote = homeQuotes[selectedIndexCode]
  const homeIndexChange = liveQuoteChange(homeIndexQuote)
  const liveHomeStocks = HOME_STOCK_ASSETS.flatMap((asset) => {
    const quote = homeQuotes[asset.symbol]
    const change = liveQuoteChange(quote)
    return quote?.price != null ? [{ asset, quote, change }] : []
  })
  const liveHomeGainers = [...liveHomeStocks].filter((item) => item.change != null && item.change > 0).sort((a, b) => (b.change ?? 0) - (a.change ?? 0)).slice(0, 5)
  const liveHomeLosers = [...liveHomeStocks].filter((item) => item.change != null && item.change < 0).sort((a, b) => (a.change ?? 0) - (b.change ?? 0)).slice(0, 5)
  const liveHomeVolume = [...liveHomeStocks].filter((item) => item.quote.volume != null).sort((a, b) => (b.quote.volume ?? 0) - (a.quote.volume ?? 0)).slice(0, 6).map((item) => item.asset)
  const liveHomeVolatile = [...liveHomeStocks].filter((item) => item.change != null).sort((a, b) => Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0)).slice(0, 6).map((item) => item.asset)
  const liveHomeCrypto = HOME_CRYPTO_ASSETS.flatMap((asset) => {
    const quote = homeQuotes[asset.symbol]
    const change = liveQuoteChange(quote)
    return quote?.price != null ? [{ asset, quote, change }] : []
  })
  const liveCryptoGainers = [...liveHomeCrypto].filter((item) => item.change != null && item.change > 0).sort((a, b) => (b.change ?? 0) - (a.change ?? 0)).slice(0, 5)
  const liveCryptoLosers = [...liveHomeCrypto].filter((item) => item.change != null && item.change < 0).sort((a, b) => (a.change ?? 0) - (b.change ?? 0)).slice(0, 5)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openSearchModal()
      } else if (e.key === 'Escape') {
        setSearchOpen(false)
        if (signupOpen) closeAuth()
        else if (pricingOpen) closePricing()
        setActiveIdea(null)
        setMenuOpen(false)
        setOpenNav(null)
        setOpenUtility(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [signupOpen, pricingOpen, selectedPlanNote, signupCompleted])

  useEffect(() => {
    if (!openNav || pendingNavFocus.current !== openNav) return
    pendingNavFocus.current = null
    const timer = window.setTimeout(() => {
      const menu = navRef.current?.querySelector<HTMLElement>('.tv-nav-item.is-open .tv-nav-menu')
      const firstItem = menu?.querySelector<HTMLElement>('.tv-nav-menu-item')
      if (menu) void menu.offsetWidth
      firstItem?.focus()
    }, 40)
    return () => window.clearTimeout(timer)
  }, [openNav])

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24)
      setOpenNav(null)
      setOpenUtility(null)
      const seq = heroSeqRef.current
      if (seq) {
        const rect = seq.getBoundingClientRect()
        const total = seq.offsetHeight - window.innerHeight
        const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1
        seq.style.setProperty('--hero-p', progress.toFixed(4))
      }
      const stocksTop = document.getElementById('stocks')?.getBoundingClientRect().top ?? Infinity
      const footerTop = document.getElementById('footer')?.getBoundingClientRect().top ?? Infinity
      setShowSectionNav(stocksTop < 180 && footerTop > 280)
      let current = 'stocks'
      for (const link of SECTION_LINKS) {
        const el = document.getElementById(link.id)
        if (el && el.getBoundingClientRect().top <= 220) current = link.id
      }
      setActiveSection(current)
    }
    function onPointerDown(e: PointerEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenNav(null)
      }
      if (utilitiesRef.current && !utilitiesRef.current.contains(e.target as Node)) {
        setOpenUtility(null)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerdown', onPointerDown)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  const searchCatalog = useMemo(
    () => [
      ...MAJOR_INDICES.map((m) => ({ symbol: m.code, name: m.name, kind: 'Index', price: m.price, change: m.change, positive: m.positive, badge: m.badge, badgeBg: m.badgeBg })),
      ...US_STOCK_TRENDS.map((s) => ({ symbol: s.symbol, name: s.name, kind: 'Stock', price: s.price, change: s.change, positive: s.positive, badge: s.badge, badgeBg: s.badgeBg })),
      ...CRYPTO_TRENDS.map((c) => ({ symbol: c.symbol, name: c.name, kind: 'Crypto', price: c.price, change: c.change, positive: c.positive, badge: c.badge, badgeBg: c.badgeBg })),
      ...ENERGY_FUTURES.slice(0, 3).map((f) => ({ symbol: f.symbol, name: f.name, kind: 'Futures', price: f.price, change: f.change, positive: f.positive, badge: f.badge, badgeBg: f.badgeBg })),
      ...METALS_FUTURES.slice(0, 3).map((f) => ({ symbol: f.symbol, name: f.name, kind: 'Metals', price: f.price, change: f.change, positive: f.positive, badge: f.badge, badgeBg: f.badgeBg })),
      ...FX_CROSS_ROWS.slice(0, 4).map((x) => ({ symbol: x.pair.replace(' / ', ''), name: x.pair, kind: 'Forex', price: x.price, change: `${x.changes['1D'] >= 0 ? '+' : '−'}${Math.abs(x.changes['1D']).toFixed(2)}%`, positive: x.changes['1D'] >= 0, badge: x.pair.charAt(0), badgeBg: '#2f8fff' })),
    ],
    []
  )

  useEffect(() => {
    const query = searchQuery.trim()
    if (!searchOpen || searchTab !== 'symbols' || !query) {
      setLiveNavbarResults([])
      setLiveNavbarQuotes({})
      setNavbarSearchStatus('idle')
      return
    }

    const controller = new AbortController()
    setNavbarSearchStatus('loading')
    setLiveNavbarResults([])
    setLiveNavbarQuotes({})
    const timer = window.setTimeout(async () => {
      try {
        const response = await searchMarketInstrument(query, controller.signal)
        if (controller.signal.aborted) return
        setLiveNavbarResults(response.results)
        setNavbarSearchStatus('ready')
        const symbols = response.results.slice(0, 30).map((result) => result.symbol)
        if (symbols.length) {
          try {
            const quotes = await fetchMarketQuotes(symbols, controller.signal)
            if (!controller.signal.aborted) {
              setLiveNavbarQuotes(Object.fromEntries(quotes.map((quote) => [quote.symbol.toUpperCase(), quote])))
            }
          } catch {
            // Yahoo search results still include live quote fields when available.
          }
        }
      } catch {
        if (!controller.signal.aborted) setNavbarSearchStatus('unavailable')
      }
    }, 220)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [searchOpen, searchQuery, searchTab])

  useEffect(() => {
    if (!searchOpen || searchTab !== 'symbols' || searchQuery.trim()) return
    const controller = new AbortController()
    const requests = searchCatalog.slice(0, 12).map((item) => ({
      displaySymbol: item.symbol,
      yahooSymbol: NAVBAR_YAHOO_SYMBOLS[item.symbol.toUpperCase()] ?? item.symbol,
    }))
    fetchMarketQuotes(requests.map((item) => item.yahooSymbol), controller.signal)
      .then((quotes) => {
        if (controller.signal.aborted) return
        const byYahooSymbol = new Map(quotes.map((quote) => [quote.symbol.toUpperCase(), quote]))
        const mapped = Object.fromEntries(requests.flatMap(({ displaySymbol, yahooSymbol }) => {
          const quote = byYahooSymbol.get(yahooSymbol.toUpperCase())
          return quote ? [[displaySymbol, quote]] : []
        }))
        setFeaturedNavbarQuotes((current) => ({ ...current, ...mapped }))
      })
      .catch(() => {
        // Keep the default list available, with unavailable quotes shown as dashes.
      })
    return () => controller.abort()
  }, [searchOpen, searchQuery, searchTab, searchCatalog])

  const ideasCatalog = useMemo(() => {
    const map = new Map<string, ChartCardItem>()
    for (const item of [
      ...COMMUNITY_IDEAS.editors,
      ...COMMUNITY_IDEAS.popular,
      ...US_STOCK_IDEAS,
      ...CRYPTO_IDEAS,
      ...FUTURES_IDEAS,
      ...FOREX_IDEAS,
    ]) {
      map.set(item.id, item)
    }
    return [...map.values()]
  }, [])

  const scriptsCatalog = useMemo(() => {
    const map = new Map<string, ChartCardItem>()
    for (const item of [
      ...INDICATORS_AND_STRATEGIES.editors,
      ...INDICATORS_AND_STRATEGIES.popular,
    ]) {
      map.set(item.id, item)
    }
    return [...map.values()]
  }, [])

  const filteredSymbols = useMemo(() => {
    const hasQuery = Boolean(searchQuery.trim())
    const items: NavbarSymbolResult[] = hasQuery
      ? liveNavbarResults.map((result) => {
        const kind = searchKind(result)
        const quote = liveNavbarQuotes[result.symbol.toUpperCase()]
        const price = result.regularMarketPrice ?? quote?.price
        const percent = result.regularMarketChangePercent ?? (
          quote?.price != null && quote.previousClose != null && quote.previousClose !== 0
            ? ((quote.price - quote.previousClose) / quote.previousClose) * 100
            : null
        )
        return {
          symbol: result.symbol,
          name: result.longName || result.shortName || result.symbol,
          kind,
          quoteType: result.quoteType || kind,
          price: searchPriceText(price),
          change: searchChangeText(percent),
          positive: percent == null || percent >= 0,
        }
      })
      : searchCatalog.slice(0, 12).map((item) => {
        const quote = featuredNavbarQuotes[item.symbol]
        const percent = quote?.price != null && quote.previousClose != null && quote.previousClose !== 0
          ? ((quote.price - quote.previousClose) / quote.previousClose) * 100
          : null
        return {
          symbol: item.symbol,
          name: item.name,
          kind: item.kind,
          quoteType: item.kind,
          price: searchPriceText(quote?.price),
          change: searchChangeText(percent),
          positive: percent == null || percent >= 0,
        }
      })
    const chip = SEARCH_CHIPS.find((c) => c.id === searchCategory)
    if (chip?.kinds) return items.filter((item) => chip.kinds!.includes(item.kind))
    return items
  }, [searchQuery, searchCatalog, searchCategory, liveNavbarResults, liveNavbarQuotes, featuredNavbarQuotes])

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return ideasCatalog.slice(0, 8)
    return ideasCatalog
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.author.toLowerCase().includes(q) ||
          item.tickerLabel.toLowerCase().includes(q) ||
          item.excerpt.toLowerCase().includes(q)
      )
      .slice(0, 20)
  }, [searchQuery, ideasCatalog])

  const filteredScripts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return scriptsCatalog.slice(0, 8)
    return scriptsCatalog
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.author.toLowerCase().includes(q) ||
          item.tickerLabel.toLowerCase().includes(q) ||
          item.excerpt.toLowerCase().includes(q)
      )
      .slice(0, 20)
  }, [searchQuery, scriptsCatalog])

  const liveFxRows = FX_CROSS_ROWS.flatMap((row) => {
    const symbol = row.pair.replace(/\s*\/\s*/g, '')
    const quote = homeQuotes[symbol]
    return quote ? [{ row, quote, change: liveQuoteChange(quote) }] : []
  })
  const fxMaxAbs = Math.max(...liveFxRows.flatMap((row) => row.change == null ? [] : [Math.abs(row.change)]), 1)

  function handleSignup(e: FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAuthFeedback('Enter a valid email address to continue.')
      return
    }
    if (authMode === 'signup' && (password.length < 12 || !/[a-zA-Z]/.test(password) || !/\d/.test(password))) {
      setAuthFeedback('Password must be at least 12 characters long and include both letters and numbers.')
      return
    }
    setPassword('')
    if (authMode === 'signup') {
      setSignupCompleted(true)
      try {
        window.sessionStorage.setItem('valhalla-signup-completed', 'true')
      } catch {
        // Keep the completed state for this render even when session storage is unavailable.
      }
    }
    setAuthFeedback(
      authMode === 'signup'
        ? 'Signup preview complete for this session. Account creation is not connected in this frontend demo.'
        : 'Sign-in preview complete. No account data was sent.',
    )
  }

  function getPasswordStrength(pw: string): number {
    if (!pw) return 0
    const hasLetter = /[a-zA-Z]/.test(pw)
    const hasUpper = /[A-Z]/.test(pw)
    const hasLower = /[a-z]/.test(pw)
    const hasNum = /\d/.test(pw)
    const hasSym = /[^a-zA-Z0-9]/.test(pw)
    let score = 1
    if (pw.length >= 8) score = 2
    if (pw.length >= 12) score = 3
    if (pw.length >= 12 && hasLetter && hasNum) score = 4
    if ((pw.length >= 12 && hasUpper && hasLower && hasNum && hasSym) || (pw.length >= 16 && hasLetter && hasNum)) score = 5
    return score
  }

  const passwordStrength = getPasswordStrength(password)
  const passwordStrengthLabel = ['', 'Weak', 'Fair', 'Almost there', 'Good', 'Strong'][passwordStrength]
  const pwHasLength = password.length >= 12
  const pwHasLetter = /[a-zA-Z]/.test(password)
  const pwHasNumber = /\d/.test(password)

  function openAuth(mode: 'signup' | 'login' = 'signup', planNote: string | null = null) {
    setAuthMode(mode)
    setAuthStep('methods')
    setMoreOptions(false)
    setAuthFeedback('')
    setSelectedPlanNote(planNote)
    setShowPassword(false)
    setOpenUtility(null)
    setSignupOpen(true)
  }

  function openPricing() {
    closeNav()
    setOpenUtility(null)
    setPricingOpen(true)
    if (window.location.hash !== '#pricing') {
      window.history.replaceState(null, '', '#pricing')
    }
  }

  function handleHeaderGetStarted() {
    if (!pricingOpen) {
      openPricing()
      return
    }
    if (signupCompleted) {
      closePricing()
      return
    }
    closePricing()
    openAuth('signup', 'Basic plan · Free forever')
  }

  function closePricing() {
    setPricingOpen(false)
    if (window.location.hash === '#pricing') {
      const restore = page === 'home' ? window.location.pathname + window.location.search : `#/${page}`
      window.history.replaceState(null, '', restore)
    }
  }

  function closeAuth() {
    setSignupOpen(false)
    setAuthMotionPaused(false)

    if (selectedPlanNote && !signupCompleted) {
      setPricingOpen(true)
      if (window.location.hash !== '#pricing') {
        window.history.replaceState(null, '', '#pricing')
      }
      return
    }

    setSelectedPlanNote(null)
    closePricing()
  }

  function handleAuthLegalLink(e: ReactMouseEvent<HTMLAnchorElement>) {
    e.preventDefault()
    const shouldReturnToPricing = Boolean(selectedPlanNote && !signupCompleted)
    closeAuth()
    if (!shouldReturnToPricing) {
      window.setTimeout(() => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' }), 0)
    }
  }

  function handleSelectPlan(planId: PlanId, cycle: BillingCycle) {
    const label = planId.charAt(0).toUpperCase() + planId.slice(1)
    const note = planId === 'basic'
      ? 'Basic plan · Free forever'
      : `${label} plan · ${cycle === 'annual' ? 'Annual billing' : 'Monthly billing'}`
    closePricing()
    openAuth('signup', note)
  }

  function openSearchModal() {
    setSearchQuery('')
    setSearchTab('symbols')
    setSearchCategory('all')
    setSearchOpen(true)
  }

  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  function closeNav() {
    setMenuOpen(false)
    setOpenNav(null)
    setOpenUtility(null)
  }

  function toggleNavItem(id: string) {
    if (openNav !== id) setOpenUtility(null)
    setOpenNav((current) => (current === id ? null : id))
  }

  function handleNavHover(id: string | null) {
    if (!window.matchMedia('(hover: hover) and (min-width: 1280px)').matches) return
    if (id !== null) setOpenUtility(null)
    setOpenNav(id)
  }

  function toggleUtility(id: 'lang' | 'account') {
    setOpenNav(null)
    setOpenUtility((current) => (current === id ? null : id))
  }

  function navigateToPage(next: PageId) {
    closeNav()
    setOpenUtility(null)
    setSearchOpen(false)
    setMenuOpen(false)
    setActiveIdea(null)
    setPricingOpen(false)
    setSignupOpen(false)
    setAuthMotionPaused(false)
    setSelectedPlanNote(null)
    if (next === 'home') {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      }
      setPage('home')
      window.scrollTo({ top: 0 })
      return
    }
    setPage(next)
    const hash = `#/${next}`
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash)
    }
    window.scrollTo({ top: 0 })
  }

  function openChartForSymbol(symbol: string) {
    setChartSymbol(symbol)
    navigateToPage('chart')
  }

  function openInstrumentProfile(symbol: string, tab: InstrumentProfileTab = 'overview') {
    const normalized = symbol.trim().toUpperCase()
    if (!normalized) return
    closeNav()
    setOpenUtility(null)
    setSearchOpen(false)
    setMenuOpen(false)
    setActiveIdea(null)
    setPricingOpen(false)
    setSignupOpen(false)
    setProfileSymbol(normalized)
    setProfileTab(tab)
    setPage('instrument')
    const tabSuffix = tab === 'overview' ? '' : `/${tab}`
    const hash = `#/instrument/${encodeURIComponent(normalized)}${tabSuffix}`
    if (window.location.hash !== hash) window.history.pushState(null, '', hash)
    window.scrollTo({ top: 0 })
  }

  function navigateHash(hash: string) {
    if (hash === '#pricing') {
      openPricing()
      return
    }
    const instrumentSymbol = instrumentSymbolFromHash(hash)
    if (instrumentSymbol) {
      openInstrumentProfile(instrumentSymbol, instrumentTabFromHash(hash))
      return
    }
    const clean = hash.replace(/^#\//, '')
    if (PAGE_IDS.includes(clean as PageId)) {
      navigateToPage(clean as PageId)
      return
    }
    navigateToPage('home')
  }

  function handleRootClick(e: ReactMouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const target = e.target as Element | null
    const anchor = target && typeof target.closest === 'function' ? target.closest('a[href]') : null
    if (!anchor) return
    const href = anchor.getAttribute('href') ?? ''
    if (!href.startsWith('#')) return
    if (href.startsWith('#/')) {
      const candidate = href.slice(2)
      const instrumentSymbol = instrumentSymbolFromHash(href)
      if (instrumentSymbol) {
        e.preventDefault()
        openInstrumentProfile(instrumentSymbol, instrumentTabFromHash(href))
        return
      }
      if (PAGE_IDS.includes(candidate as PageId)) {
        e.preventDefault()
        navigateToPage(candidate as PageId)
        return
      }
    }
    if (href === '#pricing') {
      e.preventDefault()
      openPricing()
      return
    }
    closeNav()
    setOpenUtility(null)
    setSearchOpen(false)
    if (page === 'home') return
    e.preventDefault()
    setPricingOpen(false)
    setPage('home')
    window.history.pushState(null, '', href)
    pendingAnchorRef.current = href.slice(1)
    window.scrollTo({ top: 0 })
  }

  function handleChevronKeyDown(e: ReactKeyboardEvent<HTMLSpanElement>, id: string) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault()
      e.stopPropagation()
      pendingNavFocus.current = id
      setOpenNav(id)
    } else if (e.key === 'ArrowUp' || e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      setOpenNav(null)
      e.currentTarget.focus()
    }
  }

  return (
    <div id="top" className="tv-app" data-theme={theme} onClick={handleRootClick}>
      <a href="#main-content" className="tv-skip-link">Skip to content</a>
      {/* Top Navigation Bar sitting cleanly inside top of hero */}
      {page !== 'chart' && (
      <>
      <SiteHeader scrolled={scrolled}
        pricingOpen={pricingOpen}
        menuOpen={menuOpen}
        openNav={openNav}
        openUtility={openUtility}
        language={language}
        navRef={navRef}
        utilitiesRef={utilitiesRef}
        openSearchModal={openSearchModal}
        handleNavHover={handleNavHover}
        closePricing={closePricing}
        toggleNavItem={toggleNavItem}
        handleChevronKeyDown={handleChevronKeyDown}
        closeNav={closeNav}
        openPricing={openPricing}
        toggleUtility={toggleUtility}
        setLanguage={setLanguage}
        setOpenUtility={setOpenUtility}
        openAuth={openAuth}
        handleHeaderGetStarted={handleHeaderGetStarted}
        setMenuOpen={setMenuOpen}
        setOpenNav={setOpenNav} />

      <nav className={`tv-section-nav ${showSectionNav && page === 'home' ? 'is-visible' : ''}`} aria-label="Page sections">
        {SECTION_LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={activeSection === link.id ? 'is-active' : ''}
            aria-current={activeSection === link.id ? 'true' : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>
      </>
      )}

      {page === 'ideas' && (
        <IdeasPage theme={theme} onOpenIdea={setActiveIdea} />
      )}
      {page === 'brokers' && (
        <BrokersPage onOpenAuth={() => openAuth()} onOpenPricing={() => openPricing()} />
      )}
      {page === 'chart' && (
        <ChartPage
          terminalMode
          initialSymbol={chartSymbol}
          onOpenScreenerTable={() => navigateToPage('screener')}
          onNavigateHome={() => navigateToPage('home')}
          onOpenAuth={() => openAuth()}
          onOpenPricing={() => openPricing()}
          onNavigate={navigateHash}
        />
      )}
      {page === 'instrument' && (
        <InstrumentProfilePage
          symbol={profileSymbol}
          activeTab={profileTab}
          onSelectTab={(tab) => openInstrumentProfile(profileSymbol, tab)}
          onOpenChart={openChartForSymbol}
          onNavigate={navigateHash}
        />
      )}
      {page === 'news' && <NewsPage />}
      {page === 'calendar' && <CalendarPage />}
      {page === 'knowledge-base' && <KbPage />}
      {page === 'screener' && (
        <ScreenerPage
          onOpenHeatmap={() => navigateToPage('heatmap')}
          onOpenChart={openChartForSymbol}
          onOpenInstrument={openInstrumentProfile}
        />
      )}
      {page === 'heatmap' && (
        <HeatmapPage
          onOpenScreener={() => navigateToPage('screener')}
          onOpenInstrument={openInstrumentProfile}
        />
      )}
      {page === 'inflation-map' && <InflationMapPage />}
      {page === 'yield-curves' && <YieldCurvesPage />}
      {page === 'forex-cross-rates' && <ForexCrossRatesPage />}
      {page === 'portfolios' && (
        <PortfoliosPage onOpenChart={() => navigateToPage('chart')} onOpenAuth={() => openAuth()} />
      )}
      {page === 'options' && <OptionsPage />}
      {page === 'features' && (
        <FeaturesPage onOpenPricing={() => openPricing()} onNavigate={navigateHash} />
      )}
      {page === 'whats-new' && <WhatsNewPage />}
      {page === 'data-coverage' && <DataCoveragePage onOpenPricing={() => openPricing()} />}
      {page === 'the-leap' && <LeapPage onOpenAuth={() => openAuth()} />}
      {page === 'scripts' && <ScriptsPage initialTab="popular" onOpenChart={() => navigateToPage('chart')} />}
      {page === 'marketplace' && <ScriptsPage initialTab="marketplace" onOpenChart={() => navigateToPage('chart')} />}
      {page === 'social-network' && <SocialNetworkPage onNavigate={navigateHash} />}
      {page === 'wall-of-love' && <WallOfLovePage />}
      {page === 'markets' && <MarketsPage initialSection="indices" world onNavigate={navigateHash} />}
      {page === 'markets/indices' && <MarketsPage initialSection="indices" onNavigate={navigateHash} />}
      {page === 'markets/stocks' && <MarketsPage initialSection="stocks" onNavigate={navigateHash} />}
      {page === 'markets/crypto' && <MarketsPage initialSection="crypto" onNavigate={navigateHash} />}
      {page === 'markets/futures' && <MarketsPage initialSection="futures" onNavigate={navigateHash} />}
      {page === 'markets/forex' && <MarketsPage initialSection="forex" onNavigate={navigateHash} />}
      {page === 'markets/bonds' && <MarketsPage initialSection="bonds" onNavigate={navigateHash} />}
      {page === 'markets/etfs' && <MarketsPage initialSection="etfs" onNavigate={navigateHash} />}
      {page === 'markets/economy' && <MarketsPage initialSection="economy" onNavigate={navigateHash} />}
      {page === 'brokers-compare' && <BrokerComparePage onNavigate={navigateHash} />}
      {page === 'broker-awards' && <BrokerAwardsPage onNavigate={navigateHash} />}
      {page === 'trading' && <TradingSpacePage onNavigate={navigateHash} onOpenAuth={() => openAuth()} />}
      {page === 'desktop' && <DesktopPage onNavigate={navigateHash} />}
      {page === 'business' && <BusinessPage />}
      {page === 'about' && <AboutPage onNavigate={navigateHash} />}
      {page === 'space-mission' && <SpaceMissionPage />}
      {page === 'careers' && <CareersPage />}
      {page === 'media-kit' && <MediaKitPage />}
      {page === 'accessibility' && <AccessibilityPage />}

      {page === 'home' && (
      <main id="main-content">
        {/* Scroll-driven Hero → Supercharged Supercharts sequence */}
        <section className="tv-hero-sequence" ref={heroSeqRef} aria-labelledby="hero-title">
          <div className="tv-hero-sticky">
            <img
              src={heroEarthImg}
              alt="Curved horizon of Earth at sunrise from low orbit"
              className="tv-hero-bg"
            />
            <div className="tv-hero-glow" aria-hidden="true" />
            <div className="tv-hero-atmosphere" aria-hidden="true" />
            <div className="tv-hero-scrim" aria-hidden="true" />
            <div className="tv-hero-content">
              <h1 id="hero-title">Markets move. Find your next move.</h1>
              <p className="tv-hero-subtitle">
                Track price action, compare ideas, and see the bigger picture.
              </p>
              <div className="tv-hero-actions">
                <button
                  type="button"
                  className="tv-hero-cta"
                  onClick={() => openPricing()}
                >
                  Get started for free
                </button>
              </div>
              <span className="tv-hero-note">$0 forever, no credit card needed</span>
            </div>
            <a className="tv-hero-scroll" href="#market-summary" aria-label="Scroll to market summary">
              <ChevronDown size={25} strokeWidth={1.6} aria-hidden="true" />
            </a>
            <SuperchartsShowcase
              onExplore={() => document.getElementById('market-summary')?.scrollIntoView({ behavior: 'smooth' })}
            />
          </div>
        </section>

        <div className="tv-sheet landing-workspace">
          <div className="tv-container">
            {/* Market summary */}
            <section id="market-summary" className="tv-section tv-section-first tv-market-section">
              <SectionHeading
                title="Market summary"
                href="#market-summary"
              />

              <div className="tv-summary-grid">
                <div className="tv-summary-main">
                  <div className="tv-summary-asset-head">
                    <div className="tv-summary-asset-left">
                      <span
                        className="tv-circle-icon xl"
                        style={{ background: selectedIndex.badgeBg }}
                      >
                        {selectedIndex.badge}
                      </span>
                      <div>
                        <div className="tv-summary-asset-name">
                          <strong>{selectedIndex.name}</strong>
                          <span className="tv-symbol-chip">{selectedIndex.code}</span>
                          {selectedIndex.delayed && <span className="tv-delayed-badge">D</span>}
                          {selectedIndex.status && (
                            <span className="tv-market-status" aria-label={selectedIndex.status === 'open' ? 'Market open' : 'Market closed'}>
                              {selectedIndex.status === 'open' ? '✳' : '–'}
                            </span>
                          )}
                        </div>
                        <div className="tv-summary-price-line">
                          <span className="tv-summary-price">{liveQuotePrice(homeIndexQuote)}</span>
                          <span className="tv-summary-curr">{homeIndexQuote?.currency ?? '—'}</span>
                          <span className={`tv-summary-delta ${homeIndexChange == null ? '' : homeIndexChange >= 0 ? 'is-up' : 'is-dn'}`}>
                            {searchChangeText(homeIndexChange)}
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {homeIndexChart && homeIndexChart.candles.some((candle) => candle.close != null) ? <MainSummaryChart
                    values={homeIndexChart.candles.flatMap((candle) => candle.close == null ? [] : [candle.close])}
                    times={homeIndexChart.candles.flatMap((candle) => candle.close == null ? [] : [new Date(candle.time * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })])}
                    positive={homeIndexChange == null || homeIndexChange >= 0}
                    code={selectedIndex.code}
                    theme={theme}
                  /> : <div style={{ minHeight: 286, display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>{homeChartLoading ? 'Loading live Yahoo Finance index history…' : 'Yahoo Finance index history is unavailable.'}</div>}
                </div>

                <aside className="tv-indices-panel" aria-label="Major indices">
                  <h3 className="tv-panel-heading">Major indices</h3>
                  <div className="tv-indices-list">
                    {MAJOR_INDICES.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        className={`tv-index-row ${item.code === selectedIndexCode ? 'is-selected' : ''}`}
                        onClick={() => setSelectedIndexCode(item.code)}
                      >
                        <span className="tv-circle-icon" style={{ background: item.badgeBg }}>
                          {item.badge}
                        </span>
                        <span className="tv-asset-info">
                          <span className="tv-index-name-line">
                            <strong>{item.name}</strong>
                            {item.delayed && <sup className="tv-delayed">D</sup>}
                            {item.status && (
                              <span className="tv-index-status" aria-label={item.status === 'open' ? 'Market open' : 'Market closed'}>
                                {item.status === 'open' ? '✳' : '–'}
                              </span>
                            )}
                          </span>
                          <span className="tv-ticker-pill">{item.code}</span>
                        </span>
                        <span className="tv-asset-quote">
                          <strong>{liveQuotePrice(homeQuotes[item.code])}</strong>
                          <span className={liveQuoteChange(homeQuotes[item.code]) == null ? 'muted' : liveQuoteChange(homeQuotes[item.code])! >= 0 ? 'is-up' : 'is-dn'}>{searchChangeText(liveQuoteChange(homeQuotes[item.code]))}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <a href="#stocks" className="tv-blue-link">
                    See all major indices <ChevronRight size={15} />
                  </a>
                </aside>
              </div>

              {/* 3-Column Snapshot Metrics Row */}
              <div className="tv-snapshot-trio">
                <div className="tv-snapshot-col tv-snapshot-crypto">
                  <div className="tv-snap-head">
                    <span className="tv-circle-icon sm tv-snap-crypto-icon">C</span>
                    <span>Crypto market cap</span>
                    <span className="tv-ticker-pill">TOTAL</span>
                  </div>
                  <div className="tv-snap-value is-stacked">
                    <strong>1.8 T <small>USD</small></strong>
                    <span className="is-dn">−11.40%</span>
                  </div>
                  <MiniAreaChart values={CRYPTO_CAP_SERIES} positive={false} id="mcap" theme={theme} />
                  <span className="tv-snapshot-chart-caption">1 month</span>

                  <div className="tv-dominance-block">
                    <h3>Bitcoin dominance</h3>
                    <div className="tv-dom-legend">
                      <span><i style={{ background: '#377dff' }} />Bitcoin <b>56.07%</b></span>
                      <span><i style={{ background: '#00b979' }} />Ethereum <b>10.92%</b></span>
                      <span><i style={{ background: '#ff424f' }} />Others <b>33.01%</b></span>
                    </div>
                    <div className="tv-dom-bar">
                      <i style={{ width: '56.07%', background: '#377dff' }} />
                      <i style={{ width: '10.92%', background: '#00b979' }} />
                      <i style={{ width: '33.01%', background: '#ff424f' }} />
                    </div>
                  </div>

                  <div className="tv-snap-rows">
                    {SNAPSHOT_COL1_ROWS.slice(0, 2).map((row) => (
                      <div key={row.symbol} className="tv-snap-row">
                        <span className="tv-circle-icon sm" style={{ background: row.badgeBg }}>{row.badge}</span>
                        <span className="tv-asset-info">
                          <strong>{row.name}</strong>
                          <span className="tv-ticker-pill">{row.symbol}</span>
                        </span>
                        <span className="tv-asset-quote">
                          <strong>{row.price} {row.unit && <small className="tv-quote-unit">{row.unit}</small>}</strong>
                          <span className={row.positive ? 'is-up' : 'is-dn'}>{row.change}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                  <a href="#crypto" className="tv-blue-link">See all crypto coins <ChevronRight size={14} /></a>
                </div>

                <div className="tv-snapshot-col">
                  <div className="tv-snap-head">
                    <span className="tv-circle-icon sm" style={{ background: '#089981' }}>$</span>
                    <span>US dollar index</span>
                    <span className="tv-ticker-pill">DXY</span>
                  </div>
                  <div className="tv-snap-value is-stacked">
                    <strong>106.123 <small>USD</small></strong>
                    <span className="is-up">+2.17%</span>
                  </div>
                  <MiniAreaChart values={DXY_SERIES} positive id="dxy" theme={theme} />
                  <span className="tv-snapshot-chart-caption">1 month</span>

                  <div className="tv-snap-rows tv-snap-rows-tall">
                    {SNAPSHOT_FUTURES.map((row) => (
                      <div key={row.symbol} className="tv-snap-row">
                        <span
                          className="tv-circle-icon sm"
                          style={{ background: row.badgeBg, color: row.badgeFg ?? '#fff' }}
                        >
                          {row.badge}
                        </span>
                        <span className="tv-asset-info">
                          <strong className="tv-fut-name">
                            {row.name} <sup className="tv-delayed">E</sup> <span className="tv-index-status" aria-label="Market open">✳</span>
                          </strong>
                          <span className="tv-ticker-pill">{row.symbol}</span>
                        </span>
                        <span className="tv-asset-quote">
                          <strong>{row.price} {row.unit && <small className="tv-quote-unit">{row.unit}</small>}</strong>
                          <span className={row.positive ? 'is-up' : 'is-dn'}>{row.change}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                  <a href="#futures" className="tv-blue-link">See all futures <ChevronRight size={14} /></a>
                </div>

                <div className="tv-snapshot-col">
                  <a href="#/yield-curves" className="tv-snap-section-title">US yield curve <ChevronRight size={16} /></a>
                  <YieldCurveChart points={YIELD_CURVE_POINTS} theme={theme} />

                  <h3 className="tv-bond-heading">Investment grade corporate bonds <ChevronRight size={16} /></h3>
                  <div className="tv-bond-bars">
                    {BOND_BARS.map((b) => (
                      <div key={b.code} className="tv-bond-item">
                        <div className="tv-bond-top">
                          <span className="tv-bond-company">
                            <i className={`tv-bond-logo ${b.logoClass}`}>{b.logo}</i>
                            <span className="tv-bond-company-copy">
                              <strong>{b.label}</strong>
                              <span className="tv-bond-meta"><small>{b.coupon} · {b.maturity}</small></span>
                            </span>
                          </span>
                          <span className="tv-bond-value">
                            <b>{b.value}</b>
                            <em>{b.spread}</em>
                          </span>
                        </div>
                        <div className="tv-bond-track">
                          <i style={{ width: `${b.fill}%`, background: b.color }} />
                          <i style={{ width: `${b.spreadFill}%`, background: b.accent }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="tv-bond-legend"><i /> US treasury yield <i /> G-spread</div>
                  <a href="#economy" className="tv-blue-link">See all bonds <ChevronRight size={14} /></a>
                </div>
              </div>
            </section>

            {/* Featured IPOs */}
            <section className="tv-section tv-featured-ipos">
              <SectionHeading title="Featured IPOs" href="#stocks" />
              <ScrollStrip className="tv-ipo-scroll" label="featured IPOs">
                {FEATURED_IPOS.map((ipo) => (
                  <a key={ipo.ticker} href="#stocks" className="tv-ipo-card">
                    <div className="tv-ipo-card-top">
                      <IpoLogo ticker={ipo.ticker} />
                      <div>
                        <strong>{ipo.ticker}</strong>
                        <span>{ipo.name}</span>
                      </div>
                    </div>
                    <div className="tv-ipo-metrics">
                      <span>
                        <b>{ipo.m1Label}</b>
                        <strong>{ipo.m1Value} {ipo.m1Unit && <small>{ipo.m1Unit}</small>}</strong>
                      </span>
                      <span>
                        <b>{ipo.m2Label}</b>
                        <strong>{ipo.m2Value} <small>{ipo.m2Unit}</small></strong>
                      </span>
                    </div>
                  </a>
                ))}
                <a href="#stocks" className="tv-ipo-card tv-ipo-more-card">
                  <span>See more events</span>
                  <ChevronRight size={18} />
                </a>
              </ScrollStrip>
            </section>

            {/* Community ideas */}
            <section id="ideas" className="tv-section tv-community-section">
              <SectionHeading title="Community ideas" href="#/ideas" />
              <div className="tv-pill-tabs">
                <button
                  type="button"
                  className={ideaTab === 'editors' ? 'is-active' : ''}
                  onClick={() => setIdeaTab('editors')}
                >
                  Editors’ picks
                </button>
                <button
                  type="button"
                  className={ideaTab === 'popular' ? 'is-active' : ''}
                  onClick={() => setIdeaTab('popular')}
                >
                  Popular
                </button>
              </div>
              <ScrollStrip key={ideaTab} className="tv-idea-scroll" label="community ideas">
                {(ideaTab === 'editors'
                  ? [...COMMUNITY_IDEAS.editors, ...US_STOCK_IDEAS, ...CRYPTO_IDEAS, ...FOREX_IDEAS, ...FUTURES_IDEAS, ...COMMUNITY_IDEAS.popular]
                  : [...COMMUNITY_IDEAS.popular, ...FOREX_IDEAS, ...FUTURES_IDEAS, ...CRYPTO_IDEAS, ...US_STOCK_IDEAS, ...COMMUNITY_IDEAS.editors]
                ).slice(0, 12).map((item) => (
                  <IdeaCard key={item.id} item={item} onOpen={setActiveIdea} theme={theme} headingTag="h3" />
                ))}
              </ScrollStrip>
              <a href="#/ideas" className="tv-blue-link tv-grid-more">
                {ideaTab === 'editors' ? "See all editors' picks ideas" : 'See all popular ideas'} <ChevronRight size={15} />
              </a>
            </section>

            {/* Indicators and strategies */}
            <section id="indicators" className="tv-section tv-indicators-section">
              <SectionHeading title="Indicators and strategies" href="#indicators" />
              <div className="tv-pill-tabs">
                <button
                  type="button"
                  className={indicatorTab === 'editors' ? 'is-active' : ''}
                  onClick={() => setIndicatorTab('editors')}
                >
                  <Sparkles size={13} /> Editors’ picks
                </button>
                <button
                  type="button"
                  className={indicatorTab === 'popular' ? 'is-active' : ''}
                  onClick={() => setIndicatorTab('popular')}
                >
                  Popular
                </button>
              </div>
              <div className="tv-idea-grid">
                {INDICATORS_AND_STRATEGIES[indicatorTab].map((item) => (
                  <IdeaCard key={item.id} item={item} onOpen={setActiveIdea} theme={theme} headingTag="h3" />
                ))}
              </div>
              <a href="#indicators" className="tv-blue-link tv-grid-more">
                {indicatorTab === 'editors' ? 'See all indicators and strategies' : 'See all popular scripts'} <ChevronRight size={15} />
              </a>
            </section>

            {/* Top stories */}
            <section id="top-stories" className="tv-section tv-top-stories-section">
              <SectionHeading title="Top stories" href="#top-stories" />
              <NewsGrid items={finnhubStories(homeFinnhubNews.general ?? [], 'general')} headingTag="h3" />
            </section>

            {/* US stocks */}
            <section id="stocks" className="tv-section tv-section-major tv-stocks-section">
              <SectionHeading
                title="US stocks"
                href="#stocks"
                prefix={<FlagCircle code="US" size={28} />}
              />

              <h3 className="tv-sub-title tv-sub-title-static">Community trends</h3>
              <TrendCarousel items={US_STOCK_TRENDS} showSparkline label="US stock trends" theme={theme} liveQuotes={homeQuotes} />

              <div className="tv-subsection">
                <SubHeading title="Trade ideas" href="#/ideas" />
                <div className="tv-idea-grid">
                  {US_STOCK_IDEAS.map((item) => (
                    <IdeaCard key={item.id} item={item} onOpen={setActiveIdea} theme={theme} />
                  ))}
                </div>
                <a href="#/ideas" className="tv-blue-link tv-grid-more">
                  See all stocks ideas <ChevronRight size={15} />
                </a>
              </div>

              <div className="tv-two-col tv-subsection">
                <CompactMiniGrid
                  title="Highest volume stocks"
                  items={liveHomeVolume}
                  linkLabel="See all most actively traded stocks"
                  href="#stocks"
                  liveQuotes={homeQuotes}
                />
                <CompactMiniGrid
                  title="Most volatile stocks"
                  items={liveHomeVolatile}
                  linkLabel="See all stocks with biggest price changes"
                  href="#stocks"
                  liveQuotes={homeQuotes}
                />
              </div>

              {/* Stock Gainers / Losers */}
              <div className="tv-two-col tv-subsection">
                <div className="tv-list-block">
                  <SubHeading title="Stock gainers" href="#stocks" />
                  <div className="tv-pill-tabs sm">
                    <button
                      type="button"
                      className={moversSession === 'regular' ? 'is-active' : ''}
                      onClick={() => setMoversSession('regular')}
                    >
                      Regular hours
                    </button>
                    <button
                      type="button"
                      className={moversSession === 'extended' ? 'is-active' : ''}
                      onClick={() => setMoversSession('extended')}
                    >
                      Pre-market
                    </button>
                  </div>
                  {moversSession === 'regular' ? (
                    <div className="tv-ranked-list">
                      {liveHomeGainers.map(({ asset, quote, change }) => (
                        <div key={asset.symbol} className="tv-ranked-row">
                          <span className="tv-circle-icon" style={{ background: asset.badgeBg }}>{asset.badge}</span>
                          <span className="tv-asset-info">
                            <strong>{asset.name}</strong>
                            <span className="tv-ticker-pill">{asset.symbol}</span>
                          </span>
                          <span className="tv-ranked-price">{liveQuotePrice(quote)}</span>
                          <span className="tv-pct-pill is-up">{searchChangeText(change)}</span>
                        </div>
                      ))}
                      {liveHomeGainers.length === 0 && <p className="tv-muted">Live stock mover data is unavailable.</p>}
                    </div>
                  ) : (
                    <div className="tv-empty-box">
                      <Clock size={34} strokeWidth={1.5} />
                      <strong>Pre-market session is closed</strong>
                      <span>Check back ahead of the opening bell for extended movers.</span>
                    </div>
                  )}
                  <a href="#stocks" className="tv-blue-link">See all stocks with largest daily growth <ChevronRight size={15} /></a>
                </div>

                <div className="tv-list-block">
                  <SubHeading title="Stock losers" href="#stocks" />
                  <div className="tv-pill-tabs sm">
                    <button
                      type="button"
                      className={moversSession === 'regular' ? 'is-active' : ''}
                      onClick={() => setMoversSession('regular')}
                    >
                      Regular hours
                    </button>
                    <button
                      type="button"
                      className={moversSession === 'extended' ? 'is-active' : ''}
                      onClick={() => setMoversSession('extended')}
                    >
                      Pre-market
                    </button>
                  </div>
                  {moversSession === 'regular' ? (
                    <div className="tv-ranked-list">
                      {liveHomeLosers.map(({ asset, quote, change }) => (
                        <div key={asset.symbol} className="tv-ranked-row">
                          <span className="tv-circle-icon" style={{ background: asset.badgeBg }}>{asset.badge}</span>
                          <span className="tv-asset-info">
                            <strong>{asset.name}</strong>
                            <span className="tv-ticker-pill">{asset.symbol}</span>
                          </span>
                          <span className="tv-ranked-price">{liveQuotePrice(quote)}</span>
                          <span className="tv-pct-pill is-dn">{searchChangeText(change)}</span>
                        </div>
                      ))}
                      {liveHomeLosers.length === 0 && <p className="tv-muted">Live stock mover data is unavailable.</p>}
                    </div>
                  ) : (
                    <div className="tv-empty-box">
                      <Clock size={34} strokeWidth={1.5} />
                      <strong>Pre-market session is closed</strong>
                      <span>Check back ahead of the opening bell for extended movers.</span>
                    </div>
                  )}
                  <a href="#stocks" className="tv-blue-link">See all stocks with largest daily drop <ChevronRight size={15} /></a>
                </div>
              </div>

              {/* Earnings Calendar & IPO Calendar */}
              <div className="tv-two-col tv-subsection">
                <div className="tv-list-block">
                  <SubHeading title="Recent SEC earnings reports" href="#economy" />
                  <p className="tv-muted">Reported filings from SEC EDGAR. The configured free feeds do not provide future earnings dates or consensus estimates.</p>
                  <table className="tv-earnings-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Filed</th>
                        <th className="num">Diluted EPS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {homeSecReports.map((row) => (
                          <tr key={`${row.symbol}-${row.filed}`}>
                            <td>
                              <div className="tv-earn-cell">
                                <span className="tv-circle-icon sm" style={{ background: '#20242a' }}>
                                  {row.symbol.slice(0, 1)}
                                </span>
                                <div>
                                  <strong>{row.name}</strong>
                                  <span className="tv-ticker-pill">{row.symbol}</span>
                                </div>
                              </div>
                            </td>
                            <td>{row.filed}<small> · {row.form}</small></td>
                            <td className="num">{row.eps == null ? '—' : `${row.eps.toFixed(2)} USD`}</td>
                          </tr>
                      ))}
                      {homeSecReports.length === 0 && <tr><td colSpan={3}>Loading SEC filings or no reports are available.</td></tr>}
                    </tbody>
                  </table>
                  <a href="#economy" className="tv-blue-link">See all events <ChevronRight size={15} /></a>
                </div>

                <div className="tv-list-block">
                  <SubHeading title="IPO Calendar" href="#/calendar" />
                  <div className="tv-ipo-empty">
                    <Telescope size={42} strokeWidth={1.35} />
                    <strong>IPO events are not connected</strong>
                    <p>The configured feeds do not include upcoming IPO dates.</p>
                    <button type="button" className="tv-dark-pill-btn" onClick={() => navigateHash('#/calendar')}>
                      Open calendar
                    </button>
                  </div>
                </div>
              </div>

              <div className="tv-subsection">
                <SubHeading title="US stocks news" href="#top-stories" />
                <NewsGrid items={finnhubStories(homeFinnhubNews.general ?? [], 'general')} />
              </div>
            </section>

            {/* Crypto */}
            <section id="crypto" className="tv-section tv-section-major tv-crypto-section">
              <SectionHeading title="Crypto" href="#crypto" />
              <h3 className="tv-sub-title tv-sub-title-static">Community trends</h3>
              <TrendCarousel items={CRYPTO_TRENDS} label="crypto trends" theme={theme} liveQuotes={homeQuotes} />

              <div className="tv-subsection">
                <SubHeading title="Trade ideas" href="#/ideas" />
                <div className="tv-idea-grid">
                  {CRYPTO_IDEAS.map((item) => (
                    <IdeaCard key={item.id} item={item} onOpen={setActiveIdea} theme={theme} />
                  ))}
                </div>
                <a href="#/ideas" className="tv-blue-link tv-grid-more">
                  See all crypto ideas <ChevronRight size={15} />
                </a>
              </div>

              <div className="tv-two-col tv-subsection">
                <div className="tv-list-block">
                  <SubHeading title="Crypto gainers" href="#crypto" />
                  <div className="tv-ranked-list">
                    {liveCryptoGainers.map(({ asset, quote, change }) => (
                      <div key={asset.symbol} className="tv-ranked-row">
                        <span className="tv-circle-icon" style={{ background: asset.badgeBg }}>{asset.badge}</span>
                        <span className="tv-asset-info">
                          <strong>{asset.name}</strong>
                          <span className="tv-ticker-pill">{asset.symbol}</span>
                        </span>
                        <span className="tv-ranked-price">{liveQuotePrice(quote)}</span>
                        <span className="tv-pct-pill is-up">{searchChangeText(change)}</span>
                      </div>
                    ))}
                    {liveCryptoGainers.length === 0 && <p className="tv-muted">Live crypto mover data is unavailable.</p>}
                  </div>
                  <a href="#crypto" className="tv-blue-link">See all coins with largest daily growth <ChevronRight size={15} /></a>
                </div>

                <div className="tv-list-block">
                  <SubHeading title="Crypto losers" href="#crypto" />
                  <div className="tv-ranked-list">
                    {liveCryptoLosers.map(({ asset, quote, change }) => (
                      <div key={asset.symbol} className="tv-ranked-row">
                        <span className="tv-circle-icon" style={{ background: asset.badgeBg }}>{asset.badge}</span>
                        <span className="tv-asset-info">
                          <strong>{asset.name}</strong>
                          <span className="tv-ticker-pill">{asset.symbol}</span>
                        </span>
                        <span className="tv-ranked-price">{liveQuotePrice(quote)}</span>
                        <span className="tv-pct-pill is-dn">{searchChangeText(change)}</span>
                      </div>
                    ))}
                    {liveCryptoLosers.length === 0 && <p className="tv-muted">Live crypto mover data is unavailable.</p>}
                  </div>
                  <a href="#crypto" className="tv-blue-link">See all coins with largest daily drop <ChevronRight size={15} /></a>
                </div>
              </div>

              <div className="tv-subsection">
                <SubHeading title="Crypto news" href="#top-stories" />
                <NewsGrid items={finnhubStories(homeFinnhubNews.crypto ?? [], 'crypto')} />
              </div>
            </section>

            {/* Futures and commodities */}
            <section id="futures" className="tv-section tv-section-major tv-futures-section">
              <SectionHeading title="Futures and commodities" href="#futures" />
              <SubHeading title="Trade ideas" href="#/ideas" />
              <div className="tv-idea-grid">
                {FUTURES_IDEAS.map((item) => (
                  <IdeaCard key={item.id} item={item} onOpen={setActiveIdea} theme={theme} />
                ))}
              </div>
              <a href="#/ideas" className="tv-blue-link tv-grid-more">
                See all futures ideas <ChevronRight size={15} />
              </a>

              <div className="tv-two-col tv-subsection">
                <CompactMiniGrid
                  title="Energy futures"
                  items={ENERGY_FUTURES}
                  linkLabel="See all energy futures"
                  href="#futures"
                  liveQuotes={homeQuotes}
                />
                <CompactMiniGrid
                  title="Metals futures"
                  items={METALS_FUTURES}
                  linkLabel="See all metals futures"
                  href="#futures"
                  liveQuotes={homeQuotes}
                />
              </div>

              <div className="tv-subsection">
                <SubHeading title="Futures news" href="#top-stories" />
                <NewsGrid items={finnhubStories(homeFinnhubNews.general ?? [], 'general')} />
              </div>
            </section>

            {/* Forex and currencies */}
            <section id="forex" className="tv-section tv-section-major tv-forex-section">
              <SectionHeading title="Forex and currencies" href="#forex" />
              <SubHeading title="Trade ideas" href="#/ideas" />
              <div className="tv-idea-grid">
                {FOREX_IDEAS.map((item) => (
                  <IdeaCard key={item.id} item={item} onOpen={setActiveIdea} theme={theme} />
                ))}
              </div>
              <a href="#/ideas" className="tv-blue-link tv-grid-more">
                See all forex ideas <ChevronRight size={15} />
              </a>

              <div className="tv-subsection">
                <SubHeading title="Forex performance" href="#forex" />
                <div className="tv-fx-scale" aria-hidden="true">
                  <span />
                  <div className="tv-fx-scale-ticks">
                    <span>−{fxMaxAbs.toFixed(1)}%</span>
                    <span>0%</span>
                    <span>+{fxMaxAbs.toFixed(1)}%</span>
                  </div>
                  <span />
                </div>
                <div className="tv-fx-chart">
                  {liveFxRows.map(({ row, quote, change }) => {
                    const val = change
                    const isPos = val != null && val >= 0
                    const widthPct = val == null ? 0 : Math.max(4, (Math.abs(val) / fxMaxAbs) * 100)
                    return (
                      <div key={row.pair} className="tv-fx-row">
                        <div className="tv-fx-pair">
                          <FlagCircle code={row.flag} size={20} />
                          <strong>{row.pair}</strong>
                        </div>
                        <div className="tv-fx-bars">
                          <div className="tv-fx-half left">
                            {val != null && !isPos && <i className="is-dn" style={{ width: `${widthPct}%` }} />}
                          </div>
                          <span className="tv-fx-axis" />
                          <div className="tv-fx-half right">
                            {val != null && isPos && <i className="is-up" style={{ width: `${widthPct}%` }} />}
                          </div>
                        </div>
                        <div className="tv-fx-quote">
                          <span>{liveQuotePrice(quote)}</span>
                          <b className={val == null ? 'muted' : isPos ? 'is-up' : 'is-dn'}>{searchChangeText(val)}</b>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <p className="tv-muted">Daily change from Yahoo Finance. Historical period comparisons are available in the FX Cross Rates page when connected.</p>
                <a href="#/forex-cross-rates" className="tv-blue-link">See all rates <ChevronRight size={15} /></a>
              </div>

              <div className="tv-subsection">
                <SubHeading title="Forex news" href="#top-stories" />
                <NewsGrid items={finnhubStories(homeFinnhubNews.forex ?? [], 'forex')} />
              </div>
            </section>

            {/* Economy */}
            <section id="economy" className="tv-section tv-section-major tv-economy-section">
              <SectionHeading title="Economy" href="#economy" />
              <SubHeading title="Global inflation map" href="#/inflation-map" />
              <WorldInflationMap theme={theme} />
              <a href="#/inflation-map" className="tv-blue-link tv-map-more">
                See global indicators <ChevronRight size={15} />
              </a>

              <div className="tv-subsection">
                <SubHeading title="Economic and market news" href="#top-stories" />
                <NewsGrid items={finnhubStories(homeFinnhubNews.general ?? [], 'general')} />
                <p className="tv-muted">Finnhub provides current headlines. Historical economic series are available in Calendar → Macro data; event forecasts are not included in the configured feeds.</p>
                <a href="#/calendar" className="tv-blue-link">Open macro data explorer <ChevronRight size={15} /></a>
              </div>
            </section>

            {/* Trading and brokers */}
            <section id="brokers" className="tv-section tv-section-major tv-brokers-section">
              <SectionHeading title="Trading and brokers" href="#/brokers" />
              <p className="tv-brokers-sub">
                Trade directly on Ultra Charts through our supported, fully-verified, and user-reviewed brokers.
              </p>
              <ScrollStrip className="tv-brokers-scroll" label="brokers">
                {BROKERS.slice(0, 8).map((b) => (
                  <article key={b.name} className={`tv-broker-card ${b.featured ? 'is-featured' : ''}`}>
                    {b.badge && <span className="tv-broker-badge">{b.badge}</span>}
                    <div className="tv-broker-top">
                      <span className="tv-broker-logo" style={{ background: b.logoBg }}>{b.monogram}</span>
                      <div>
                        <strong>{b.name}</strong>
                        <span>{b.tagline}</span>
                      </div>
                    </div>
                    <div className="tv-broker-actions">
                      <div className="tv-broker-rating">
                        <Star size={14} fill="currentColor" stroke="currentColor" />
                        <b>{b.rating}</b>
                        <span>• {b.ratingText ?? 'Excellent'}</span>
                        <i className="tv-broker-verified" aria-label="Verified rating by Valhalla">✓</i>
                      </div>
                      <button type="button" className="tv-dark-pill-btn" onClick={() => openAuth()}>
                        Open account <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </ScrollStrip>
              <a href="#/brokers" className="tv-blue-link tv-brokers-more">
                See all brokers <ChevronRight size={15} />
              </a>
            </section>
          </div>
        </div>
      </main>
      )}

      {page !== 'chart' && <SiteFooter key={page} variant={page === 'home' ? 'full' : 'compact'} onOpenPricing={openPricing} />}

      {/* Search Overlay (Ctrl+K) */}
      {searchOpen && (
        <div className="tv-search-overlay" onClick={closeSearch}>
          <div className="tv-search-topbar" onClick={(e) => e.stopPropagation()}>
            <form className="tv-search-field" role="search" onSubmit={(e) => e.preventDefault()}>
              <Search size={18} aria-hidden="true" />
              <input
                type="text"
                autoFocus
                name="market-search"
                aria-label="Search markets"
                autoComplete="off"
                spellCheck={false}
                placeholder="Symbol, ISIN, or CUSIP"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="tv-search-clear-btn"
                  onClick={() => setSearchQuery('')}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className="tv-search-close-btn"
                onClick={closeSearch}
                aria-label="Close search"
              >
                <X size={20} />
              </button>
            </form>
          </div>
          <div
            className="tv-search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tv-search-tabs" role="tablist" aria-label="Search type">
              {(['symbols', 'ideas', 'scripts'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={searchTab === tab}
                  className={`tv-search-tab ${searchTab === tab ? 'is-active' : ''}`}
                  onClick={() => setSearchTab(tab)}
                >
                  {tab === 'symbols' ? 'Symbols' : tab === 'ideas' ? 'Ideas' : 'Scripts'}
                </button>
              ))}
            </div>
            {searchTab === 'symbols' && (
              <div className="tv-search-chips" role="tablist" aria-label="Symbol categories">
                {SEARCH_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    role="tab"
                    aria-selected={searchCategory === chip.id}
                    className={`tv-search-chip ${searchCategory === chip.id ? 'is-active' : ''}`}
                    onClick={() => setSearchCategory(chip.id)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}
            <div className="tv-search-results">
              {searchTab === 'symbols' &&
                filteredSymbols.map((res) => (
                  <button
                    key={`${res.kind}-${res.symbol}`}
                    type="button"
                    className="tv-search-row"
                    onClick={() => {
                      if (MAJOR_INDICES.some((m) => m.code === res.symbol)) {
                        setSelectedIndexCode(res.symbol)
                      }
                      openInstrumentProfile(res.symbol)
                    }}
                  >
                    <MarketInstrumentLogo symbol={res.symbol} name={res.name} quoteType={res.kind} size="search" />
                    <span className="tv-search-row-main">
                      <span className="tv-search-row-title">{res.symbol}</span>
                      <span className="tv-search-row-meta">
                        <span className="tv-search-row-name">{res.name}</span>
                        <span className="tv-search-row-tag">{res.kind}</span>
                      </span>
                    </span>
                    <span className="tv-search-row-side">
                      <span className="tv-search-row-kind">{res.kind}</span>
                      <span className="tv-search-row-quote">
                        <span>{res.price}</span>
                        <span className={res.change === '—' ? undefined : res.positive ? 'is-up' : 'is-dn'}>{res.change}</span>
                      </span>
                    </span>
                  </button>
                ))}
              {searchTab === 'symbols' && searchQuery.trim() && navbarSearchStatus === 'loading' && (
                <p className="tv-search-empty">Searching Yahoo Finance…</p>
              )}
              {searchTab === 'symbols' && searchQuery.trim() && navbarSearchStatus === 'unavailable' && (
                <p className="tv-search-empty">Yahoo Finance search is unavailable right now. Try again in a moment.</p>
              )}
              {searchTab === 'symbols' && navbarSearchStatus === 'ready' && filteredSymbols.length === 0 && (
                <p className="tv-search-empty">No markets found for “{searchQuery}”.</p>
              )}
              {searchTab === 'ideas' &&
                filteredIdeas.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="tv-search-row"
                    onClick={() => {
                      setActiveIdea(item)
                      closeSearch()
                    }}
                  >
                    <span className="tv-search-row-logo is-text">{authorInitials(item.author)}</span>
                    <span className="tv-search-row-main">
                      <span className="tv-search-row-title">{item.title}</span>
                      <span className="tv-search-row-meta">
                        <span className="tv-search-row-name">by {item.author}</span>
                        <span className="tv-search-row-tag">{item.tickerLabel}</span>
                      </span>
                    </span>
                    <span className="tv-search-row-side">
                      <span className="tv-search-row-kind">{item.updated}</span>
                      <span className="tv-search-row-stats">
                        <span><MessageSquare size={13} /> {item.comments}</span>
                        <span><Rocket size={13} /> {item.boosts}</span>
                      </span>
                    </span>
                  </button>
                ))}
              {searchTab === 'ideas' && filteredIdeas.length === 0 && (
                <p className="tv-search-empty">No ideas found for “{searchQuery}”.</p>
              )}
              {searchTab === 'scripts' &&
                filteredScripts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="tv-search-row"
                    onClick={() => {
                      setActiveIdea(item)
                      closeSearch()
                    }}
                  >
                    <span className="tv-search-row-logo is-text">{authorInitials(item.author)}</span>
                    <span className="tv-search-row-main">
                      <span className="tv-search-row-title">{item.title}</span>
                      <span className="tv-search-row-meta">
                        <span className="tv-search-row-name">by {item.author}</span>
                        <span className="tv-search-row-tag">{item.tickerLabel}</span>
                      </span>
                    </span>
                    <span className="tv-search-row-side">
                      <span className="tv-search-row-kind">{item.updated}</span>
                      <span className="tv-search-row-stats">
                        <span><MessageSquare size={13} /> {item.comments}</span>
                        <span><Rocket size={13} /> {item.boosts}</span>
                      </span>
                    </span>
                  </button>
                ))}
              {searchTab === 'scripts' && filteredScripts.length === 0 && (
                <p className="tv-search-empty">No scripts found for “{searchQuery}”.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Idea Preview Modal */}
      {activeIdea && (
        <div className="tv-modal-backdrop" onClick={() => setActiveIdea(null)}>
          <div
            className="tv-modal tv-modal-idea"
            role="dialog"
            aria-modal="true"
            aria-label={activeIdea.title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tv-modal-idea-head">
              <div>
                <span className="tv-ticker-pill">{activeIdea.tickerLabel}</span>
                <h3>{activeIdea.title}</h3>
              </div>
              <button type="button" onClick={() => setActiveIdea(null)} aria-label="Close preview">
                <X size={18} />
              </button>
            </div>
            <ChartThumbnail item={activeIdea} large theme={theme} />
            <p className="tv-modal-idea-copy">{activeIdea.excerpt}</p>
            <div className="tv-modal-idea-foot">
              <div className="tv-idea-meta">
                <span className="tv-author-avatar" aria-hidden="true">
                  {authorInitials(activeIdea.author)}
                </span>
                <span>by <b>{activeIdea.author}</b></span>
                <span>·</span>
                <span>{activeIdea.updated}</span>
              </div>
              <div className="tv-modal-idea-actions">
                <span className="tv-idea-stats">
                  <span><MessageSquare size={14} /> {activeIdea.comments}</span>
                  <span><Rocket size={14} /> {activeIdea.boosts}</span>
                </span>
                <button
                  type="button"
                  className="tv-dark-pill-btn"
                  onClick={() => {
                    setActiveIdea(null)
                    openAuth()
                  }}
                >
                  Open full chart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Valhalla Subscription & Pricing Page */}
      {pricingOpen && (
        <PricingPage
          onBack={closePricing}
          onSelectPlan={handleSelectPlan}
          hasAccount={signupCompleted}
        />
      )}

      {/* Valhalla account access page */}
      {signupOpen && (
        <div className="tv-authpage" role="dialog" aria-modal="true" aria-labelledby="tv-auth-title">
          <aside className={`tv-authpage-visual ${authMotionPaused ? 'is-paused' : ''}`}>
            <AuthCinematicCanvas paused={authMotionPaused} />
            <div className="tv-authpage-visual-shade" aria-hidden="true" />
            <h2 className="tv-authpage-tagline">See clearly / Move first.</h2>
            <button
              type="button"
              className="tv-authpage-pause"
              aria-label={authMotionPaused ? 'Resume background animation' : 'Pause background animation'}
              aria-pressed={authMotionPaused}
              onClick={() => setAuthMotionPaused((paused) => !paused)}
            >
              {authMotionPaused ? <Play size={12} fill="currentColor" stroke="none" /> : <Pause size={12} fill="currentColor" stroke="none" />}
            </button>
          </aside>

          <main className="tv-authpage-main">
            <header className="tv-authpage-top">
              {authStep === 'email' ? (
                <button
                  type="button"
                  className="tv-authpage-icon is-back"
                  onClick={() => {
                    setAuthStep('methods')
                    setAuthFeedback('')
                  }}
                  aria-label={authMode === 'signup' ? 'Back to sign-up options' : 'Back to log-in options'}
                >
                  <ChevronLeft size={20} />
                </button>
              ) : (
                <span className="tv-authpage-icon-spacer" />
              )}
              <ValhallaLogo light />
              <button
                type="button"
                className="tv-authpage-icon is-close"
                onClick={closeAuth}
                aria-label="Close account access"
              >
                <X size={20} />
              </button>
            </header>

            <div className="tv-authpage-body">
              {authStep === 'methods' ? (
                <div className="tv-authpage-card">
                  <div className="tv-authpage-head">
                    {selectedPlanNote && (
                      <span className="tv-authpage-plan-pill">{selectedPlanNote}</span>
                    )}
                    <span className="tv-authpage-kicker">{authMode === 'signup' ? 'YOUR MARKET WORKSPACE' : 'ACCOUNT ACCESS'}</span>
                    <h3 id="tv-auth-title">{authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h3>
                    <p>
                      {authMode === 'signup'
                        ? 'Track global markets, ideas, and alerts in one workspace.'
                        : 'Pick up right where you left off.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="tv-authpage-primary"
                    onClick={() => setAuthFeedback('Google sign-in is not connected in this frontend demo.')}
                  >
                    <svg className="tv-authpage-google" viewBox="0 0 18 18" aria-hidden="true">
                      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92a8.78 8.78 0 0 0 2.68-6.62Z" />
                      <path fill="#34A853" d="M9 18a8.6 8.6 0 0 0 5.96-2.18l-2.92-2.26a5.4 5.4 0 0 1-8.06-2.84H.96v2.33A9 9 0 0 0 9 18Z" />
                      <path fill="#FBBC05" d="M3.98 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.02-2.33Z" />
                      <path fill="#EA4335" d="M9 3.58a4.86 4.86 0 0 1 3.44 1.35l2.58-2.59A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.95l3.02 2.33A5.4 5.4 0 0 1 9 3.58Z" />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  {!moreOptions ? (
                    <button
                      type="button"
                      className="tv-authpage-more"
                      aria-expanded={false}
                      onClick={() => setMoreOptions(true)}
                    >
                      <span>Show more options</span>
                      <ChevronDown size={15} className="tv-authpage-more-icon" />
                    </button>
                  ) : (
                    <div className="tv-authpage-social-grid" role="group" aria-label="More sign-in options">
                      <button
                        type="button"
                        className="tv-authpage-social-tile"
                        aria-label="Continue with Facebook"
                        title="Facebook"
                        onClick={() => setAuthFeedback('Facebook sign-in is not connected in this frontend demo.')}
                      >
                        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" fill="#1877F2" />
                          <path fill="#fff" d="M13.3 18.8v-6.1h2l.3-2.4h-2.3V8.8c0-.7.2-1.2 1.2-1.2h1.3V5.5c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.1-3.2 3.3v1.6H8.6v2.4h2.1v6.1h2.6z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="tv-authpage-social-tile"
                        aria-label="Continue with X"
                        title="X"
                        onClick={() => setAuthFeedback('X sign-in is not connected in this frontend demo.')}
                      >
                        <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                          <path fill="#f3f5f8" d="M18.244 2H21l-6.56 7.5L22 22h-6.18l-4.84-6.33L5.44 22H2.68l7.02-8.02L2 2h6.33l4.38 5.79L18.244 2zm-1.08 18h1.53L7.02 3.9H5.38L17.164 20z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="tv-authpage-social-tile"
                        aria-label="Continue with Yahoo!"
                        title="Yahoo!"
                        onClick={() => setAuthFeedback('Yahoo! sign-in is not connected in this frontend demo.')}
                      >
                        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                          <path fill="#9d5cff" d="M4.6 5.2h3.6l3.3 7.6 3.3-7.6h3.5L12.6 18.8H9.4l1.2-2.6L4.6 5.2zm12.8 9.2a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="tv-authpage-social-tile"
                        aria-label="Continue with Apple"
                        title="Apple"
                        onClick={() => setAuthFeedback('Apple sign-in is not connected in this frontend demo.')}
                      >
                        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                          <path fill="#f3f5f8" d="M16.37 12.6c0-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.6-2.98-1.62-1.26-.13-2.47.74-3.11.74-.65 0-1.64-.72-2.7-.7-1.38.02-2.66.8-3.37 2.04-1.45 2.51-.37 6.23 1.04 8.27.69 1 1.51 2.12 2.58 2.08 1.04-.04 1.43-.67 2.69-.67 1.25 0 1.61.67 2.7.65 1.12-.02 1.83-1.01 2.51-2.02.8-1.16 1.12-2.29 1.14-2.35-.03-.01-2.26-.87-2.26-3.32zM14.3 6.53c.57-.69.96-1.65.85-2.61-.82.03-1.82.55-2.41 1.24-.52.61-.98 1.59-.86 2.52.92.07 1.85-.46 2.42-1.15z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="tv-authpage-social-tile"
                        aria-label="Continue with LinkedIn"
                        title="LinkedIn"
                        onClick={() => setAuthFeedback('LinkedIn sign-in is not connected in this frontend demo.')}
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#0A66C2" />
                          <path fill="#fff" d="M7.5 10.1H5.1v7.4h2.4v-7.4zM6.3 6.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zm12.6 6.8c0-2.3-1.2-3.4-2.9-3.4-1.3 0-1.9.7-2.3 1.2v-1H11.3v7.4h2.4v-4.1c0-1.1.2-2.1 1.5-2.1s1.3 1.2 1.3 2.2v4h2.4v-4.2z" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <div className="tv-authpage-or"><span>or</span></div>

                  <button
                    type="button"
                    className="tv-authpage-outline tv-authpage-email-option"
                    onClick={() => {
                      setAuthStep('email')
                      setAuthFeedback('')
                    }}
                  >
                    <Mail size={16} />
                    <span>Continue with email</span>
                  </button>

                  {authFeedback && (
                    <p className="tv-authpage-feedback" role="status">
                      <Info size={14} aria-hidden="true" />
                      <span>{authFeedback}</span>
                    </p>
                  )}

                  <p className="tv-authpage-legal">
                    By continuing, you agree to our{' '}
                    <a href="#footer" onClick={handleAuthLegalLink}>Terms</a> and{' '}
                    <a href="#footer" onClick={handleAuthLegalLink}>Privacy Policy</a>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSignup} className="tv-authpage-card tv-authpage-form" noValidate>
                  <div className="tv-authpage-head">
                    {selectedPlanNote && (
                      <span className="tv-authpage-plan-pill">{selectedPlanNote}</span>
                    )}
                    <span className="tv-authpage-kicker">{authMode === 'signup' ? 'YOUR MARKET WORKSPACE' : 'ACCOUNT ACCESS'}</span>
                    <h3 id="tv-auth-title">{authMode === 'signup' ? 'Sign up with email' : 'Log in with email'}</h3>
                    <p>
                      {authMode === 'signup'
                        ? 'Enter your email and choose a secure password.'
                        : 'Enter your email and password to continue.'}
                    </p>
                  </div>

                  <label htmlFor="tv-auth-email">Email</label>
                  <div className="tv-authpage-field">
                    <Mail size={16} className="tv-authpage-field-icon" aria-hidden="true" />
                    <input
                      id="tv-auth-email"
                      type="email"
                      required
                      autoFocus
                      name="email"
                      maxLength={254}
                      autoComplete="email"
                      spellCheck={false}
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setAuthFeedback('')
                      }}
                    />
                  </div>

                  <div className="tv-authpage-label-row">
                    <label htmlFor="tv-auth-password">Password</label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setAuthFeedback('Password reset is not connected in this frontend demo.')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="tv-authpage-field">
                    <Lock size={16} className="tv-authpage-field-icon" aria-hidden="true" />
                    <input
                      id="tv-auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={authMode === 'signup' ? 12 : 8}
                      name="password"
                      autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                      aria-describedby={authMode === 'signup' ? 'tv-auth-pw-desc' : undefined}
                      placeholder={authMode === 'signup' ? 'Create a strong password' : 'Enter your password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        setAuthFeedback('')
                      }}
                    />
                    <button
                      type="button"
                      className="tv-authpage-eye"
                      role="switch"
                      aria-checked={showPassword}
                      title={showPassword ? 'Hide password' : 'Show password'}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((shown) => !shown)}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {authMode === 'signup' && (
                    <>
                      <div className="tv-authpage-strength-wrap">
                        <div className="tv-authpage-strength" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <i
                              key={lvl}
                              className={passwordStrength >= lvl ? `is-on is-s${passwordStrength}` : ''}
                            />
                          ))}
                        </div>
                        {password && (
                          <span className={`tv-authpage-strength-label is-s${passwordStrength}`}>
                            {passwordStrengthLabel}
                          </span>
                        )}
                      </div>
                      <ul id="tv-auth-pw-desc" className="tv-authpage-reqs">
                        <li className={pwHasLength ? 'is-met' : ''}>
                          <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                          <span>12+ characters</span>
                        </li>
                        <li className={pwHasLetter ? 'is-met' : ''}>
                          <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                          <span>One letter</span>
                        </li>
                        <li className={pwHasNumber ? 'is-met' : ''}>
                          <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                          <span>One number</span>
                        </li>
                      </ul>
                    </>
                  )}

                  <button type="submit" className="tv-authpage-submit">
                    <span>{authMode === 'signup' ? 'Create account' : 'Log in'}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <p className="tv-authpage-legal">
                    By continuing, you agree to our{' '}
                    <a href="#footer" onClick={handleAuthLegalLink}>Terms</a> and{' '}
                    <a href="#footer" onClick={handleAuthLegalLink}>Privacy Policy</a>.
                  </p>
                  {authFeedback && (
                    <p className="tv-authpage-feedback" role="status">
                      <Info size={14} aria-hidden="true" />
                      <span>{authFeedback}</span>
                    </p>
                  )}
                </form>
              )}
            </div>

            <AccountActions mode={authMode} onToggle={() => {
              setAuthMode((mode) => (mode === 'signup' ? 'login' : 'signup'))
              setAuthStep('methods')
              setMoreOptions(false)
              setAuthFeedback('')
              setPassword('')
            }} />
          </main>
        </div>
      )}
    </div>
  )
}
