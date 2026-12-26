import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Code2,
  Crosshair,
  Database,
  Download,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Info,
  Landmark,
  Layers,
  LineChart,
  Lock,
  LogIn,
  Magnet,
  Mail,
  Maximize2,
  Menu,
  MessageSquare,
  Monitor,
  Newspaper,
  Pause,
  PenTool,
  Play,
  Plus,
  Redo2,
  Rocket,
  RotateCcw,
  Ruler,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Telescope,
  TrendingUp,
  Trophy,
  Type,
  Undo2,
  UserRound,
  Users,
  X,
  ZoomIn,
  type LucideIcon,
} from 'lucide-react'
import heroEarthImg from './assets/hero-earth.jpg'
import footerRocketImg from './assets/footer-rocket.jpg'
import {
  BOND_BARS,
  BROKERS,
  COMMUNITY_IDEAS,
  CRYPTO_CAP_SERIES,
  CRYPTO_GAINERS,
  CRYPTO_IDEAS,
  CRYPTO_LOSERS,
  CRYPTO_NEWS,
  CRYPTO_TRENDS,
  DXY_SERIES,
  EARNINGS_CALENDAR,
  ECONOMIC_CALENDAR,
  ENERGY_FUTURES,
  FEATURED_IPOS,
  FOOTER_COLUMNS,
  FOREX_IDEAS,
  FOREX_NEWS,
  FUTURES_IDEAS,
  FUTURES_NEWS,
  FX_CROSS_ROWS,
  HIGHEST_VOLUME_STOCKS,
  INDICATORS_AND_STRATEGIES,
  MAJOR_INDICES,
  METALS_FUTURES,
  MOST_VOLATILE_STOCKS,
  SNAPSHOT_COL1_ROWS,
  STOCK_GAINERS,
  STOCK_LOSERS,
  STOCK_NEWS,
  TOP_STORIES,
  US_STOCK_IDEAS,
  US_STOCK_TRENDS,
  YIELD_CURVE_POINTS,
  type ChartCardItem,
  type CompactAsset,
  type FxTimeframe,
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
import { IdeaCard, authorInitials } from './components/IdeaCard'
import { IdeasPage } from './pages/IdeasPage'
import { BrokersPage } from './pages/BrokersPage'
import { ChartPage } from './pages/ChartPage'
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
import type { BillingCycle, PlanId } from './data/pricingData'

const FX_TIMEFRAMES: FxTimeframe[] = ['1D', '1W', '1M', '3M', '6M', 'YTD', '1Y']
const SNAPSHOT_FUTURES = [ENERGY_FUTURES[0], ENERGY_FUTURES[1], METALS_FUTURES[0], METALS_FUTURES[2]]

type NavMenuLink = {
  label: string
  description?: string
  href: string
  icon: LucideIcon
}

type NavMenuSection = {
  title?: string
  links: NavMenuLink[]
}

const NAV_ITEMS: { id: string; label: string; href: string; sections: NavMenuSection[] }[] = [
  {
    id: 'products',
    label: 'Products',
    href: '#/chart',
    sections: [
      {
        links: [
          {
            label: 'Supercharts',
            description: 'The one terminal to rule them all',
            href: '#/chart',
            icon: BarChart3,
          },
        ],
      },
      {
        title: 'Individual tools',
        links: [
          { label: 'Screeners', href: '#/screener', icon: SlidersHorizontal },
          { label: 'Heatmaps', href: '#/heatmap', icon: Layers },
          { label: 'Calendars', href: '#/calendar', icon: CalendarDays },
          { label: 'News Flow', href: '#/news', icon: Newspaper },
          { label: 'Yield Curves', href: '#/yield-curves', icon: LineChart },
          { label: 'Forex Cross Rates', href: '#/forex-cross-rates', icon: TrendingUp },
          { label: 'Options', href: '#/options', icon: Activity },
          { label: 'Macro Maps', href: '#/inflation-map', icon: Globe },
        ],
      },
      {
        title: 'About',
        links: [
          { label: 'Pricing', href: '#pricing', icon: CircleDollarSign },
          { label: 'Features', href: '#/features', icon: Sparkles },
          { label: "What's new", href: '#/whats-new', icon: Rocket },
          { label: 'Market data', href: '#/data-coverage', icon: Database },
        ],
      },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    href: '#/ideas',
    sections: [
      {
        links: [
          {
            label: 'The Leap',
            description: 'Compete for real-money prizes',
            href: '#/the-leap',
            icon: Trophy,
          },
          {
            label: 'Indicator marketplace',
            description: 'Get scripts by verified authors',
            href: '#/marketplace',
            icon: Store,
          },
        ],
      },
      {
        title: 'Created by traders',
        links: [
          { label: 'Trading ideas', href: '#/ideas', icon: MessageSquare },
          { label: 'Indicators and strategies', href: '#/scripts', icon: Code2 },
        ],
      },
      {
        title: 'About',
        links: [
          { label: 'Power of community', href: '#/social-network', icon: Users },
        ],
      },
    ],
  },
  {
    id: 'markets',
    label: 'Markets',
    href: '#/markets',
    sections: [
      {
        links: [
          { label: 'Entire world', href: '#/markets', icon: Globe },
        ],
      },
      {
        title: 'Assets',
        links: [
          { label: 'Indices', href: '#/markets/indices', icon: LineChart },
          { label: 'Stocks', href: '#/markets/stocks', icon: BarChart3 },
          { label: 'Crypto', href: '#/markets/crypto', icon: CircleDollarSign },
          { label: 'Futures', href: '#/markets/futures', icon: Layers },
          { label: 'Forex', href: '#/markets/forex', icon: TrendingUp },
          { label: 'Fixed income', href: '#/markets/bonds', icon: Landmark },
          { label: 'ETFs', href: '#/markets/etfs', icon: Briefcase },
          { label: 'Economy', href: '#/markets/economy', icon: Globe },
        ],
      },
    ],
  },
  {
    id: 'brokers',
    label: 'Brokers',
    href: '#/brokers',
    sections: [
      {
        links: [
          { label: 'Top brokers', href: '#/brokers', icon: Star },
          { label: 'Compare brokers', href: '#/brokers-compare', icon: Scale },
          { label: 'Awarded brokers', href: '#/broker-awards', icon: Trophy },
        ],
      },
      {
        title: 'About',
        links: [
          { label: 'Trading space', href: '#/trading', icon: ShieldCheck },
        ],
      },
    ],
  },
  {
    id: 'more',
    label: 'More',
    href: '#/knowledge-base',
    sections: [
      {
        links: [
          { label: 'Knowledge base', href: '#/knowledge-base', icon: BookOpen },
          { label: 'Downloads', href: '#/desktop', icon: Download },
          { label: 'For business', href: '#/business', icon: Monitor },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'About', href: '#/about', icon: Info },
          { label: '#Valhalla', href: '#/wall-of-love', icon: Heart },
          { label: 'Space mission', href: '#/space-mission', icon: Rocket },
          { label: 'Careers', href: '#/careers', icon: Briefcase },
          { label: 'Media kit', href: '#/media-kit', icon: Sparkles },
          { label: 'Accessibility statement', href: '#/accessibility', icon: ShieldCheck },
        ],
      },
    ],
  },
]

const SECTION_LINKS = [
  { id: 'stocks', label: 'US stocks' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'economy', label: 'Economy' },
  { id: 'brokers', label: 'Brokers' },
]

const FOOTER_ROUTES: Record<string, string> = {
  'Ultra Charts': '#/chart',
  'Stock screener': '#/screener',
  Stocks: '#/screener',
  ETFs: '#/markets',
  Bonds: '#/yield-curves',
  'Stock heatmap': '#/heatmap',
  'News Flow': '#/news',
  Portfolios: '#/portfolios',
  'Yield Curves': '#/yield-curves',
  Options: '#/options',
  'Macro Maps': '#/inflation-map',
  Desktop: '#/desktop',
  Mobile: '#/desktop',
  Features: '#/features',
  Pricing: '#pricing',
  'Market data': '#/data-coverage',
  Overview: '#/trading',
  Economic: '#/calendar',
  Earnings: '#/calendar',
  Dividends: '#/calendar',
  IPOs: '#/calendar',
  Brokers: '#/brokers',
  'Brokers comparison': '#/brokers-compare',
  'The Leap': '#/the-leap',
  'Who we are': '#/about',
  'Space mission': '#/space-mission',
  Blog: '#/whats-new',
  Careers: '#/careers',
  'Media kit': '#/media-kit',
  'Accessibility Statement': '#/accessibility',
  'Social network': '#/social-network',
  'Wall of Love': '#/wall-of-love',
  'Indicators & strategies': '#/scripts',
  Marketplace: '#/marketplace',
  'Editors’ picks': '#/ideas',
  Trading: '#/ideas',
  'Help Center': '#/knowledge-base',
  Widgets: '#/business',
  'Charting libraries': '#/business',
  'Lightweight Charts™': '#/business',
  'Advanced Charts': '#/business',
  'Trading Platform': '#/business',
}

const SEARCH_CHIPS: { id: string; label: string; kinds?: string[] }[] = [
  { id: 'all', label: 'All' },
  { id: 'stocks', label: 'Stocks', kinds: ['Stock'] },
  { id: 'funds', label: 'Funds', kinds: [] },
  { id: 'futures', label: 'Futures', kinds: ['Futures', 'Metals'] },
  { id: 'forex', label: 'Forex', kinds: ['Forex'] },
  { id: 'crypto', label: 'Crypto', kinds: ['Crypto'] },
  { id: 'indices', label: 'Indices', kinds: ['Index'] },
  { id: 'bonds', label: 'Bonds', kinds: [] },
  { id: 'economy', label: 'Economy', kinds: [] },
  { id: 'options', label: 'Options', kinds: [] },
]

const LANGUAGES: { code: string; label: string }[] = [
  { code: 'EN', label: 'English' },
  { code: 'EN', label: 'English (India)' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'FR', label: 'Français' },
  { code: 'ES', label: 'Español' },
  { code: 'IT', label: 'Italiano' },
  { code: 'PL', label: 'Polski' },
  { code: 'TR', label: 'Türkçe' },
  { code: 'RU', label: 'Русский' },
  { code: 'PT', label: 'Português' },
  { code: 'ID', label: 'Bahasa Indonesia' },
  { code: 'MS', label: 'Bahasa Melayu' },
  { code: 'TH', label: 'ภาษาไทย' },
  { code: 'VI', label: 'Tiếng Việt' },
  { code: 'JA', label: '日本語' },
  { code: 'KO', label: '한국어' },
  { code: 'ZH', label: '简体中文' },
  { code: 'ZH', label: '繁體中文' },
  { code: 'AR', label: 'العربية' },
]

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

function ValhallaLogo({ light = true, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <a
      className={`tv-brand ${light ? 'is-light' : 'is-dark'}`}
      href="#top"
      aria-label="Valhalla home"
      onClick={onClick ? (e) => { e.preventDefault(); onClick() } : undefined}
    >
      <span>VALHALLA</span>
    </a>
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

function SocialIcons() {
  const icons = [
    {
      label: 'X',
      path: <path d="M18.244 2H21l-6.56 7.5L22 22h-6.18l-4.84-6.33L5.44 22H2.68l7.02-8.02L2 2h6.33l4.38 5.79L18.244 2zm-1.08 18h1.53L7.02 3.9H5.38L17.164 20z" fill="currentColor" />,
    },
    {
      label: 'YouTube',
      path: <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.9 28.9 0 0 0 2 12a28.9 28.9 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.9 28.9 0 0 0 22 12a28.9 28.9 0 0 0-.42-4.81zM10 15.1V8.9l5.2 3.1L10 15.1z" fill="currentColor" />,
    },
    {
      label: 'Instagram',
      path: (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
        </>
      ),
    },
    {
      label: 'LinkedIn',
      path: <path d="M6.5 9.5H3.8V20h2.7V9.5zM5.15 4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3zM20.2 13.7c0-3-1.6-4.4-3.75-4.4a3.22 3.22 0 0 0-2.95 1.62V9.5h-2.7V20h2.7v-5.65c0-1.48.72-2.45 2.02-2.45 1.2 0 1.98.82 1.98 2.45V20h2.7v-6.3z" fill="currentColor" />,
    },
    {
      label: 'Telegram',
      path: <path d="M21.4 4.6 3.1 11.7c-.8.3-.8 1.5 0 1.7l4.6 1.5 1.8 5.4c.2.7 1.1.9 1.6.4l2.7-2.6 4.7 3.4c.6.4 1.5.1 1.7-.7l2.9-14.6c.2-.9-.7-1.9-1.7-1.6zM9.2 14.3l8.6-5.4-6.9 6.6-.4 3-1.3-4.2z" fill="currentColor" />,
    },
  ]
  return (
    <div className="tv-social-row" aria-label="Social links">
      {icons.map((ic) => (
        <a key={ic.label} href="#footer" aria-label={ic.label}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            {ic.path}
          </svg>
        </a>
      ))}
    </div>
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
              <a href="#top-stories">{n.headline}</a>
            </Heading>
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
}: {
  title: string
  items: CompactAsset[]
  linkLabel: string
  href: string
}) {
  return (
    <div className="tv-list-block">
      <SubHeading title={title} href={href} />
      <div className="tv-mini-pair-grid">
        {items.map((item) => (
          <a key={item.symbol} href={href} className="tv-mini-asset-row">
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
              <strong>{item.price} {item.unit && <small className="tv-quote-unit">{item.unit}</small>}</strong>
              <span className={item.positive ? 'is-up' : 'is-dn'}>{item.change}</span>
            </span>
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
}: {
  items: CompactAsset[]
  showSparkline?: boolean
  label: string
  theme: 'dark' | 'light'
}) {
  return (
    <ScrollStrip className="tv-trend-strip" label={label}>
      {items.map((item) => (
        <a key={item.symbol} href="#market-summary" className="tv-trend-card">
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
                <Sparkline values={item.sparkline} positive={item.positive} theme={theme} />
              )}
            </div>
            <span className="tv-trend-name">{item.name}</span>
            <div className="tv-trend-price">
              <b>{item.price}</b>
              <span className={item.positive ? 'is-up' : 'is-dn'}>{item.change}</span>
            </div>
          </div>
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
  'ideas', 'brokers', 'chart', 'news', 'calendar', 'knowledge-base',
  'screener', 'heatmap', 'inflation-map', 'yield-curves', 'forex-cross-rates',
  'portfolios', 'options', 'features', 'whats-new', 'data-coverage',
  'the-leap', 'scripts', 'marketplace', 'social-network', 'wall-of-love',
  'markets', 'markets/indices', 'markets/stocks', 'markets/crypto', 'markets/futures',
  'markets/forex', 'markets/bonds', 'markets/etfs', 'markets/economy',
  'brokers-compare', 'broker-awards', 'trading',
  'desktop', 'business', 'about', 'space-mission', 'careers', 'media-kit', 'accessibility',
]

function pageFromHash(hash: string): PageId {
  const clean = hash.replace(/^#\//, '')
  if (PAGE_IDS.includes(clean as PageId)) return clean as PageId
  return 'home'
}

export default function App() {
  const [page, setPage] = useState<PageId>(() => pageFromHash(window.location.hash))
  const [selectedIndexCode, setSelectedIndexCode] = useState<string>('SPX')
  const [ideaTab, setIdeaTab] = useState<'editors' | 'popular'>('editors')
  const [indicatorTab, setIndicatorTab] = useState<'editors' | 'popular'>('editors')
  const [moversSession, setMoversSession] = useState<'regular' | 'extended'>('regular')
  const [fxTf, setFxTf] = useState<FxTimeframe>('1Y')
  const [menuOpen, setMenuOpen] = useState(false)
  const [openNav, setOpenNav] = useState<string | null>(null)
  const [openUtility, setOpenUtility] = useState<'lang' | 'account' | null>(null)
  const [language, setLanguage] = useState(LANGUAGES[0])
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
    const syncHash = () => {
      const hash = window.location.hash
      if (hash === '#pricing') {
        setPricingOpen(true)
        window.scrollTo({ top: 0 })
        return
      }
      setPricingOpen(false)
      setPage(pageFromHash(hash))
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
    const q = searchQuery.trim().toLowerCase()
    let items = searchCatalog.filter(
      (item) =>
        !q ||
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
    )
    const chip = SEARCH_CHIPS.find((c) => c.id === searchCategory)
    if (chip?.kinds) items = items.filter((item) => chip.kinds!.includes(item.kind))
    return q ? items : items.slice(0, 12)
  }, [searchQuery, searchCatalog, searchCategory])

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

  const fxMaxAbs = useMemo(
    () => Math.max(...FX_CROSS_ROWS.map((r) => Math.abs(r.changes[fxTf])), 1),
    [fxTf]
  )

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

  function navigateHash(hash: string) {
    if (hash === '#pricing') {
      openPricing()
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
      <header className={`tv-header ${scrolled ? 'is-scrolled' : ''} ${pricingOpen ? 'is-pricing-open' : ''} ${page !== 'home' ? 'is-subpage' : ''}`}>
        <div className="tv-header-inner">
          <ValhallaLogo light onClick={pricingOpen ? closePricing : undefined} />

          <button
            type="button"
            className="tv-search-pill"
            onClick={openSearchModal}
            aria-label="Search markets (Ctrl+K)"
          >
            <Search size={15} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>

          <nav ref={navRef} className={`tv-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
            <ul className="tv-nav-list">
              {NAV_ITEMS.map((item) => {
                const isOpen = openNav === item.id
                return (
                  <li
                    key={item.id}
                    className={`tv-nav-item ${isOpen ? 'is-open' : ''}`}
                    onMouseEnter={() => handleNavHover(item.id)}
                    onMouseLeave={() => handleNavHover(null)}
                  >
                    <a
                      href={item.href}
                      aria-haspopup="true"
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        e.preventDefault()
                        if (pricingOpen) closePricing()
                        toggleNavItem(item.id)
                      }}
                    >
                      {item.label}
                      <span
                        className="tv-nav-chevron"
                        role="button"
                        tabIndex={0}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        aria-label={`${item.label} menu`}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleNavItem(item.id)
                        }}
                        onKeyDown={(e) => handleChevronKeyDown(e, item.id)}
                      >
                        <ChevronDown size={15} aria-hidden="true" />
                      </span>
                    </a>
                    <div className="tv-nav-menu" role="menu" aria-label={`${item.label} menu`}>
                      {item.sections.map((section, sectionIndex) => (
                        <div className="tv-nav-menu-group" key={section.title ?? `group-${sectionIndex}`}>
                          {section.title && (
                            <div className="tv-nav-menu-title">{section.title}</div>
                          )}
                          {section.links.map((link) => {
                            const Icon = link.icon
                            return (
                              <div className="tv-nav-menu-row" key={link.label}>
                                <a
                                  className="tv-nav-menu-item"
                                  href={link.href}
                                  role="menuitem"
                                  onClick={(e) => {
                                    if (link.href === '#pricing') {
                                      e.preventDefault()
                                      openPricing()
                                      return
                                    }
                                    closeNav()
                                    if (pricingOpen) closePricing()
                                  }}
                                >
                                  <span className="tv-nav-menu-item-icon" aria-hidden="true">
                                    <Icon size={24} strokeWidth={1.6} />
                                  </span>
                                  <span className="tv-nav-menu-item-info">
                                    <span className="tv-nav-menu-item-label">{link.label}</span>
                                    {link.description && (
                                      <span className="tv-nav-menu-item-desc">{link.description}</span>
                                    )}
                                  </span>
                                </a>
                              </div>
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="tv-header-actions" ref={utilitiesRef}>
            <div className="tv-lang-wrap">
              <button
                type="button"
                className={`tv-icon-btn tv-locale ${openUtility === 'lang' ? 'is-open' : ''}`}
                aria-label={`Language: ${language.label}`}
                aria-haspopup="true"
                aria-expanded={openUtility === 'lang'}
                onClick={() => toggleUtility('lang')}
              >
                <Globe size={16} />
                <span>{language.code}</span>
              </button>
              <div
                className={`tv-popover tv-lang-menu ${openUtility === 'lang' ? 'is-open' : ''}`}
                role="menu"
                aria-label="Language menu"
              >
                {LANGUAGES.map((lang) => {
                  const selected = lang.label === language.label
                  return (
                    <button
                      key={lang.label}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      className={`tv-lang-item ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setLanguage(lang)
                        setOpenUtility(null)
                      }}
                    >
                      {lang.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="tv-account-wrap">
              <button
                type="button"
                className={`tv-icon-btn ${openUtility === 'account' ? 'is-open' : ''}`}
                onClick={() => toggleUtility('account')}
                aria-label="Account"
                aria-haspopup="true"
                aria-expanded={openUtility === 'account'}
              >
                <UserRound size={18} />
              </button>
              <div
                className={`tv-popover tv-account-menu ${openUtility === 'account' ? 'is-open' : ''}`}
                role="menu"
                aria-label="Account menu"
              >
                <div className="tv-account-content">
                  <button
                    type="button"
                    role="menuitem"
                    className="tv-account-item is-accent"
                    onClick={() => {
                      openAuth('login')
                    }}
                  >
                    <span className="tv-account-icon" aria-hidden="true">
                      <LogIn size={18} />
                    </span>
                    <span>Log in</span>
                  </button>
                  <div className="tv-account-sep" role="separator" aria-hidden="true" />
                  <button
                    type="button"
                    role="menuitem"
                    className="tv-account-item"
                    onClick={openPricing}
                  >
                    Pricing &amp; plans
                  </button>
                  <a href="#/knowledge-base" role="menuitem" className="tv-account-item" onClick={closeNav}>
                    Help
                  </a>
                  <a href="#/whats-new" role="menuitem" className="tv-account-item" onClick={closeNav}>
                    What&apos;s new
                  </a>
                  <div className="tv-account-sep" role="separator" aria-hidden="true" />
                  <div
                    role="menuitemcheckbox"
                    aria-checked="true"
                    aria-disabled="true"
                    className="tv-account-item tv-account-theme"
                  >
                    <span>Dark theme</span>
                    <span className="tv-switch is-checked" aria-hidden="true">
                      <span className="tv-switch-thumb" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="tv-header-cta"
              onClick={handleHeaderGetStarted}
            >
              Get started
            </button>
            <button
              type="button"
              className="tv-mobile-toggle"
              onClick={() => {
                setMenuOpen(!menuOpen)
                setOpenNav(null)
                setOpenUtility(null)
              }}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-haspopup="true"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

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
          onNavigateHome={() => navigateToPage('home')}
          onOpenAuth={() => openAuth()}
          onOpenPricing={() => openPricing()}
        />
      )}
      {page === 'news' && <NewsPage />}
      {page === 'calendar' && <CalendarPage />}
      {page === 'knowledge-base' && <KbPage />}
      {page === 'screener' && (
        <ScreenerPage
          onOpenHeatmap={() => navigateToPage('heatmap')}
          onOpenChart={() => navigateToPage('chart')}
        />
      )}
      {page === 'heatmap' && (
        <HeatmapPage
          onOpenScreener={() => navigateToPage('screener')}
          onOpenChart={() => navigateToPage('chart')}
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
      {page === 'markets' && <MarketsPage initialSection="indices" onNavigate={navigateHash} />}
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

        {/* Rounded-Top Pure White Market Board */}
        <div className="tv-sheet">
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
                          <span className="tv-summary-price">{selectedIndex.price}</span>
                          <span className="tv-summary-curr">{selectedIndex.currency}</span>
                          <span className={`tv-summary-delta ${selectedIndex.positive ? 'is-up' : 'is-dn'}`}>
                            {selectedIndex.change}
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>

                  <MainSummaryChart
                    values={selectedIndex.series['1D']}
                    times={selectedIndex.times['1D']}
                    positive={selectedIndex.positive}
                    code={selectedIndex.code}
                    theme={theme}
                  />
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
                          <strong>{item.price} <small className="tv-quote-unit">{item.currency}</small></strong>
                          <span className={item.positive ? 'is-up' : 'is-dn'}>{item.change}</span>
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
              <NewsGrid items={TOP_STORIES} headingTag="h3" />
            </section>

            {/* US stocks */}
            <section id="stocks" className="tv-section tv-section-major tv-stocks-section">
              <SectionHeading
                title="US stocks"
                href="#stocks"
                prefix={<FlagCircle code="US" size={28} />}
              />

              <h3 className="tv-sub-title tv-sub-title-static">Community trends</h3>
              <TrendCarousel items={US_STOCK_TRENDS} showSparkline label="US stock trends" theme={theme} />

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
                  items={HIGHEST_VOLUME_STOCKS}
                  linkLabel="See all most actively traded stocks"
                  href="#stocks"
                />
                <CompactMiniGrid
                  title="Most volatile stocks"
                  items={MOST_VOLATILE_STOCKS}
                  linkLabel="See all stocks with biggest price changes"
                  href="#stocks"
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
                      {STOCK_GAINERS.map((s) => (
                        <div key={s.symbol} className="tv-ranked-row">
                          <span className="tv-circle-icon" style={{ background: s.badgeBg }}>{s.badge}</span>
                          <span className="tv-asset-info">
                            <strong>{s.name}</strong>
                            <span className="tv-ticker-pill">{s.symbol}</span>
                          </span>
                          <span className="tv-ranked-price">{s.price}</span>
                          <span className="tv-pct-pill is-up">{s.change}</span>
                        </div>
                      ))}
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
                      {STOCK_LOSERS.map((s) => (
                        <div key={s.symbol} className="tv-ranked-row">
                          <span className="tv-circle-icon" style={{ background: s.badgeBg }}>{s.badge}</span>
                          <span className="tv-asset-info">
                            <strong>{s.name}</strong>
                            <span className="tv-ticker-pill">{s.symbol}</span>
                          </span>
                          <span className="tv-ranked-price">{s.price}</span>
                          <span className="tv-pct-pill is-dn">{s.change}</span>
                        </div>
                      ))}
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
                  <SubHeading title="Earnings Calendar" href="#economy" />
                  <table className="tv-earnings-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th className="num">Actual</th>
                        <th className="num">Estimate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {EARNINGS_CALENDAR.map((row) => {
                        const [month, day] = row.date.split(' ')
                        return (
                          <tr key={row.symbol}>
                            <td>
                              <div className="tv-earn-cell">
                                <span className="tv-earn-date"><em>{month}</em><strong>{day}</strong></span>
                                <span className="tv-circle-icon sm" style={{ background: row.badgeBg }}>
                                  {row.symbol.slice(0, 1)}
                                </span>
                                <div>
                                  <strong>{row.name}</strong>
                                  <span className="tv-ticker-pill">{row.symbol}</span>
                                </div>
                              </div>
                            </td>
                            <td className={`num ${row.epsAct !== '—' ? 'is-up' : 'muted'}`}>{row.epsAct}</td>
                            <td className="num muted">{row.epsEst}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  <a href="#economy" className="tv-blue-link">See all events <ChevronRight size={15} /></a>
                </div>

                <div className="tv-list-block">
                  <SubHeading title="IPO Calendar" href="#stocks" />
                  <div className="tv-ipo-empty">
                    <Telescope size={42} strokeWidth={1.35} />
                    <strong>No upcoming IPOs in USA</strong>
                    <p>There are no IPOs planned in the next 30 days.</p>
                    <button type="button" className="tv-dark-pill-btn" onClick={() => openAuth()}>
                      See IPOs worldwide
                    </button>
                  </div>
                </div>
              </div>

              <div className="tv-subsection">
                <SubHeading title="US stocks news" href="#top-stories" />
                <NewsGrid items={STOCK_NEWS} />
              </div>
            </section>

            {/* Crypto */}
            <section id="crypto" className="tv-section tv-section-major tv-crypto-section">
              <SectionHeading title="Crypto" href="#crypto" />
              <h3 className="tv-sub-title tv-sub-title-static">Community trends</h3>
              <TrendCarousel items={CRYPTO_TRENDS} label="crypto trends" theme={theme} />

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
                    {CRYPTO_GAINERS.map((coin) => (
                      <div key={coin.symbol} className="tv-ranked-row">
                        <span className="tv-circle-icon" style={{ background: coin.badgeBg }}>{coin.badge}</span>
                        <span className="tv-asset-info">
                          <strong>{coin.name}</strong>
                          <span className="tv-ticker-pill">{coin.symbol}</span>
                        </span>
                        <span className="tv-ranked-price">{coin.price}</span>
                        <span className="tv-pct-pill is-up">{coin.change}</span>
                      </div>
                    ))}
                  </div>
                  <a href="#crypto" className="tv-blue-link">See all coins with largest daily growth <ChevronRight size={15} /></a>
                </div>

                <div className="tv-list-block">
                  <SubHeading title="Crypto losers" href="#crypto" />
                  <div className="tv-ranked-list">
                    {CRYPTO_LOSERS.map((coin) => (
                      <div key={coin.symbol} className="tv-ranked-row">
                        <span className="tv-circle-icon" style={{ background: coin.badgeBg }}>{coin.badge}</span>
                        <span className="tv-asset-info">
                          <strong>{coin.name}</strong>
                          <span className="tv-ticker-pill">{coin.symbol}</span>
                        </span>
                        <span className="tv-ranked-price">{coin.price}</span>
                        <span className="tv-pct-pill is-dn">{coin.change}</span>
                      </div>
                    ))}
                  </div>
                  <a href="#crypto" className="tv-blue-link">See all coins with largest daily drop <ChevronRight size={15} /></a>
                </div>
              </div>

              <div className="tv-subsection">
                <SubHeading title="Crypto news" href="#top-stories" />
                <NewsGrid items={CRYPTO_NEWS} />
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
                />
                <CompactMiniGrid
                  title="Metals futures"
                  items={METALS_FUTURES}
                  linkLabel="See all metals futures"
                  href="#futures"
                />
              </div>

              <div className="tv-subsection">
                <SubHeading title="Futures news" href="#top-stories" />
                <NewsGrid items={FUTURES_NEWS} />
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
                  {FX_CROSS_ROWS.map((row) => {
                    const val = row.changes[fxTf]
                    const isPos = val >= 0
                    const widthPct = Math.max(4, (Math.abs(val) / fxMaxAbs) * 100)
                    return (
                      <div key={row.pair} className="tv-fx-row">
                        <div className="tv-fx-pair">
                          <FlagCircle code={row.flag} size={20} />
                          <strong>{row.pair}</strong>
                        </div>
                        <div className="tv-fx-bars">
                          <div className="tv-fx-half left">
                            {!isPos && <i className="is-dn" style={{ width: `${widthPct}%` }} />}
                          </div>
                          <span className="tv-fx-axis" />
                          <div className="tv-fx-half right">
                            {isPos && <i className="is-up" style={{ width: `${widthPct}%` }} />}
                          </div>
                        </div>
                        <div className="tv-fx-quote">
                          <span>{row.price}</span>
                          <b className={isPos ? 'is-up' : 'is-dn'}>
                            {isPos ? '+' : '−'}{Math.abs(val).toFixed(2)}%
                          </b>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="tv-fx-tf-row" role="tablist" aria-label="Forex performance timeframe">
                  {FX_TIMEFRAMES.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      role="tab"
                      aria-selected={fxTf === tf}
                      className={fxTf === tf ? 'is-active' : ''}
                      onClick={() => setFxTf(tf)}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
                <a href="#/forex-cross-rates" className="tv-blue-link">See all rates <ChevronRight size={15} /></a>
              </div>

              <div className="tv-subsection">
                <SubHeading title="Forex news" href="#top-stories" />
                <NewsGrid items={FOREX_NEWS} />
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
                <SubHeading title="Economic Calendar" href="#economy" />
                <ScrollStrip className="tv-econ-scroll" label="economic calendar">
                  {ECONOMIC_CALENDAR.map((ev) => (
                    <article key={ev.id} className="tv-econ-card">
                      <div className="tv-econ-when">
                        <span>{ev.when}</span>
                        <span className="tv-impact-bars" aria-label={`Impact ${ev.impact} of 3`}>
                          {[1, 2, 3].map((lvl) => (
                            <i key={lvl} className={lvl <= ev.impact ? 'is-on' : ''} />
                          ))}
                        </span>
                      </div>
                      <div className="tv-econ-title">
                        <FlagCircle code={ev.country} size={20} />
                        <strong>{ev.title}</strong>
                      </div>
                      <div className="tv-econ-stats">
                        <div><span>Actual</span><b>{ev.actual}</b></div>
                        <div><span>Forecast</span><b>{ev.forecast}</b></div>
                        <div><span>Prior</span><b>{ev.prior}</b></div>
                      </div>
                    </article>
                  ))}
                </ScrollStrip>
                <a href="#economy" className="tv-blue-link">See all market events <ChevronRight size={15} /></a>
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

      {/* Editorial Multi-Column Footer with Rocket Plume Backdrop */}
      {page !== 'chart' && (
      <footer id="footer" className="tv-footer">
        <img
          src={footerRocketImg}
          alt=""
          aria-hidden="true"
          className="tv-footer-rocket"
        />
        <div className="tv-container tv-footer-inner">
          <div className="tv-footer-grid">
            <div className="tv-footer-brand-col">
              <div className="tv-footer-brand-top">
                <ValhallaLogo light />
                <span className="tv-footer-made">MADE BY HUMANS <i>♥</i></span>
              </div>
              <SocialIcons />
              <button type="button" className="tv-lang-pill">
                <Globe size={14} /> English <ChevronDown size={13} />
              </button>
              <p className="tv-footer-disclaimer">
                Select market data provided by <a href="#footer">ICE Data Services</a>. Select reference data provided by FactSet. Copyright © 2026 FactSet Research Systems Inc. Copyright © 2026, American Bankers Association. CUSIP Database provided by FactSet Research Systems Inc. All rights reserved. SEC filings and other documents provided by <a href="#footer">Quartr</a>. © 2026 Valhalla Markets, Inc.
              </p>
              <div className="tv-footer-soc">
                <span>SOC 2</span> SOC 2 Compliant
              </div>
            </div>

            {FOOTER_COLUMNS.map((groups, columnIndex) => (
              <div key={groups[0]?.heading ?? `footer-column-${columnIndex}`} className="tv-footer-col">
                {groups.map((group) => (
                  <section key={group.heading} className="tv-footer-group">
                    <h4>{group.heading}</h4>
                    <ul>
                      {group.links.map((link) => {
                        const route = group.heading === 'Screeners'
                          ? '#/screener'
                          : group.heading === 'Heatmaps'
                            ? '#/heatmap'
                            : FOOTER_ROUTES[link] ?? '#top'
                        return (
                          <li key={link}>
                            {link === 'Pricing' ? (
                              <a
                                href="#pricing"
                                onClick={(e) => {
                                  e.preventDefault()
                                  openPricing()
                                }}
                              >
                                {link}
                              </a>
                            ) : (
                              <a href={route}>{link}</a>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            ))}
          </div>

          <div className="tv-footer-wordmark" aria-hidden="true">STAY CURIOUS / MOVE WITH PURPOSE.</div>
        </div>
      </footer>
      )}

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
                      closeSearch()
                    }}
                  >
                    <span className="tv-search-row-logo" style={{ background: res.badgeBg }}>
                      {res.badge}
                    </span>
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
                        <span className={res.positive ? 'is-up' : 'is-dn'}>{res.change}</span>
                      </span>
                    </span>
                  </button>
                ))}
              {searchTab === 'symbols' && filteredSymbols.length === 0 && (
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

            <footer className="tv-authpage-foot">
              <p>
                {authMode === 'signup' ? 'Already have an account?' : 'New to Valhalla?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((mode) => (mode === 'signup' ? 'login' : 'signup'))
                    setAuthStep('methods')
                    setMoreOptions(false)
                    setAuthFeedback('')
                    setPassword('')
                  }}
                >
                  {authMode === 'signup' ? 'Log in' : 'Sign up'}
                </button>
              </p>
              <span className="tv-authpage-demo">Frontend preview · No account data is sent</span>
            </footer>
          </main>
        </div>
      )}
    </div>
  )
}
