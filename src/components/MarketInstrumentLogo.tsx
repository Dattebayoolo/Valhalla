import { useState } from 'react'
import { CircleDollarSign } from 'lucide-react'
import './marketInstrumentLogo.css'

export type MarketLogoSize = 'profile' | 'search' | 'watch' | 'watch-compact' | 'detail' | 'chart' | 'legend'

function logoSources(symbol: string, quoteType: string) {
  const normalized = symbol.trim().toUpperCase()
  const crypto = quoteType.toLowerCase().includes('crypto') || /^[A-Z0-9]+-(USD|USDT|USDC)$/.test(normalized)
  const sources: string[] = []
  if (crypto) {
    const coin = normalized.split(/[-=]/)[0]
    sources.push(`https://logoapi.sh/crypto/${encodeURIComponent(coin)}.svg`)
  }
  const tickerVariants = [...new Set([normalized, normalized.replace(/\./g, '-'), normalized.replace(/-/g, '.')])]
  for (const ticker of tickerVariants) {
    const encodedTicker = encodeURIComponent(ticker)
    sources.push(`https://logoapi.sh/ticker/${encodedTicker}.svg?variant=full`)
    sources.push(`https://logoapi.sh/ticker/${encodedTicker}.svg`)
  }
  return sources
}

export function MarketInstrumentLogo({
  symbol,
  name,
  quoteType = '',
  size = 'search',
  className = '',
}: {
  symbol: string
  name: string
  quoteType?: string
  size?: MarketLogoSize
  className?: string
}) {
  const sources = logoSources(symbol, quoteType)
  const [sourceIndex, setSourceIndex] = useState(0)
  const source = sources[sourceIndex]
  return (
    <span
      className={`market-instrument-logo market-instrument-logo--${size}${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={`${name} logo`}
    >
      {source ? (
        <img
          src={source}
          alt=""
          loading={size === 'profile' || size === 'detail' ? 'eager' : 'lazy'}
          fetchPriority={size === 'profile' ? 'high' : 'auto'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setSourceIndex((index) => index + 1)}
        />
      ) : (
        <CircleDollarSign className="market-instrument-logo-fallback" aria-hidden="true" />
      )}
    </span>
  )
}
