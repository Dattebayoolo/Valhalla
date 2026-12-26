export type Timeframe = '1D' | '1M' | '3M' | '1Y' | '5Y' | 'All'
export type FxTimeframe = '1D' | '1W' | '1M' | '3M' | '6M' | 'YTD' | '1Y'

export interface IndexInstrument {
  code: string
  name: string
  badge: string
  badgeBg: string
  badgeFg?: string
  price: string
  numericPrice: number
  currency: string
  change: string
  positive: boolean
  delayed?: boolean
  status?: 'open' | 'closed'
  series: Record<Timeframe, number[]>
  times: Record<Timeframe, string[]>
}

export interface CompactAsset {
  symbol: string
  name: string
  badge: string
  badgeBg: string
  badgeFg?: string
  price: string
  change: string
  positive: boolean
  volume?: string
  unit?: string
  sparkline?: number[]
}

export interface ChartCardItem {
  id: string
  title: string
  excerpt: string
  author: string
  updated: string
  comments: number
  boosts: number
  symbols: { text: string; bg: string }[]
  variant: 'light' | 'dark' | 'white' | 'navy' | 'obsidian' | 'cyan' | 'peach' | 'ice'
  badge?: 'OPEN' | 'INVITE' | 'VIDEO'
  pattern: 'breakout' | 'channel' | 'reversal' | 'ribbon' | 'oscillator' | 'volumeProfile' | 'range' | 'trend'
  positive: boolean
  tickerLabel: string
  timeframeLabel: string
}

export interface NewsItem {
  id: string
  source: string
  sourceColor: string
  sourceGlyph: string
  time: string
  headline: string
  url?: string
  summary?: string
}

export interface EarningsRow {
  symbol: string
  name: string
  badgeBg: string
  date: string
  epsEst: string
  epsAct: string
  positive: boolean
}

export interface CalendarEvent {
  id: string
  when: string
  country: 'US' | 'JP' | 'ES' | 'EU' | 'GB'
  title: string
  actual: string
  forecast: string
  prior: string
  impact: 1 | 2 | 3
}

export interface BrokerCard {
  name: string
  tagline: string
  badge?: string
  tier?: string
  featured?: boolean
  assets?: string[]
  monogram: string
  logoBg: string
  rating: string
  ratingText?: string
  reviews: string
  accounts?: string
  highlight: string
  promotion?: string
  learnOnly?: boolean
}

export const MAJOR_INDICES: IndexInstrument[] = [
  {
    code: 'SPX',
    name: 'S&P 500',
    badge: '500',
    badgeBg: '#d93040',
    price: '7,430.93',
    numericPrice: 7430.93,
    currency: 'POINT',
    change: '+0.71%',
    positive: true,
    delayed: true,
    status: 'closed',
    times: {
      '1D': ['14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'],
      '1M': ['Nov 26', 'Dec 1', 'Dec 6', 'Dec 11', 'Dec 16', 'Dec 20', 'Dec 25'],
      '3M': ['Oct', 'Mid Oct', 'Nov', 'Mid Nov', 'Dec', 'Mid Dec', 'Now'],
      '1Y': ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2005', '2010', '2015', '2020', '2026'],
    },
    series: {
      '1D': [7402, 7407, 7411, 7409, 7415, 7421, 7418, 7412, 7415, 7422, 7428, 7431, 7426, 7420, 7417, 7421, 7426, 7430, 7424, 7419, 7416, 7420, 7426, 7430.93],
      '1M': [5730, 5742, 5728, 5755, 5762, 5748, 5770, 5785, 5779, 5792, 5806, 5798, 5815, 5810, 5829, 5822, 5840, 5851, 5839, 5858, 5865, 5859, 5872.44],
      '3M': [5520, 5558, 5535, 5584, 5602, 5571, 5615, 5642, 5628, 5665, 5690, 5672, 5718, 5740, 5725, 5768, 5790, 5812, 5804, 5838, 5855, 5872.44],
      '1Y': [4740, 4820, 4910, 4885, 5010, 5140, 5095, 5210, 5280, 5240, 5365, 5440, 5390, 5510, 5590, 5645, 5610, 5735, 5802, 5872.44],
      '5Y': [4120, 3890, 3680, 3950, 4110, 4380, 4210, 4560, 4840, 5120, 5340, 5480, 5690, 5872.44],
      All: [1420, 1180, 1510, 920, 1340, 1890, 2140, 2720, 3260, 4490, 4050, 5120, 5872.44],
    },
  },
  {
    code: 'NDX',
    name: 'Nasdaq 100',
    badge: '100',
    badgeBg: '#0f9bb5',
    price: '28,003.51',
    numericPrice: 28003.51,
    currency: 'POINT',
    change: '+0.50%',
    positive: true,
    delayed: true,
    status: 'closed',
    times: {
      '1D': ['14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'],
      '1M': ['Nov 26', 'Dec 3', 'Dec 10', 'Dec 17', 'Dec 25'],
      '3M': ['Oct', 'Nov', 'Dec', 'Now'],
      '1Y': ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2008', '2016', '2026'],
    },
    series: {
      '1D': [27840, 27820, 27865, 27890, 27845, 27860, 27910, 27890, 27935, 27960, 27930, 27980, 28010, 27965, 27940, 27995, 28020, 27985, 27960, 27990, 28003.51],
      '1M': [20410, 20520, 20480, 20640, 20710, 20690, 20820, 20905, 20860, 21010, 21095, 21184.9],
      '3M': [19620, 19840, 19710, 20050, 20280, 20190, 20560, 20810, 21020, 21184.9],
      '1Y': [16820, 17450, 18120, 17790, 18940, 19620, 19310, 20140, 20780, 21184.9],
      '5Y': [13980, 11420, 12840, 15120, 17480, 19240, 21184.9],
      All: [3800, 1900, 4800, 11200, 15800, 21184.9],
    },
  },
  {
    code: '000001',
    name: 'SSE Composite',
    badge: 'SSE',
    badgeBg: '#1b3a6b',
    price: '3,557.74',
    numericPrice: 3557.74,
    currency: 'POINT',
    change: '−0.73%',
    positive: false,
    delayed: true,
    status: 'closed',
    times: {
      '1D': ['09:30', '10:30', '11:30', '13:30', '14:30', '15:00'],
      '1M': ['Nov 26', 'Dec 3', 'Dec 10', 'Dec 17', 'Dec 25'],
      '3M': ['Oct', 'Nov', 'Dec', 'Now'],
      '1Y': ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2008', '2016', '2026'],
    },
    series: {
      '1D': [3568, 3572, 3569, 3564, 3561, 3566, 3563, 3558, 3560, 3555, 3558, 3557.74],
      '1M': [3610, 3625, 3605, 3630, 3620, 3608, 3595, 3567, 3557.74],
      '3M': [3480, 3520, 3560, 3600, 3575, 3557.74],
      '1Y': [3120, 3260, 3340, 3290, 3410, 3490, 3520, 3557.74],
      '5Y': [2980, 2540, 2860, 3120, 3390, 3557.74],
      All: [1300, 1620, 1980, 2850, 3320, 3557.74],
    },
  },
  {
    code: 'NI225',
    name: 'Japan 225',
    badge: '225',
    badgeBg: '#1e4fa3',
    price: '60,244.82',
    numericPrice: 60244.82,
    currency: 'JPY',
    change: '−0.61%',
    positive: false,
    status: 'closed',
    times: {
      '1D': ['09:00', '10:30', '12:00', '13:30', '15:00'],
      '1M': ['Nov 26', 'Dec 3', 'Dec 10', 'Dec 17', 'Dec 25'],
      '3M': ['Oct', 'Nov', 'Dec', 'Now'],
      '1Y': ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2008', '2016', '2026'],
    },
    series: {
      '1D': [60480, 60420, 60460, 60380, 60340, 60390, 60280, 60220, 60260, 60150, 60210, 60244.82],
      '1M': [40210, 40080, 40190, 40020, 39950, 40040, 39890, 39814.35],
      '3M': [38800, 39120, 39640, 40110, 39920, 40050, 39814.35],
      '1Y': [35800, 38200, 39400, 37600, 38900, 40200, 39814.35],
      '5Y': [28100, 26500, 32900, 38100, 39814.35],
      All: [14800, 9200, 18900, 27400, 39814.35],
    },
  },
  {
    code: 'DAX',
    name: 'DAX',
    badge: 'X',
    badgeBg: '#1657d6',
    price: '26,305.62',
    numericPrice: 26305.62,
    currency: 'POINT',
    change: '+1.41%',
    positive: true,
    delayed: true,
    status: 'open',
    times: {
      '1D': ['09:00', '11:00', '13:00', '15:00', '17:30'],
      '1M': ['Nov 26', 'Dec 3', 'Dec 10', 'Dec 17', 'Dec 25'],
      '3M': ['Oct', 'Nov', 'Dec', 'Now'],
      '1Y': ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2008', '2016', '2026'],
    },
    series: {
      '1D': [25940, 25980, 26010, 25990, 26050, 26090, 26040, 26120, 26160, 26110, 26180, 26220, 26170, 26230, 26280, 26240, 26270, 26305.62],
      '1M': [25240, 25420, 25380, 25560, 25720, 25690, 25940, 26120, 26305.62],
      '3M': [24120, 24480, 24820, 25190, 25520, 25940, 26305.62],
      '1Y': [21480, 22040, 22680, 22410, 23240, 23960, 24580, 25510, 26305.62],
      '5Y': [13800, 12480, 15320, 17940, 20480, 26305.62],
      All: [4200, 5600, 7800, 11500, 16300, 26305.62],
    },
  },
  {
    code: 'UKX',
    name: 'FTSE 100',
    badge: '100',
    badgeBg: '#3b6ea5',
    price: '10,938.00',
    numericPrice: 10938,
    currency: 'POINT',
    change: '+0.28%',
    positive: true,
    delayed: true,
    status: 'open',
    times: {
      '1D': ['08:00', '10:00', '12:00', '14:00', '16:30'],
      '1M': ['Nov 26', 'Dec 3', 'Dec 10', 'Dec 17', 'Dec 25'],
      '3M': ['Oct', 'Nov', 'Dec', 'Now'],
      '1Y': ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2008', '2016', '2026'],
    },
    series: {
      '1D': [10900, 10920, 10905, 10940, 10925, 10955, 10970, 10935, 10952, 10980, 10960, 10938],
      '1M': [8110, 8132, 8124, 8155, 8172, 8194, 8214.68],
      '3M': [8020, 8065, 8095, 8140, 8178, 8214.68],
      '1Y': [7610, 7790, 7960, 8080, 8165, 8214.68],
      '5Y': [7240, 7450, 7780, 8010, 8214.68],
      All: [6200, 4400, 6800, 7400, 8214.68],
    },
  },
  {
    code: 'PX1',
    name: 'CAC 40',
    badge: '40',
    badgeBg: '#0e8a7d',
    price: '8,382.20',
    numericPrice: 8382.2,
    currency: 'POINT',
    change: '+0.32%',
    positive: true,
    delayed: true,
    status: 'open',
    times: {
      '1D': ['09:00', '11:00', '13:00', '15:00', '17:30'],
      '1M': ['Nov 26', 'Dec 3', 'Dec 10', 'Dec 17', 'Dec 25'],
      '3M': ['Oct', 'Nov', 'Dec', 'Now'],
      '1Y': ['Jan', 'Apr', 'Jul', 'Oct', 'Dec'],
      '5Y': ['2022', '2023', '2024', '2025', '2026'],
      All: ['2000', '2008', '2016', '2026'],
    },
    series: {
      '1D': [8355, 8362, 8350, 8368, 8374, 8360, 8372, 8380, 8366, 8378, 8385, 8371, 8382.2],
      '1M': [8120, 8180, 8150, 8210, 8260, 8240, 8310, 8350, 8382.2],
      '3M': [7860, 7940, 8020, 8100, 8180, 8270, 8382.2],
      '1Y': [7240, 7380, 7520, 7440, 7680, 7850, 8010, 8230, 8382.2],
      '5Y': [5620, 5040, 5940, 6480, 7320, 8382.2],
      All: [4100, 3200, 4500, 5100, 6400, 8382.2],
    },
  },
]

export const CRYPTO_CAP_SERIES = [
  1.99, 2.01, 2.00, 2.02, 2.00, 1.99, 2.01, 2.00, 1.98, 1.96, 1.85, 1.78, 1.81, 1.83, 1.82, 1.80, 1.79, 1.81, 1.80, 1.80,
]

export const DXY_SERIES = [
  103.9, 103.98, 103.92, 104.08, 104.15, 104.1, 104.31, 104.38, 104.34, 104.62, 104.78, 104.7, 105.12, 105.42, 105.88, 106.123,
]

export const YIELD_CURVE_POINTS = [
  { label: '1M', value: 4.16 },
  { label: '3Y', value: 4.63 },
  { label: '7Y', value: 4.72 },
  { label: '10Y', value: 4.81 },
  { label: '20Y', value: 5.45 },
  { label: '30Y', value: 5.39 },
]

export const SNAPSHOT_COL1_ROWS: CompactAsset[] = [
  { symbol: 'BTCUSD', name: 'Bitcoin', badge: '₿', badgeBg: '#f7931a', price: '50,198', unit: 'USD', change: '+2.06%', positive: true },
  { symbol: 'ETHUSD', name: 'Ethereum', badge: 'Ξ', badgeBg: '#627eea', price: '1,609.1', unit: 'USD', change: '+3.14%', positive: true },
  { symbol: 'SOL', name: 'Solana', badge: 'S', badgeBg: '#0d9488', price: '194.80', change: '+3.18%', positive: true },
]

export const SNAPSHOT_COL2_ROWS: CompactAsset[] = [
  { symbol: 'BTC.D', name: 'Bitcoin Dominance', badge: 'B', badgeBg: '#1d1f26', price: '56.40%', change: '+0.42%', positive: true },
  { symbol: 'USDT', name: 'Tether Cap', badge: 'T', badgeBg: '#26a17b', price: '$138.2B', change: '+0.11%', positive: true },
  { symbol: 'SOL', name: 'Solana', badge: 'S', badgeBg: '#14f195', badgeFg: '#0d0d0d', price: '194.80', change: '+3.18%', positive: true },
  { symbol: 'XRP', name: 'XRP', badge: 'X', badgeBg: '#23292f', price: '2.28', change: '−1.44%', positive: false },
]

export const BOND_BARS = [
  { label: 'Meta Platforms, Inc.', code: 'META', logo: '∞', logoClass: 'is-meta', value: '6.35%', coupon: '6.55%', maturity: 'Nov 15, 2036', spread: '134.7 bps', fill: 79, spreadFill: 21, color: '#5c9afa', accent: '#e88730' },
  { label: 'Microsoft Corp.', code: 'MSFT', logo: '▦', logoClass: 'is-microsoft', value: '5.52%', coupon: '5.55%', maturity: 'Nov 3, 2036', spread: '51.4 bps', fill: 79, spreadFill: 8, color: '#5c9afa', accent: '#e88730' },
  { label: 'Apple, Inc.', code: 'AAPL', logo: 'A', logoClass: 'is-apple', value: '5.44%', coupon: '5.35%', maturity: 'Nov 9, 2036', spread: '42.8 bps', fill: 79, spreadFill: 7, color: '#5c9afa', accent: '#e88730' },
]

export const FEATURED_IPOS = [
  { ticker: 'ANT', name: 'Anthropic, PBC Class A', badge: 'ANT', bg: '#0f1012', m1Label: 'Last', m1Value: '157.05', m1Unit: 'USD', m2Label: 'Market cap', m2Value: '2.10 T', m2Unit: 'USD' },
  { ticker: 'OPENAI', name: 'OpenAI', badge: 'OA', bg: '#0f1012', m1Label: 'Exchange', m1Value: 'NASDAQ', m1Unit: '', m2Label: 'Latest valuation', m2Value: '852.00 B', m2Unit: 'USD' },
  { ticker: 'ANDURIL', name: 'Anduril Industries, Inc.', badge: 'A', bg: '#1c1d22', m1Label: 'Exchange', m1Value: 'NASDAQ', m1Unit: '', m2Label: 'Latest valuation', m2Value: '61.00 B', m2Unit: 'USD' },
  { ticker: 'REVOLUT', name: 'Revolut Ltd.', badge: 'R', bg: '#111827', m1Label: 'Exchange', m1Value: 'NASDAQ', m1Unit: '', m2Label: 'Latest valuation', m2Value: '115.00 B', m2Unit: 'USD' },
  { ticker: 'STRIPE', name: 'Stripe Inc.', badge: 'S', bg: '#1d4ed8', m1Label: 'Exchange', m1Value: 'NASDAQ', m1Unit: '', m2Label: 'Latest valuation', m2Value: '159.00 B', m2Unit: 'USD' },
]

export const COMMUNITY_IDEAS: Record<'editors' | 'popular', ChartCardItem[]> = {
  editors: [
    {
      id: 'ci-1',
      title: 'US10Y–DXY divergence hints at a tactical pullback',
      excerpt: 'Yield momentum is stalling below multi-month resistance while dollar positioning looks stretched ahead of payrolls.',
      author: 'Marcus Laurent',
      updated: '2 hours ago',
      comments: 48,
      boosts: 312,
      symbols: [
        { text: 'D', bg: '#1e3a5f' },
        { text: 'Y', bg: '#d93040' },
      ],
      variant: 'light',
      pattern: 'reversal',
      positive: false,
      tickerLabel: 'DXY · 4H',
      timeframeLabel: '104.28 −0.18%',
    },
    {
      id: 'ci-2',
      title: 'Semiconductors coiling inside an ascending wedge',
      excerpt: 'Breadth across fabless leaders remains constructive, with volume contracting tightly ahead of a decisive range break.',
      author: 'Elena Park',
      updated: '4 hours ago',
      comments: 74,
      boosts: 489,
      symbols: [
        { text: 'S', bg: '#089981' },
        { text: 'N', bg: '#111827' },
      ],
      variant: 'dark',
      pattern: 'breakout',
      positive: true,
      tickerLabel: 'SOXX · 1D',
      timeframeLabel: '228.40 +1.64%',
    },
    {
      id: 'ci-3',
      title: 'S&P 500 year-end channel remains intact above 5,780',
      excerpt: 'As long as buyers defend the rising 21-day EMA, pullbacks continue to attract systematic inflows into cyclicals.',
      author: 'Julian Rivera',
      updated: '5 hours ago',
      comments: 61,
      boosts: 295,
      symbols: [
        { text: '5', bg: '#d93040' },
        { text: 'Q', bg: '#2962ff' },
      ],
      variant: 'white',
      pattern: 'channel',
      positive: true,
      tickerLabel: 'SPX · 1D',
      timeframeLabel: '5,872.44 +0.84%',
    },
  ],
  popular: [
    {
      id: 'ci-4',
      title: 'Bitcoin retesting prior cycle supply as spot bids absorb',
      excerpt: 'Funding rates cooled back toward baseline while spot ETF creations stayed positive across four straight sessions.',
      author: 'Devon Sato',
      updated: '1 hour ago',
      comments: 142,
      boosts: 894,
      symbols: [{ text: '₿', bg: '#f7931a' }],
      variant: 'dark',
      pattern: 'breakout',
      positive: true,
      tickerLabel: 'BTCUSD · 1D',
      timeframeLabel: '96,420 +2.10%',
    },
    {
      id: 'ci-5',
      title: 'EUR/USD liquidity sweep below 1.045 opens reversal zone',
      excerpt: 'Momentum divergence on the 4-hour RSI lines up with seasonal dollar weakness into the final trading week.',
      author: 'Clara Weber',
      updated: '3 hours ago',
      comments: 53,
      boosts: 407,
      symbols: [
        { text: 'E', bg: '#274690' },
        { text: '$', bg: '#089981' },
      ],
      variant: 'white',
      pattern: 'range',
      positive: true,
      tickerLabel: 'EURUSD · 4H',
      timeframeLabel: '1.0492 +0.28%',
    },
    {
      id: 'ci-6',
      title: 'Gold base building above $2,620 after real-yield reset',
      excerpt: 'Higher weekly lows point to steady central-bank accumulation rather than speculative leverage.',
      author: 'Arjun Mehta',
      updated: '6 hours ago',
      comments: 39,
      boosts: 361,
      symbols: [{ text: 'Au', bg: '#d97706' }],
      variant: 'light',
      pattern: 'trend',
      positive: true,
      tickerLabel: 'XAUUSD · 1D',
      timeframeLabel: '2,654.80 +0.72%',
    },
  ],
}

export const INDICATORS_AND_STRATEGIES: Record<'editors' | 'popular', ChartCardItem[]> = {
  editors: [
    {
      id: 'is-1',
      title: 'Adaptive Trend Ribbon [Valhalla]',
      excerpt: 'Dual-smoothed volatility ribbon that filters chop and highlights regime transitions across equities, FX, and crypto.',
      author: 'Valhalla Research',
      updated: 'Updated Dec 21',
      comments: 86,
      boosts: 1240,
      symbols: [{ text: 'V', bg: '#2962ff' }],
      variant: 'obsidian',
      badge: 'OPEN',
      pattern: 'ribbon',
      positive: true,
      tickerLabel: 'ATR-RIBBON v3.2',
      timeframeLabel: 'OPEN SOURCE',
    },
    {
      id: 'is-2',
      title: 'Composite Volume & Orderflow Delta',
      excerpt: 'Plots session-anchored buying vs. selling pressure alongside automated fair-value imbalances and key POC pivots.',
      author: 'Kaito Tanaka',
      updated: 'Updated Dec 18',
      comments: 112,
      boosts: 980,
      symbols: [{ text: 'K', bg: '#2962ff' }],
      variant: 'navy',
      badge: 'INVITE',
      pattern: 'volumeProfile',
      positive: true,
      tickerLabel: 'CV-DELTA PRO',
      timeframeLabel: 'INVITE-ONLY',
    },
    {
      id: 'is-3',
      title: 'Multi-TF Momentum Oscillator Suite',
      excerpt: 'Synchronized divergence detector combining smoothed RSI, rate-of-change bands, and adaptive exhaustion zones.',
      author: 'Sora Lindqvist',
      updated: 'Updated Dec 15',
      comments: 64,
      boosts: 745,
      symbols: [{ text: 'S', bg: '#2962ff' }],
      variant: 'obsidian',
      badge: 'OPEN',
      pattern: 'oscillator',
      positive: false,
      tickerLabel: 'MTF-OSC v2',
      timeframeLabel: 'OPEN SOURCE',
    },
  ],
  popular: [
    {
      id: 'is-4',
      title: 'Smart Session Liquidity Sweeps',
      excerpt: 'Automatically marks Asia, London, and New York highs and lows with real-time wick-rejection alerts.',
      author: 'Liam Novak',
      updated: 'Updated Dec 22',
      comments: 215,
      boosts: 2810,
      symbols: [{ text: 'L', bg: '#2962ff' }],
      variant: 'navy',
      badge: 'OPEN',
      pattern: 'range',
      positive: true,
      tickerLabel: 'SSL-SWEEP',
      timeframeLabel: 'OPEN SOURCE',
    },
    {
      id: 'is-5',
      title: 'Dynamic Market Structure Engine',
      excerpt: 'Identifies clean breaks of structure, order blocks, and trend invalidations with zero repainting on candle close.',
      author: 'Valhalla Research',
      updated: 'Updated Dec 19',
      comments: 178,
      boosts: 2390,
      symbols: [{ text: 'V', bg: '#2962ff' }],
      variant: 'obsidian',
      badge: 'OPEN',
      pattern: 'channel',
      positive: true,
      tickerLabel: 'DMS-ENGINE',
      timeframeLabel: 'OPEN SOURCE',
    },
    {
      id: 'is-6',
      title: 'Volatility Squeeze Probability Map',
      excerpt: 'Tracks Bollinger-Keltner compression duration and projects directional expansion quantiles.',
      author: 'Nadia Haddad',
      updated: 'Updated Dec 12',
      comments: 93,
      boosts: 1640,
      symbols: [{ text: 'N', bg: '#2962ff' }],
      variant: 'navy',
      badge: 'INVITE',
      pattern: 'ribbon',
      positive: true,
      tickerLabel: 'VSQ-MAP',
      timeframeLabel: 'INVITE-ONLY',
    },
  ],
}

export const TOP_STORIES: NewsItem[] = [
  { id: 'ts-1', source: 'MarketWire', sourceColor: '#089981', sourceGlyph: 'M', time: '14m ago', headline: 'S&P 500 climbs toward record territory as mega-cap tech leads thin holiday tape' },
  { id: 'ts-2', source: 'Global Desk', sourceColor: '#2962ff', sourceGlyph: 'G', time: '32m ago', headline: 'Treasury yields hold near seven-month highs while traders trim 2027 rate-cut bets' },
  { id: 'ts-3', source: 'Reuters Brief', sourceColor: '#f57c00', sourceGlyph: 'R', time: '48m ago', headline: 'Bank of Japan minutes keep January policy tightening squarely in play' },
  { id: 'ts-4', source: 'Valhalla Wire', sourceColor: '#111827', sourceGlyph: 'V', time: '1h ago', headline: 'Chipmakers extend rally after foundry utilization guidance surprises higher' },
  { id: 'ts-5', source: 'EnergyPulse', sourceColor: '#0f766e', sourceGlyph: 'E', time: '1h ago', headline: 'Crude steadies around $73 as inventory draw offsets muted Asian refinery margins' },
  { id: 'ts-6', source: 'CoinDispatch', sourceColor: '#f7931a', sourceGlyph: '₿', time: '2h ago', headline: 'Bitcoin spot ETFs notch fresh weekly inflow streak heading into year-end' },
  { id: 'ts-7', source: 'EuroScope', sourceColor: '#274690', sourceGlyph: '€', time: '2h ago', headline: 'European equities edge up on defense and industrial automation orders' },
  { id: 'ts-8', source: 'MacroView', sourceColor: '#7c3aed', sourceGlyph: 'µ', time: '3h ago', headline: 'Consumer confidence eases slightly as services inflation stays sticky' },
  { id: 'ts-9', source: 'FX Journal', sourceColor: '#be123c', sourceGlyph: 'F', time: '3h ago', headline: 'Dollar pauses near multi-week peak with yen volatility gauges edging higher' },
  { id: 'ts-10', source: 'MetalDesk', sourceColor: '#ca8a04', sourceGlyph: 'Au', time: '4h ago', headline: 'Gold holds firm above $2,650 supported by steady reserve diversification' },
  { id: 'ts-11', source: 'StreetNote', sourceColor: '#0284c7', sourceGlyph: 'S', time: '5h ago', headline: 'Cloud software margins expand as enterprise AI workloads shift to production' },
  { id: 'ts-12', source: 'AsiaLedger', sourceColor: '#334155', sourceGlyph: 'A', time: '6h ago', headline: 'Regional central banks balance currency stability against slower export demand' },
]

export const US_STOCK_TRENDS: CompactAsset[] = [
  { symbol: 'NVDA', name: 'NVIDIA Corp.', badge: 'N', badgeBg: '#76b900', price: '$142.84', change: '+2.94%', positive: true, sparkline: [137, 138, 137.5, 139.2, 140.1, 139.8, 141.5, 142.84] },
  { symbol: 'AAPL', name: 'Apple Inc.', badge: 'A', badgeBg: '#111827', price: '$254.12', change: '+0.68%', positive: true, sparkline: [251, 252.2, 251.8, 252.9, 253.4, 253.1, 254.12] },
  { symbol: 'AMD', name: 'Advanced Micro', badge: 'A', badgeBg: '#d93040', price: '$129.65', change: '+1.82%', positive: true, sparkline: [126, 127.4, 126.9, 128.2, 127.8, 129.1, 129.65] },
  { symbol: 'TSLA', name: 'Tesla Inc.', badge: 'T', badgeBg: '#e31937', price: '$438.90', change: '−1.15%', positive: false, sparkline: [446, 444, 445, 441, 442.5, 439.8, 438.9] },
  { symbol: 'MSFT', name: 'Microsoft Corp.', badge: 'M', badgeBg: '#00a4ef', price: '$441.20', change: '+0.54%', positive: true, sparkline: [438, 438.8, 439.5, 439.1, 440.4, 441.2] },
  { symbol: 'META', name: 'Meta Platforms', badge: 'M', badgeBg: '#0668e1', price: '$604.50', change: '+1.47%', positive: true, sparkline: [592, 595, 593, 598, 601, 604.5] },
]

export const US_STOCK_IDEAS: ChartCardItem[] = [
  {
    id: 'usi-1',
    title: 'NVDA reclaims 20-day moving average with expanding volume',
    excerpt: 'Video walkthrough mapping the key $145 trigger, invalidation below $136, and earnings-gap fill targets.',
    author: 'Elena Park',
    updated: '1 hour ago',
    comments: 94,
    boosts: 521,
    symbols: [
      { text: 'N', bg: '#76b900' },
      { text: 'Q', bg: '#2962ff' },
    ],
    variant: 'white',
    badge: 'VIDEO',
    pattern: 'breakout',
    positive: true,
    tickerLabel: 'NVDA · 1D',
    timeframeLabel: '142.84 +2.94%',
  },
  {
    id: 'usi-2',
    title: 'AMD weekly support zone holding for third consecutive test',
    excerpt: 'Risk-reward improves near $122–126 demand with RSI resetting toward oversold weekly readings.',
    author: 'Owen Carter',
    updated: '3 hours ago',
    comments: 41,
    boosts: 288,
    symbols: [{ text: 'A', bg: '#d93040' }],
    variant: 'white',
    pattern: 'reversal',
    positive: true,
    tickerLabel: 'AMD · 1W',
    timeframeLabel: '129.65 +1.82%',
  },
  {
    id: 'usi-3',
    title: 'AMZN clean channel breakout targets fresh all-time highs',
    excerpt: 'Retail margin strength continues to underpin the multi-quarter uptrend inside parallel log resistance.',
    author: 'Priya Nair',
    updated: '4 hours ago',
    comments: 37,
    boosts: 214,
    symbols: [{ text: 'a', bg: '#ff9900' }],
    variant: 'white',
    pattern: 'channel',
    positive: true,
    tickerLabel: 'AMZN · 1D',
    timeframeLabel: '229.40 +1.28%',
  },
]

export const HIGHEST_VOLUME_STOCKS: CompactAsset[] = [
  { symbol: 'NVDA', name: 'NVIDIA Corp.', badge: 'N', badgeBg: '#76b900', price: '$142.84', change: '+2.94%', positive: true, volume: '198M' },
  { symbol: 'TSLA', name: 'Tesla Inc.', badge: 'T', badgeBg: '#e31937', price: '$438.90', change: '−1.15%', positive: false, volume: '84.2M' },
  { symbol: 'PLTR', name: 'Palantir Tech', badge: 'P', badgeBg: '#111827', price: '$81.44', change: '+4.12%', positive: true, volume: '61.5M' },
  { symbol: 'AAPL', name: 'Apple Inc.', badge: 'A', badgeBg: '#1f2937', price: '$254.12', change: '+0.68%', positive: true, volume: '42.9M' },
  { symbol: 'AMD', name: 'Advanced Micro', badge: 'A', badgeBg: '#d93040', price: '$129.65', change: '+1.82%', positive: true, volume: '39.4M' },
  { symbol: 'AMZN', name: 'Amazon.com', badge: 'a', badgeBg: '#ff9900', badgeFg: '#111', price: '$229.40', change: '+1.28%', positive: true, volume: '31.7M' },
]

export const MOST_VOLATILE_STOCKS: CompactAsset[] = [
  { symbol: 'SMCI', name: 'Super Micro', badge: 'S', badgeBg: '#1e3a5f', price: '$36.82', change: '+8.42%', positive: true },
  { symbol: 'MSTR', name: 'MicroStrategy', badge: 'M', badgeBg: '#c8102e', price: '$348.50', change: '−6.14%', positive: false },
  { symbol: 'RIVN', name: 'Rivian Auto', badge: 'R', badgeBg: '#d97706', price: '$14.28', change: '+5.76%', positive: true },
  { symbol: 'COIN', name: 'Coinbase Global', badge: 'C', badgeBg: '#0052ff', price: '$276.19', change: '+4.93%', positive: true },
  { symbol: 'MU', name: 'Micron Tech', badge: 'M', badgeBg: '#089981', price: '$91.05', change: '−4.28%', positive: false },
  { symbol: 'IONQ', name: 'IonQ Inc.', badge: 'I', badgeBg: '#6d28d9', price: '$46.12', change: '+11.04%', positive: true },
]

export const STOCK_GAINERS: CompactAsset[] = [
  { symbol: 'IONQ', name: 'IonQ Inc.', badge: 'I', badgeBg: '#6d28d9', price: '$46.12', change: '+11.04%', positive: true },
  { symbol: 'SMCI', name: 'Super Micro', badge: 'S', badgeBg: '#1e3a5f', price: '$36.82', change: '+8.42%', positive: true },
  { symbol: 'RIVN', name: 'Rivian Auto', badge: 'R', badgeBg: '#d97706', price: '$14.28', change: '+5.76%', positive: true },
  { symbol: 'COIN', name: 'Coinbase Global', badge: 'C', badgeBg: '#0052ff', price: '$276.19', change: '+4.93%', positive: true },
]

export const STOCK_LOSERS: CompactAsset[] = [
  { symbol: 'MSTR', name: 'MicroStrategy', badge: 'M', badgeBg: '#c8102e', price: '$348.50', change: '−6.14%', positive: false },
  { symbol: 'MU', name: 'Micron Tech', badge: 'M', badgeBg: '#089981', price: '$91.05', change: '−4.28%', positive: false },
  { symbol: 'NKE', name: 'Nike Inc.', badge: 'N', badgeBg: '#111827', price: '$76.31', change: '−2.19%', positive: false },
  { symbol: 'BA', name: 'Boeing Co.', badge: 'B', badgeBg: '#0039a6', price: '$178.44', change: '−1.63%', positive: false },
]

export const EARNINGS_CALENDAR: EarningsRow[] = [
  { symbol: 'NKE', name: 'Nike Inc.', badgeBg: '#111827', date: 'Dec 26', epsEst: '$0.64', epsAct: '$0.78', positive: true },
  { symbol: 'FDX', name: 'FedEx Corp.', badgeBg: '#4d148c', date: 'Dec 26', epsEst: '$3.92', epsAct: '$4.05', positive: true },
  { symbol: 'MU', name: 'Micron Tech', badgeBg: '#089981', date: 'Dec 27', epsEst: '$1.75', epsAct: '$1.79', positive: true },
  { symbol: 'CCL', name: 'Carnival Corp.', badgeBg: '#0284c7', date: 'Dec 27', epsEst: '$0.08', epsAct: '$0.14', positive: true },
  { symbol: 'GIS', name: 'General Mills', badgeBg: '#1d4ed8', date: 'Dec 30', epsEst: '$1.22', epsAct: '—', positive: true },
  { symbol: 'ACN', name: 'Accenture plc', badgeBg: '#7c3aed', date: 'Dec 31', epsEst: '$3.42', epsAct: '—', positive: true },
]

export const STOCK_NEWS: NewsItem[] = [
  { id: 'sn-1', source: 'MarketWire', sourceColor: '#089981', sourceGlyph: 'M', time: '22m ago', headline: 'NVIDIA data-center backlog extends well into mid-2026 on rack demand' },
  { id: 'sn-2', source: 'StreetNote', sourceColor: '#0284c7', sourceGlyph: 'S', time: '41m ago', headline: 'Apple services revenue share reaches new high across key install base regions' },
  { id: 'sn-3', source: 'Valhalla Wire', sourceColor: '#111827', sourceGlyph: 'V', time: '1h ago', headline: 'Small-cap Russell 2000 rebounds as financial lenders outpace rate jitters' },
  { id: 'sn-4', source: 'Reuters Brief', sourceColor: '#f57c00', sourceGlyph: 'R', time: '1h ago', headline: 'Automakers streamline battery supply contracts amid shifting EV incentives' },
  { id: 'sn-5', source: 'TechDesk', sourceColor: '#4f46e5', sourceGlyph: 'T', time: '2h ago', headline: 'Cloud infrastructure spending accelerates as inference workloads scale up' },
  { id: 'sn-6', source: 'EquityBeat', sourceColor: '#dc2626', sourceGlyph: 'E', time: '2h ago', headline: 'Retail sales data signals resilient holiday traffic across discount chains' },
  { id: 'sn-7', source: 'Global Desk', sourceColor: '#2962ff', sourceGlyph: 'G', time: '3h ago', headline: 'Biotech M&A activity ticks higher ahead of January healthcare conferences' },
  { id: 'sn-8', source: 'MarketWire', sourceColor: '#089981', sourceGlyph: 'M', time: '3h ago', headline: 'Broadcom extends multi-week run on custom silicon momentum' },
  { id: 'sn-9', source: 'MacroView', sourceColor: '#7c3aed', sourceGlyph: 'µ', time: '4h ago', headline: 'Industrial orders surprise to the upside as domestic reshoring continues' },
  { id: 'sn-10', source: 'StreetNote', sourceColor: '#0284c7', sourceGlyph: 'S', time: '4h ago', headline: 'Airline carriers raise fourth-quarter margin guidance on firm load factors' },
  { id: 'sn-11', source: 'Valhalla Wire', sourceColor: '#111827', sourceGlyph: 'V', time: '5h ago', headline: 'Dividend aristocrats attract renewed inflows during low-volume trading week' },
  { id: 'sn-12', source: 'Reuters Brief', sourceColor: '#f57c00', sourceGlyph: 'R', time: '6h ago', headline: 'Utilities steady as grid modernization capex outlook brightens for 2027' },
]

export const CRYPTO_TRENDS: CompactAsset[] = [
  { symbol: 'BTC', name: 'Bitcoin', badge: '₿', badgeBg: '#f7931a', price: '$96,420', change: '+2.14%', positive: true },
  { symbol: 'ETH', name: 'Ethereum', badge: 'Ξ', badgeBg: '#627eea', price: '$3,418', change: '+1.26%', positive: true },
  { symbol: 'SOL', name: 'Solana', badge: 'S', badgeBg: '#0d9488', price: '$194.80', change: '+3.18%', positive: true },
  { symbol: 'XRP', name: 'XRP', badge: 'X', badgeBg: '#1e293b', price: '$2.28', change: '−1.44%', positive: false },
  { symbol: 'BNB', name: 'BNB', badge: 'B', badgeBg: '#eab308', badgeFg: '#111', price: '$692.10', change: '+0.85%', positive: true },
  { symbol: 'DOGE', name: 'Dogecoin', badge: 'D', badgeBg: '#c2a633', price: '$0.318', change: '+1.92%', positive: true },
]

export const CRYPTO_IDEAS: ChartCardItem[] = [
  {
    id: 'cri-1',
    title: 'BTC bullish flag resolves higher above $95,000 pivot',
    excerpt: 'Sustained spot accumulation keeps the next psychological milestone in focus while realized volatility remains orderly.',
    author: 'Devon Sato',
    updated: '45m ago',
    comments: 82,
    boosts: 618,
    symbols: [{ text: '₿', bg: '#f7931a' }],
    variant: 'white',
    pattern: 'breakout',
    positive: true,
    tickerLabel: 'BTCUSDT · 4H',
    timeframeLabel: '96,420 +2.14%',
  },
  {
    id: 'cri-2',
    title: 'ETH/BTC ratio basing after prolonged multi-month compression',
    excerpt: 'Layer-2 blob throughput and staking demand point to improving relative strength across the Ethereum ecosystem.',
    author: 'Sora Lindqvist',
    updated: '2 hours ago',
    comments: 54,
    boosts: 392,
    symbols: [
      { text: 'Ξ', bg: '#627eea' },
      { text: '₿', bg: '#f7931a' },
    ],
    variant: 'white',
    pattern: 'reversal',
    positive: true,
    tickerLabel: 'ETHBTC · 1D',
    timeframeLabel: '0.0354 +0.88%',
  },
  {
    id: 'cri-3',
    title: 'SOL orderflow delta flips positive at $186 demand shelf',
    excerpt: 'Clean wick rejection on elevated volume confirms buyer defense heading into the next resistance cluster at $218.',
    author: 'Kaito Tanaka',
    updated: '3 hours ago',
    comments: 47,
    boosts: 441,
    symbols: [{ text: 'S', bg: '#0d9488' }],
    variant: 'obsidian',
    pattern: 'volumeProfile',
    positive: true,
    tickerLabel: 'SOLUSDT · 4H',
    timeframeLabel: '194.80 +3.18%',
  },
]

export const CRYPTO_GAINERS: CompactAsset[] = [
  { symbol: 'RENDER', name: 'Render Network', badge: 'R', badgeBg: '#089981', price: '$8.42', change: '+12.40%', positive: true },
  { symbol: 'SUI', name: 'Sui', badge: 'S', badgeBg: '#0284c7', price: '$4.58', change: '+9.85%', positive: true },
  { symbol: 'AAVE', name: 'Aave', badge: 'A', badgeBg: '#7c3aed', price: '$368.20', change: '+8.12%', positive: true },
  { symbol: 'INJ', name: 'Injective', badge: 'I', badgeBg: '#0f172a', price: '$24.91', change: '+6.74%', positive: true },
  { symbol: 'ARB', name: 'Arbitrum', badge: 'A', badgeBg: '#2563eb', price: '$0.914', change: '+5.42%', positive: true },
  { symbol: 'LINK', name: 'Chainlink', badge: 'L', badgeBg: '#375bd2', price: '$24.18', change: '+4.65%', positive: true },
]

export const CRYPTO_LOSERS: CompactAsset[] = [
  { symbol: 'ENA', name: 'Ethena', badge: 'E', badgeBg: '#1e293b', price: '$0.942', change: '−6.28%', positive: false },
  { symbol: 'PEPE', name: 'Pepe', badge: 'P', badgeBg: '#16a34a', price: '$0.000018', change: '−5.14%', positive: false },
  { symbol: 'NEAR', name: 'NEAR Protocol', badge: 'N', badgeBg: '#111827', price: '$5.18', change: '−4.32%', positive: false },
  { symbol: 'FIL', name: 'Filecoin', badge: 'F', badgeBg: '#0ea5e9', price: '$5.42', change: '−3.86%', positive: false },
  { symbol: 'TIA', name: 'Celestia', badge: 'T', badgeBg: '#9333ea', price: '$5.04', change: '−3.19%', positive: false },
  { symbol: 'OP', name: 'Optimism', badge: 'O', badgeBg: '#ef4444', price: '$1.89', change: '−2.47%', positive: false },
]

export const CRYPTO_NEWS: NewsItem[] = [
  { id: 'cn-1', source: 'CoinDispatch', sourceColor: '#f7931a', sourceGlyph: '₿', time: '18m ago', headline: 'Stablecoin supply tops fresh record as on-chain settlement demand widens' },
  { id: 'cn-2', source: 'ChainBrief', sourceColor: '#2563eb', sourceGlyph: 'C', time: '54m ago', headline: 'Ethereum layer-2 transaction fees hold near cyclical lows after upgrade' },
  { id: 'cn-3', source: 'Valhalla Wire', sourceColor: '#111827', sourceGlyph: 'V', time: '1h ago', headline: 'Institutional custody desks report rising allocation to tokenized Treasuries' },
  { id: 'cn-4', source: 'BlockDesk', sourceColor: '#089981', sourceGlyph: 'B', time: '2h ago', headline: 'Solana DEX volumes lead weekly decentralized trading activity rankings' },
  { id: 'cn-5', source: 'CoinDispatch', sourceColor: '#f7931a', sourceGlyph: '₿', time: '3h ago', headline: 'Bitcoin mining difficulty adjusts higher as hashrate hits fresh peak' },
  { id: 'cn-6', source: 'ChainBrief', sourceColor: '#2563eb', sourceGlyph: 'C', time: '4h ago', headline: 'DeFi lending utilization steadies following orderly leverage flush' },
]

export const FUTURES_IDEAS: ChartCardItem[] = [
  {
    id: 'fi-1',
    title: 'WTI Crude oil tightening inside symmetrical apex near $73',
    excerpt: 'Geopolitical risk premium and inventory draws compress the range ahead of early-January OPEC commentary.',
    author: 'Nadia Haddad',
    updated: '2 hours ago',
    comments: 31,
    boosts: 204,
    symbols: [{ text: 'CL', bg: '#0f172a' }],
    variant: 'cyan',
    pattern: 'range',
    positive: true,
    tickerLabel: 'CL1! · 4H',
    timeframeLabel: '73.42 +0.94%',
  },
  {
    id: 'fi-2',
    title: 'Gold continues constructive consolidation below $2,690',
    excerpt: 'Trend followers watch for a daily close above the November swing high to unlock momentum toward $2,750.',
    author: 'Arjun Mehta',
    updated: '3 hours ago',
    comments: 44,
    boosts: 318,
    symbols: [{ text: 'GC', bg: '#ca8a04' }],
    variant: 'white',
    pattern: 'channel',
    positive: true,
    tickerLabel: 'GC1! · 1D',
    timeframeLabel: '2,654.80 +0.72%',
  },
  {
    id: 'fi-3',
    title: 'Copper rebounding from 200-week average on restocking flows',
    excerpt: 'Industrial demand indicators from Asia show early stabilization heading into the first quarter.',
    author: 'Julian Rivera',
    updated: '5 hours ago',
    comments: 22,
    boosts: 165,
    symbols: [{ text: 'HG', bg: '#b45309' }],
    variant: 'white',
    pattern: 'reversal',
    positive: true,
    tickerLabel: 'HG1! · 1D',
    timeframeLabel: '4.18 +1.12%',
  },
]

export const ENERGY_FUTURES: CompactAsset[] = [
  { symbol: 'CL1!', name: 'Light crude oil', badge: 'CL', badgeBg: '#1e293b', price: '80.63', unit: 'USD / barrel', change: '−0.81%', positive: false },
  { symbol: 'NG1!', name: 'Natural gas', badge: 'NG', badgeBg: '#0284c7', price: '3.436', unit: 'USD / million BTUs', change: '−3.02%', positive: false },
  { symbol: 'BRN1!', name: 'Brent Crude', badge: 'BR', badgeBg: '#0f172a', price: '$76.85', change: '+0.81%', positive: true },
  { symbol: 'RB1!', name: 'RBOB Gasoline', badge: 'RB', badgeBg: '#ea580c', price: '$2.04', change: '+0.62%', positive: true },
  { symbol: 'HO1!', name: 'Heating Oil', badge: 'HO', badgeBg: '#475569', price: '$2.31', change: '−0.28%', positive: false },
  { symbol: 'ULS!', name: 'Low Sulfur Gasoil', badge: 'LG', badgeBg: '#0891b2', price: '$692.5', change: '+0.45%', positive: true },
]

export const METALS_FUTURES: CompactAsset[] = [
  { symbol: 'GC1!', name: 'Gold', badge: 'Au', badgeBg: '#d97706', price: '3,651.5', unit: 'USD / troy ounce', change: '+0.91%', positive: true },
  { symbol: 'SI1!', name: 'Silver Futures', badge: 'Ag', badgeBg: '#64748b', price: '$30.42', change: '+1.18%', positive: true },
  { symbol: 'HG1!', name: 'Copper', badge: 'Cu', badgeBg: '#b45309', price: '5.5125', unit: 'USD / pound', change: '+0.75%', positive: true },
  { symbol: 'PL1!', name: 'Platinum', badge: 'Pt', badgeBg: '#475569', price: '$956.4', change: '−0.34%', positive: false },
  { symbol: 'PA1!', name: 'Palladium', badge: 'Pd', badgeBg: '#334155', price: '$928.0', change: '−0.82%', positive: false },
  { symbol: 'ALI!', name: 'Aluminum', badge: 'Al', badgeBg: '#6b7280', price: '$2,542', change: '+0.56%', positive: true },
]

export const FUTURES_NEWS: NewsItem[] = [
  { id: 'fn-1', source: 'EnergyPulse', sourceColor: '#0f766e', sourceGlyph: 'E', time: '29m ago', headline: 'Natural gas surges on colder mid-January forecast across Midwest hubs' },
  { id: 'fn-2', source: 'MetalDesk', sourceColor: '#ca8a04', sourceGlyph: 'Au', time: '51m ago', headline: 'Gold holds steady as real rates stabilize ahead of thin year-end liquidity' },
  { id: 'fn-3', source: 'AgriWire', sourceColor: '#15803d', sourceGlyph: 'A', time: '1h ago', headline: 'Wheat futures firm as export inspections top consensus expectations' },
  { id: 'fn-4', source: 'EnergyPulse', sourceColor: '#0f766e', sourceGlyph: 'E', time: '2h ago', headline: 'US crude stockpiles post steeper-than-forecast weekly draw' },
  { id: 'fn-5', source: 'Valhalla Wire', sourceColor: '#111827', sourceGlyph: 'V', time: '2h ago', headline: 'Copper smelters negotiate lower treatment charges for 2027 contracts' },
  { id: 'fn-6', source: 'MetalDesk', sourceColor: '#ca8a04', sourceGlyph: 'Au', time: '3h ago', headline: 'Silver industrial demand forecast rises on solar grid buildout' },
  { id: 'fn-7', source: 'Reuters Brief', sourceColor: '#f57c00', sourceGlyph: 'R', time: '3h ago', headline: 'Brent-WTI spread narrows as Atlantic basin cargoes tighten' },
  { id: 'fn-8', source: 'AgriWire', sourceColor: '#15803d', sourceGlyph: 'A', time: '4h ago', headline: 'Coffee prices ease slightly after hitting multi-decade supply squeeze highs' },
  { id: 'fn-9', source: 'Global Desk', sourceColor: '#2962ff', sourceGlyph: 'G', time: '4h ago', headline: 'LNG freight rates soften despite steady European storage withdrawals' },
  { id: 'fn-10', source: 'MetalDesk', sourceColor: '#ca8a04', sourceGlyph: 'Au', time: '5h ago', headline: 'Platinum group metals steady following South African output update' },
  { id: 'fn-11', source: 'EnergyPulse', sourceColor: '#0f766e', sourceGlyph: 'E', time: '5h ago', headline: 'Refiners ramp distillate output ahead of peak winter heating demand' },
  { id: 'fn-12', source: 'AgriWire', sourceColor: '#15803d', sourceGlyph: 'A', time: '6h ago', headline: 'Soybean meal rebounds on firmer crush margins in South America' },
]

export const FOREX_IDEAS: ChartCardItem[] = [
  {
    id: 'fxi-1',
    title: 'USD/JPY testing upper boundary of ascending channel near 157',
    excerpt: 'Intervention watch intensifies as yield differentials stay wide into the final week of December.',
    author: 'Clara Weber',
    updated: '1 hour ago',
    comments: 49,
    boosts: 344,
    symbols: [
      { text: '$', bg: '#089981' },
      { text: '¥', bg: '#dc2626' },
    ],
    variant: 'peach',
    pattern: 'channel',
    positive: true,
    tickerLabel: 'USDJPY · 4H',
    timeframeLabel: '156.92 +0.34%',
  },
  {
    id: 'fxi-2',
    title: 'EUR/USD stabilizes near 1.049 ahead of ECB speaker slate',
    excerpt: 'Short-covering flows emerge after repeated failed breakdowns beneath the 1.042 horizontal pivot.',
    author: 'Marcus Laurent',
    updated: '2 hours ago',
    comments: 36,
    boosts: 279,
    symbols: [
      { text: '€', bg: '#274690' },
      { text: '$', bg: '#089981' },
    ],
    variant: 'ice',
    pattern: 'reversal',
    positive: true,
    tickerLabel: 'EURUSD · 4H',
    timeframeLabel: '1.0492 +0.28%',
  },
  {
    id: 'fxi-3',
    title: 'GBP/USD compresses tightly inside holiday range',
    excerpt: 'A clean break above 1.262 targets the 50-day moving average while downside support sits near 1.246.',
    author: 'Liam Novak',
    updated: '4 hours ago',
    comments: 21,
    boosts: 192,
    symbols: [
      { text: '£', bg: '#1e3a8a' },
      { text: '$', bg: '#089981' },
    ],
    variant: 'white',
    pattern: 'range',
    positive: false,
    tickerLabel: 'GBPUSD · 1D',
    timeframeLabel: '1.2548 −0.12%',
  },
]

export interface FxCrossRow {
  pair: string
  flag: 'EU' | 'JP' | 'GB' | 'AU' | 'CA' | 'CH' | 'NZ'
  price: string
  changes: Record<FxTimeframe, number>
}

export const FX_CROSS_ROWS: FxCrossRow[] = [
  { pair: 'EUR / USD', flag: 'EU', price: '1.0492', changes: { '1D': -0.24, '1W': 0.18, '1M': -1.42, '3M': -3.85, '6M': -2.14, YTD: -4.18, '1Y': -3.92 } },
  { pair: 'USD / JPY', flag: 'JP', price: '156.92', changes: { '1D': 0.88, '1W': 1.42, '1M': 2.76, '3M': 6.84, '6M': 3.45, YTD: 10.62, '1Y': 11.18 } },
  { pair: 'GBP / USD', flag: 'GB', price: '1.2548', changes: { '1D': -0.11, '1W': -0.45, '1M': -1.08, '3M': -2.92, '6M': -0.74, YTD: -1.48, '1Y': -1.16 } },
  { pair: 'AUD / USD', flag: 'AU', price: '0.6248', changes: { '1D': 0.56, '1W': -0.32, '1M': -2.64, '3M': -5.41, '6M': -4.22, YTD: -7.12, '1Y': -6.48 } },
  { pair: 'USD / CAD', flag: 'CA', price: '1.4382', changes: { '1D': 0.14, '1W': 0.68, '1M': 2.15, '3M': 5.12, '6M': 4.08, YTD: 7.42, '1Y': 6.95 } },
  { pair: 'USD / CHF', flag: 'CH', price: '0.8964', changes: { '1D': 0.62, '1W': 0.44, '1M': 1.38, '3M': 4.26, '6M': 1.92, YTD: 5.84, '1Y': 5.21 } },
  { pair: 'NZD / USD', flag: 'NZ', price: '0.5642', changes: { '1D': 0.22, '1W': -0.71, '1M': -3.12, '3M': -6.28, '6M': -5.44, YTD: -8.35, '1Y': -7.94 } },
  { pair: 'EUR / GBP', flag: 'EU', price: '0.8361', changes: { '1D': -0.19, '1W': 0.54, '1M': -0.38, '3M': -0.94, '6M': -1.42, YTD: -2.74, '1Y': -2.81 } },
]

export const FOREX_NEWS: NewsItem[] = [
  { id: 'fxn-1', source: 'FX Journal', sourceColor: '#be123c', sourceGlyph: 'F', time: '16m ago', headline: 'Dollar index consolidates near two-year peak ahead of year-end rebalancing' },
  { id: 'fxn-2', source: 'Global Desk', sourceColor: '#2962ff', sourceGlyph: 'G', time: '44m ago', headline: 'Yen slips slightly despite hawkish commentary from BoJ board members' },
  { id: 'fxn-3', source: 'EuroScope', sourceColor: '#274690', sourceGlyph: '€', time: '1h ago', headline: 'Euro traders gauge ECB rate-cut cadence into the first half of 2027' },
  { id: 'fxn-4', source: 'FX Journal', sourceColor: '#be123c', sourceGlyph: 'F', time: '1h ago', headline: 'Sterling finds modest bids as UK gilt yields keep pace with US Treasuries' },
  { id: 'fxn-5', source: 'AsiaLedger', sourceColor: '#334155', sourceGlyph: 'A', time: '2h ago', headline: 'Australian dollar rebounds off session lows following firmer iron ore print' },
  { id: 'fxn-6', source: 'MacroView', sourceColor: '#7c3aed', sourceGlyph: 'µ', time: '2h ago', headline: 'Swiss franc weakens marginally as safe-haven flows ebb in equity rally' },
  { id: 'fxn-7', source: 'Reuters Brief', sourceColor: '#f57c00', sourceGlyph: 'R', time: '3h ago', headline: 'Canadian dollar tracks crude oil higher after consecutive session declines' },
  { id: 'fxn-8', source: 'Global Desk', sourceColor: '#2962ff', sourceGlyph: 'G', time: '3h ago', headline: 'Emerging-market FX steadies as sovereign bond spreads stay contained' },
  { id: 'fxn-9', source: 'Valhalla Wire', sourceColor: '#111827', sourceGlyph: 'V', time: '4h ago', headline: 'Option implied volatility cools across G10 majors into holiday schedule' },
  { id: 'fxn-10', source: 'EuroScope', sourceColor: '#274690', sourceGlyph: '€', time: '5h ago', headline: 'Nordic currencies edge higher alongside recovering European gas reserves' },
  { id: 'fxn-11', source: 'FX Journal', sourceColor: '#be123c', sourceGlyph: 'F', time: '5h ago', headline: 'Carry trades regain traction as VIX holds well below historical average' },
  { id: 'fxn-12', source: 'AsiaLedger', sourceColor: '#334155', sourceGlyph: 'A', time: '6h ago', headline: 'Kiwi stays pressured near multi-year trough on dovish policy expectations' },
]

// ISO 3166-1 numeric code -> { name, rate } for real world-atlas countries-110m map
export const INFLATION_BY_ISO: Record<string, { name: string; rate: number }> = {
  '840': { name: 'United States', rate: 2.7 },
  '124': { name: 'Canada', rate: 1.9 },
  '484': { name: 'Mexico', rate: 4.5 },
  '076': { name: 'Brazil', rate: 4.9 },
  '032': { name: 'Argentina', rate: 16.4 },
  '152': { name: 'Chile', rate: 4.2 },
  '170': { name: 'Colombia', rate: 5.2 },
  '604': { name: 'Peru', rate: 2.3 },
  '862': { name: 'Venezuela', rate: 24.5 },
  '218': { name: 'Ecuador', rate: 1.5 },
  '068': { name: 'Bolivia', rate: 8.6 },
  '858': { name: 'Uruguay', rate: 5.0 },
  '600': { name: 'Paraguay', rate: 3.4 },
  '826': { name: 'United Kingdom', rate: 2.6 },
  '250': { name: 'France', rate: 1.3 },
  '276': { name: 'Germany', rate: 2.2 },
  '380': { name: 'Italy', rate: 1.4 },
  '724': { name: 'Spain', rate: 2.4 },
  '620': { name: 'Portugal', rate: 2.5 },
  '528': { name: 'Netherlands', rate: 3.8 },
  '056': { name: 'Belgium', rate: 3.2 },
  '756': { name: 'Switzerland', rate: 0.7 },
  '040': { name: 'Austria', rate: 1.9 },
  '616': { name: 'Poland', rate: 4.7 },
  '203': { name: 'Czechia', rate: 2.8 },
  '348': { name: 'Hungary', rate: 3.7 },
  '642': { name: 'Romania', rate: 5.1 },
  '752': { name: 'Sweden', rate: 1.6 },
  '578': { name: 'Norway', rate: 2.4 },
  '246': { name: 'Finland', rate: 1.0 },
  '208': { name: 'Denmark', rate: 1.8 },
  '372': { name: 'Ireland', rate: 1.0 },
  '300': { name: 'Greece', rate: 2.9 },
  '804': { name: 'Ukraine', rate: 11.2 },
  '643': { name: 'Russia', rate: 8.9 },
  '792': { name: 'Turkey', rate: 44.3 },
  '682': { name: 'Saudi Arabia', rate: 2.0 },
  '784': { name: 'United Arab Emirates', rate: 1.8 },
  '818': { name: 'Egypt', rate: 25.5 },
  '566': { name: 'Nigeria', rate: 28.2 },
  '710': { name: 'South Africa', rate: 2.9 },
  '504': { name: 'Morocco', rate: 0.8 },
  '012': { name: 'Algeria', rate: 4.6 },
  '404': { name: 'Kenya', rate: 2.8 },
  '231': { name: 'Ethiopia', rate: 17.5 },
  '288': { name: 'Ghana', rate: 21.8 },
  '024': { name: 'Angola', rate: 19.4 },
  '834': { name: 'Tanzania', rate: 3.1 },
  '180': { name: 'DR Congo', rate: 12.1 },
  '729': { name: 'Sudan', rate: 22.0 },
  '434': { name: 'Libya', rate: 2.4 },
  '364': { name: 'Iran', rate: 31.4 },
  '368': { name: 'Iraq', rate: 3.2 },
  '376': { name: 'Israel', rate: 3.4 },
  '398': { name: 'Kazakhstan', rate: 8.4 },
  '860': { name: 'Uzbekistan', rate: 9.8 },
  '586': { name: 'Pakistan', rate: 4.9 },
  '356': { name: 'India', rate: 5.5 },
  '050': { name: 'Bangladesh', rate: 10.6 },
  '156': { name: 'China', rate: 0.2 },
  '496': { name: 'Mongolia', rate: 8.1 },
  '392': { name: 'Japan', rate: 2.9 },
  '410': { name: 'South Korea', rate: 1.5 },
  '704': { name: 'Vietnam', rate: 2.9 },
  '764': { name: 'Thailand', rate: 1.0 },
  '458': { name: 'Malaysia', rate: 1.8 },
  '360': { name: 'Indonesia', rate: 1.6 },
  '608': { name: 'Philippines', rate: 2.5 },
  '104': { name: 'Myanmar', rate: 14.2 },
  '036': { name: 'Australia', rate: 2.8 },
  '554': { name: 'New Zealand', rate: 2.2 },
  '304': { name: 'Greenland', rate: 1.6 },
  '352': { name: 'Iceland', rate: 4.8 },
  '192': { name: 'Cuba', rate: 12.0 },
  '450': { name: 'Madagascar', rate: 7.4 },
  '508': { name: 'Mozambique', rate: 3.2 },
  '894': { name: 'Zambia', rate: 15.6 },
  '716': { name: 'Zimbabwe', rate: 23.0 },
  '072': { name: 'Botswana', rate: 2.7 },
  '516': { name: 'Namibia', rate: 3.4 },
  '466': { name: 'Mali', rate: 3.1 },
  '562': { name: 'Niger', rate: 4.4 },
  '148': { name: 'Chad', rate: 6.2 },
  '686': { name: 'Senegal', rate: 0.9 },
  '478': { name: 'Mauritania', rate: 2.6 },
  '120': { name: 'Cameroon', rate: 4.5 },
  '706': { name: 'Somalia', rate: 5.8 },
  '800': { name: 'Uganda', rate: 2.9 },
  '400': { name: 'Jordan', rate: 1.8 },
  '512': { name: 'Oman', rate: 0.9 },
  '887': { name: 'Yemen', rate: 18.0 },
  '004': { name: 'Afghanistan', rate: 3.5 },
  '762': { name: 'Tajikistan', rate: 3.6 },
  '417': { name: 'Kyrgyzstan', rate: 4.8 },
  '795': { name: 'Turkmenistan', rate: 6.0 },
  '144': { name: 'Sri Lanka', rate: 1.2 },
  '524': { name: 'Nepal', rate: 5.6 },
  '116': { name: 'Cambodia', rate: 2.1 },
  '418': { name: 'Laos', rate: 19.2 },
  '158': { name: 'Taiwan', rate: 2.1 },
  '598': { name: 'Papua New Guinea', rate: 3.8 },
  '112': { name: 'Belarus', rate: 5.7 },
  '100': { name: 'Bulgaria', rate: 2.0 },
  '688': { name: 'Serbia', rate: 4.3 },
  '191': { name: 'Croatia', rate: 3.4 },
  '703': { name: 'Slovakia', rate: 3.1 },
  '705': { name: 'Slovenia', rate: 1.8 },
  '233': { name: 'Estonia', rate: 3.7 },
  '428': { name: 'Latvia', rate: 2.2 },
  '440': { name: 'Lithuania', rate: 1.1 },
  '320': { name: 'Guatemala', rate: 2.4 },
  '340': { name: 'Honduras', rate: 4.1 },
  '558': { name: 'Nicaragua', rate: 3.7 },
  '188': { name: 'Costa Rica', rate: 0.4 },
  '591': { name: 'Panama', rate: 0.3 },
}

export const ECONOMIC_CALENDAR: CalendarEvent[] = [
  { id: 'ec-1', when: 'Dec 26 · 13:30 UTC', country: 'US', title: 'Initial Jobless Claims', actual: '219K', forecast: '224K', prior: '220K', impact: 2 },
  { id: 'ec-2', when: 'Dec 26 · 23:30 UTC', country: 'JP', title: 'Tokyo Core CPI YoY', actual: '2.4%', forecast: '2.5%', prior: '2.2%', impact: 3 },
  { id: 'ec-3', when: 'Dec 27 · 08:00 UTC', country: 'ES', title: 'Inflation Rate YoY Prel', actual: '2.8%', forecast: '2.6%', prior: '2.4%', impact: 2 },
  { id: 'ec-4', when: 'Dec 27 · 15:00 UTC', country: 'US', title: 'EIA Crude Oil Stocks Change', actual: '−4.2M', forecast: '−1.9M', prior: '−0.9M', impact: 2 },
  { id: 'ec-5', when: 'Dec 30 · 09:00 UTC', country: 'EU', title: 'Manufacturing PMI Final', actual: '—', forecast: '45.2', prior: '45.2', impact: 2 },
]

export const BROKERS: BrokerCard[] = [
  { name: 'Equiti', tagline: 'Forex, CFDs', tier: 'Platinum', badge: 'FEATURED', featured: true, assets: ['Forex', 'CFDs'], monogram: 'E', logoBg: '#5b3df5', rating: '4.8', ratingText: 'Excellent', reviews: '229', accounts: '580', highlight: 'Direct chart trading · $0 stock commissions', promotion: '100% extra trading bonus' },
  { name: 'Bitget', tagline: 'Crypto', tier: 'Gold', assets: ['Crypto'], monogram: 'B', logoBg: '#00b4d8', rating: '4.8', ratingText: 'Excellent', reviews: '7.9K', accounts: '81.4K', highlight: 'Copy trading · Launchpool rewards' },
  { name: 'ThinkMarkets', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'T', logoBg: '#1e88e5', rating: '4.6', ratingText: 'Excellent', reviews: '3.3K', accounts: '14.9K', highlight: 'Raw spreads from 0.0 pips · Fast execution' },
  { name: 'PrimeXBT', tagline: 'Crypto, Forex, CFDs', tier: 'Silver', assets: ['Crypto', 'Forex', 'CFDs'], monogram: 'P', logoBg: '#111827', rating: '4.6', ratingText: 'Excellent', reviews: '246', accounts: '2.5K', highlight: 'Multi-asset accounts · Short selling' },
  { name: 'FxPro', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'F', logoBg: '#d32f2f', rating: '4.6', ratingText: 'Excellent', reviews: '2.8K', accounts: '65.2K', highlight: 'Deep liquidity · Instant API integration' },
  { name: 'Pepperstone', tagline: 'Forex, CFDs', tier: 'Platinum', badge: 'BEST 2022', assets: ['Forex', 'CFDs'], monogram: 'P', logoBg: '#b71c1c', rating: '4.5', ratingText: 'Great', reviews: '37.1K', accounts: '223.9K', highlight: 'Multi-currency accounts · Low FX conversion', promotion: 'Free Valhalla plans' },
  { name: 'Tickmill', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'T', logoBg: '#00897b', rating: '4.5', ratingText: 'Great', reviews: '2.2K', accounts: '44.7K', highlight: 'Low commissions · Fast withdrawals', promotion: 'Free Valhalla plans' },
  { name: 'Fusion Markets', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'F', logoBg: '#283593', rating: '4.5', ratingText: 'Great', reviews: '3.6K', accounts: '32.8K', highlight: 'Low-cost forex · Global markets' },
  { name: 'NinjaTrader', tagline: 'Futures', tier: 'Platinum', assets: ['Futures'], monogram: 'N', logoBg: '#37474f', rating: '4.5', ratingText: 'Great', reviews: '3K', accounts: '71.4K', highlight: 'Futures trading · Advanced charting', promotion: 'Get $250', learnOnly: true },
  { name: 'Trade Nation', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'T', logoBg: '#ef6c00', rating: '4.4', ratingText: 'Very Good', reviews: '2.6K', accounts: '33K', highlight: 'Fixed spreads · No commission' },
  { name: 'OKX', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'O', logoBg: '#0b0e11', rating: '4.4', ratingText: 'Very Good', reviews: '22.7K', accounts: '284.1K', highlight: 'Spot and derivatives · Web3 wallet', promotion: 'Unlock Valhalla Plus!' },
  { name: 'IC', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'I', logoBg: '#1565c0', rating: '4.4', ratingText: 'Very Good', reviews: '8.5K', accounts: '89.8K', highlight: 'Global forex and CFDs' },
  { name: 'Bybit', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'B', logoBg: '#f7a600', rating: '4.4', ratingText: 'Very Good', reviews: '29K', accounts: '420.8K', highlight: 'Derivatives exchange · Fast matching', promotion: 'Trade & win $10,000 USDT' },
  { name: 'Kraken', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'K', logoBg: '#5741d9', rating: '4.3', ratingText: 'Good', reviews: '667', accounts: '11.7K', highlight: 'Secure crypto exchange', learnOnly: true },
  { name: 'FXCM', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'F', logoBg: '#c62828', rating: '4.3', ratingText: 'Good', reviews: '8K', accounts: '51.1K', highlight: 'Forex and CFD trading' },
  { name: 'CMC Markets', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'C', logoBg: '#0277bd', rating: '4.2', ratingText: 'Good', reviews: '1.3K', accounts: '12.7K', highlight: 'Spread betting and CFDs' },
  { name: 'Binance', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'B', logoBg: '#f0b90b', rating: '4.2', ratingText: 'Good', reviews: '45.3K', accounts: '851.9K', highlight: 'Largest crypto exchange', learnOnly: true },
  { name: 'B2PRIME', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'B', logoBg: '#2e7d32', rating: '4.1', ratingText: 'Above Average', reviews: '36', accounts: '143', highlight: 'Prime brokerage services' },
  { name: 'WhiteBIT', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'W', logoBg: '#455a64', rating: '4.1', ratingText: 'Above Average', reviews: '1.5K', accounts: '6.1K', highlight: 'Crypto exchange and wallet', promotion: 'Cyber Monday Cashback' },
  { name: 'FP Markets', tagline: 'Forex, CFDs', tier: 'Platinum', assets: ['Forex', 'CFDs'], monogram: 'F', logoBg: '#6a1b9a', rating: '4.0', ratingText: 'Above Average', reviews: '2.5K', accounts: '25.5K', highlight: 'Forex and CFDs' },
  { name: 'Gate', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'G', logoBg: '#00a67e', rating: '4.0', ratingText: 'Above Average', reviews: '2.8K', accounts: '16.2K', highlight: 'Wide crypto listings', promotion: 'Win $3,500 Airdrop Now' },
  { name: 'Crypto.com Exchange', tagline: 'Crypto', tier: 'Platinum', assets: ['Crypto'], monogram: 'C', logoBg: '#1a237e', rating: '3.9', ratingText: 'Above Average', reviews: '123', accounts: '5.8K', highlight: 'Crypto exchange and app', promotion: 'Valhalla Plus and more!', learnOnly: true },
]

export const FOOTER_COLUMNS: { heading: string; links: string[] }[][] = [
  [
    { heading: 'More than a product', links: ['Ultra Charts'] },
    { heading: 'Screeners', links: ['Stocks', 'ETFs', 'Bonds', 'Crypto coins', 'CEX pairs', 'DEX pairs', 'Pine'] },
    { heading: 'Heatmaps', links: ['Stocks', 'ETFs', 'Crypto coins'] },
    { heading: 'Calendars', links: ['Economic', 'Earnings', 'Dividends', 'IPOs'] },
    { heading: 'More products', links: ['News Flow', 'Portfolios', 'Yield Curves', 'Options', 'Macro Maps', 'Pine Script®', 'MCP Server'] },
    { heading: 'Apps', links: ['Mobile', 'Desktop'] },
  ],
  [
    { heading: 'Tools & subscriptions', links: ['Features', 'Pricing', 'Market data', 'Gift plans'] },
    { heading: 'Trading', links: ['Overview', 'Brokers', 'Brokers comparison', 'The Leap'] },
    { heading: 'Special offers', links: ['CME Group futures', 'Eurex futures', 'US stocks bundle'] },
    { heading: 'About company', links: ['Who we are', 'Space mission', 'Blog', 'Help Center', 'Careers', 'Media kit'] },
    { heading: 'Merch', links: ['Tarot cards for traders', 'The C63 TradeTime'] },
    { heading: 'Policies & security', links: ['Terms of Use', 'Disclaimer', 'Privacy Policy', 'Cookies Policy', 'Accessibility Statement', 'Trust Center', 'Security tips', 'Bug Bounty program', 'Status page'] },
  ],
  [
    { heading: 'Community', links: ['Social network', 'Wall of Love', 'Refer a friend', 'Creator program', 'House Rules', 'Moderators'] },
    { heading: 'Ideas', links: ['Trading', 'Education', 'Editors’ picks'] },
    { heading: 'Pine Script', links: ['Indicators & strategies', 'Wizards', 'Freelancers', 'Marketplace'] },
  ],
  [
    { heading: 'Business solutions', links: ['Widgets', 'Charting libraries', 'Lightweight Charts™', 'Advanced Charts', 'Trading Platform'] },
    { heading: 'Growth opportunities', links: ['Advertising', 'Brokerage integration', 'Partner program', 'Education program'] },
  ],
]
