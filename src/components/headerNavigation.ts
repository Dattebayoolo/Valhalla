import { Activity, BarChart3, BookOpen, Briefcase, CalendarDays, CircleDollarSign, Code2, Database, Download, Globe, Heart, Info, Landmark, Layers, LineChart, MessageSquare, Monitor, Newspaper, Rocket, Scale, ShieldCheck, SlidersHorizontal, Sparkles, Star, Store, TrendingUp, Trophy, Users, type LucideIcon } from 'lucide-react'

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

export const NAV_ITEMS: { id: string; label: string; href: string; sections: NavMenuSection[] }[] = [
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

export const LANGUAGES: { code: string; label: string }[] = [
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
