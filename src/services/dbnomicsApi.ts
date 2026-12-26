export type DbnomicsSeriesMatch = {
  providerCode: string
  providerName: string | null
  datasetCode: string
  datasetName: string | null
  seriesCode: string
  seriesName: string
}

export type DbnomicsObservation = {
  period: string
  value: number | null
}

export type DbnomicsSeries = DbnomicsSeriesMatch & {
  frequency: string | null
  unit: string | null
  observations: DbnomicsObservation[]
  source: string
}

async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(body?.error || `DBnomics request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

export async function searchDbnomicsSeries(query: string, signal?: AbortSignal): Promise<DbnomicsSeriesMatch[]> {
  const params = new URLSearchParams({ q: query.trim() })
  const response = await requestJson<{ results: DbnomicsSeriesMatch[] }>(`/api/dbnomics/search?${params}`, signal)
  return response.results
}

export function fetchDbnomicsSeries(
  match: Pick<DbnomicsSeriesMatch, 'providerCode' | 'datasetCode' | 'seriesCode'>,
  signal?: AbortSignal,
): Promise<DbnomicsSeries> {
  const path = [match.providerCode, match.datasetCode, match.seriesCode].map(encodeURIComponent).join('/')
  return requestJson<DbnomicsSeries>(`/api/dbnomics/series/${path}`, signal)
}
