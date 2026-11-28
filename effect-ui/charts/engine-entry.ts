import type { GuideResources } from '../chart-core/cartesian/guide-resources'
import { curveMonotoneX } from 'd3-shape'
import { createChartRuntime } from '@tanstack/charts'
import type { ChartRendererHost, ChartScene } from '@tanstack/charts'
import type { ChartTooltipExtension } from '@tanstack/charts/tooltip'
import { Option, Schema } from 'effect'
import { buildTimeSeriesDefinition } from '../chart-core/cartesian/definition'
import type {
  CartesianSnapshot,
  CartesianCompilationOptions,
} from '../chart-core/cartesian/definition'
import type { TimeSeriesProps as SourceProps } from '../chart-core/cartesian/root-options'
import type { CartesianLayer } from '../chart-core/cartesian/layers'
import type { TimeSeriesCompiler } from '../chart-core/cartesian/time-series-domain-resource'
import { mountTimeSeriesResource } from '../chart-core/cartesian/time-series-resource'
import { mountCartesianRenderer } from '../chart-core/cartesian/font-renderer'
import { CartesianMotionRenderer } from '../chart-core/cartesian/motion-renderer'
import { cartesianCssScope } from '../chart-core/cartesian/css-scope'
import { timeSeriesNativeTooltip } from './time-series-native-tooltip'
import { acquireTooltipAttachment } from '../chart-core/cartesian/tooltip-attachment'
import { useChartConfig } from '../chart-core/cartesian/chart-config'
import { toDate } from '../chart-core/cartesian/series'
import { ChartViewport } from '../chart-core/cartesian/viewport'
import {
  initialInteraction,
  configureInteraction,
  observeSweep,
  observeDrag,
  observePhaseTiming,
  advanceInteraction,
  phasePlan,
  yDomainsTween,
  timeSeriesChartPhase,
  loadingFlags,
  loadingWipe,
  Domains,
} from '../chart-core/cartesian/state'
import type { Configuration } from '../chart-core/cartesian/state'
import type { NativeObservation } from '../chart-core/cartesian/native-resource'
import type { EngineConfiguration, EnginePoint } from './engine.js'
import type { TimeSeriesFact, TimeSeriesProps } from './time-series-props'
import { formatTimeSeriesValue, timeSeriesTooltipRows } from './time-series-format'

const seriesOf = (config: EngineConfiguration) =>
  config.series ?? [
    { dataKey: 'value', kind: config.kind, color: config.color ?? 'var(--chart-1, #6366f1)' },
  ]
/** Source Line coerces null to zero; omitting null observations selects its native gap path. */
const rowsOf = (
  rows: ReadonlyArray<EnginePoint>,
  config: EngineConfiguration,
): ReadonlyArray<EnginePoint> =>
  rows.map((row) => {
    const next = { ...row }
    for (const series of seriesOf(config))
      if (next[series.dataKey] === null) delete next[series.dataKey]
    return next
  })
const sourceProps = (config: EngineConfiguration): SourceProps<EnginePoint> => {
  const axes = config.yAxes ?? [
    { yAxisId: 'left', ...(config.unit === undefined ? {} : { unit: config.unit }) },
  ]
  const children: Array<CartesianLayer<EnginePoint>> = [
    ...seriesOf(config).map(({ kind, color, label: _label, unit: _unit, ...props }) => ({
      kind,
      props: {
        ...props,
        stroke: color ?? config.color ?? 'var(--chart-1, #6366f1)',
        fill: props.fill ?? color ?? config.color ?? 'var(--chart-1, #6366f1)',
      },
    })),
    { kind: 'xAxis', props: config.xAxis ?? {} },
    ...axes.map(({ unit, ...props }) => {
      const formatUnit =
        unit ?? (String(props.yAxisId ?? 'left') === 'right' ? config.secondaryUnit : config.unit)
      return {
        kind: 'yAxis' as const,
        props: {
          ...props,
          ...(formatUnit === undefined
            ? {}
            : { formatValue: (value: number) => formatTimeSeriesValue(value, formatUnit) }),
        },
      }
    }),
    { kind: 'grid', props: { horizontal: true, ...config.grid } },
    ...(config.bands ?? []).map((props) => ({ kind: 'band' as const, props })),
    ...(config.weekends ?? []).map((props) => ({ kind: 'weekends' as const, props })),
    ...(config.deadlines ?? []).map((props) => ({ kind: 'deadline' as const, props })),
    ...(config.trendLines ?? []).map((props) => ({ kind: 'trendLine' as const, props })),
    ...(config.referenceAreas ?? []).map((props) => ({ kind: 'referenceArea' as const, props })),
    ...(config.patternAreas ?? []).map((props) => ({ kind: 'patternArea' as const, props })),
    ...(config.projectionLines ?? []).map(({ data, ...props }) => ({
      kind: 'projection' as const,
      props: { ...props, data: data.map((point) => ({ ...point, date: toDate(point.date) })) },
    })),
    ...(config.terminalMarkers ?? []).map((props) => ({ kind: 'terminalMarker' as const, props })),
    ...(config.profitLossLines ?? []).map((props) => ({
      kind: 'profitLossLine' as const,
      props: { curve: curveMonotoneX, ...props },
    })),
  ]
  if (config.segmentSelection) {
    children.push(
      { kind: 'segmentBackground', props: {} },
      { kind: 'segmentLineFrom', props: {} },
      { kind: 'segmentLineTo', props: {} },
    )
  }
  if (config.eventMarkers !== undefined) {
    children.push({
      kind: 'markers',
      props: {
        ...config.eventMarkers,
        items: config.eventMarkers.items.map((item) => ({ ...item, date: toDate(item.date) })),
      },
    })
  }
  if (config.tooltip !== undefined) {
    const {
      titleDataKey: _title,
      detailDataKey: _detail,
      includeDetail: _include,
      rows: _rows,
      indicatorColorDataKey,
      ...tooltip
    } = config.tooltip
    children.push({
      kind: 'tooltip',
      props: {
        ...tooltip,
        ...(indicatorColorDataKey === undefined
          ? {}
          : {
              indicatorColor: (row) =>
                String(row[indicatorColorDataKey] ?? 'var(--chart-indicator-color)'),
            }),
        rows: (row) => timeSeriesTooltipRows({ ...config, data: [] }, row),
      },
    })
  }
  return {
    children,
    xDataKey: config.xDataKey ?? 'date',
    ...(config.xDomain === undefined
      ? {}
      : { xDomain: [toDate(config.xDomain[0]), toDate(config.xDomain[1])] }),
    ...(config.yDomain === undefined ? {} : { yDomain: config.yDomain }),
    ...(config.width === undefined ? {} : { width: config.width }),
    ...(config.height === undefined ? {} : { height: config.height }),
    ...(config.margin === undefined ? {} : { margin: config.margin }),
    status: config.status ?? 'ready',
    ...(config.loadingLabel === undefined ? {} : { loadingLabel: config.loadingLabel }),
    animationDuration: config.animationDuration ?? 500,
    yDomainTween: config.yDomainTween !== false,
    yDomainTweenDuration: config.yDomainTweenDuration ?? 500,
    revealSignature: config.revealSignature ?? '',
  }
}
const baseOptions = (
  id: string,
  props: SourceProps<EnginePoint>,
): CartesianCompilationOptions<EnginePoint> => ({
  id,
  x: (row) => toDate(row[props.xDataKey ?? 'date']),
  children: props.children,
  tooltipSpring: useChartConfig(props.environment).tooltipSpring,
  ...(props.xDomain === undefined ? {} : { xDomain: props.xDomain }),
  ...(props.yDomain === undefined ? {} : { yDomain: props.yDomain }),
  ...(props.margin === undefined ? {} : { margin: props.margin }),
})
export const definition = (
  rows: ReadonlyArray<EnginePoint>,
  config: EngineConfiguration,
  onBuilt?: (snapshot: CartesianSnapshot<EnginePoint>) => void,
) =>
  buildTimeSeriesDefinition(rowsOf(rows, config), {
    ...baseOptions(config.id, sourceProps(config)),
    ...(onBuilt === undefined ? {} : { onBuilt }),
    ...(config.status === 'loading'
      ? {
          skeletonRows: true,
          chartLoading: true,
          gridLoading: true,
          animationDuration: 0,
          wipe: loadingWipe('loading', 0),
        }
      : {}),
  })
export const timeSeriesFrame = (props: TimeSeriesProps) => {
  let guideResources: GuideResources = { nodes: [], css: [] }
  const runtime = createChartRuntime<EnginePoint, Date, number>()
  try {
    const scene = runtime.render(
      definition(props.data, props, (snapshot) => {
        guideResources = snapshot.guideResources ?? { nodes: [], css: [] }
      }),
      {
        width: props.width ?? 640,
        height:
          props.height ??
          (props.aspectRatio === undefined ? 300 : (props.width ?? 640) / props.aspectRatio),
      },
    )
    return { scene, guideResources }
  } finally {
    runtime.destroy()
  }
}
export const timeSeriesScene = (props: TimeSeriesProps): ChartScene => timeSeriesFrame(props).scene
const configuration = (props: TimeSeriesProps, reduced = false): Configuration => ({
  status: props.status ?? 'ready',
  animationDuration: reduced ? 0 : (props.animationDuration ?? 500),
  yDomainTween: props.yDomainTween !== false,
  yDomainTweenDuration: props.yDomainTweenDuration ?? 500,
  revealSignature: props.revealSignature ?? '',
})
const sameDomains = Schema.toEquivalence(Domains)
const sameViewport = Schema.toEquivalence(Schema.Option(ChartViewport))
export function mountTimeSeries(
  element: HTMLElement,
  initial: TimeSeriesProps,
  panel: HTMLElement,
  notify: (fact: TimeSeriesFact) => void,
) {
  let props = initial
  let rows = rowsOf(props.data, props)
  let presentation = sourceProps(props)
  const media = element.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  let state = initialInteraction(configuration(props, media?.matches ?? false))
  let snapshot: CartesianSnapshot<EnginePoint> | undefined
  let focused: number | null = null
  let disposed = false
  let frame = 0
  let lastFact: TimeSeriesFact | undefined
  const clock = () => performance.now()
  const id = `${props.id}-live`
  const surface = element.ownerDocument.createElement('div')
  surface.className = 'ts-chart-host'
  surface.style.width = '100%'
  surface.style.height = '100%'
  const size = () => {
    element.style.position = 'relative'
    element.style.width =
      props.responsive && props.width === undefined ? '100%' : `${props.width ?? 640}px`
    const ratio = props.height === undefined ? props.aspectRatio : undefined
    element.style.aspectRatio = ratio === undefined ? '' : String(ratio)
    element.style.height = ratio === undefined ? `${props.height ?? 300}px` : ''
    element.style.maxWidth = '100%'
    const legend = props.legendHoveredIndex
    if (legend === null || legend === undefined) delete element.dataset.bkmLegend
    else element.dataset.bkmLegend = String(legend)
    const sign = props.profitLossLegendIndex
    if (sign === null || sign === undefined) delete element.dataset.bkmPl
    else element.dataset.bkmPl = String(sign)
  }
  size()
  element.append(surface)
  const schedule = () => {
    if (!disposed && !frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        redraw()
      })
  }
  const publish = () => {
    const segment = Option.getOrNull(state.selection)
    const selection =
      segment?.active && segment.startIndex < segment.endIndex
        ? { startIndex: segment.startIndex, endIndex: segment.endIndex }
        : null
    const fact = {
      index: focused,
      phase: timeSeriesChartPhase(state),
      ...(props.segmentSelection ? { selection } : {}),
    }
    element.dataset.chartPhase = fact.phase
    if (
      lastFact?.index !== fact.index ||
      lastFact?.phase !== fact.phase ||
      lastFact?.selection?.startIndex !== fact.selection?.startIndex ||
      lastFact?.selection?.endIndex !== fact.selection?.endIndex
    ) {
      lastFact = fact
      notify(fact)
    }
  }
  const observe: NativeObservation = {
    sweep: (event) => {
      state = observeSweep(state, event)
      schedule()
    },
    drag: (kind, x, index) => {
      const {
        focusedIndex,
        focusSource: _source,
        ...changes
      } = observeDrag(state, { kind, x, index }, 'clear')
      state = { ...state, ...changes }
      if (focusedIndex !== undefined) focused = Option.getOrNull(focusedIndex)
      publish()
      schedule()
    },
    timing: (generation, elapsed, at) => {
      state = observePhaseTiming(state, { generation, elapsed, at })
      schedule()
    },
    deadline: (generation) => {
      const plan = phasePlan(state, false)
      if (generation === state.generation && plan !== null) {
        state = advanceInteraction(state, plan.next)
        schedule()
      }
    },
    revealed: (generation) => {
      if (generation === state.generation) {
        state = { ...state, revealReady: true }
        schedule()
      }
    },
    candidates: (indices) => {
      state = {
        ...state,
        focusCandidates: Option.some(indices.filter((index) => index >= 0 && index < rows.length)),
      }
    },
    domains: (current, target, viewport) => {
      const measured = viewport === undefined ? state.viewport : Option.some(viewport)
      const tween = yDomainsTween(current, target)
      if (
        state.updateStep !== 'snap' &&
        sameDomains(state.domains, current) &&
        sameViewport(state.viewport, measured) &&
        state.yTweens === tween
      )
        return
      state = {
        ...state,
        domains: current,
        viewport: measured,
        yTweens: tween,
        ...(state.updateStep === 'snap'
          ? { updateStep: tween ? 'glide' : 'none', yDomainFrom: {} }
          : {}),
      }
      schedule()
    },
  }
  // The original root compiler and physical domain/reveal resource share this frame.
  const compile: TimeSeriesCompiler<EnginePoint> = (
    data,
    current,
    draw,
    now,
    domainFrame,
    source = presentation,
    tooltipExtension,
  ) => {
    let options: CartesianCompilationOptions<EnginePoint> = {
      ...baseOptions(id, source),
      skeletonRows: loadingFlags(current.phase).skeletonRows,
      chartLoading: loadingFlags(current.phase).chartLoading,
      gridLoading: loadingFlags(current.phase).gridLoading,
      animationDuration: current.configuration.animationDuration,
      wipe: loadingWipe(
        current.phase,
        current.phase === 'ready' && current.revealReady
          ? 0
          : current.configuration.animationDuration,
      ),
      clock: now,
      sourceHover: true,
      physicalReveal: domainFrame !== undefined,
      onBuilt: draw,
      ...(domainFrame === undefined ? {} : { domainFrame }),
      ...(tooltipExtension === undefined ? {} : { tooltipExtension }),
      ...(current.updateStep === 'none' ? {} : { updateStep: current.updateStep }),
      ...(current.updateStep === 'snap' ? { yDomainFrom: current.yDomainFrom } : {}),
    }
    if (Option.isSome(current.brush))
      options = {
        ...options,
        xDomain: [toDate(current.brush.value.start), toDate(current.brush.value.end)],
      }
    return buildTimeSeriesDefinition(data, options)
  }
  const resource = mountTimeSeriesResource(
    { drawingHost: element, visualRoot: undefined },
    observe,
    presentation,
    id,
    clock,
    { modelViewport: 'RenderContext', compile },
  )
  const attachment = acquireTooltipAttachment(surface, panel)
  const extension: ChartTooltipExtension = timeSeriesNativeTooltip(
    panel,
    () => false,
    attachment.park,
  )
  const renderer = new CartesianMotionRenderer<EnginePoint>()
  const draw = (next: CartesianSnapshot<EnginePoint>) => {
    snapshot = next
  }
  const drawing = () =>
    resource.definition === undefined
      ? compile(rows, state, draw, clock, undefined, presentation, extension)
      : resource.definition(rows, state, draw, clock, extension)
  const hostOptions = () => ({
    definition: drawing(),
    renderer: renderer.get(undefined, state.configuration.animationDuration),
    idPrefix: id,
    ariaLabel: state.configuration.status === 'loading' ? 'Loading chart' : props.ariaLabel,
    ...(props.ariaDescription === undefined ? {} : { ariaDescription: props.ariaDescription }),
    ...(props.responsive && props.width === undefined ? {} : { width: props.width ?? 640 }),
    ...(props.height === undefined && props.aspectRatio !== undefined
      ? { aspectRatio: props.aspectRatio }
      : { height: props.height ?? 300 }),
    onRender: () => paint(),
    onFocusChange: (focus: { readonly datum: EnginePoint } | null) => {
      const at = focus === null ? -1 : rows.indexOf(focus.datum)
      focused = at < 0 ? null : at
      if (media?.matches) resource.update(state, rows, null)
      resource.update(state, rows, focused)
      publish()
    },
  })
  let host: ChartRendererHost<EnginePoint, Date, number> | undefined
  const paint = () => {
    publish()
    if (media?.matches) resource.update(state, rows, null)
    if (snapshot !== undefined) resource.draw(snapshot)
    resource.update(state, rows, focused)
  }
  const redraw = () => {
    if (disposed || host === undefined) return
    resource.prepare?.(state, rows)
    host.update(hostOptions())
  }
  try {
    resource.prepare?.(state, rows)
    host = mountCartesianRenderer(surface, hostOptions(), () => resource)
    resource.attach(host, schedule)
    paint()
  } catch (error) {
    try {
      resource.destroy()
    } finally {
      try {
        host?.destroy()
      } finally {
        attachment.release()
        surface.remove()
      }
    }
    throw error
  }
  const preferenceChanged = () => {
    state = configureInteraction(state, configuration(props, media?.matches ?? false))
    if (media?.matches)
      state = {
        ...state,
        generation: state.generation + 1,
        phaseClockReady: false,
        revealReady: true,
      }
    redraw()
  }
  media?.addEventListener('change', preferenceChanged)
  return {
    update(next: TimeSeriesProps) {
      if (next.id !== initial.id) throw new TypeError('Chart id must remain stable while mounted')
      const replay = props.revealSignature !== next.revealSignature
      props = next
      rows = rowsOf(props.data, props)
      presentation = sourceProps(props)
      size()
      state = configureInteraction(state, configuration(props, media?.matches ?? false))
      if (replay || (focused !== null && focused >= rows.length)) focused = null
      resource.configure?.(presentation)
      redraw()
    },
    destroy() {
      disposed = true
      media?.removeEventListener('change', preferenceChanged)
      cancelAnimationFrame(frame)
      try {
        resource.destroy()
      } finally {
        try {
          host?.destroy()
        } finally {
          attachment.release()
          surface.remove()
        }
      }
    },
  }
}
export const timeSeriesScope = (id: string) => cartesianCssScope(id).className
