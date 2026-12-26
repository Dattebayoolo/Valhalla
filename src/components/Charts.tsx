import { useMemo, useState, type MouseEvent } from 'react'
import { Play } from 'lucide-react'
import type { ChartCardItem } from '../data/marketData'

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function buildPoints(values: number[], width: number, height: number, padTop = 10, padBottom = 10) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return values.map((val, i) => ({
    x: (i / Math.max(values.length - 1, 1)) * width,
    y: padTop + (1 - (val - min) / span) * (height - padTop - padBottom),
    val,
  }))
}

function toLinearPath(pts: { x: number; y: number }[]) {
  if (pts.length === 0) return ''
  return pts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ')
}

function densifyMarketSeries(values: number[], seedKey: string, subdivisions = 4): number[] {
  if (values.length < 2) return values
  let s = seedKey.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 2166136261)
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const amp = (max - min) * 0.055 || 0.1
  const out: number[] = []
  for (let i = 0; i < values.length - 1; i++) {
    const a = values[i]
    const b = values[i + 1]
    out.push(a)
    for (let k = 1; k < subdivisions; k++) {
      const t = k / subdivisions
      const jitter = (rand() - 0.5) * 2 * amp * Math.sin(Math.PI * t)
      out.push(a + (b - a) * t + jitter)
    }
  }
  out.push(values[values.length - 1])
  return out
}

export function MainSummaryChart({
  values,
  times,
  positive,
  code,
  theme = 'dark',
}: {
  values: number[]
  times: string[]
  positive: boolean
  code: string
  theme?: 'dark' | 'light'
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const width = 760
  const height = 286
  const strokeColor = positive
    ? theme === 'dark' ? '#12c49e' : '#089981'
    : theme === 'dark' ? '#ff5565' : '#f23645'
  const gradId = `main-area-${code}-${theme}-${positive ? 'up' : 'dn'}`

  const plottedValues = useMemo(() => densifyMarketSeries(values, code, 4), [values, code])

  const { pts, linePath, areaPath, ticks, minVal, maxVal, lastPt } = useMemo(() => {
    const min = Math.min(...plottedValues)
    const max = Math.max(...plottedValues)
    const pad = (max - min) * 0.14 || 1
    const lo = min - pad
    const hi = max + pad
    const span = hi - lo || 1
    const yOf = (val: number) => 16 + (1 - (val - lo) / span) * (height - 34)
    const computed = plottedValues.map((val, i) => ({
      x: (i / Math.max(plottedValues.length - 1, 1)) * width,
      y: yOf(val),
      val,
    }))
    const lp = toLinearPath(computed)
    const ap = `${lp} L${width},${height} L0,${height} Z`
    const tk = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: 16 + t * (height - 34),
      label: hi - t * span,
    }))
    return {
      pts: computed,
      linePath: lp,
      areaPath: ap,
      ticks: tk,
      minVal: lo,
      maxVal: hi,
      lastPt: computed[computed.length - 1],
    }
  }, [plottedValues])

  const formatTick = (v: number) => {
    if (v >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 0 })
    return v.toFixed(2)
  }

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = clamp((e.clientX - rect.left) / rect.width, 0, 1)
    setHoverIdx(Math.round(rel * (pts.length - 1)))
  }

  const active = hoverIdx !== null ? pts[hoverIdx] : null
  const rangeSpan = maxVal - minVal || 1
  const lastVal = values[values.length - 1]
  const startVal = values[0]
  const activeDeltaPct = active ? ((active.val - startVal) / (startVal || 1)) * 100 : 0
  const lastPctTop = clamp((lastPt.y / height) * 100, 6, 90)

  return (
    <div className="tv-main-chart">
      <div
        className="tv-main-chart-plot"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
        aria-label={`${code} area chart`}
      >
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="tv-main-chart-svg">
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity={theme === 'dark' ? '0.26' : '0.22'} />
              <stop offset="72%" stopColor={strokeColor} stopOpacity={theme === 'dark' ? '0.05' : '0.05'} />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t, i) => (
            <line
              key={i}
              x1="0"
              x2={width}
              y1={t.y}
              y2={t.y}
              stroke={theme === 'dark' ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.05)'}
              strokeWidth="1"
              strokeDasharray="2 5"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          <path d={areaPath} fill={`url(#${gradId})`} />
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.75"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

        </svg>

        <span
          className={`tv-live-dot ${positive ? 'is-up' : 'is-dn'}`}
          style={{ left: '100%', top: `${lastPctTop}%` }}
          aria-hidden="true"
        />

        {active && (
          <>
            <span
              className="tv-crosshair-v"
              style={{ left: `${(active.x / width) * 100}%` }}
              aria-hidden="true"
            />
            <span
              className="tv-crosshair-dot"
              style={{
                left: `${(active.x / width) * 100}%`,
                top: `${(active.y / height) * 100}%`,
                borderColor: strokeColor,
              }}
              aria-hidden="true"
            />
            <div
              className="tv-chart-tooltip"
              style={{
                left: `${clamp((active.x / width) * 100, 12, 86)}%`,
                top: `${clamp((active.y / height) * 100 - 16, 4, 72)}%`,
              }}
            >
              <strong>
                {active.val.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </strong>
              <span className={activeDeltaPct >= 0 ? 'is-up' : 'is-dn'}>
                {activeDeltaPct >= 0 ? '+' : '−'}
                {Math.abs(activeDeltaPct).toFixed(2)}% · {Math.round(((active.val - minVal) / rangeSpan) * 100)}% rng
              </span>
            </div>
          </>
        )}
      </div>

      <div className="tv-main-chart-yaxis" aria-hidden="true">
        {ticks.map((t, i) => (
          <span key={i}>{formatTick(t.label)}</span>
        ))}
        <span
          className={`tv-yaxis-price-tag ${positive ? 'is-up' : 'is-dn'}`}
          style={{ top: `${lastPctTop}%` }}
        >
          {formatTick(lastVal)}
        </span>
      </div>

      <div className="tv-main-chart-xaxis" aria-hidden="true">
        {times.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  )
}

export function MiniAreaChart({
  values,
  positive,
  id,
  theme = 'dark',
}: {
  values: number[]
  positive: boolean
  id: string
  theme?: 'dark' | 'light'
}) {
  const width = 320
  const height = 88
  const stroke = positive
    ? theme === 'dark' ? '#12c49e' : '#089981'
    : theme === 'dark' ? '#ff5565' : '#f23645'
  const plotted = useMemo(() => densifyMarketSeries(values, id, 4), [values, id])
  const pts = buildPoints(plotted, width, height, 10, 8)
  const line = toLinearPath(pts)
  const area = `${line} L${width},${height} L0,${height} Z`
  const last = pts[pts.length - 1]
  const lastPctTop = last ? clamp((last.y / height) * 100, 10, 88) : 50

  return (
    <div className="tv-mini-area-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="tv-mini-area" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`mini-${id}-${theme}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity={theme === 'dark' ? '0.28' : '0.22'} />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#mini-${id}-${theme})`} />
        <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="tv-mini-dot" style={{ background: stroke, top: `${lastPctTop}%` }} aria-hidden="true" />
    </div>
  )
}

export function YieldCurveChart({
  points,
  theme = 'dark',
}: {
  points: { label: string; value: number }[]
  theme?: 'dark' | 'light'
}) {
  const [hover, setHover] = useState<number | null>(null)
  const width = 360
  const height = 154
  const line = theme === 'dark' ? '#5c8dff' : '#2962ff'
  const dotFill = theme === 'dark' ? '#0f1219' : '#ffffff'
  const labelFill = theme === 'dark' ? '#f3f5f8' : '#131722'
  const min = 4.0
  const max = 5.7
  const span = max - min
  const coords = points.map((p, i) => ({
    x: 46 + (i / Math.max(points.length - 1, 1)) * (width - 58),
    y: 12 + (1 - (p.value - min) / span) * (height - 34),
    label: p.label,
    value: p.value,
  }))
  const d = toLinearPath(coords)
  const active = hover !== null ? coords[hover] : null

  return (
    <div className="tv-yield-curve">
      <svg viewBox={`0 0 ${width} ${height}`} aria-label="Illustrative US Treasury Yield Curve">
        {[5.5, 5, 4.5].map((tick) => {
          const y = 12 + (1 - (tick - min) / span) * (height - 34)
          return <text key={tick} x="0" y={y + 4} fill={labelFill} fontSize="11" fontFamily="Arial, sans-serif">{tick.toFixed(1)}%</text>
        })}
        {coords.map((c) => (
          <line key={`guide-${c.label}`} x1={c.x} x2={c.x} y1="8" y2={height - 24} stroke={theme === 'dark' ? 'rgba(255,255,255,0.14)' : '#e8e8e8'} strokeWidth="1" strokeDasharray="1 4" />
        ))}
        <path d={d} fill="none" stroke={line} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((c, idx) => (
          <circle
            key={c.label}
            cx={c.x}
            cy={c.y}
            r={hover === idx ? '4.5' : '3'}
            fill={hover === idx ? line : dotFill}
            stroke={line}
            strokeWidth="2"
            style={{ cursor: 'pointer', transition: 'r 0.12s ease' }}
            onMouseEnter={() => setHover(idx)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        {active && (
          <text
            x={clamp(active.x, 30, width - 30)}
            y={Math.max(11, active.y - 8)}
            textAnchor="middle"
            fill={labelFill}
            fontSize="9.5"
            fontFamily="JetBrains Mono, ui-monospace, monospace"
            fontWeight="600"
          >
            {active.label} · {active.value.toFixed(2)}%
          </text>
        )}
      </svg>
      <div className="tv-yield-labels is-full">
        {points.map((p) => (
          <span key={p.label}>{p.label}</span>
        ))}
      </div>
    </div>
  )
}

export function Sparkline({
  values,
  positive,
  theme = 'dark',
}: {
  values: number[]
  positive: boolean
  theme?: 'dark' | 'light'
}) {
  const pts = buildPoints(values, 64, 24, 3, 3)
  const color = positive
    ? theme === 'dark' ? '#12c49e' : '#089981'
    : theme === 'dark' ? '#ff5565' : '#f23645'
  return (
    <svg viewBox="0 0 64 24" className="tv-sparkline" aria-hidden="true">
      <path d={toLinearPath(pts)} fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function generateCandles(seed: number, count: number, trend: 'up' | 'down' | 'wave') {
  const out: { o: number; h: number; l: number; c: number; v: number }[] = []
  let price = trend === 'down' ? 76 : trend === 'wave' ? 56 : 38
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  for (let i = 0; i < count; i++) {
    const drift =
      trend === 'up'
        ? i > count * 0.65 ? 1.85 : 0.65
        : trend === 'down'
          ? -0.95
          : Math.sin(i * 0.45) * 3.1
    const delta = (rand() - 0.46) * 9.5 + drift
    const o = price
    const c = clamp(o + delta, 16, 86)
    const h = Math.min(93, Math.max(o, c) + rand() * 5.2 + 1)
    const l = Math.max(8, Math.min(o, c) - rand() * 5.2 - 1)
    const v = 0.25 + rand() * 0.75
    out.push({ o, h, l, c, v })
    price = c
  }
  return out
}

type ThumbTheme = {
  bg: string
  grid: string
  text: string
  muted: string
  up: string
  dn: string
  accent: string
  accent2: string
  border: string
  wm: string
}

const THUMB_THEMES_LIGHT: Record<ChartCardItem['variant'], ThumbTheme> = {
  light: { bg: '#f1f3f6', grid: '#e0e4ec', text: '#131722', muted: '#646874', up: '#089981', dn: '#f23645', accent: '#2962ff', accent2: '#f59e0b', border: '#dde1e9', wm: 'rgba(19,23,34,0.045)' },
  white: { bg: '#ffffff', grid: '#eff2f7', text: '#131722', muted: '#747884', up: '#089981', dn: '#f23645', accent: '#2962ff', accent2: '#ff9800', border: '#e0e3eb', wm: 'rgba(19,23,34,0.04)' },
  dark: { bg: '#0c0f16', grid: '#1c2230', text: '#f1f5f9', muted: '#8b95a7', up: '#00c49a', dn: '#ff5263', accent: '#3b82f6', accent2: '#f59e0b', border: '#1e2433', wm: 'rgba(255,255,255,0.045)' },
  obsidian: { bg: '#06080d', grid: '#151b26', text: '#f8fafc', muted: '#7f8ea3', up: '#00d1b2', dn: '#ff4d6d', accent: '#2962ff', accent2: '#a855f7', border: '#181e2c', wm: 'rgba(255,255,255,0.045)' },
  navy: { bg: '#0f172e', grid: '#1d2948', text: '#f1f5f9', muted: '#8ba0c9', up: '#14e0b8', dn: '#ff5c7c', accent: '#60a5fa', accent2: '#facc15', border: '#1e2c52', wm: 'rgba(255,255,255,0.05)' },
  cyan: { bg: '#00b4d8', grid: 'rgba(255,255,255,0.2)', text: '#ffffff', muted: 'rgba(255,255,255,0.88)', up: '#ffffff', dn: '#0f172a', accent: '#fde047', accent2: '#0f172a', border: '#00a1c2', wm: 'rgba(255,255,255,0.12)' },
  peach: { bg: '#fde2be', grid: 'rgba(130,80,30,0.12)', text: '#2b1b0e', muted: '#7c5530', up: '#0f766e', dn: '#dc2626', accent: '#b45309', accent2: '#2962ff', border: '#f4cfa0', wm: 'rgba(120,70,20,0.065)' },
  ice: { bg: '#e9f5fa', grid: 'rgba(30,80,120,0.1)', text: '#0f2940', muted: '#4f718d', up: '#089981', dn: '#e11d48', accent: '#0284c7', accent2: '#6366f1', border: '#cbe5f1', wm: 'rgba(15,41,64,0.055)' },
}

const THUMB_THEMES_DARK: Record<ChartCardItem['variant'], ThumbTheme> = {
  light: { bg: '#141923', grid: 'rgba(255,255,255,0.055)', text: '#e8ecf4', muted: '#7f899d', up: '#12c49e', dn: '#ff5565', accent: '#5c8dff', accent2: '#fbbf24', border: 'rgba(255,255,255,0.09)', wm: 'rgba(255,255,255,0.045)' },
  white: { bg: '#10141d', grid: 'rgba(255,255,255,0.05)', text: '#eef1f7', muted: '#7b8498', up: '#12c49e', dn: '#ff5565', accent: '#5c8dff', accent2: '#f59e0b', border: 'rgba(255,255,255,0.085)', wm: 'rgba(255,255,255,0.04)' },
  dark: { bg: '#090c12', grid: 'rgba(255,255,255,0.06)', text: '#f1f5f9', muted: '#818da3', up: '#00d9ad', dn: '#ff5568', accent: '#4e8dff', accent2: '#f59e0b', border: 'rgba(255,255,255,0.1)', wm: 'rgba(255,255,255,0.05)' },
  obsidian: { bg: '#07090f', grid: 'rgba(255,255,255,0.05)', text: '#f8fafc', muted: '#7b88a1', up: '#00e0b8', dn: '#ff5370', accent: '#5c8dff', accent2: '#b26bff', border: 'rgba(255,255,255,0.09)', wm: 'rgba(255,255,255,0.045)' },
  navy: { bg: '#0c1428', grid: 'rgba(130,170,255,0.08)', text: '#f1f5f9', muted: '#8ba4d0', up: '#19e3be', dn: '#ff5c7c', accent: '#6ea8ff', accent2: '#facc15', border: 'rgba(110,168,255,0.18)', wm: 'rgba(255,255,255,0.05)' },
  cyan: { bg: '#063d4d', grid: 'rgba(120,235,255,0.11)', text: '#eefcff', muted: '#8dd8e8', up: '#2bf2cb', dn: '#ff7086', accent: '#fde047', accent2: '#38bdf8', border: 'rgba(56,189,248,0.28)', wm: 'rgba(255,255,255,0.07)' },
  peach: { bg: '#261b12', grid: 'rgba(255,195,120,0.09)', text: '#fff1e0', muted: '#c7a278', up: '#2dd4bf', dn: '#fb7185', accent: '#fbbf24', accent2: '#60a5fa', border: 'rgba(251,191,36,0.2)', wm: 'rgba(255,210,150,0.055)' },
  ice: { bg: '#0e2030', grid: 'rgba(125,200,255,0.09)', text: '#e8f5ff', muted: '#87b2d1', up: '#1dd9b5', dn: '#ff647d', accent: '#38bdf8', accent2: '#818cf8', border: 'rgba(56,189,248,0.22)', wm: 'rgba(200,235,255,0.055)' },
}

export function ChartThumbnail({
  item,
  large = false,
  brand = false,
  theme: uiTheme = 'dark',
}: {
  item: ChartCardItem
  large?: boolean
  brand?: boolean
  theme?: 'dark' | 'light'
}) {
  const theme = (uiTheme === 'dark' ? THUMB_THEMES_DARK : THUMB_THEMES_LIGHT)[item.variant]
  const seed = useMemo(
    () => item.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7),
    [item.id]
  )
  const candles = useMemo(
    () =>
      generateCandles(
        seed,
        large ? 48 : 34,
        item.pattern === 'reversal' ? 'wave' : item.positive ? 'up' : 'down'
      ),
    [seed, item.pattern, item.positive, large]
  )

  const w = 380
  const h = 212
  const padX = 12
  const axisW = 38
  const plotW = w - padX - axisW
  const chartTop = 30
  const chartBottom = item.pattern === 'oscillator' ? 136 : 182
  const chartH = chartBottom - chartTop
  const step = plotW / candles.length
  const yOf = (val: number) => chartTop + (1 - val / 100) * chartH
  const lastCandle = candles[candles.length - 1]
  const lastY = yOf(lastCandle.c)
  const watermark = item.tickerLabel.split(' ')[0]
  const lastPrice = item.timeframeLabel.split(' ')[0]

  const maPath = candles
    .map((_, i) => {
      const slice = candles.slice(Math.max(0, i - 5), i + 1)
      const avg = slice.reduce((a, b) => a + b.c, 0) / slice.length
      return `${i === 0 ? 'M' : 'L'}${(padX + i * step + step / 2).toFixed(1)},${yOf(avg).toFixed(1)}`
    })
    .join(' ')

  const ma2Path = candles
    .map((_, i) => {
      const slice = candles.slice(Math.max(0, i - 10), i + 1)
      const avg = slice.reduce((a, b) => a + b.c, 0) / slice.length - 4
      return `${i === 0 ? 'M' : 'L'}${(padX + i * step + step / 2).toFixed(1)},${yOf(avg).toFixed(1)}`
    })
    .join(' ')

  return (
    <div
      className={`tv-thumb ${large ? 'is-large' : ''}`}
      style={{ background: theme.bg, borderColor: theme.border }}
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="tv-thumb-svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {[0.2, 0.4, 0.6, 0.8].map((f) => (
          <line key={f} x1="0" x2={w - axisW} y1={chartTop + chartH * f} y2={chartTop + chartH * f} stroke={theme.grid} strokeWidth="1" />
        ))}
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={`v-${f}`} y1={chartTop} y2={chartBottom} x1={padX + plotW * f} x2={padX + plotW * f} stroke={theme.grid} strokeWidth="1" />
        ))}
        <line x1={w - axisW} x2={w - axisW} y1={chartTop - 4} y2={h} stroke={theme.grid} strokeWidth="1" />

        <text
          x={(w - axisW) / 2}
          y={chartTop + chartH / 2 + 12}
          textAnchor="middle"
          fill={theme.wm}
          fontSize="38"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          letterSpacing="-0.045em"
        >
          {watermark}
        </text>

        {item.pattern === 'channel' && (
          <>
            <polygon points={`${padX + 10},132 ${w - axisW - 6},42 ${w - axisW - 6},94 ${padX + 10},172`} fill={theme.accent} fillOpacity="0.11" />
            <line x1={padX + 10} y1="132" x2={w - axisW - 6} y2="42" stroke={theme.accent} strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1={padX + 10} y1="172" x2={w - axisW - 6} y2="94" stroke={theme.accent} strokeWidth="1.4" />
          </>
        )}

        {item.pattern === 'breakout' && (
          <>
            <rect x={w - axisW - 122} y="36" width="118" height="46" fill={theme.up} fillOpacity="0.16" rx="2" />
            <rect x={w - axisW - 122} y="82" width="118" height="24" fill={theme.dn} fillOpacity="0.14" rx="2" />
            <line x1={padX} y1="82" x2={w - axisW - 2} y2="82" stroke={theme.accent} strokeWidth="1.2" strokeDasharray="4 3" />
            <text x={w - axisW - 116} y="48" fill={theme.up} fontSize="7.5" fontFamily="JetBrains Mono, ui-monospace, monospace" fontWeight="600" letterSpacing="0.04em">TP ZONE</text>
          </>
        )}

        {item.pattern === 'range' && (
          <>
            <rect x={padX + 16} y="66" width={plotW - 32} height="56" fill={theme.accent} fillOpacity="0.1" rx="2" />
            <line x1={padX + 16} y1="66" x2={w - axisW - 16} y2="66" stroke={theme.accent} strokeWidth="1.35" />
            <line x1={padX + 16} y1="122" x2={w - axisW - 16} y2="122" stroke={theme.accent2} strokeWidth="1.35" />
          </>
        )}

        {item.pattern === 'volumeProfile' && (
          <g opacity="0.32">
            {[28, 48, 86, 122, 92, 68, 52, 74, 41, 22].map((bw, idx) => (
              <rect
                key={idx}
                x={padX}
                y={chartTop + idx * (chartH / 10)}
                width={bw}
                height={chartH / 10 - 2}
                fill={idx % 2 === 0 ? theme.up : theme.dn}
                rx="1"
              />
            ))}
          </g>
        )}

        {candles.map((c, i) => {
          const cx = padX + i * step + 1.4
          const bw = Math.max(2, step - 2.8)
          const vh = c.v * 20
          return (
            <rect
              key={`v-${i}`}
              x={cx}
              y={chartBottom - vh}
              width={bw}
              height={vh}
              fill={c.c >= c.o ? theme.up : theme.dn}
              fillOpacity="0.26"
            />
          )
        })}

        {candles.map((c, i) => {
          const cx = padX + i * step + step / 2
          const isUp = c.c >= c.o
          const col = isUp ? theme.up : theme.dn
          const top = yOf(Math.max(c.o, c.c))
          const bot = yOf(Math.min(c.o, c.c))
          const bodyH = Math.max(2, bot - top)
          return (
            <g key={i}>
              <line x1={cx} x2={cx} y1={yOf(c.h)} y2={yOf(c.l)} stroke={col} strokeWidth="1.15" />
              <rect x={cx - Math.max(1.6, (step - 2.8) / 2)} y={top} width={Math.max(3.2, step - 2.8)} height={bodyH} fill={col} rx="0.6" />
            </g>
          )
        })}

        {(item.pattern === 'ribbon' || item.pattern === 'trend' || item.pattern === 'reversal') && (
          <>
            <path d={maPath} fill="none" stroke={theme.accent} strokeWidth="1.9" />
            <path d={ma2Path} fill="none" stroke={theme.accent2} strokeWidth="1.65" strokeOpacity="0.9" />
          </>
        )}

        <line
          x1={padX}
          x2={w - axisW}
          y1={lastY}
          y2={lastY}
          stroke={item.positive ? theme.up : theme.dn}
          strokeWidth="0.9"
          strokeDasharray="2 3"
          opacity="0.72"
        />
        <rect
          x={w - axisW + 1}
          y={clamp(lastY - 7, chartTop, chartBottom - 14)}
          width={axisW - 3}
          height="14"
          rx="2.5"
          fill={uiTheme === 'light' && item.variant === 'cyan' ? '#0f172a' : item.positive ? theme.up : theme.dn}
        />
        <text
          x={w - axisW + (axisW - 2) / 2}
          y={clamp(lastY + 2.5, chartTop + 9.5, chartBottom - 4.5)}
          textAnchor="middle"
          fill={uiTheme === 'dark' && item.positive ? '#041410' : '#ffffff'}
          fontSize="6.6"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontWeight="600"
        >
          {lastPrice.length > 6 ? lastPrice.slice(0, 6) : lastPrice}
        </text>

        {item.pattern === 'oscillator' && (
          <g>
            <line x1="0" x2={w - axisW} y1="146" y2="146" stroke={theme.grid} strokeWidth="1" />
            <rect x="0" y="156" width={w - axisW} height="32" fill={theme.accent} fillOpacity="0.09" />
            <path
              d={`M12,178 Q58,150 104,172 T190,164 T266,184 T${w - axisW - 4},158`}
              fill="none"
              stroke={theme.accent2}
              strokeWidth="1.9"
            />
            <path
              d={`M12,184 Q64,166 112,178 T206,170 T290,176 T${w - axisW - 4},166`}
              fill="none"
              stroke={theme.accent}
              strokeWidth="1.35"
              strokeOpacity="0.78"
            />
          </g>
        )}

        <text x={brand && !large ? 46 : 12} y="18.5" fill={theme.muted} fontSize="9.5" fontFamily="JetBrains Mono, ui-monospace, monospace" fontWeight="500" letterSpacing="0.02em">
          {item.tickerLabel} · {item.timeframeLabel}
        </text>
      </svg>

      {brand && !large && (
        <span className="tv-thumb-brand" aria-hidden="true">V</span>
      )}

      {item.badge === 'VIDEO' && !large && (
        <span className="tv-thumb-play" aria-hidden="true">
          <Play size={18} fill="#ffffff" stroke="none" />
        </span>
      )}

      {(item.badge === 'OPEN' || item.badge === 'INVITE') && (
        <span className={`tv-script-badge ${item.badge === 'INVITE' ? 'is-invite' : ''}`}>
          {item.badge === 'INVITE' ? 'INVITE-ONLY' : 'OPEN SOURCE'}
        </span>
      )}

      <div className="tv-thumb-symbols">
        {item.symbols.map((s, idx) => (
          <span key={idx} className="tv-thumb-sym" style={{ background: s.bg }}>
            {s.text}
          </span>
        ))}
      </div>
    </div>
  )
}
