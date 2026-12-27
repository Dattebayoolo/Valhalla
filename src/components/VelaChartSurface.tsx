import { useEffect, useRef } from 'react'
import { VelaWorkspace } from '@luxalgo/vela/workspace'
import { type NativeIndicatorInfo, type OHLCV, type PriceStyle } from '@luxalgo/vela'
import { registerRendererDefaults } from '@luxalgo/vela/plugin'
import './velaChartSurface.css'

type VelaInterval = '1m' | '5m' | '15m' | '1h' | '4h' | 'D' | 'W' | 'M'

type VelaRange = '1D' | '5D' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y' | 'All'

type IndicatorId = string

type Props = {
  symbol: string
  marketKey: string
  data: OHLCV[]
  interval: VelaInterval
  range: VelaRange
  chartType: 'candles' | 'hollow' | 'line' | 'area'
  indicators: IndicatorId[]
  layout: string
  showVolume: boolean
  showGrid: boolean
  zoomDelta: number
  onLayoutChange: (layout: string) => void
  onWorkspaceChange: (workspace: VelaWorkspace | null) => void
  onCrosshairTime: (time: number | null) => void
  onIndicatorCatalogChange: (catalog: NativeIndicatorInfo[]) => void
  onIndicatorsChange: (types: string[]) => void
}

const TIMEFRAMES: Record<VelaInterval, string> = {
  '1m': '1',
  '5m': '5',
  '15m': '15',
  '1h': '60',
  '4h': '240',
  D: '1D',
  W: '1W',
  M: '1M',
}

const RANGE_PRESETS: Record<VelaRange, '1D' | '1W' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y' | 'ALL'> = {
  '1D': '1D',
  '5D': '1W',
  '1M': '1M',
  '3M': '3M',
  '6M': '6M',
  YTD: 'YTD',
  '1Y': '1Y',
  '5Y': '5Y',
  All: 'ALL',
}

function velaPriceStyle(style: Props['chartType']): PriceStyle {
  if (style === 'area' || style === 'line') return style
  return 'candles'
}

const VALHALLA_CHART_MARK = `
  <span class="vh-chart-attribution" aria-label="Valhalla charts, powered by Vela">
    <svg class="vh-chart-attribution-mark" viewBox="0 0 32 28" aria-hidden="true">
      <path fill="currentColor" d="M0 2h9l8 17-5 9zM13 2h8l-5 11-4-8zM24 2h8L20 28h-8z" />
    </svg>
    <span class="vh-chart-attribution-name">VALHALLA</span>
    <span class="vh-chart-attribution-credit">Charting by <a href="https://github.com/luxalgo/vela" target="_blank" rel="noopener noreferrer">Vela™</a></span>
  </span>
`

export function VelaChartSurface({
  symbol,
  marketKey,
  data,
  interval,
  range,
  chartType,
  indicators,
  layout,
  showVolume,
  showGrid,
  zoomDelta,
  onLayoutChange,
  onWorkspaceChange,
  onCrosshairTime,
  onIndicatorCatalogChange,
  onIndicatorsChange,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const workspaceRef = useRef<VelaWorkspace | null>(null)
  const previousMarketKeyRef = useRef(marketKey)
  const previousDataRef = useRef(data)
  const previousZoomRef = useRef(zoomDelta)
  const latestPropsRef = useRef({
    symbol,
    data,
    interval,
    range,
    chartType,
    indicators,
    showVolume,
    showGrid,
    onLayoutChange,
    onCrosshairTime,
    onIndicatorCatalogChange,
    onIndicatorsChange,
  })
  latestPropsRef.current = {
    symbol,
    data,
    interval,
    range,
    chartType,
    indicators,
    showVolume,
    showGrid,
    onLayoutChange,
    onCrosshairTime,
    onIndicatorCatalogChange,
    onIndicatorsChange,
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host || !data.length) return

    const unregisterAttribution = registerRendererDefaults({ attribution: VALHALLA_CHART_MARK })
    const workspace = new VelaWorkspace(host, {
      layout,
      symbol,
      data,
      timeframe: TIMEFRAMES[interval],
      visibleRange: RANGE_PRESETS[range],
      theme: {
        background: '#000000',
        textColor: '#b9bec8',
        gridColor: 'rgba(255,255,255,0.075)',
        borderColor: '#24262b',
        upColor: '#089981',
        downColor: '#f23645',
        fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      },
      upColor: '#089981',
      downColor: '#f23645',
      priceStyle: velaPriceStyle(chartType),
      drawings: { toolbar: true },
      drawingToolbar: true,
      volume: showVolume,
      currentPriceLine: true,
      animations: { intro: false, pan: false },
      maxDevicePixelRatio: 2,
      maxWebglCells: 8,
      topbar: { left: [], right: [] },
      bottombar: false,
      sidebar: false,
      statusline: false,
      watermark: false,
      sync: { viewport: true, crosshair: true },
    })
    workspaceRef.current = workspace
    onWorkspaceChange(workspace)

    const hideVolumeLegend = () => {
      for (const row of host.querySelectorAll<HTMLElement>('div')) {
        if (row.style.pointerEvents !== 'auto' || row.firstElementChild?.textContent?.trim() !== 'Volume') continue
        if (row.style.display !== 'none' || row.style.getPropertyPriority('display') !== 'important') {
          row.style.setProperty('display', 'none', 'important')
        }
      }
    }
    const legendObserver = new MutationObserver(hideVolumeLegend)
    legendObserver.observe(host, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style'] })
    hideVolumeLegend()

    const cellCleanups = new Map<string, Array<() => void>>()
    const refreshCell = (cellId: string) => {
      const cell = workspace.cell(cellId)
      if (!cell || workspace.active.id !== cellId) return
      const chart = cell.chart
      latestPropsRef.current.onIndicatorsChange([...new Set(chart.indicators().flatMap((handle) => handle.nativeType && handle.nativeType !== 'volume' ? [handle.nativeType] : []))])
      void chart.availableNativeIndicators().then(latestPropsRef.current.onIndicatorCatalogChange).catch(() => latestPropsRef.current.onIndicatorCatalogChange([]))
    }
    const applyCellDisplay = (cellId: string) => {
      const cell = workspace.cell(cellId)
      if (!cell) return
      const chart = cell.chart
      const current = latestPropsRef.current
      cell.setPriceStyle(velaPriceStyle(current.chartType))
      chart.renderer.set('gridlines', current.showGrid)
      const enabled = new Set(current.indicators)
      for (const handle of chart.indicators()) {
        if (handle.nativeType && handle.nativeType !== 'volume' && !enabled.has(handle.nativeType)) handle.remove()
      }
      const present = new Set(chart.indicators().flatMap((handle) => handle.nativeType ? [handle.nativeType] : []))
      for (const type of enabled) if (!present.has(type)) chart.addNativeIndicator(type)
      const volume = chart.indicators().find((handle) => handle.nativeType === 'volume')
      if (current.showVolume && !volume) chart.addNativeIndicator('volume')
      if (!current.showVolume && volume) volume.remove()
    }
    const attachCell = (cellId: string, applyCurrentMarket = false) => {
      const cell = workspace.cell(cellId)
      if (!cell || cellCleanups.has(cellId)) return
      const chart = cell.chart
      applyCellDisplay(cellId)
      const refresh = () => refreshCell(cellId)
      const cleanups = [
        chart.on('crosshair', (payload) => {
          if (workspace.active.id !== cellId) return
          const event = payload as { time?: number | null }
          latestPropsRef.current.onCrosshairTime(event.time ?? null)
        }),
        chart.on('indicator:added', refresh),
        chart.on('indicator:removed', refresh),
      ]
      cellCleanups.set(cellId, cleanups)
      if (applyCurrentMarket && latestPropsRef.current.data.length) {
        const current = latestPropsRef.current
        void chart.setMarket({
          symbol: current.symbol,
          data: current.data,
          timeframe: TIMEFRAMES[current.interval],
          force: true,
          visibleRange: RANGE_PRESETS[current.range],
        })
      }
      void chart.ready().then(refresh)
    }
    const detachCell = (cellId: string) => {
      cellCleanups.get(cellId)?.forEach((cleanup) => cleanup())
      cellCleanups.delete(cellId)
    }
    const workspaceCleanups = [
      workspace.on('cell:created', ({ id }) => attachCell(id, true)),
      workspace.on('cell:destroyed', ({ id }) => detachCell(id)),
      workspace.on('cell:active', ({ id }) => {
        latestPropsRef.current.onCrosshairTime(null)
        refreshCell(id)
      }),
      workspace.on('layout:changed', ({ layout: nextLayout }) => latestPropsRef.current.onLayoutChange(nextLayout)),
    ]
    workspace.cells().forEach((cell) => attachCell(cell.id))
    previousMarketKeyRef.current = marketKey
    previousDataRef.current = data
    previousZoomRef.current = zoomDelta

    return () => {
      workspaceCleanups.forEach((cleanup) => cleanup())
      cellCleanups.forEach((cleanups) => cleanups.forEach((cleanup) => cleanup()))
      cellCleanups.clear()
      legendObserver.disconnect()
      workspaceRef.current = null
      workspace.destroy()
      unregisterAttribution()
      onWorkspaceChange(null)
    }
  }, [Boolean(data.length)])

  useEffect(() => {
    const workspace = workspaceRef.current
    if (!workspace || workspace.layout.id === layout) return
    workspace.setLayout(layout)
  }, [layout])

  useEffect(() => {
    const workspace = workspaceRef.current
    if (!workspace || !data.length) return
    const marketChanged = previousMarketKeyRef.current !== marketKey
    const dataChanged = previousDataRef.current !== data
    if (!marketChanged && !dataChanged) return
    previousMarketKeyRef.current = marketKey
    previousDataRef.current = data
    const visibleRange = marketChanged ? RANGE_PRESETS[range] : undefined
    for (const cell of workspace.cells()) {
      void cell.chart.setMarket({
        symbol,
        data,
        timeframe: TIMEFRAMES[interval],
        force: true,
        ...(visibleRange ? { visibleRange } : {}),
      })
    }
  }, [data, interval, marketKey, range, symbol])

  useEffect(() => {
    for (const cell of workspaceRef.current?.cells() ?? []) cell.setPriceStyle(velaPriceStyle(chartType))
  }, [chartType])

  useEffect(() => {
    const enabled = new Set(indicators)
    for (const cell of workspaceRef.current?.cells() ?? []) {
      const chart = cell.chart
      for (const handle of chart.indicators()) {
        if (handle.nativeType && handle.nativeType !== 'volume' && !enabled.has(handle.nativeType)) handle.remove()
      }
      const present = new Set(chart.indicators().flatMap((handle) => handle.nativeType ? [handle.nativeType] : []))
      for (const type of enabled) if (!present.has(type)) chart.addNativeIndicator(type)
    }
  }, [indicators])

  useEffect(() => {
    for (const cell of workspaceRef.current?.cells() ?? []) {
      const chart = cell.chart
      const existingVolume = chart.indicators().find((handle) => handle.nativeType === 'volume')
      if (showVolume && !existingVolume) chart.addNativeIndicator('volume')
      if (!showVolume && existingVolume) existingVolume.remove()
    }
  }, [showVolume])

  useEffect(() => {
    for (const cell of workspaceRef.current?.cells() ?? []) cell.chart.renderer.set('gridlines', showGrid)
  }, [showGrid])

  useEffect(() => {
    const workspace = workspaceRef.current
    if (!workspace) return
    const priorZoom = previousZoomRef.current
    previousZoomRef.current = zoomDelta
    if (priorZoom === zoomDelta) return
    const ratio = Math.pow(0.82, (zoomDelta - priorZoom) / 12)
    for (const cell of workspace.cells()) {
      const visible = cell.chart.getVisibleRange()
      if (!visible) continue
      const center = (visible.from + visible.to) / 2
      const halfSpan = Math.max(60_000, (visible.to - visible.from) * ratio / 2)
      cell.chart.setVisibleRange({ from: center - halfSpan, to: center + halfSpan })
    }
  }, [zoomDelta])

  return <div className="vela-chart-surface" ref={hostRef} aria-label={`${symbol} Vela chart workspace`} />
}
