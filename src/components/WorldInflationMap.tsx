import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, Geometry } from 'geojson'
import worldAtlas from 'world-atlas/countries-110m.json'
import { INFLATION_BY_ISO } from '../data/marketData'

function inflationColor(rate: number | undefined, isDark: boolean): string {
  if (rate === undefined) return isDark ? '#1a1f2c' : '#edf0f5'
  if (rate < 1.0) return isDark ? '#3d3320' : '#fff3d6'
  if (rate < 2.2) return isDark ? '#6b4d24' : '#ffe0a3'
  if (rate < 3.5) return isDark ? '#9e621d' : '#ffc266'
  if (rate < 5.5) return isDark ? '#d07616' : '#ff9d2e'
  if (rate < 10.0) return isDark ? '#ed7a13' : '#f57c00'
  if (rate < 20.0) return isDark ? '#e85319' : '#dc5206'
  return isDark ? '#c62828' : '#a82f00'
}

export function WorldInflationMap({
  theme = 'dark',
  selectedCountry,
  onCountrySelect,
}: {
  theme?: 'dark' | 'light'
  selectedCountry?: string
  onCountrySelect?: (country: { name: string; rate: number | undefined }) => void
}) {
  const isDark = theme === 'dark'
  const [hovered, setHovered] = useState<{
    name: string
    rate: number | undefined
    x: number
    y: number
    width: number
  } | null>(null)

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name?: string }> }>
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name?: string }>
    const filtered = fc.features.filter((f) => String(f.id) !== '010')
    const projection = geoNaturalEarth1().fitExtent(
      [
        [10, 8],
        [990, 442],
      ],
      { type: 'FeatureCollection', features: filtered }
    )
    const pathGen = geoPath(projection)
    return filtered.map((f) => {
      const id = String(f.id ?? '').padStart(3, '0')
      const entry = INFLATION_BY_ISO[id]
      return {
        id,
        d: pathGen(f) ?? '',
        name: entry?.name ?? f.properties?.name ?? 'Region',
        rate: entry?.rate,
      }
    })
  }, [])

  return (
    <div className="tv-map-wrap">
      <div className="tv-map-canvas" onMouseLeave={() => setHovered(null)}>
        <svg viewBox="0 0 1000 450" className="tv-world-svg" role="img" aria-label="Global inflation rate map">
          {countries.map((c) => (
            <path
              key={c.id + c.name}
              d={c.d}
              fill={inflationColor(c.rate, isDark)}
              stroke={selectedCountry === c.name ? '#f3f5f8' : isDark ? '#090b10' : '#ffffff'}
              strokeWidth={selectedCountry === c.name ? '1.5' : '0.7'}
              className="tv-map-country"
              role={onCountrySelect ? 'button' : undefined}
              tabIndex={onCountrySelect ? 0 : undefined}
              aria-label={onCountrySelect ? `${c.name}, ${c.rate !== undefined ? `${c.rate.toFixed(1)} percent inflation` : 'no data'}` : undefined}
              onClick={() => onCountrySelect?.({ name: c.name, rate: c.rate })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onCountrySelect?.({ name: c.name, rate: c.rate })
                }
              }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect()
                if (!rect) return
                setHovered({
                  name: c.name,
                  rate: c.rate,
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  width: rect.width,
                })
              }}
            />
          ))}
        </svg>

        {hovered && (
          <div
            className="tv-map-tooltip"
            role="tooltip"
            style={{
              left: Math.min(Math.max(hovered.x, 76), Math.max(76, hovered.width - 76)),
              top: Math.max(hovered.y - 50, 8),
            }}
          >
            <strong>{hovered.name}</strong>
            <span>{hovered.rate !== undefined ? `${hovered.rate.toFixed(1)}% YoY` : 'No data'}</span>
          </div>
        )}
      </div>

      <div className="tv-map-legend" aria-hidden="true">
        <span className={`tv-legend-bar ${isDark ? 'is-dark' : ''}`} />
        <div className="tv-legend-ticks">
          <span>&lt;1%</span>
          <span>2%</span>
          <span>4%</span>
          <span>8%</span>
          <span>15%</span>
          <span>25%+</span>
        </div>
      </div>
    </div>
  )
}
