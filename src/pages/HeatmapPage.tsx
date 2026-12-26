import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, CircleDot, Table2, TrendingDown, TrendingUp } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { SCREENER_STOCKS, type ScreenerStock } from '../data/terminalData'
import './screenerHeatmap.css'
import './morePages.css'

type HeatSource = 'SPX' | 'NDX' | 'DOW'
type SizeMetric = 'mktCapB' | 'volumeM'
type ColorMetric = 'chg1d' | 'chg1w' | 'chg1m' | 'chgYtd'
type GroupMode = 'sector' | 'none'

type PackedCircle<T> = {
  item: T
  x: number
  y: number
  r: number
}

type SectorCluster = {
  sector: string
  cx: number
  cy: number
  radius: number
  avgChg: number
  count: number
  bubbles: PackedCircle<ScreenerStock>[]
}

const COLOR_SCALES: Record<ColorMetric, { label: string; cap: number; ticks: string[] }> = {
  chg1d: { label: 'Change 1D, %', cap: 1.5, ticks: ['−1.5%', '−1%', '−0.5%', '0%', '+0.5%', '+1%', '+1.5%'] },
  chg1w: { label: 'Change 1W, %', cap: 4, ticks: ['−4%', '−2.5%', '−1%', '0%', '+1%', '+2.5%', '+4%'] },
  chg1m: { label: 'Change 1M, %', cap: 10, ticks: ['−10%', '−6%', '−3%', '0%', '+3%', '+6%', '+10%'] },
  chgYtd: { label: 'Change YTD, %', cap: 40, ticks: ['−40%', '−25%', '−10%', '0%', '+10%', '+25%', '+40%'] },
}

const GOLDEN_ANGLE = 2.399963229728653

// Pure TypeScript deterministic circle-packing solver with elliptical pull + collision resolution
function packCircles<T>(
  entries: { item: T; radius: number }[],
  width: number,
  height: number,
  gap = 6,
  iterations = 180,
): PackedCircle<T>[] {
  if (entries.length === 0) return []
  const sorted = [...entries].sort((a, b) => b.radius - a.radius)
  const cx = width / 2
  const cy = height / 2
  const aspect = Math.max(0.6, width / Math.max(1, height))

  const nodes: PackedCircle<T>[] = sorted.map((entry, idx) => {
    const angle = idx * GOLDEN_ANGLE
    const dist = idx === 0 ? 0 : Math.sqrt(idx) * (entry.radius * 0.9 + gap * 1.4)
    return {
      item: entry.item,
      x: cx + Math.cos(angle) * dist * Math.sqrt(aspect),
      y: cy + Math.sin(angle) * (dist / Math.sqrt(aspect)),
      r: entry.radius,
    }
  })

  if (nodes.length === 1) {
    return [{ ...nodes[0], x: cx, y: cy }]
  }

  for (let iter = 0; iter < iterations; iter += 1) {
    const pull = 0.032 * (1 - iter / (iterations * 1.4))
    // Gentle elliptical gravity toward center
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i]
      n.x += (cx - n.x) * (pull / aspect)
      n.y += (cy - n.y) * (pull * aspect)
    }

    // Pairwise overlap separation weighted by area so large bubbles stay stable
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i]
        const b = nodes[j]
        let dx = b.x - a.x
        let dy = b.y - a.y
        let d2 = dx * dx + dy * dy
        const minDist = a.r + b.r + gap
        if (d2 >= minDist * minDist) continue
        if (d2 < 1e-6) {
          dx = 0.01
          dy = 0.01
          d2 = dx * dx + dy * dy
        }
        const d = Math.sqrt(d2)
        const overlap = minDist - d
        const nx = dx / d
        const ny = dy / d
        const wA = 1 / Math.max(1, a.r * a.r)
        const wB = 1 / Math.max(1, b.r * b.r)
        const wSum = wA + wB
        a.x -= nx * overlap * (wA / wSum)
        a.y -= ny * overlap * (wA / wSum)
        b.x += nx * overlap * (wB / wSum)
        b.y += ny * overlap * (wB / wSum)
      }
    }
  }

  // Fit packed cloud cleanly inside target box with uniform padding
  const pad = 16
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const n of nodes) {
    minX = Math.min(minX, n.x - n.r)
    maxX = Math.max(maxX, n.x + n.r)
    minY = Math.min(minY, n.y - n.r)
    maxY = Math.max(maxY, n.y + n.r)
  }
  const bbW = Math.max(1, maxX - minX)
  const bbH = Math.max(1, maxY - minY)
  const scale = Math.min((width - pad * 2) / bbW, (height - pad * 2) / bbH, 1.38)
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2

  return nodes.map((n) => ({
    item: n.item,
    x: cx + (n.x - midX) * scale,
    y: cy + (n.y - midY) * scale,
    r: n.r * scale,
  }))
}

function bubbleVisual(value: number, cap: number) {
  const n = Math.max(-1, Math.min(1, value / cap))
  const intensity = Math.abs(n)
  if (intensity < 0.08) {
    return {
      bg: 'radial-gradient(circle at 34% 28%, #546078 0%, #343d4e 52%, #1d232e 100%)',
      ring: 'rgba(148, 163, 184, 0.38)',
      glow: 'rgba(100, 116, 139, 0.16)',
      solid: '#3b4252',
    }
  }
  if (n > 0) {
    if (n < 0.34) {
      return {
        bg: 'radial-gradient(circle at 32% 28%, #2bb88a 0%, #177858 56%, #0b3a2b 100%)',
        ring: 'rgba(52, 211, 153, 0.45)',
        glow: 'rgba(18, 196, 158, 0.24)',
        solid: '#1d6f55',
      }
    }
    if (n < 0.68) {
      return {
        bg: 'radial-gradient(circle at 32% 28%, #34e0a8 0%, #129b6c 54%, #074732 100%)',
        ring: 'rgba(52, 211, 153, 0.58)',
        glow: 'rgba(18, 196, 158, 0.32)',
        solid: '#158f65',
      }
    }
    return {
      bg: 'radial-gradient(circle at 32% 28%, #55f7c2 0%, #0cae72 52%, #055037 100%)',
      ring: 'rgba(110, 231, 183, 0.72)',
      glow: 'rgba(16, 185, 129, 0.42)',
      solid: '#089e64',
    }
  }
  if (n > -0.34) {
    return {
      bg: 'radial-gradient(circle at 32% 28%, #d46c76 0%, #8f3a43 56%, #451c20 100%)',
      ring: 'rgba(248, 113, 113, 0.42)',
      glow: 'rgba(255, 85, 101, 0.22)',
      solid: '#8d434a',
    }
  }
  if (n > -0.68) {
    return {
      bg: 'radial-gradient(circle at 32% 28%, #f05a68 0%, #ab2735 54%, #521218 100%)',
      ring: 'rgba(252, 129, 129, 0.56)',
      glow: 'rgba(239, 68, 68, 0.3)',
      solid: '#a82b37',
    }
  }
  return {
    bg: 'radial-gradient(circle at 32% 28%, #ff7380 0%, #cc1f30 52%, #5e0c14 100%)',
    ring: 'rgba(254, 165, 165, 0.7)',
    glow: 'rgba(244, 63, 94, 0.42)',
    solid: '#c62432',
  }
}

export function HeatmapPage({
  onOpenScreener,
  onOpenChart,
}: {
  onOpenScreener: () => void
  onOpenChart: (symbol: string) => void
}) {
  const [source, setSource] = useState<HeatSource>('SPX')
  const [sizeMetric, setSizeMetric] = useState<SizeMetric>('mktCapB')
  const [colorMetric, setColorMetric] = useState<ColorMetric>('chg1d')
  const [groupMode, setGroupMode] = useState<GroupMode>('sector')
  const [zoomSector, setZoomSector] = useState<string | null>(null)
  const [stageSize, setStageSize] = useState({ w: 1200, h: 650 })
  const stageRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<{
    stock: ScreenerStock
    x: number
    y: number
  } | null>(null)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (rect && rect.width > 200 && rect.height > 200) {
        setStageSize({ w: Math.round(rect.width), h: Math.round(rect.height) })
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const scale = COLOR_SCALES[colorMetric]

  const stocks = useMemo(() => {
    return SCREENER_STOCKS.filter((s) => {
      if (!s.indexTags.includes(source)) return false
      if (zoomSector && s.sector !== zoomSector) return false
      return true
    })
  }, [source, zoomSector])

  const summary = useMemo(() => {
    const advancers = stocks.filter((s) => s[colorMetric] > 0).length
    const decliners = stocks.filter((s) => s[colorMetric] < 0).length
    const avg = stocks.length > 0 ? stocks.reduce((sum, s) => sum + s[colorMetric], 0) / stocks.length : 0
    const totalCapB = stocks.reduce((sum, s) => sum + s.mktCapB, 0)
    const leader = [...stocks].sort((a, b) => Math.abs(b[colorMetric]) - Math.abs(a[colorMetric]))[0]
    return { advancers, decliners, avg, totalCapB, leader }
  }, [stocks, colorMetric])

  // Target unscaled radii derived from chosen weight (exponent keeps small bubbles readable)
  const radiiEntries = useMemo(() => {
    const values = stocks.map((s) => Math.max(1, s[sizeMetric]))
    const maxV = Math.max(...values, 1)
    const minV = Math.min(...values, 1)
    return stocks.map((s) => {
      const norm = (Math.max(1, s[sizeMetric]) - minV) / Math.max(1, maxV - minV)
      const r = 24 + Math.pow(Math.max(0, norm), 0.44) * 56
      return { item: s, radius: r }
    })
  }, [stocks, sizeMetric])

  // Flat circular bubble cloud layout
  const flatBubbles = useMemo(() => {
    if (groupMode === 'sector' && !zoomSector) return []
    return packCircles(radiiEntries, stageSize.w, stageSize.h, 8, 200)
  }, [groupMode, zoomSector, radiiEntries, stageSize.w, stageSize.h])

  // Nested orbital sector clusters layout
  const sectorClusters = useMemo<SectorCluster[]>(() => {
    if (groupMode === 'none' || zoomSector) return []
    const bySector = new Map<string, { item: ScreenerStock; radius: number }[]>()
    for (const entry of radiiEntries) {
      const list = bySector.get(entry.item.sector) ?? []
      list.push(entry)
      bySector.set(entry.item.sector, list)
    }

    const rawClusters = [...bySector.entries()].map(([sector, entries]) => {
      // Pack member bubbles around (0, 0) inside a local box
      const localSize = Math.max(200, Math.sqrt(entries.reduce((s, e) => s + e.radius * e.radius, 0)) * 2.8)
      const local = packCircles(entries, localSize, localSize, 5, 130)
      const cxLocal = localSize / 2
      const cyLocal = localSize / 2
      let maxDist = 0
      for (const b of local) {
        maxDist = Math.max(maxDist, Math.hypot(b.x - cxLocal, b.y - cyLocal) + b.r)
      }
      const encR = Math.max(66, maxDist + 18)
      const avgChg = entries.reduce((sum, e) => sum + e.item[colorMetric], 0) / entries.length
      return {
        sector,
        avgChg,
        count: entries.length,
        encR,
        local: local.map((b) => ({ item: b.item, x: b.x - cxLocal, y: b.y - cyLocal, r: b.r })),
      }
    })

    const packedGroups = packCircles(
      rawClusters.map((c) => ({ item: c, radius: c.encR })),
      stageSize.w,
      stageSize.h,
      14,
      190,
    )

    return packedGroups.map((pg) => {
      const ratio = pg.r / Math.max(1, pg.item.encR)
      return {
        sector: pg.item.sector,
        cx: pg.x,
        cy: pg.y,
        radius: pg.r,
        avgChg: pg.item.avgChg,
        count: pg.item.count,
        bubbles: pg.item.local.map((b) => ({
          item: b.item,
          x: pg.x + b.x * ratio,
          y: pg.y + b.y * ratio,
          r: b.r * ratio,
        })),
      }
    })
  }, [groupMode, zoomSector, radiiEntries, stageSize.w, stageSize.h, colorMetric])

  function renderBubble(node: PackedCircle<ScreenerStock>) {
    const { item: stock, x, y, r } = node
    const val = stock[colorMetric]
    const sign = val > 0 ? '+' : val < 0 ? '−' : ''
    const pctText = `${sign}${Math.abs(val).toFixed(2)}%`
    const vis = bubbleVisual(val, scale.cap)
    const d = r * 2
    const showBadge = d >= 74
    const showPct = d >= 44
    const showName = d >= 116
    const symSize = Math.max(9.5, Math.min(20, d * 0.19))
    const pctSize = Math.max(8.5, Math.min(14, d * 0.125))

    return (
      <button
        key={stock.symbol}
        type="button"
        className="hmb-bubble"
        style={{
          left: x,
          top: y,
          width: d,
          height: d,
          background: vis.bg,
          borderColor: vis.ring,
          boxShadow: `0 8px 24px rgba(0,0,0,0.45), 0 0 ${Math.round(Math.min(28, r * 0.45))}px ${vis.glow}, inset 0 1px 1px rgba(255,255,255,0.28)`,
        }}
        aria-label={`${stock.symbol} ${stock.name}, ${pctText}`}
        onClick={() => onOpenChart(stock.symbol)}
        onMouseMove={() => setHovered({ stock, x, y })}
        onMouseLeave={() => setHovered(null)}
        onFocus={() => setHovered({ stock, x, y })}
        onBlur={() => setHovered(null)}
      >
        {showBadge && (
          <span
            className="hmb-badge"
            style={{
              background: stock.badgeBg,
              width: Math.max(20, Math.min(34, d * 0.27)),
              height: Math.max(20, Math.min(34, d * 0.27)),
              fontSize: Math.max(9, Math.min(13, d * 0.11)),
            }}
          >
            {stock.badge}
          </span>
        )}
        <span className="hmb-sym" style={{ fontSize: symSize }}>{stock.symbol}</span>
        {showName && (
          <span className="hmb-name">{stock.name.replace(/,?\s*(Inc\.|Corp\.|Corporation|Company|Incorporated)$/i, '')}</span>
        )}
        {showPct && <span className="hmb-pct" style={{ fontSize: pctSize }}>{pctText}</span>}
      </button>
    )
  }

  return (
    <main id="main-content" className="hm-page hmb-page lp-page" style={{ paddingTop: 0 }}>
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <CircleDot size={13} aria-hidden="true" />
            <span>Bubble Heatmap · {source}</span>
          </div>
          <h1>Stock Heatmap.</h1>
          <p className="lp-hero-sub">Explore live-style circular market bubbles grouped by sector orbit, sized by cap or volume.</p>
          <div className="lp-hero-actions">
            <button type="button" className="lp-cta-primary lp-cta-primary--sm" onClick={onOpenScreener}>
              <Table2 size={15} aria-hidden="true" />
              <span>Open in Screener</span>
            </button>
            {zoomSector && (
              <button type="button" className="lp-cta-secondary lp-cta-secondary--sm" onClick={() => setZoomSector(null)}>
                All sectors · exit {zoomSector}
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="tv-container" style={{ paddingTop: 34 }}>

        {/* Market Breadth KPI Strip */}
        <div className="hmb-stats" aria-label="Heatmap breadth summary">
          <div className="hmb-stat">
            <span>Advancers</span>
            <strong className="is-up">
              <TrendingUp size={14} aria-hidden="true" /> {summary.advancers}
            </strong>
          </div>
          <div className="hmb-stat">
            <span>Decliners</span>
            <strong className="is-dn">
              <TrendingDown size={14} aria-hidden="true" /> {summary.decliners}
            </strong>
          </div>
          <div className="hmb-stat">
            <span>Avg {colorMetric.replace('chg', '').toUpperCase()} move</span>
            <strong className={summary.avg >= 0 ? 'is-up' : 'is-dn'}>
              {summary.avg > 0 ? '+' : summary.avg < 0 ? '−' : ''}{Math.abs(summary.avg).toFixed(2)}%
            </strong>
          </div>
          <div className="hmb-stat">
            <span>Combined cap</span>
            <strong>${(summary.totalCapB / 1000).toFixed(2)} T</strong>
          </div>
          {summary.leader && (
            <div className="hmb-stat">
              <span>Largest mover</span>
              <strong className={summary.leader[colorMetric] >= 0 ? 'is-up' : 'is-dn'}>
                {summary.leader.symbol} {summary.leader[colorMetric] > 0 ? '+' : '−'}{Math.abs(summary.leader[colorMetric]).toFixed(2)}%
              </strong>
            </div>
          )}
        </div>

        {/* Interactive Controls */}
        <div className="hm-controls">
          <label className="scr-select">
            <select
              aria-label="Heatmap index source"
              value={source}
              onChange={(e) => {
                setSource(e.target.value as HeatSource)
                setZoomSector(null)
              }}
            >
              <option value="SPX">S&amp;P 500 Index</option>
              <option value="NDX">Nasdaq 100</option>
              <option value="DOW">Dow 30</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          <label className="scr-select">
            <select
              aria-label="Bubble size metric"
              value={sizeMetric}
              onChange={(e) => setSizeMetric(e.target.value as SizeMetric)}
            >
              <option value="mktCapB">Size: Market cap</option>
              <option value="volumeM">Size: Volume</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          <label className="scr-select">
            <select
              aria-label="Bubble color metric"
              value={colorMetric}
              onChange={(e) => setColorMetric(e.target.value as ColorMetric)}
            >
              <option value="chg1d">Color: Change 1D, %</option>
              <option value="chg1w">Color: Change 1W, %</option>
              <option value="chg1m">Color: Change 1M, %</option>
              <option value="chgYtd">Color: Change YTD, %</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          <div className="hmb-toggle" role="tablist" aria-label="Bubble grouping mode">
            <button
              type="button"
              role="tab"
              aria-selected={groupMode === 'sector' && !zoomSector}
              className={groupMode === 'sector' && !zoomSector ? 'is-active' : ''}
              onClick={() => { setGroupMode('sector'); setZoomSector(null) }}
            >
              Sector orbits
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={groupMode === 'none' || Boolean(zoomSector)}
              className={groupMode === 'none' || zoomSector ? 'is-active' : ''}
              onClick={() => { setGroupMode('none'); setZoomSector(null) }}
            >
              All bubbles
            </button>
          </div>
        </div>

        {/* Circular Bubble Stage */}
        <div
          ref={stageRef}
          className="hmb-stage"
          onMouseLeave={() => setHovered(null)}
        >
          {/* Sector orbital rings when grouped */}
          {groupMode === 'sector' && !zoomSector && sectorClusters.map((cl) => (
            <div
              key={cl.sector}
              className="hmb-orbit"
              style={{
                left: cl.cx,
                top: cl.cy,
                width: cl.radius * 2,
                height: cl.radius * 2,
                borderColor: cl.avgChg >= 0 ? 'rgba(18, 196, 158, 0.24)' : 'rgba(255, 85, 101, 0.24)',
              }}
            >
              <button
                type="button"
                className="hmb-orbit-label"
                title={`Zoom into ${cl.sector}`}
                onClick={() => setZoomSector(cl.sector)}
              >
                <span>{cl.sector}</span>
                <em className={cl.avgChg >= 0 ? 'is-up' : 'is-dn'}>
                  {cl.avgChg > 0 ? '+' : cl.avgChg < 0 ? '−' : ''}{Math.abs(cl.avgChg).toFixed(2)}%
                </em>
              </button>
            </div>
          ))}

          {/* Packed circular bubbles */}
          {groupMode === 'sector' && !zoomSector
            ? sectorClusters.flatMap((cl) => cl.bubbles.map((b) => renderBubble(b)))
            : flatBubbles.map((b) => renderBubble(b))}

          {/* Floating Glass Tooltip */}
          {hovered && (
            <div
              className="hm-tooltip hmb-tooltip"
              role="tooltip"
              style={{
                left: Math.min(Math.max(hovered.x + 18, 14), Math.max(14, stageSize.w - 256)),
                top: Math.min(Math.max(hovered.y - 68, 14), Math.max(14, stageSize.h - 210)),
              }}
            >
              <div className="hm-tt-top">
                <span className="scr-sym-badge" style={{ background: hovered.stock.badgeBg }}>
                  {hovered.stock.badge}
                </span>
                <div>
                  <strong>{hovered.stock.symbol}</strong>
                  <small>{hovered.stock.name}</small>
                </div>
              </div>
              <div className="hm-tt-grid">
                <span>Price</span>
                <b>${hovered.stock.price.toFixed(2)}</b>
                <span>{scale.label}</span>
                <b className={hovered.stock[colorMetric] >= 0 ? 'is-up' : 'is-dn'}>
                  {hovered.stock[colorMetric] > 0 ? '+' : hovered.stock[colorMetric] < 0 ? '−' : ''}
                  {Math.abs(hovered.stock[colorMetric]).toFixed(2)}%
                </b>
                <span>Sector</span>
                <b>{hovered.stock.sector}</b>
                <span>Market cap</span>
                <b>{hovered.stock.mktCapB >= 1000 ? `${(hovered.stock.mktCapB / 1000).toFixed(2)} T` : `${hovered.stock.mktCapB} B`}</b>
                <span>Volume</span>
                <b>{hovered.stock.volumeM.toFixed(2)} M</b>
                <span>P/E (TTM)</span>
                <b>{hovered.stock.pe !== null ? hovered.stock.pe.toFixed(2) : '—'}</b>
                <span>Rating</span>
                <b>{hovered.stock.analystRating}</b>
              </div>
            </div>
          )}
        </div>

        {/* Diverging Color Scale + Tip */}
        <div className="hmb-footer">
          <div className="hm-legend" aria-label={`${scale.label} color scale`}>
            <div className="hm-legend-ticks">
              {scale.ticks.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="hm-legend-bar">
              <i style={{ background: '#c62432' }} />
              <i style={{ background: '#a82b37' }} />
              <i style={{ background: '#8d434a' }} />
              <i style={{ background: '#3b4252' }} />
              <i style={{ background: '#1d6f55' }} />
              <i style={{ background: '#158f65' }} />
              <i style={{ background: '#089e64' }} />
            </div>
          </div>
          <span className="hmb-hint">Click any bubble to open Supercharts · Click a sector orbit label to zoom in</span>
        </div>
      </div>
    </main>
  )
}
