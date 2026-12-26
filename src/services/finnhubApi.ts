export type FinnhubCategory = 'general' | 'forex' | 'crypto' | 'merger'

export type FinnhubArticle = {
  category: string | null
  datetime: number
  headline: string
  id: number | null
  image: string | null
  related: string | null
  source: string
  summary: string | null
  url: string | null
}

export type FinnhubNewsResponse = { articles: FinnhubArticle[]; source: string }

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(body?.error || `Finnhub news request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

export function fetchFinnhubNews(category: FinnhubCategory = 'general', signal?: AbortSignal) {
  const params = new URLSearchParams({ category })
  return request<FinnhubNewsResponse>(`/api/news?${params}`, signal)
}

export function fetchFinnhubCompanyNews(symbol: string, from: string, to: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ from, to })
  return request<FinnhubNewsResponse>(`/api/news/company/${encodeURIComponent(symbol)}?${params}`, signal)
}
