export type MarketCandle = {
  time: number
  open: number | null
  high: number | null
  low: number | null
  close: number | null
  volume: number | null
}

export type MarketChart = {
  symbol: string
  currency: string | null
  exchange: string | null
  price: number | null
  previousClose: number | null
  marketTime: number | null
  candles: MarketCandle[]
  source: string
}

export type MarketQuote = {
  symbol: string
  currency: string | null
  price: number | null
  previousClose: number | null
  marketTime: number | null
  volume: number | null
  source: string
}

export type MarketSearchResult = {
  symbol: string
  shortName: string | null
  longName: string | null
  exchange: string | null
  exchangeDisplay: string | null
  quoteType: string | null
  typeDisplay: string | null
  currency: string | null
  regularMarketPrice: number | null
  regularMarketChange: number | null
  regularMarketChangePercent: number | null
  regularMarketTime: number | null
}

export type SecFiling = {
  accessionNumber: string
  form: string
  filed: string
  reportDate: string | null
  primaryDocument: string | null
  url: string | null
}

export type SecFinancialFact = {
  metric: string
  tag: string
  value: number
  unit: string
  periodLabel: string
  periodStart: string | null
  periodEnd: string
  filed: string
  form: string
  frame: string | null
}

export type SecCompanyData = {
  symbol: string
  cik: string
  name: string
  filings: SecFiling[]
  financials: SecFinancialFact[]
  factsAvailable: boolean
  source: string
}

type QuoteBatch = { quotes: MarketQuote[]; unavailable: string[] }
type SearchResponse = { results: MarketSearchResult[]; source: string }
const YAHOO_SYMBOL_ALIASES: Record<string, string> = {
  SPX: '^GSPC',
  NDQ: '^NDX',
  NDX: '^NDX',
  DJI: '^DJI',
  VIX: '^VIX',
  DXY: 'DX-Y.NYB',
  USOIL: 'CL=F',
  GOLD: 'GC=F',
  SILVER: 'SI=F',
  EURUSD: 'EURUSD=X',
  GBPUSD: 'GBPUSD=X',
  USDJPY: 'USDJPY=X',
  BTCUSD: 'BTC-USD',
  BTCUSDT: 'BTC-USD',
  ETHUSD: 'ETH-USD',
  ETHUSDT: 'ETH-USD',
}
type YahooSearchWireQuote = {
  symbol?: string
  shortname?: string | null
  longname?: string | null
  exchange?: string | null
  exchDisp?: string | null
  quoteType?: string | null
  typeDisp?: string | null
  currency?: string | null
  regularMarketPrice?: number | null
  regularMarketChange?: number | null
  regularMarketChangePercent?: number | null
  regularMarketTime?: number | null
}
type YahooSearchWireResponse = { quotes?: YahooSearchWireQuote[] }

async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(body?.error || `Market data request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

export function fetchMarketChart(
  symbol: string,
  range: string,
  interval: string,
  signal?: AbortSignal,
): Promise<MarketChart> {
  const params = new URLSearchParams({ range, interval })
  const yahooSymbol = YAHOO_SYMBOL_ALIASES[symbol.toUpperCase()] ?? symbol
  return requestJson<MarketChart>(`/api/market/chart/${encodeURIComponent(yahooSymbol)}?${params}`, signal)
}

export function fetchMarketSearch(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  return requestJson<SearchResponse>(`/api/market/search?q=${encodeURIComponent(query)}`, signal)
}

export function fetchSecCompany(symbol: string, signal?: AbortSignal): Promise<SecCompanyData> {
  return requestJson<SecCompanyData>(`/api/sec/company/${encodeURIComponent(symbol)}`, signal)
}

async function fetchYahooSearchFallback(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query, quotesCount: '30', newsCount: '0' })
  const response = await requestJson<YahooSearchWireResponse>(`/__dev/yahoo-symbol-search?${params}`, signal)
  const results = (response.quotes ?? []).flatMap((quote) => quote.symbol ? [{
    symbol: quote.symbol,
    shortName: quote.shortname ?? null,
    longName: quote.longname ?? null,
    exchange: quote.exchange ?? null,
    exchangeDisplay: quote.exchDisp ?? null,
    quoteType: quote.quoteType ?? null,
    typeDisplay: quote.typeDisp ?? null,
    currency: quote.currency ?? null,
    regularMarketPrice: quote.regularMarketPrice ?? null,
    regularMarketChange: quote.regularMarketChange ?? null,
    regularMarketChangePercent: quote.regularMarketChangePercent ?? null,
    regularMarketTime: quote.regularMarketTime ?? null,
  }] : [])
  return { results, source: 'Yahoo Finance' }
}

export async function searchMarketInstrument(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  let searchError: unknown
  let emptyResponse: SearchResponse | undefined
  try {
    const response = await fetchYahooSearchFallback(query, signal)
    if (response.results.length) return response
    emptyResponse = response
  } catch (error) {
    searchError = error
  }

  try {
    const response = await fetchMarketSearch(query, signal)
    if (response.results.length) return response
    emptyResponse = response
  } catch (error) {
    if (!searchError) searchError = error
  }

  const requestedSymbol = query.trim().toUpperCase()
  const symbol = YAHOO_SYMBOL_ALIASES[requestedSymbol] ?? requestedSymbol
  if (signal?.aborted) throw searchError
  if (!/^[A-Z0-9.^=-]{1,32}$/.test(symbol)) {
    if (emptyResponse) return emptyResponse
    if (searchError) throw searchError
    return { results: [], source: 'Yahoo Finance' }
  }

  try {
    const chart = await fetchMarketChart(symbol, '1d', '5m', signal)
    const price = chart.price ?? chart.candles[chart.candles.length - 1]?.close ?? null
    const change = price !== null && chart.previousClose !== null ? price - chart.previousClose : null
    return {
      source: chart.source,
      results: [{
        symbol: chart.symbol,
        shortName: chart.symbol,
        longName: chart.symbol,
        exchange: chart.exchange,
        exchangeDisplay: chart.exchange,
        quoteType: null,
        typeDisplay: null,
        currency: chart.currency,
        regularMarketPrice: price,
        regularMarketChange: change,
        regularMarketChangePercent: change !== null && chart.previousClose
          ? change / chart.previousClose * 100
          : null,
        regularMarketTime: chart.marketTime,
      }],
    }
  } catch (chartError) {
    if (emptyResponse) return emptyResponse
    if (searchError) throw searchError
    throw chartError
  }
}

export async function fetchMarketQuotes(symbols: string[], signal?: AbortSignal): Promise<MarketQuote[]> {
  const unique = [...new Set(symbols.map((symbol) => symbol.trim().toUpperCase()).filter(Boolean))]
  const batches: string[][] = []
  for (let index = 0; index < unique.length; index += 25) batches.push(unique.slice(index, index + 25))
  const replies = await Promise.all(batches.map((batch) =>
    requestJson<QuoteBatch>(`/api/market/quotes?symbols=${encodeURIComponent(batch.join(','))}`, signal),
  ))
  return replies.flatMap((reply) => reply.quotes)
}

