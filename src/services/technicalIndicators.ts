export type PriceVolumeBar = {
  time: number
  high: number
  low: number
  close: number
  volume: number
}

export type BollingerValue = {
  basis: number
  upper: number
  lower: number
}

/** Rolling, close-based simple moving average. Values stay null until a full window exists. */
export function calculateSma(values: readonly number[], period: number): (number | null)[] {
  if (!Number.isInteger(period) || period < 1) return values.map(() => null)
  const result: (number | null)[] = new Array(values.length).fill(null)
  let sum = 0
  for (let index = 0; index < values.length; index += 1) {
    sum += values[index]
    if (index >= period) sum -= values[index - period]
    if (index >= period - 1) result[index] = sum / period
  }
  return result
}

/** EMA seeded with the first full-window SMA, then updated with alpha = 2 / (period + 1). */
export function calculateEma(values: readonly number[], period: number): (number | null)[] {
  if (!Number.isInteger(period) || period < 1) return values.map(() => null)
  const result: (number | null)[] = new Array(values.length).fill(null)
  if (values.length < period) return result

  let previous = 0
  for (let index = 0; index < period; index += 1) previous += values[index]
  previous /= period
  result[period - 1] = previous

  const alpha = 2 / (period + 1)
  for (let index = period; index < values.length; index += 1) {
    previous += alpha * (values[index] - previous)
    result[index] = previous
  }
  return result
}

/** Bollinger Bands: SMA basis with population standard deviation of the selected source. */
export function calculateBollingerBands(
  values: readonly number[],
  period = 20,
  deviations = 2,
): (BollingerValue | null)[] {
  if (!Number.isInteger(period) || period < 1 || deviations < 0) return values.map(() => null)
  const basis = calculateSma(values, period)
  return values.map((_, index) => {
    const mean = basis[index]
    if (mean === null) return null
    let squaredDeviation = 0
    for (let windowIndex = index - period + 1; windowIndex <= index; windowIndex += 1) {
      const difference = values[windowIndex] - mean
      squaredDeviation += difference * difference
    }
    const standardDeviation = Math.sqrt(squaredDeviation / period)
    return {
      basis: mean,
      upper: mean + deviations * standardDeviation,
      lower: mean - deviations * standardDeviation,
    }
  })
}

/** Returns the exchange-local calendar date used to reset a session-anchored VWAP. */
export function tradingSessionKey(timestampSeconds: number, timeZone?: string | null): string {
  const date = new Date(timestampSeconds * 1000)
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(date)
      const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? ''
      return `${part('year')}-${part('month')}-${part('day')}`
    } catch {
      // Fall through to UTC if the provider supplies an unknown timezone identifier.
    }
  }
  return date.toISOString().slice(0, 10)
}

/** Session VWAP from HLC3 and cumulative traded volume, reset in the exchange timezone. */
export function calculateSessionVwap(
  candles: readonly PriceVolumeBar[],
  timeZone?: string | null,
): (number | null)[] {
  const result: (number | null)[] = []
  let currentSession = ''
  let cumulativePriceVolume = 0
  let cumulativeVolume = 0

  for (const candle of candles) {
    const session = tradingSessionKey(candle.time, timeZone)
    if (session !== currentSession) {
      currentSession = session
      cumulativePriceVolume = 0
      cumulativeVolume = 0
    }
    const volume = Number.isFinite(candle.volume) ? Math.max(0, candle.volume) : 0
    const typicalPrice = (candle.high + candle.low + candle.close) / 3
    cumulativePriceVolume += typicalPrice * volume
    cumulativeVolume += volume
    result.push(cumulativeVolume > 0 ? cumulativePriceVolume / cumulativeVolume : null)
  }
  return result
}
