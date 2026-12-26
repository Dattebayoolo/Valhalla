/* ---------- News page ---------- */

export type NewsStory = {
  id: string
  time: string
  source: string
  sourceColor: string
  glyph: string
  headline: string
  tag?: string
}

export const NEWS_TOP: NewsStory[] = [
  { id: 'nt-1', time: '20 hours ago', source: 'Valhalla', sourceColor: '#f7931a', glyph: '₿', headline: 'BTCUSD: Bitcoin Hits $50,000 Just in Time for Christmas. But a $10 Billion Test Is Here.' },
  { id: 'nt-2', time: '20 hours ago', source: 'Valhalla', sourceColor: '#111827', glyph: 'A', headline: 'ANT: Anthropic Stock Hits All-Time High. Is That the Gift That Keeps on Giving?' },
  { id: 'nt-3', time: '20 hours ago', source: 'Valhalla', sourceColor: '#d93040', glyph: '500', headline: 'SPX: S&P 500 Chases Record High as Christmas Rally Gains Steam. Can Santa Deliver?' },
  { id: 'nt-4', time: '2 days ago', source: 'Valhalla', sourceColor: '#089981', glyph: '$', headline: 'DXY: US Dollar Eyes 8% Annual Gain for Best Year Since 2022. What’s Driving the Long Bets?' },
  { id: 'nt-5', time: '2 days ago', source: 'Valhalla', sourceColor: '#0f9bb5', glyph: 'N', headline: 'Nasdaq Reclaims 25,000, Dow Tops 50,000, S&P 500 Nears 7,400: Christmas Rally Is So Back' },
  { id: 'nt-6', time: '2 days ago', source: 'Valhalla', sourceColor: '#1e40af', glyph: '600', headline: 'SXXP: STOXX 600 Extends Winning Streak to Five Days as European Stocks Join Christmas Rally' },
  { id: 'nt-7', time: '2 days ago', source: 'Valhalla', sourceColor: '#f7931a', glyph: '₿', headline: 'BTCUSD: Bitcoin Surges Past $49,000 as Anthropic Offers Hope Against Quantum Threat' },
  { id: 'nt-8', time: '2 days ago', source: 'Valhalla', sourceColor: '#76b900', glyph: 'N', headline: 'NVDA: Nvidia Stock Slides 4.6% After Credit Rating Downgrade Deepens Chip Export Troubles' },
  { id: 'nt-9', time: '2 days ago', source: 'Valhalla', sourceColor: '#0f9bb5', glyph: 'N', headline: 'IXIC: Nasdaq Slips 1.1% as Fresh Chip Export Restrictions Threaten Christmas Rally' },
  { id: 'nt-10', time: '3 days ago', source: 'Valhalla', sourceColor: '#f7931a', glyph: '₿', headline: 'BTCUSD: Bitcoin Struggles Near $45,000 as Crypto Faces Historic Back-to-Back Annual Losses' },
  { id: 'nt-11', time: '3 days ago', source: 'Valhalla', sourceColor: '#d93040', glyph: '500', headline: 'SPX: S&P 500 Extends Winning Streak to Four Days Despite Treasury Yields Crossing 5%' },
  { id: 'nt-12', time: '3 days ago', source: 'Valhalla', sourceColor: '#1e40af', glyph: '600', headline: 'SXXP: STOXX 600 Extends Christmas Rally as Defense Stocks Surge, Carmakers Dodge Tariffs' },
  { id: 'nt-13', time: '4 days ago', source: 'Valhalla', sourceColor: '#111827', glyph: 'A', headline: 'ANT: Anthropic Stock at Record High Ahead of Nasdaq 100 Debut, CoreWeave Departs' },
  { id: 'nt-14', time: '4 days ago', source: 'Valhalla', sourceColor: '#ca8a04', glyph: 'Au', headline: 'XAUUSD: Gold Hovers Below $3,700 as Christmas-Week Inflation Test Looms' },
  { id: 'nt-15', time: '4 days ago', source: 'Valhalla', sourceColor: '#089981', glyph: 'ES', headline: 'ES: S&P 500 Futures Steady as Wall Street Bets on Christmas Rally After 6% Three-Day Surge' },
  { id: 'nt-16', time: 'Dec 17', source: 'Valhalla', sourceColor: '#dc2626', glyph: '¥', headline: 'USDJPY: Yen Edges Higher as Bank of Japan Raises Interest Rates to 31-Year High of 1.5%' },
  { id: 'nt-17', time: 'Dec 17', source: 'Valhalla', sourceColor: '#089981', glyph: 'M', headline: 'MU: Micron Stock Drops 6% Despite Record Revenue and $36 Billion Buyback Expansion' },
  { id: 'nt-18', time: 'Dec 17', source: 'Valhalla', sourceColor: '#d93040', glyph: '500', headline: 'SPX: S&P 500 Surges 3.2% as Semiconductor Stocks Power Spectacular Comeback' },
]

export const NEWS_MARKET_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'stocks', label: 'Stocks' },
  { id: 'etfs', label: 'ETFs' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'forex', label: 'Forex' },
  { id: 'indices', label: 'Indices' },
  { id: 'futures', label: 'Futures' },
  { id: 'bonds', label: 'Government bonds' },
  { id: 'corp-bonds', label: 'Corporate bonds' },
]

export const NEWS_MARKETS: NewsStory[] = [
  { id: 'nm-1', time: '3 hours ago', source: 'Binance News', sourceColor: '#f0b90b', glyph: 'B', headline: 'Tokyo Electric Power Grid Sells Agile Energy X, Which Plans Bitcoin Mining Restart Using Hot Spring-Associated Gas', tag: 'crypto' },
  { id: 'nm-2', time: '4 hours ago', source: 'Binance News', sourceColor: '#0f9bb5', glyph: 'B', headline: 'Japan Post Bank Says International Remittance System Breached, Customer Data Exposed', tag: 'stocks' },
  { id: 'nm-3', time: '4 hours ago', source: 'Seeking Alpha', sourceColor: '#1e40af', glyph: 'S', headline: 'SoftBank’s $500B Ohio data center bet tested by unit IPO pause: Bloomberg', tag: 'stocks' },
  { id: 'nm-4', time: '4 hours ago', source: 'Binance News', sourceColor: '#627eea', glyph: 'Ξ', headline: '10x Research Sees Bullish Signal in Ethereum Trend Model, but Reversal Awaits Key Price Level', tag: 'crypto' },
  { id: 'nm-5', time: '5 hours ago', source: 'Binance News', sourceColor: '#089981', glyph: 'S', headline: 'SBI-Affiliated Managers and DigiFT Plan JYM Fund Launch in Singapore on January 15, 2027', tag: 'etfs' },
  { id: 'nm-6', time: '5 hours ago', source: 'bne Intellinews', sourceColor: '#c8102e', glyph: 'b', headline: 'Japan’s Marubeni signs 20-year US LNG deal as Hormuz risks spur diversification', tag: 'futures' },
  { id: 'nm-7', time: '5 hours ago', source: 'Binance News', sourceColor: '#f0b90b', glyph: 'B', headline: 'BNB Chain Tests Quantum-Resistant Transfers on BSC Testnet', tag: 'crypto' },
  { id: 'nm-8', time: '5 hours ago', source: 'Binance News', sourceColor: '#0052ff', glyph: 'C', headline: 'COIN Available for 24/7 Trading on Trade.xyz and HyperliquidX This Weekend', tag: 'stocks' },
  { id: 'nm-9', time: '5 hours ago', source: 'Bloomingbit', sourceColor: '#166534', glyph: 'J', headline: 'JPYC Raises Additional Series B Funding From US VC, Total Reaches 6.6 Billion Yen', tag: 'forex' },
  { id: 'nm-10', time: '6 hours ago', source: 'Benzinga', sourceColor: '#0ea5e9', glyph: 'B', headline: 'SpaceX in 2026: From a Record IPO to a Historic Starship Catch, Elon Musk’s SpaceX Had a Year to Remember', tag: 'stocks' },
  { id: 'nm-11', time: 'Dec 17', source: 'Valhalla', sourceColor: '#dc2626', glyph: '¥', headline: 'USDJPY: Yen Edges Higher as Bank of Japan Raises Interest Rates to 31-Year High of 1.5%', tag: 'forex' },
  { id: 'nm-12', time: '3 days ago', source: 'Valhalla', sourceColor: '#d93040', glyph: '500', headline: 'SPX: S&P 500 Extends Winning Streak to Four Days Despite Treasury Yields Crossing 5%', tag: 'indices' },
  { id: 'nm-13', time: '3 days ago', source: 'Valhalla', sourceColor: '#ca8a04', glyph: 'Au', headline: 'XAUUSD: Gold Hovers Below $3,700 as Christmas-Week Inflation Test Looms', tag: 'futures' },
  { id: 'nm-14', time: '3 days ago', source: 'Valhalla', sourceColor: '#5c8dff', glyph: 'U', headline: 'US 10-year Treasury yield crosses 5% as term premium builds', tag: 'bonds' },
  { id: 'nm-15', time: '4 days ago', source: 'Valhalla', sourceColor: '#5c8dff', glyph: 'I', headline: 'Investment-grade corporate bond spreads tighten to lowest level since 2021', tag: 'corp-bonds' },
]

export const NEWS_CORP_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ipos', label: 'IPOs' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'calls', label: 'Earnings calls' },
  { id: 'dividends', label: 'Dividends' },
  { id: 'buybacks', label: 'Share buybacks' },
  { id: 'strategy', label: 'Strategy, business, and products' },
  { id: 'ma', label: 'Mergers and acquisitions' },
  { id: 'analysts', label: 'Analysts' },
  { id: 'insiders', label: 'Insider trading' },
]

export const NEWS_CORPORATE: NewsStory[] = [
  { id: 'nc-1', time: '5 hours ago', source: 'Valhalla', sourceColor: '#5c8dff', glyph: 'V', headline: 'Stabilus SE (STM) Managing Body Member Buys $100.9K in Shares', tag: 'insiders' },
  { id: 'nc-2', time: '5 hours ago', source: 'Valhalla', sourceColor: '#1e40af', glyph: 'A', headline: 'AIXTRON SE (AIXA) Goldman Sachs Reports 7.94% Total Position, Down From 8.62%', tag: 'analysts' },
  { id: 'nc-3', time: '6 hours ago', source: 'Valhalla', sourceColor: '#7c3aed', glyph: 'A', headline: 'AUTO1 Group SE (AG1) Morgan Stanley Reports 26.83% Total Position', tag: 'analysts' },
  { id: 'nc-4', time: '4 hours ago', source: 'Seeking Alpha', sourceColor: '#1e40af', glyph: 'S', headline: 'SoftBank’s $500B Ohio data center bet tested by unit IPO pause: Bloomberg', tag: 'ipos' },
  { id: 'nc-5', time: '6 hours ago', source: 'Benzinga', sourceColor: '#0ea5e9', glyph: 'B', headline: 'SpaceX in 2026: From a Record IPO to a Historic Starship Catch, Elon Musk’s SpaceX Had a Year to Remember', tag: 'ipos' },
  { id: 'nc-6', time: 'Dec 17', source: 'Valhalla', sourceColor: '#089981', glyph: 'M', headline: 'MU: Micron Stock Drops 6% Despite Record Revenue and $36 Billion Buyback Expansion', tag: 'buybacks' },
  { id: 'nc-7', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'CrowdStrike to buy Zscaler in $43.9bn deal', tag: 'ma' },
  { id: 'nc-8', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Var Energi to snap up ConocoPhillips’ Norwegian assets in $4.4bn deal', tag: 'ma' },
  { id: 'nc-9', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Titon Holdings shares surge after Volution £14m takeover deal agreed', tag: 'ma' },
  { id: 'nc-10', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Drax hikes FY26 profit guidance, outlines £1bn EBITDA target', tag: 'earnings' },
  { id: 'nc-11', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Crest Nicholson warns of deeper FY losses, shares tumble', tag: 'calls' },
  { id: 'nc-12', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Caterer Compass to shift primary listing from London to US - report', tag: 'strategy' },
  { id: 'nc-13', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Next says third-party supplier has been hacked', tag: 'strategy' },
  { id: 'nc-14', time: 'Dec 24', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Investec to take stake in South Africa’s Shoprite', tag: 'ma' },
  { id: 'nc-15', time: '2 days ago', source: 'Valhalla', sourceColor: '#5c8dff', glyph: 'V', headline: 'Dividend aristocrats attract renewed inflows during low-volume trading week', tag: 'dividends' },
]

export const NEWS_CRYPTO: NewsStory[] = [
  { id: 'nx-1', time: '2 hours ago', source: 'Binance News', sourceColor: '#f0b90b', glyph: 'B', headline: 'Bitcoin holds above $48,000 as ETF inflows offset year-end profit taking' },
  { id: 'nx-2', time: '3 hours ago', source: 'Beincrypto', sourceColor: '#0ea5e9', glyph: 'B', headline: 'Ethereum validators queue grows as staking demand returns in December' },
  { id: 'nx-3', time: '4 hours ago', source: 'Binance News', sourceColor: '#f7931a', glyph: '₿', headline: 'Tokyo Electric Power Grid Sells Agile Energy X, Which Plans Bitcoin Mining Restart Using Hot Spring-Associated Gas' },
  { id: 'nx-4', time: '4 hours ago', source: 'Valhalla', sourceColor: '#627eea', glyph: 'Ξ', headline: '10x Research Sees Bullish Signal in Ethereum Trend Model, but Reversal Awaits Key Price Level' },
  { id: 'nx-5', time: '5 hours ago', source: 'Binance News', sourceColor: '#f0b90b', glyph: 'B', headline: 'BNB Chain Tests Quantum-Resistant Transfers on BSC Testnet' },
  { id: 'nx-6', time: '6 hours ago', source: 'Valhalla', sourceColor: '#f7931a', glyph: '₿', headline: 'BTCUSD: Bitcoin Faces $10 Billion Options Expiry Test Into Year-End' },
]

export const NEWS_ECONOMY: NewsStory[] = [
  { id: 'ne-1', time: '2 hours ago', source: 'Valhalla', sourceColor: '#5c8dff', glyph: 'V', headline: 'US initial jobless claims fall to 219K, below forecast of 224K' },
  { id: 'ne-2', time: '5 hours ago', source: 'Valhalla', sourceColor: '#dc2626', glyph: '¥', headline: 'Tokyo core CPI cools to 2.4% in December as energy subsidies fade' },
  { id: 'ne-3', time: '8 hours ago', source: 'Valhalla', sourceColor: '#089981', glyph: 'E', headline: 'Spain inflation rate rises to 2.8% year over year in preliminary December reading' },
  { id: 'ne-4', time: '1 day ago', source: 'Valhalla', sourceColor: '#166534', glyph: '$', headline: 'EIA crude oil inventories fall by 4.2 million barrels, more than expected' },
  { id: 'ne-5', time: '2 days ago', source: 'Valhalla', sourceColor: '#5c8dff', glyph: 'P', headline: 'Euro area manufacturing PMI holds at 45.2 in final December estimate' },
  { id: 'ne-6', time: '3 days ago', source: 'Valhalla', sourceColor: '#b45309', glyph: 'G', headline: 'Bank of Japan raises its policy rate to 1.5%, the highest level in 31 years' },
]

export const NEWS_PROVIDERS: { name: string; glyph: string; color: string }[] = [
  { name: 'ShareCast', glyph: 'S', color: '#166534' },
  { name: 'dpa-AFX', glyph: 'd', color: '#b45309' },
  { name: 'Mace News', glyph: 'M', color: '#7c3aed' },
  { name: 'BusinessWire', glyph: 'BW', color: '#1e40af' },
  { name: 'Valhalla', glyph: 'V', color: '#5c8dff' },
  { name: 'Seeking Alpha', glyph: 'S', color: '#1e40af' },
  { name: 'MarketBeat', glyph: 'M', color: '#089981' },
  { name: 'Barchart', glyph: 'B', color: '#0ea5e9' },
  { name: 'CME Group', glyph: 'C', color: '#0369a1' },
  { name: 'Quartr', glyph: 'Q', color: '#111827' },
  { name: 'Quartr Insights', glyph: 'QI', color: '#374151' },
  { name: 'Beincrypto', glyph: 'b', color: '#0ea5e9' },
  { name: 'Zacks', glyph: 'Z', color: '#15803d' },
  { name: 'Stock Story', glyph: 'SS', color: '#9333ea' },
  { name: 'Market Index', glyph: 'MI', color: '#be123c' },
]

export const NEWS_PROVIDER_STORIES: NewsStory[] = [
  { id: 'np-1', time: 'Nov 23', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Tuesday preview: Kingfisher, Marston’s results due; German Ifo in focus' },
  { id: 'np-2', time: 'Nov 23', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Broker tips: Big Yellow, Cerillion' },
  { id: 'np-3', time: 'Nov 23', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Canaccord Genuity cuts Cerillion target price, sees buying opportunity despite softer FY26' },
  { id: 'np-4', time: 'Nov 23', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Eurozone economy holds firm despite French weakness' },
  { id: 'np-5', time: 'Nov 23', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'UK manufacturing sector grows at fastest pace in more than two years' },
  { id: 'np-6', time: 'Nov 23', source: 'ShareCast', sourceColor: '#166534', glyph: 'S', headline: 'Drax hikes FY26 profit guidance, outlines £1bn EBITDA target' },
]

/* ---------- Economic calendar page ---------- */

export type CalCategory =
  | 'all'
  | 'inflation'
  | 'employment'
  | 'gdp'
  | 'rates'
  | 'housing'
  | 'trade'
  | 'manufacturing'
  | 'other'

export const CAL_CATEGORIES: { id: CalCategory; label: string }[] = [
  { id: 'all', label: 'All categories' },
  { id: 'inflation', label: 'Inflation' },
  { id: 'employment', label: 'Employment' },
  { id: 'gdp', label: 'GDP' },
  { id: 'rates', label: 'Interest rates' },
  { id: 'housing', label: 'Housing' },
  { id: 'trade', label: 'Trade' },
  { id: 'manufacturing', label: 'Manufacturing' },
  { id: 'other', label: 'Other' },
]

export const CAL_TIMEZONES: { id: string; label: string; shift: number }[] = [
  { id: 'UTC', label: 'UTC', shift: 0 },
  { id: 'NY', label: 'New York', shift: -5 },
  { id: 'LON', label: 'London', shift: 0 },
  { id: 'TYO', label: 'Tokyo', shift: 9 },
]

export const CAL_DAYS: { key: string; label: string }[] = [
  { key: 'mon', label: 'Monday, December 21' },
  { key: 'tue', label: 'Tuesday, December 22' },
  { key: 'wed', label: 'Wednesday, December 23' },
  { key: 'thu', label: 'Thursday, December 24' },
  { key: 'fri', label: 'Friday, December 25' },
  { key: 'sat', label: 'Saturday, December 26' },
  { key: 'sun', label: 'Sunday, December 27' },
]

export type CalEvent = {
  id: string
  day: string
  time: string
  country: string
  code: string
  color: string
  impact: 1 | 2 | 3
  title: string
  actual: string
  forecast: string
  prior: string
  category: CalCategory
  major: boolean
}

export const CAL_EVENTS: CalEvent[] = [
  // Monday, December 21
  { id: 'ce-1', day: 'mon', time: '00:30', country: 'Australia', code: 'AU', color: '#1e40af', impact: 1, title: 'Housing Credit MoM', actual: '0.4%', forecast: '—', prior: '0.4%', category: 'housing', major: true },
  { id: 'ce-1a', day: 'mon', time: '00:30', country: 'Australia', code: 'AU', color: '#1e40af', impact: 1, title: 'Money Supply M3', actual: '3,525 B A$', forecast: '—', prior: '3,512 B A$', category: 'other', major: true },
  { id: 'ce-2', day: 'mon', time: '00:30', country: 'Australia', code: 'AU', color: '#1e40af', impact: 1, title: 'Private Sector Credit MoM', actual: '0.6%', forecast: '—', prior: '0.5%', category: 'housing', major: true },
  { id: 'ce-2a', day: 'mon', time: '00:30', country: 'Australia', code: 'AU', color: '#1e40af', impact: 1, title: 'Private Sector Credit YoY', actual: '8%', forecast: '—', prior: '8.1%', category: 'housing', major: true },
  { id: 'ce-3', day: 'mon', time: '01:00', country: 'Mainland China', code: 'CN', color: '#de2910', impact: 3, title: 'Loan Prime Rate 1Y', actual: '3%', forecast: '—', prior: '3%', category: 'rates', major: true },
  { id: 'ce-4', day: 'mon', time: '01:00', country: 'Mainland China', code: 'CN', color: '#de2910', impact: 3, title: 'Loan Prime Rate 5Y', actual: '3.5%', forecast: '—', prior: '3.5%', category: 'rates', major: true },
  { id: 'ce-5', day: 'mon', time: '07:00', country: 'Turkey', code: 'TR', color: '#b91c1c', impact: 1, title: 'Business Confidence', actual: '94.5', forecast: '—', prior: '99.2', category: 'other', major: true },
  { id: 'ce-6', day: 'mon', time: '07:00', country: 'Turkey', code: 'TR', color: '#b91c1c', impact: 1, title: 'Capacity Utilization', actual: '73.4%', forecast: '—', prior: '74.4%', category: 'manufacturing', major: true },
  { id: 'ce-6a', day: 'mon', time: '07:00', country: 'Turkey', code: 'TR', color: '#b91c1c', impact: 1, title: 'Consumer Confidence', actual: '85.6', forecast: '—', prior: '86.8', category: 'other', major: true },
  { id: 'ce-6b', day: 'mon', time: '08:30', country: 'South Africa', code: 'ZA', color: '#15803d', impact: 1, title: 'SACCI Business Confidence', actual: '137.2', forecast: '—', prior: '134.3', category: 'other', major: true },
  { id: 'ce-6c', day: 'mon', time: '09:30', country: 'South Africa', code: 'ZA', color: '#15803d', impact: 1, title: 'SACCI Business Confidence', actual: '136.5', forecast: '—', prior: '137.2', category: 'other', major: true },
  { id: 'ce-6d', day: 'mon', time: '11:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 1, title: 'CBI Distributive Trades', actual: '−16', forecast: '—', prior: '9', category: 'trade', major: true },
  { id: 'ce-7', day: 'mon', time: '11:00', country: 'European Union', code: 'EU', color: '#1e3a8a', impact: 2, title: 'Consumer Confidence Flash', actual: '−16.1', forecast: '−16.6', prior: '−16.9', category: 'other', major: true },
  { id: 'ce-8', day: 'mon', time: '13:30', country: 'USA', code: 'US', color: '#b22234', impact: 1, title: 'Chicago Fed National Activity Index', actual: '−0.15', forecast: '—', prior: '0', category: 'other', major: true },
  { id: 'ce-9', day: 'mon', time: '16:30', country: 'USA', code: 'US', color: '#b22234', impact: 1, title: '3-Month Bill Auction', actual: '4.345%', forecast: '—', prior: '4.28%', category: 'rates', major: true },
  { id: 'ce-10', day: 'mon', time: '16:30', country: 'USA', code: 'US', color: '#b22234', impact: 1, title: '6-Month Bill Auction', actual: '4.5%', forecast: '—', prior: '4.435%', category: 'rates', major: true },
  { id: 'ce-11', day: 'mon', time: '21:00', country: 'Argentina', code: 'AR', color: '#0ea5e9', impact: 1, title: 'Economic Activity YoY', actual: '−1.8%', forecast: '−1.2%', prior: '−1.2%', category: 'gdp', major: false },
  { id: 'ce-12', day: 'mon', time: '22:00', country: 'South Korea', code: 'KR', color: '#1d4ed8', impact: 1, title: 'PPI YoY', actual: '6.6%', forecast: '—', prior: '7.3%', category: 'inflation', major: false },
  // Tuesday, December 22
  { id: 'ce-13', day: 'tue', time: '07:00', country: 'Germany', code: 'DE', color: '#111827', impact: 1, title: 'New Car Registrations MoM', actual: '2.8%', forecast: '—', prior: '−0.9%', category: 'other', major: true },
  { id: 'ce-14', day: 'tue', time: '07:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 1, title: 'New Passenger Car Registrations YoY', actual: '5.6%', forecast: '—', prior: '5.4%', category: 'other', major: true },
  { id: 'ce-15', day: 'tue', time: '08:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 3, title: 'GDP Growth Rate QoQ Final', actual: '0.6%', forecast: '0.7%', prior: '0.5%', category: 'gdp', major: true },
  { id: 'ce-16', day: 'tue', time: '08:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 2, title: 'GDP Growth Rate YoY Final', actual: '1.8%', forecast: '1.9%', prior: '1.4%', category: 'gdp', major: true },
  { id: 'ce-17', day: 'tue', time: '08:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 2, title: 'Business Investment QoQ Final', actual: '2.4%', forecast: '—', prior: '1.4%', category: 'gdp', major: true },
  { id: 'ce-18', day: 'tue', time: '08:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 2, title: 'Current Account', actual: '−14.013 B £', forecast: '—', prior: '−13.972 B £', category: 'trade', major: true },
  { id: 'ce-19', day: 'tue', time: '08:00', country: 'United Kingdom', code: 'GB', color: '#012169', impact: 2, title: 'Public Sector Net Borrowing Ex Banks', actual: '8.675 B £', forecast: '10.2 B £', prior: '16.378 B £', category: 'other', major: true },
  { id: 'ce-20', day: 'tue', time: '08:00', country: 'Italy', code: 'IT', color: '#008c45', impact: 1, title: 'PPI MoM', actual: '0.3%', forecast: '—', prior: '1.6%', category: 'inflation', major: true },
  { id: 'ce-21', day: 'tue', time: '09:30', country: 'Mainland China', code: 'CN', color: '#de2910', impact: 1, title: 'Foreign Direct Investment (YTD) YoY', actual: '−4.6%', forecast: '—', prior: '−2.4%', category: 'trade', major: true },
  { id: 'ce-22', day: 'tue', time: '10:00', country: 'South Africa', code: 'ZA', color: '#15803d', impact: 1, title: 'Leading Business Cycle Indicator', actual: '120', forecast: '—', prior: '120.53', category: 'other', major: false },
  // Wednesday, December 23
  { id: 'ce-23', day: 'wed', time: '13:30', country: 'USA', code: 'US', color: '#b22234', impact: 3, title: 'GDP Growth Rate QoQ Final', actual: '2.4%', forecast: '2.3%', prior: '2.1%', category: 'gdp', major: true },
  { id: 'ce-24', day: 'wed', time: '13:30', country: 'USA', code: 'US', color: '#b22234', impact: 2, title: 'Initial Jobless Claims', actual: '219K', forecast: '224K', prior: '220K', category: 'employment', major: true },
  { id: 'ce-25', day: 'wed', time: '15:00', country: 'USA', code: 'US', color: '#b22234', impact: 2, title: 'Existing Home Sales', actual: '4.12 M', forecast: '4.08 M', prior: '4.05 M', category: 'housing', major: true },
  { id: 'ce-26', day: 'wed', time: '15:30', country: 'USA', code: 'US', color: '#b22234', impact: 2, title: 'EIA Crude Oil Stocks Change', actual: '−4.2 M', forecast: '−1.9 M', prior: '−0.9 M', category: 'trade', major: true },
  { id: 'ce-27', day: 'wed', time: '15:00', country: 'European Union', code: 'EU', color: '#1e3a8a', impact: 2, title: 'Consumer Confidence Final', actual: '−16.1', forecast: '−16.6', prior: '−16.9', category: 'other', major: true },
  // Thursday, December 24
  { id: 'ce-28', day: 'thu', time: '07:00', country: 'Germany', code: 'DE', color: '#111827', impact: 1, title: 'Import Prices MoM', actual: '−0.2%', forecast: '0.1%', prior: '−0.2%', category: 'inflation', major: true },
  { id: 'ce-29', day: 'thu', time: '13:30', country: 'USA', code: 'US', color: '#b22234', impact: 2, title: 'Durable Goods Orders MoM', actual: '1.2%', forecast: '0.6%', prior: '−0.4%', category: 'manufacturing', major: true },
  { id: 'ce-30', day: 'thu', time: '15:00', country: 'USA', code: 'US', color: '#b22234', impact: 2, title: 'New Home Sales', actual: '0.66 M', forecast: '0.65 M', prior: '0.64 M', category: 'housing', major: true },
  { id: 'ce-31', day: 'thu', time: '23:30', country: 'Japan', code: 'JP', color: '#bc002d', impact: 3, title: 'Tokyo Core CPI YoY', actual: '2.4%', forecast: '2.5%', prior: '2.2%', category: 'inflation', major: true },
  // Sunday, December 27
  { id: 'ce-32', day: 'sun', time: '01:30', country: 'Mainland China', code: 'CN', color: '#de2910', impact: 2, title: 'Industrial Profits (YTD) YoY', actual: '—', forecast: '—', prior: '16%', category: 'manufacturing', major: true },
  { id: 'ce-33', day: 'sun', time: '23:50', country: 'Japan', code: 'JP', color: '#bc002d', impact: 2, title: 'Industrial Production MoM Prel', actual: '—', forecast: '1.2%', prior: '−1.6%', category: 'manufacturing', major: true },
  { id: 'ce-34', day: 'sun', time: '23:50', country: 'Japan', code: 'JP', color: '#bc002d', impact: 2, title: 'Retail Sales YoY', actual: '—', forecast: '2.4%', prior: '3.7%', category: 'trade', major: true },
  { id: 'ce-35', day: 'sun', time: '23:50', country: 'Japan', code: 'JP', color: '#bc002d', impact: 1, title: 'Industrial Production Forecast 1 Month Ahead', actual: '—', forecast: '—', prior: '3.9%', category: 'manufacturing', major: true },
]

export const CAL_DIVIDENDS: { date: string; symbol: string; name: string; amount: string; yieldPct: string }[] = [
  { date: 'Dec 28', symbol: 'MSFT', name: 'Microsoft Corporation', amount: '$0.91', yieldPct: '0.71%' },
  { date: 'Dec 28', symbol: 'AAPL', name: 'Apple Inc.', amount: '$0.27', yieldPct: '0.31%' },
  { date: 'Dec 29', symbol: 'JNJ', name: 'Johnson & Johnson', amount: '$1.30', yieldPct: '2.14%' },
  { date: 'Dec 30', symbol: 'PG', name: 'Procter & Gamble Company', amount: '$1.0568', yieldPct: '2.46%' },
  { date: 'Dec 31', symbol: 'KO', name: 'The Coca-Cola Company', amount: '$0.53', yieldPct: '2.92%' },
  { date: 'Jan 4', symbol: 'JPM', name: 'JPMorgan Chase & Co.', amount: '$1.40', yieldPct: '1.98%' },
]

export const CAL_FAQ: { q: string; a: string }[] = [
  {
    q: 'What is the Economic Calendar?',
    a: 'The Economic Calendar is a tool featuring dates for important economic events and releases that could potentially influence specific asset prices or whole markets.',
  },
  {
    q: 'How to trade with the Economic Calendar?',
    a: 'Use it for research: know what is going on in the markets and sectors where you have positions. Compare actual and historical data and see the divergence from the forecast to understand trends. This can help you design event-driven strategies.',
  },
  {
    q: 'How to filter events in the Economic Calendar?',
    a: 'Choose the period with the week selector or pick a day. Then select the countries and categories you care about, switch the time zone, and hide lower-impact events to focus on the releases that move your markets.',
  },
]

/* ---------- Knowledge base page ---------- */

export type KbTutorial = {
  title: string
  excerpt: string
  duration: string
  coverTitle: string
  tone: 'blue' | 'violet' | 'teal' | 'amber' | 'green' | 'rose'
}

export const KB_TUTORIAL_TABS: { id: string; label: string }[] = [
  { id: 'supercharts', label: 'Supercharts' },
  { id: 'screeners', label: 'Screeners' },
  { id: 'calendars', label: 'Calendars' },
  { id: 'watchlists', label: 'Watchlists' },
  { id: 'trading', label: 'Trading' },
  { id: 'social', label: 'Social network' },
]

export const KB_TUTORIALS: Record<string, KbTutorial[]> = {
  supercharts: [
    {
      title: 'Getting started with Supercharts',
      excerpt: 'Supercharts are the core of Valhalla. They allow you to track price changes, compare assets, and access other Valhalla products for a full financial analysis experience.',
      duration: '28:42',
      coverTitle: 'Supercharts Breakdown',
      tone: 'blue',
    },
    {
      title: 'How to configure your Supercharts',
      excerpt: 'Chart settings help you fine-tune your charts to match your trading style. With settings, you can adjust the look, type, visual elements, price scale, and more.',
      duration: '35:28',
      coverTitle: 'Chart Settings',
      tone: 'violet',
    },
  ],
  screeners: [
    {
      title: 'Getting started with Screeners',
      excerpt: 'Filter thousands of stocks, ETFs, and crypto coins by price, volume, fundamentals, and technical signals to find ideas fast.',
      duration: '18:24',
      coverTitle: 'Screener Basics',
      tone: 'teal',
    },
    {
      title: 'Build a custom stock screener',
      excerpt: 'Combine filters, save your screen, and set alerts when new symbols match your rules.',
      duration: '22:10',
      coverTitle: 'Custom Screeners',
      tone: 'green',
    },
  ],
  calendars: [
    {
      title: 'Using the Economic Calendar',
      excerpt: 'Follow central bank decisions, inflation prints, and jobs data. Filter by country, category, and impact to plan around market-moving events.',
      duration: '14:05',
      coverTitle: 'Economic Calendar',
      tone: 'amber',
    },
    {
      title: 'Earnings and dividend calendars',
      excerpt: 'Track upcoming reports, EPS estimates, and ex-dividend dates for the symbols on your watchlist.',
      duration: '11:40',
      coverTitle: 'Earnings & Dividends',
      tone: 'blue',
    },
  ],
  watchlists: [
    {
      title: 'Build and manage watchlists',
      excerpt: 'Group symbols by market, sector, or strategy. Add notes, colors, and custom columns to keep your lists useful.',
      duration: '9:32',
      coverTitle: 'Watchlist Workflow',
      tone: 'violet',
    },
    {
      title: 'Alerts on your watchlist',
      excerpt: 'Create price, indicator, and volume alerts. Get notified when the market reaches your level.',
      duration: '12:18',
      coverTitle: 'Alerts Setup',
      tone: 'rose',
    },
  ],
  trading: [
    {
      title: 'Paper trading with broker integration',
      excerpt: 'Connect a supported broker and practise on live charts. See how orders, positions, and the trading panel work together.',
      duration: '16:47',
      coverTitle: 'Paper Trading',
      tone: 'green',
    },
    {
      title: 'Order types explained',
      excerpt: 'Market, limit, stop, and bracket orders: what they do, when they fill, and how to manage risk on the chart.',
      duration: '13:05',
      coverTitle: 'Order Types',
      tone: 'amber',
    },
  ],
  social: [
    {
      title: 'Publishing your first idea',
      excerpt: 'Share a chart with a title, analysis, and symbols. Learn how moderation and house rules keep ideas useful.',
      duration: '8:54',
      coverTitle: 'Publish an Idea',
      tone: 'rose',
    },
    {
      title: 'Following traders and scripts',
      excerpt: 'Follow authors, boost ideas, and keep your favourite indicators and strategies close to your charts.',
      duration: '10:21',
      coverTitle: 'Follow & Boost',
      tone: 'teal',
    },
  ],
}

export const KB_POPULAR_TOPICS: { name: string; count: number }[] = [
  { name: 'Chart', count: 217 },
  { name: 'Indicators', count: 257 },
  { name: 'Drawings', count: 96 },
  { name: 'Trading', count: 218 },
  { name: 'Alerts', count: 62 },
  { name: 'Screener', count: 54 },
]

export const KB_MORE_TOPICS: { name: string; count: number }[] = [
  { name: 'Financials', count: 581 },
  { name: 'Strategies', count: 107 },
  { name: 'Pine Script®', count: 28 },
  { name: 'Options', count: 41 },
  { name: 'Watchlist', count: 19 },
  { name: 'Portfolio', count: 52 },
  { name: 'Heatmap', count: 7 },
  { name: 'AI Copilot', count: 13 },
  { name: 'Data', count: 368 },
  { name: 'Social network', count: 76 },
  { name: 'Billing', count: 56 },
  { name: 'Profile settings', count: 20 },
  { name: 'Desktop', count: 23 },
  { name: 'Mobile apps', count: 23 },
  { name: 'News', count: 10 },
  { name: 'Yield Curves', count: 5 },
  { name: 'Pine Seeds', count: 19 },
  { name: 'Keyboard shortcuts', count: 12 },
]

export const KB_UPDATES: { title: string; date: string }[] = [
  { title: 'The numbers are in: The Leap by CME Group', date: 'Dec 25' },
  { title: 'Strategy Report, with a new performance chart', date: 'Dec 24' },
  { title: 'Trade Canadian and US markets with Webull Canada on Valhalla', date: 'Dec 23' },
  { title: 'Chart Lighter’s crypto markets on Valhalla', date: 'Dec 22' },
  { title: 'Multi-currency portfolios are here', date: 'Dec 21' },
  { title: 'Your options trade’s PnL, mapped on the chart', date: 'Dec 18' },
  { title: 'Analyze options on palm oil and KLCI futures', date: 'Dec 16' },
  { title: 'Trade US stocks with Lightspeed, now on Valhalla', date: 'Dec 16' },
]
