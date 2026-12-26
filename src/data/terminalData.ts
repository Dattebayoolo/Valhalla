export type AnalystRating = 'Strong buy' | 'Buy' | 'Neutral' | 'Sell'

export type ScreenerStock = {
  symbol: string
  name: string
  sector: string
  exchange: 'NASDAQ' | 'NYSE'
  indexTags: ('SPX' | 'NDX' | 'DOW')[]
  badge: string
  badgeBg: string
  price: number
  chg1d: number
  chg1w: number
  chg1m: number
  chg3m: number
  chgYtd: number
  chg1y: number
  volumeM: number
  relVol: number
  mktCapB: number
  pe: number | null
  pb: number | null
  ps: number | null
  eps: number | null
  epsGrowth: number | null
  divYield: number
  roe: number | null
  grossMargin: number | null
  netMargin: number | null
  rsi14: number
  beta: number
  analystRating: AnalystRating
  targetPrice: number
  high52wDist: number
  latestRevenue?: number | null
  latestNetIncome?: number | null
  totalAssets?: number | null
  cashAndEquivalents?: number | null
  operatingCashFlow?: number | null
}

export const SCREENER_STOCKS: ScreenerStock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Electronic technology', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX', 'DOW'], badge: 'A', badgeBg: '#1c2028', price: 345.67, chg1d: 0.95, chg1w: 2.14, chg1m: 5.42, chg3m: 11.8, chgYtd: 26.4, chg1y: 31.2, volumeM: 12.93, relVol: 0.84, mktCapB: 5020, pe: 38.52, pb: 48.1, ps: 11.2, eps: 8.97, epsGrowth: 20.31, divYield: 0.31, roe: 147.2, grossMargin: 46.5, netMargin: 26.1, rsi14: 61.4, beta: 1.18, analystRating: 'Buy', targetPrice: 378, high52wDist: -1.8 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology services', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'G', badgeBg: '#2563eb', price: 292.91, chg1d: 1.21, chg1w: 3.05, chg1m: 6.84, chg3m: 14.2, chgYtd: 29.8, chg1y: 34.5, volumeM: 13.25, relVol: 1.07, mktCapB: 3560, pe: 15.29, pb: 7.4, ps: 7.8, eps: 19.15, epsGrowth: 88.96, divYield: 0.29, roe: 32.8, grossMargin: 58.2, netMargin: 29.4, rsi14: 64.2, beta: 1.06, analystRating: 'Strong buy', targetPrice: 336, high52wDist: -1.1 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology services', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX', 'DOW'], badge: 'M', badgeBg: '#0ea5e9', price: 466.63, chg1d: 1.40, chg1w: 1.88, chg1m: 4.15, chg3m: 9.6, chgYtd: 19.2, chg1y: 23.7, volumeM: 7.26, relVol: 0.78, mktCapB: 3470, pe: 24.37, pb: 11.2, ps: 12.6, eps: 19.15, epsGrowth: 36.23, divYield: 0.80, roe: 36.1, grossMargin: 69.8, netMargin: 35.9, rsi14: 59.8, beta: 0.92, analystRating: 'Strong buy', targetPrice: 525, high52wDist: -2.4 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Electronic technology', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX', 'DOW'], badge: 'N', badgeBg: '#65a30d', price: 141.83, chg1d: 0.72, chg1w: 4.28, chg1m: 8.95, chg3m: 18.4, chgYtd: 52.6, chg1y: 61.3, volumeM: 116.82, relVol: 1.32, mktCapB: 3400, pe: 15.24, pb: 34.6, ps: 19.8, eps: 9.31, epsGrowth: 130.51, divYield: 0.37, roe: 118.5, grossMargin: 75.1, netMargin: 55.4, rsi14: 66.7, beta: 1.62, analystRating: 'Buy', targetPrice: 172, high52wDist: -3.2 },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', sector: 'Retail trade', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX', 'DOW'], badge: 'a', badgeBg: '#ea580c', price: 274.21, chg1d: 0.35, chg1w: 1.64, chg1m: 5.91, chg3m: 13.7, chgYtd: 31.4, chg1y: 37.9, volumeM: 13.95, relVol: 0.91, mktCapB: 2970, pe: 22.16, pb: 8.6, ps: 4.2, eps: 12.37, epsGrowth: 74.78, divYield: 0.00, roe: 24.7, grossMargin: 48.6, netMargin: 9.8, rsi14: 58.3, beta: 1.15, analystRating: 'Strong buy', targetPrice: 318, high52wDist: -1.9 },
  { symbol: 'AVGO', name: 'Broadcom Inc.', sector: 'Electronic technology', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'B', badgeBg: '#dc2626', price: 398.38, chg1d: -0.32, chg1w: 5.42, chg1m: 14.3, chg3m: 24.5, chgYtd: 68.2, chg1y: 74.1, volumeM: 9.75, relVol: 1.12, mktCapB: 1910, pe: 42.79, pb: 14.8, ps: 18.2, eps: 9.31, epsGrowth: 95.57, divYield: 0.65, roe: 28.4, grossMargin: 64.9, netMargin: 31.2, rsi14: 68.4, beta: 1.38, analystRating: 'Strong buy', targetPrice: 445, high52wDist: -2.9 },
  { symbol: 'META', name: 'Meta Platforms, Inc.', sector: 'Technology services', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: '∞', badgeBg: '#1d4ed8', price: 736.89, chg1d: 0.91, chg1w: 2.33, chg1m: 7.12, chg3m: 15.8, chgYtd: 38.4, chg1y: 44.2, volumeM: 5.39, relVol: 0.88, mktCapB: 1880, pe: 25.13, pb: 9.5, ps: 9.9, eps: 29.33, epsGrowth: 29.58, divYield: 0.28, roe: 37.9, grossMargin: 81.4, netMargin: 36.2, rsi14: 62.5, beta: 1.21, analystRating: 'Strong buy', targetPrice: 820, high52wDist: -1.4 },
  { symbol: 'TSLA', name: 'Tesla, Inc.', sector: 'Consumer durables', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'T', badgeBg: '#b91c1c', price: 393.52, chg1d: -0.13, chg1w: -2.41, chg1m: 11.4, chg3m: 26.8, chgYtd: 41.2, chg1y: 48.6, volumeM: 13.76, relVol: 1.24, mktCapB: 1560, pe: 132.87, pb: 18.4, ps: 12.1, eps: 2.96, epsGrowth: -19.26, divYield: 0.00, roe: 14.8, grossMargin: 18.2, netMargin: 7.6, rsi14: 55.1, beta: 2.08, analystRating: 'Neutral', targetPrice: 385, high52wDist: -8.6 },
  { symbol: 'LLY', name: 'Eli Lilly and Company', sector: 'Health technology', exchange: 'NYSE', indexTags: ['SPX'], badge: 'L', badgeBg: '#be123c', price: 1349.81, chg1d: 1.55, chg1w: 2.94, chg1m: 6.24, chg3m: 9.8, chgYtd: 34.5, chg1y: 42.1, volumeM: 0.91, relVol: 0.92, mktCapB: 1270, pe: 44.35, pb: 62.4, ps: 21.5, eps: 30.44, epsGrowth: 50.54, divYield: 0.51, roe: 88.2, grossMargin: 81.2, netMargin: 28.4, rsi14: 63.1, beta: 0.64, analystRating: 'Buy', targetPrice: 1490, high52wDist: -2.2 },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway Inc.', sector: 'Finance', exchange: 'NYSE', indexTags: ['SPX'], badge: 'BH', badgeBg: '#312e81', price: 588.12, chg1d: 0.41, chg1w: 0.92, chg1m: 3.18, chg3m: 7.4, chgYtd: 21.8, chg1y: 25.4, volumeM: 3.64, relVol: 0.72, mktCapB: 1250, pe: 16.41, pb: 1.72, ps: 2.9, eps: 35.84, epsGrowth: 14.58, divYield: 0.00, roe: 11.4, grossMargin: 24.1, netMargin: 19.6, rsi14: 56.4, beta: 0.81, analystRating: 'Neutral', targetPrice: 602, high52wDist: -1.6 },
  { symbol: 'WMT', name: 'Walmart Inc.', sector: 'Retail trade', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'W', badgeBg: '#0284c7', price: 124.71, chg1d: 1.10, chg1w: 1.54, chg1m: 4.82, chg3m: 12.1, chgYtd: 36.7, chg1y: 41.3, volumeM: 14.56, relVol: 1.09, mktCapB: 987, pe: 37.69, pb: 9.8, ps: 1.4, eps: 3.31, epsGrowth: 12.27, divYield: 0.78, roe: 21.6, grossMargin: 24.8, netMargin: 3.1, rsi14: 64.9, beta: 0.56, analystRating: 'Buy', targetPrice: 136, high52wDist: -0.9 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Finance', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'JP', badgeBg: '#1e3a5f', price: 289.40, chg1d: 0.81, chg1w: 1.92, chg1m: 5.14, chg3m: 14.6, chgYtd: 32.1, chg1y: 38.7, volumeM: 6.42, relVol: 0.86, mktCapB: 814, pe: 14.12, pb: 2.38, ps: 4.6, eps: 20.49, epsGrowth: 18.42, divYield: 2.04, roe: 17.8, grossMargin: 54.0, netMargin: 31.4, rsi14: 60.2, beta: 1.08, analystRating: 'Buy', targetPrice: 312, high52wDist: -1.5 },
  { symbol: 'MU', name: 'Micron Technology, Inc.', sector: 'Electronic technology', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'MU', badgeBg: '#0f766e', price: 146.19, chg1d: -1.41, chg1w: -3.12, chg1m: 2.84, chg3m: 9.2, chgYtd: 24.8, chg1y: 28.4, volumeM: 15.60, relVol: 1.38, mktCapB: 162, pe: 12.86, pb: 3.24, ps: 4.5, eps: 11.37, epsGrowth: 143.26, divYield: 0.32, roe: 26.8, grossMargin: 42.1, netMargin: 23.4, rsi14: 44.8, beta: 1.44, analystRating: 'Strong buy', targetPrice: 184, high52wDist: -11.4 },
  { symbol: 'V', name: 'Visa Inc.', sector: 'Finance', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'V', badgeBg: '#1d4ed8', price: 374.12, chg1d: 1.51, chg1w: 2.04, chg1m: 6.32, chg3m: 11.5, chgYtd: 24.9, chg1y: 29.1, volumeM: 4.88, relVol: 0.94, mktCapB: 738, pe: 31.40, pb: 18.6, ps: 19.2, eps: 11.91, epsGrowth: 16.20, divYield: 0.68, roe: 52.4, grossMargin: 80.2, netMargin: 54.1, rsi14: 65.3, beta: 0.88, analystRating: 'Strong buy', targetPrice: 410, high52wDist: -0.7 },
  { symbol: 'MA', name: 'Mastercard Incorporated', sector: 'Finance', exchange: 'NYSE', indexTags: ['SPX'], badge: 'MA', badgeBg: '#c2410c', price: 618.45, chg1d: 1.80, chg1w: 2.41, chg1m: 6.08, chg3m: 12.9, chgYtd: 26.2, chg1y: 30.8, volumeM: 2.15, relVol: 0.89, mktCapB: 562, pe: 36.12, pb: 68.2, ps: 19.4, eps: 17.12, epsGrowth: 19.05, divYield: 0.52, roe: 176.4, grossMargin: 76.5, netMargin: 45.8, rsi14: 66.1, beta: 0.94, analystRating: 'Strong buy', targetPrice: 672, high52wDist: -0.5 },
  { symbol: 'ORCL', name: 'Oracle Corporation', sector: 'Technology services', exchange: 'NYSE', indexTags: ['SPX'], badge: 'O', badgeBg: '#dc2626', price: 214.60, chg1d: 1.88, chg1w: 3.12, chg1m: 8.45, chg3m: 19.6, chgYtd: 48.2, chg1y: 54.3, volumeM: 8.94, relVol: 1.19, mktCapB: 598, pe: 33.42, pb: 41.2, ps: 10.3, eps: 6.42, epsGrowth: 22.84, divYield: 0.82, roe: 108.5, grossMargin: 71.4, netMargin: 21.8, rsi14: 62.9, beta: 1.04, analystRating: 'Buy', targetPrice: 238, high52wDist: -2.1 },
  { symbol: 'COST', name: 'Costco Wholesale Corp.', sector: 'Retail trade', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'C', badgeBg: '#b91c1c', price: 1042.18, chg1d: 0.50, chg1w: 0.84, chg1m: 3.44, chg3m: 8.7, chgYtd: 28.1, chg1y: 33.4, volumeM: 1.62, relVol: 0.76, mktCapB: 462, pe: 54.10, pb: 18.2, ps: 1.78, eps: 19.26, epsGrowth: 13.45, divYield: 0.49, roe: 31.2, grossMargin: 12.6, netMargin: 3.0, rsi14: 58.9, beta: 0.74, analystRating: 'Buy', targetPrice: 1110, high52wDist: -1.8 },
  { symbol: 'HD', name: 'The Home Depot, Inc.', sector: 'Retail trade', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'HD', badgeBg: '#ea580c', price: 438.90, chg1d: 0.30, chg1w: 1.12, chg1m: 2.94, chg3m: 6.8, chgYtd: 16.4, chg1y: 19.8, volumeM: 2.84, relVol: 0.82, mktCapB: 436, pe: 27.95, pb: 92.4, ps: 2.75, eps: 15.70, epsGrowth: 6.22, divYield: 2.12, roe: 312.0, grossMargin: 33.4, netMargin: 9.6, rsi14: 54.2, beta: 0.99, analystRating: 'Buy', targetPrice: 468, high52wDist: -3.4 },
  { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Health technology', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'JJ', badgeBg: '#dc2626', price: 169.40, chg1d: 0.62, chg1w: 0.45, chg1m: 1.92, chg3m: 4.1, chgYtd: 8.6, chg1y: 11.2, volumeM: 6.12, relVol: 0.78, mktCapB: 408, pe: 16.82, pb: 5.62, ps: 4.58, eps: 10.07, epsGrowth: 5.14, divYield: 2.98, roe: 28.4, grossMargin: 69.1, netMargin: 19.8, rsi14: 52.8, beta: 0.52, analystRating: 'Buy', targetPrice: 182, high52wDist: -4.1 },
  { symbol: 'ABBV', name: 'AbbVie Inc.', sector: 'Health technology', exchange: 'NYSE', indexTags: ['SPX'], badge: 'AB', badgeBg: '#0f172a', price: 212.35, chg1d: 0.65, chg1w: 1.24, chg1m: 3.12, chg3m: 7.4, chgYtd: 18.9, chg1y: 22.6, volumeM: 4.21, relVol: 0.85, mktCapB: 375, pe: 18.94, pb: 48.2, ps: 6.72, eps: 11.21, epsGrowth: 9.84, divYield: 3.14, roe: 74.2, grossMargin: 71.2, netMargin: 21.4, rsi14: 56.1, beta: 0.58, analystRating: 'Buy', targetPrice: 230, high52wDist: -2.9 },
  { symbol: 'PG', name: 'Procter & Gamble Co.', sector: 'Consumer non-durables', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'PG', badgeBg: '#0369a1', price: 182.64, chg1d: 0.78, chg1w: 0.96, chg1m: 2.41, chg3m: 4.9, chgYtd: 13.8, chg1y: 16.2, volumeM: 5.44, relVol: 0.81, mktCapB: 429, pe: 26.82, pb: 8.42, ps: 5.04, eps: 6.81, epsGrowth: 7.12, divYield: 2.26, roe: 30.8, grossMargin: 51.6, netMargin: 18.9, rsi14: 55.9, beta: 0.44, analystRating: 'Buy', targetPrice: 196, high52wDist: -2.1 },
  { symbol: 'KO', name: 'The Coca-Cola Company', sector: 'Consumer non-durables', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'KO', badgeBg: '#b91c1c', price: 71.48, chg1d: 0.51, chg1w: 0.38, chg1m: 1.72, chg3m: 3.6, chgYtd: 12.4, chg1y: 14.8, volumeM: 10.22, relVol: 0.88, mktCapB: 308, pe: 24.18, pb: 11.4, ps: 6.52, eps: 2.96, epsGrowth: 6.84, divYield: 2.86, roe: 41.2, grossMargin: 60.8, netMargin: 24.2, rsi14: 53.7, beta: 0.58, analystRating: 'Buy', targetPrice: 78, high52wDist: -3.2 },
  { symbol: 'XOM', name: 'Exxon Mobil Corporation', sector: 'Energy minerals', exchange: 'NYSE', indexTags: ['SPX'], badge: 'XM', badgeBg: '#dc2626', price: 121.84, chg1d: 0.62, chg1w: -0.84, chg1m: 1.48, chg3m: 4.2, chgYtd: 14.6, chg1y: 17.8, volumeM: 11.84, relVol: 0.96, mktCapB: 526, pe: 14.86, pb: 1.98, ps: 1.54, eps: 8.20, epsGrowth: 4.12, divYield: 3.24, roe: 14.2, grossMargin: 31.8, netMargin: 10.4, rsi14: 49.6, beta: 0.84, analystRating: 'Buy', targetPrice: 135, high52wDist: -5.8 },
  { symbol: 'CVX', name: 'Chevron Corporation', sector: 'Energy minerals', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'CV', badgeBg: '#0284c7', price: 162.42, chg1d: 0.59, chg1w: -0.52, chg1m: 1.92, chg3m: 5.1, chgYtd: 11.2, chg1y: 13.9, volumeM: 6.18, relVol: 0.84, mktCapB: 294, pe: 14.12, pb: 1.84, ps: 1.48, eps: 11.50, epsGrowth: 3.45, divYield: 4.12, roe: 12.8, grossMargin: 38.2, netMargin: 9.8, rsi14: 50.4, beta: 0.89, analystRating: 'Buy', targetPrice: 179, high52wDist: -6.2 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', sector: 'Electronic technology', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'A', badgeBg: '#0f172a', price: 129.65, chg1d: -1.34, chg1w: -2.84, chg1m: -4.12, chg3m: 6.2, chgYtd: 11.8, chg1y: 15.4, volumeM: 38.42, relVol: 1.29, mktCapB: 210, pe: 28.44, pb: 3.68, ps: 7.42, eps: 4.56, epsGrowth: 42.18, divYield: 0.00, roe: 13.4, grossMargin: 53.6, netMargin: 14.8, rsi14: 41.2, beta: 1.72, analystRating: 'Buy', targetPrice: 168, high52wDist: -18.2 },
  { symbol: 'INTC', name: 'Intel Corporation', sector: 'Electronic technology', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'in', badgeBg: '#0284c7', price: 24.82, chg1d: -1.60, chg1w: -4.22, chg1m: -7.14, chg3m: -12.4, chgYtd: -24.8, chg1y: -31.2, volumeM: 44.18, relVol: 1.46, mktCapB: 106, pe: null, pb: 0.94, ps: 1.98, eps: -0.42, epsGrowth: null, divYield: 0.00, roe: -3.2, grossMargin: 36.4, netMargin: -4.2, rsi14: 34.8, beta: 1.18, analystRating: 'Sell', targetPrice: 22, high52wDist: -42.1 },
  { symbol: 'GE', name: 'GE Aerospace', sector: 'Electronic technology', exchange: 'NYSE', indexTags: ['SPX'], badge: 'GE', badgeBg: '#1e3a8a', price: 204.38, chg1d: 1.14, chg1w: 2.18, chg1m: 6.45, chg3m: 15.2, chgYtd: 44.6, chg1y: 52.8, volumeM: 4.82, relVol: 0.98, mktCapB: 221, pe: 34.62, pb: 11.4, ps: 5.92, eps: 5.90, epsGrowth: 38.40, divYield: 0.62, roe: 32.1, grossMargin: 31.4, netMargin: 16.9, rsi14: 61.8, beta: 1.14, analystRating: 'Strong buy', targetPrice: 228, high52wDist: -2.6 },
  { symbol: 'PLTR', name: 'Palantir Technologies', sector: 'Technology services', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'P', badgeBg: '#111827', price: 82.44, chg1d: 0.16, chg1w: 5.84, chg1m: 18.2, chg3m: 42.6, chgYtd: 118.4, chg1y: 142.8, volumeM: 52.14, relVol: 1.41, mktCapB: 188, pe: 148.2, pb: 38.4, ps: 56.2, eps: 0.56, epsGrowth: 82.14, divYield: 0.00, roe: 16.8, grossMargin: 81.2, netMargin: 21.4, rsi14: 67.8, beta: 2.14, analystRating: 'Neutral', targetPrice: 76, high52wDist: -3.8 },
  { symbol: 'PANW', name: 'Palo Alto Networks', sector: 'Technology services', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'PA', badgeBg: '#ea580c', price: 218.72, chg1d: 0.88, chg1w: 1.92, chg1m: 4.86, chg3m: 11.2, chgYtd: 27.4, chg1y: 32.8, volumeM: 3.12, relVol: 0.91, mktCapB: 146, pe: 48.62, pb: 24.8, ps: 14.9, eps: 4.50, epsGrowth: 24.18, divYield: 0.00, roe: 28.6, grossMargin: 74.8, netMargin: 19.2, rsi14: 58.2, beta: 1.24, analystRating: 'Strong buy', targetPrice: 248, high52wDist: -2.5 },
  { symbol: 'NFLX', name: 'Netflix, Inc.', sector: 'Technology services', exchange: 'NASDAQ', indexTags: ['SPX', 'NDX'], badge: 'N', badgeBg: '#dc2626', price: 964.20, chg1d: 1.30, chg1w: 3.42, chg1m: 8.15, chg3m: 21.4, chgYtd: 49.8, chg1y: 58.4, volumeM: 2.94, relVol: 0.95, mktCapB: 412, pe: 41.82, pb: 16.4, ps: 10.6, eps: 23.05, epsGrowth: 41.20, divYield: 0.00, roe: 39.2, grossMargin: 46.8, netMargin: 23.8, rsi14: 64.7, beta: 1.26, analystRating: 'Buy', targetPrice: 1050, high52wDist: -1.3 },
  { symbol: 'MRK', name: 'Merck & Co., Inc.', sector: 'Health technology', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'MK', badgeBg: '#0d9488', price: 112.40, chg1d: 0.71, chg1w: 0.62, chg1m: 2.18, chg3m: 3.9, chgYtd: 7.4, chg1y: 9.8, volumeM: 7.42, relVol: 0.88, mktCapB: 284, pe: 13.42, pb: 6.18, ps: 4.42, eps: 8.38, epsGrowth: 18.24, divYield: 2.84, roe: 41.6, grossMargin: 76.2, netMargin: 27.4, rsi14: 51.6, beta: 0.48, analystRating: 'Buy', targetPrice: 128, high52wDist: -12.4 },
  { symbol: 'CAT', name: 'Caterpillar Inc.', sector: 'Producer manufacturing', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'CT', badgeBg: '#ca8a04', price: 412.80, chg1d: 0.41, chg1w: 1.08, chg1m: 3.24, chg3m: 8.1, chgYtd: 22.6, chg1y: 26.8, volumeM: 2.18, relVol: 0.84, mktCapB: 199, pe: 18.42, pb: 10.2, ps: 3.04, eps: 22.41, epsGrowth: 11.42, divYield: 1.42, roe: 52.8, grossMargin: 36.8, netMargin: 16.4, rsi14: 55.3, beta: 1.12, analystRating: 'Buy', targetPrice: 446, high52wDist: -3.1 },
  { symbol: 'MCD', name: "McDonald's Corporation", sector: 'Consumer services', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'M', badgeBg: '#d97706', price: 318.25, chg1d: 0.77, chg1w: 0.64, chg1m: 2.12, chg3m: 5.4, chgYtd: 10.8, chg1y: 13.4, volumeM: 2.64, relVol: 0.79, mktCapB: 228, pe: 25.84, pb: null, ps: 8.72, eps: 12.32, epsGrowth: 6.18, divYield: 2.24, roe: null, grossMargin: 57.4, netMargin: 32.1, rsi14: 54.8, beta: 0.68, analystRating: 'Buy', targetPrice: 342, high52wDist: -2.4 },
  { symbol: 'NEE', name: 'NextEra Energy, Inc.', sector: 'Utilities', exchange: 'NYSE', indexTags: ['SPX'], badge: 'NE', badgeBg: '#0284c7', price: 79.62, chg1d: 0.94, chg1w: 1.48, chg1m: 4.12, chg3m: 9.2, chgYtd: 24.1, chg1y: 28.6, volumeM: 8.12, relVol: 0.92, mktCapB: 164, pe: 22.18, pb: 3.12, ps: 6.24, eps: 3.59, epsGrowth: 9.42, divYield: 2.68, roe: 14.8, grossMargin: 64.2, netMargin: 27.6, rsi14: 57.4, beta: 0.62, analystRating: 'Buy', targetPrice: 88, high52wDist: -4.2 },
  { symbol: 'BA', name: 'The Boeing Company', sector: 'Producer manufacturing', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'BA', badgeBg: '#1d4ed8', price: 178.44, chg1d: -1.52, chg1w: -2.14, chg1m: 1.18, chg3m: -3.4, chgYtd: -14.2, chg1y: -18.6, volumeM: 9.84, relVol: 1.18, mktCapB: 132, pe: null, pb: null, ps: 1.84, eps: -5.42, epsGrowth: null, divYield: 0.00, roe: null, grossMargin: 8.4, netMargin: -7.2, rsi14: 43.2, beta: 1.48, analystRating: 'Neutral', targetPrice: 185, high52wDist: -24.6 },
  { symbol: 'GS', name: 'Goldman Sachs Group', sector: 'Finance', exchange: 'NYSE', indexTags: ['SPX', 'DOW'], badge: 'GS', badgeBg: '#0369a1', price: 612.80, chg1d: 0.56, chg1w: 2.12, chg1m: 6.84, chg3m: 16.4, chgYtd: 42.8, chg1y: 48.2, volumeM: 2.24, relVol: 0.94, mktCapB: 196, pe: 15.62, pb: 1.82, ps: 3.64, eps: 39.23, epsGrowth: 48.62, divYield: 1.98, roe: 12.6, grossMargin: 84.2, netMargin: 24.8, rsi14: 61.9, beta: 1.32, analystRating: 'Buy', targetPrice: 658, high52wDist: -2.2 },
]

export type ScreenerPresetId =
  | 'all'
  | 'most-cap'
  | 'strong-buy'
  | 'high-growth'
  | 'dividends'
  | 'undervalued'
  | 'high-vol'

export const SCREENER_PRESETS: { id: ScreenerPresetId; label: string }[] = [
  { id: 'all', label: 'All stocks' },
  { id: 'most-cap', label: 'Most capitalized' },
  { id: 'high-growth', label: 'Healthy growth tech' },
  { id: 'strong-buy', label: 'Strong buy consensus' },
  { id: 'dividends', label: 'Dividend leaders' },
  { id: 'undervalued', label: 'Undervalued & profitable' },
  { id: 'high-vol', label: 'High relative volume' },
]

export type CalendarTab = 'economic' | 'earnings' | 'dividends' | 'ipos'

export type FullEconomicEvent = {
  id: string
  day: string
  time: string
  countryCode: 'US' | 'EU' | 'JP' | 'GB' | 'CN' | 'DE' | 'CA' | 'AU'
  country: string
  category: 'Inflation' | 'Rates' | 'Growth' | 'Labor' | 'Consumer' | 'Industry'
  impact: 1 | 2 | 3
  title: string
  actual: string
  forecast: string
  prior: string
  note: string
}

export const FULL_ECONOMIC_EVENTS: FullEconomicEvent[] = [
  { id: 'ec-1', day: 'Sunday, December 27', time: '01:30', countryCode: 'CN', country: 'Mainland China', category: 'Industry', impact: 2, title: 'Industrial Profits (YTD) YoY', actual: '—', forecast: '16.4%', prior: '16.0%', note: 'Measures annual cumulative profitability across major industrial enterprises.' },
  { id: 'ec-2', day: 'Sunday, December 27', time: '23:50', countryCode: 'JP', country: 'Japan', category: 'Industry', impact: 2, title: 'Industrial Production MoM Prel', actual: '—', forecast: '1.2%', prior: '−1.6%', note: 'Early estimate of monthly manufacturing and mining output in Japan.' },
  { id: 'ec-3', day: 'Sunday, December 27', time: '23:50', countryCode: 'JP', country: 'Japan', category: 'Consumer', impact: 2, title: 'Retail Sales YoY', actual: '—', forecast: '2.4%', prior: '3.7%', note: 'Tracks aggregate year-over-year retail store turnover adjusted for seasonality.' },
  { id: 'ec-4', day: 'Monday, December 28', time: '14:30', countryCode: 'US', country: 'United States', category: 'Industry', impact: 2, title: 'Dallas Fed Manufacturing Index', actual: '—', forecast: '−1.8', prior: '−2.7', note: 'Regional factory sentiment survey covering Texas production and new orders.' },
  { id: 'ec-5', day: 'Monday, December 28', time: '15:00', countryCode: 'US', country: 'United States', category: 'Consumer', impact: 3, title: 'Pending Home Sales MoM', actual: '1.8%', forecast: '0.9%', prior: '2.0%', note: 'Signed housing contracts lead closed existing-home sales by 4–6 weeks.' },
  { id: 'ec-6', day: 'Tuesday, December 29', time: '09:00', countryCode: 'EU', country: 'Euro Area', category: 'Consumer', impact: 2, title: 'M3 Money Supply YoY', actual: '3.4%', forecast: '3.5%', prior: '3.4%', note: 'Broad liquidity gauge closely monitored by the ECB for medium-term inflation pressure.' },
  { id: 'ec-7', day: 'Tuesday, December 29', time: '15:00', countryCode: 'US', country: 'United States', category: 'Consumer', impact: 3, title: 'CB Consumer Confidence', actual: '104.7', forecast: '106.2', prior: '109.5', note: 'Conference Board survey of household sentiment, labor outlook, and spending plans.' },
  { id: 'ec-8', day: 'Wednesday, December 30', time: '07:00', countryCode: 'GB', country: 'United Kingdom', category: 'Growth', impact: 2, title: 'Nationwide Housing Prices YoY', actual: '4.1%', forecast: '3.8%', prior: '3.7%', note: 'Timely index of UK residential property values across mortgage approvals.' },
  { id: 'ec-9', day: 'Wednesday, December 30', time: '13:30', countryCode: 'US', country: 'United States', category: 'Labor', impact: 3, title: 'Initial Jobless Claims', actual: '219K', forecast: '224K', prior: '220K', note: 'Weekly first-time filings for unemployment benefits — high-frequency labor indicator.' },
  { id: 'ec-10', day: 'Wednesday, December 30', time: '15:30', countryCode: 'US', country: 'United States', category: 'Industry', impact: 2, title: 'EIA Crude Oil Stocks Change', actual: '−4.24M', forecast: '−1.90M', prior: '−0.93M', note: 'Weekly US commercial crude inventory draw/build excluding strategic reserves.' },
  { id: 'ec-11', day: 'Thursday, December 31', time: '01:30', countryCode: 'CN', country: 'Mainland China', category: 'Industry', impact: 3, title: 'NBS Manufacturing PMI', actual: '—', forecast: '50.4', prior: '50.3', note: 'Headline expansion threshold sits at 50.0; major barometer for industrial metals.' },
  { id: 'ec-12', day: 'Thursday, December 31', time: '08:55', countryCode: 'DE', country: 'Germany', category: 'Labor', impact: 2, title: 'Unemployment Rate', actual: '—', forecast: '6.1%', prior: '6.1%', note: 'Seasonally adjusted German jobless rate reported by the Federal Employment Agency.' },
  { id: 'ec-13', day: 'Friday, January 1', time: '19:00', countryCode: 'US', country: 'United States', category: 'Rates', impact: 3, title: 'FOMC Minutes Release', actual: '—', forecast: '—', prior: '—', note: 'Detailed policy debate transcript shaping rate-cut path expectations for Q1.' },
  { id: 'ec-14', day: 'Friday, January 1', time: '13:30', countryCode: 'CA', country: 'Canada', category: 'Inflation', impact: 2, title: 'CPI Core Trim YoY', actual: '—', forecast: '2.6%', prior: '2.7%', note: 'Preferred Bank of Canada underlying inflation measure excluding extreme movers.' },
  { id: 'ec-15', day: 'Friday, January 1', time: '00:30', countryCode: 'AU', country: 'Australia', category: 'Growth', impact: 1, title: 'Private Sector Credit MoM', actual: '—', forecast: '0.5%', prior: '0.6%', note: 'Tracks lending growth to households and businesses across Australian banks.' },
]

export type DividendCalendarRow = {
  symbol: string
  name: string
  badge: string
  badgeBg: string
  exDate: string
  payDate: string
  amount: string
  yieldPct: string
}

export const DIVIDEND_CALENDAR: DividendCalendarRow[] = [
  { symbol: 'MSFT', name: 'Microsoft Corporation', badge: 'M', badgeBg: '#0ea5e9', exDate: 'Dec 28', payDate: 'Jan 15', amount: '$0.83', yieldPct: '0.80%' },
  { symbol: 'KO', name: 'The Coca-Cola Company', badge: 'KO', badgeBg: '#b91c1c', exDate: 'Dec 29', payDate: 'Jan 20', amount: '$0.49', yieldPct: '2.86%' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', badge: 'JP', badgeBg: '#1e3a5f', exDate: 'Dec 30', payDate: 'Jan 31', amount: '$1.40', yieldPct: '2.04%' },
  { symbol: 'ABBV', name: 'AbbVie Inc.', badge: 'AB', badgeBg: '#0f172a', exDate: 'Dec 31', payDate: 'Feb 14', amount: '$1.64', yieldPct: '3.14%' },
  { symbol: 'CVX', name: 'Chevron Corporation', badge: 'CV', badgeBg: '#0284c7', exDate: 'Jan 02', payDate: 'Feb 10', amount: '$1.63', yieldPct: '4.12%' },
  { symbol: 'XOM', name: 'Exxon Mobil Corporation', badge: 'XM', badgeBg: '#dc2626', exDate: 'Jan 03', payDate: 'Feb 12', amount: '$0.99', yieldPct: '3.24%' },
]
