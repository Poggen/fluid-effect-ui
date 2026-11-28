import { curveCatmullRom } from 'd3-shape'
import { plotHostSize, plotServerSize, plotStyle, squarePatternId } from './plot-viewport'
import { createChartRuntime } from '@tanstack/charts'
import { CartesianMotionRenderer } from '../chart-core/cartesian/motion-renderer'
import { mountCartesianRenderer } from '../chart-core/cartesian/font-renderer'
import {
  initialInteraction,
  observePhaseTiming,
  configureInteraction,
  observeSweep,
  observeDrag,
  phasePlan,
  advanceInteraction,
  yDomainsTween,
  timeSeriesChartPhase,
} from '../chart-core/cartesian/state'
import { buildBarDefinition } from '../chart-core/bar/definition'
import { mountBarResource } from '../chart-core/bar/resource'
import { composedDefinition } from '../chart-core/composed/definition'
import { mountTimeSeriesResource } from '../chart-core/cartesian/time-series-resource'
import { Option } from 'effect'
import { nativeTooltip } from '../chart-core/cartesian/native-tooltip'
import { acquireTooltipAttachment } from '../chart-core/cartesian/tooltip-attachment'
import { composedTooltipRows } from '../chart-core/composed/tooltip'
import { resolveBarSeries, buildBarData, configuredBarDomains } from '../chart-core/bar/model'
import { toNumber } from '../chart-core/cartesian/domains'
import { squareColumnFrame } from '../chart-core/bar/geometry'
import { barPlot, barValueScales } from '../chart-core/bar/plot'
import { squarePaintIds } from '../chart-core/bar/square-paints-runtime'
import { cartesianCssScope } from '../chart-core/cartesian/css-scope'
import { pulseClipCss } from '../chart-core/bar/pulse-clips-runtime'

import { formatTimeSeriesValue } from './time-series-format'
import { barReferenceAreas } from './bar-composed-reference'

const options = (props, resourceId = props.id) => ({
  ...props,
  children: props.layers.map((layer, index) => {
    if (layer.kind === 'barSquares' && layer.props.patternPreset === 'diagonal') {
      const fill = `url(#${squarePatternId(resourceId, index)})`
      return {
        ...layer,
        props: { ...layer.props, fill, stroke: layer.props.fill },
      }
    }
    if (
      (layer.kind === 'area' || layer.kind === 'line') &&
      layer.props.catmullRomAlpha !== undefined
    ) {
      const { catmullRomAlpha, ...presentation } = layer.props
      return { ...layer, props: { ...presentation, curve: curveCatmullRom.alpha(catmullRomAlpha) } }
    }
    if (layer.kind === 'tooltip') {
      const {
        rows: _rows,
        titleDataKey: _title,
        detailDataKey: _detail,
        includeDetail: _include,
        ...visual
      } = layer.props
      return { kind: 'tooltip', props: visual }
    }
    if (layer.kind !== 'yAxis' && !(layer.kind === 'barXAxis' && layer.props.type === 'number'))
      return layer
    const axis = String(layer.props.yAxisId ?? 'left')
    const unit = layer.props.unit ?? (axis === 'right' ? props.secondaryUnit : props.unit)
    return unit === undefined
      ? layer
      : {
          ...layer,
          props: { ...layer.props, formatValue: (value) => formatTimeSeriesValue(value, unit) },
        }
  }),
  ...(props.xDomain ? { xDomain: props.xDomain.map((x) => new Date(x)) } : {}),
})
const configuration = (kind, props, server = false) => ({
  status: props.status ?? 'ready',
  animationDuration: server ? 0 : (props.animationDuration ?? 1100),
  yDomainTween: kind === 'composed' && props.yDomainTween !== false,
  yDomainTweenDuration: props.yDomainTweenDuration ?? 500,
  revealSignature: props.revealSignature ?? '',
})
const interaction = (kind, props, server = false) => ({
  ...initialInteraction(configuration(kind, props, server)),
  ...(server ? { phaseClockReady: true, revealReady: props.status !== 'loading' } : {}),
})
const compile = (kind, props, state, draw, clock, tooltipExtension, resourceId) => {
  if (kind === 'composed')
    return composedDefinition(props.id, options(props))(
      props.data,
      state,
      draw,
      clock,
      tooltipExtension,
    )

  const definition = buildBarDefinition(props.data, {
    id: props.id,
    props: options(props, resourceId),
    state,
    onBuilt: draw,
    clock,
    ...(tooltipExtension === undefined ? {} : { tooltipExtension }),
  })
  const references = barReferenceAreas(props)
  return references.length === 0
    ? definition
    : { ...definition, controls: [...references, ...(definition.controls ?? [])] }
}
export function cartesianFrame(kind, props) {
  const runtime = createChartRuntime()
  let snapshot
  try {
    const scene = runtime.render(
      compile(
        kind,
        props,
        interaction(kind, props, true),
        (value) => {
          snapshot = value
        },
        () => 0,
      ),
      plotServerSize(props, 320),
    )
    return {
      scene,
      guideResources: snapshot?.guideResources ?? { nodes: [], css: [] },
      scope: cartesianCssScope(props.id).className,
      frontCss: snapshot?.frontCss ?? '',
      pulseCss: pulseClipCss(props.id, snapshot?.pulseClips ?? []),
      pulseClips: snapshot?.pulseClips ?? [],
      categories: snapshot?.categories ?? [],
      labelXs: snapshot?.labelXs ?? [],
      categoryStarts: snapshot?.categoryStarts ?? [],
      bandWidth: snapshot?.bandWidth ?? 0,
      margin: snapshot?.margin ?? { top: 40, right: 40, bottom: 40, left: 40 },
    }
  } finally {
    runtime.destroy()
  }
}
export function cartesianScene(kind, props) {
  return cartesianFrame(kind, props).scene
}
export function mountCartesian(kind, element, initial, panel, notify = () => {}) {
  let props = initial
  let state = interaction(kind, props)
  let snapshot
  let focused = null
  let disposed = false
  let frame = 0
  const clock = () => performance.now()
  const surface = element.ownerDocument.createElement('div')
  surface.className = 'ts-chart-host'
  surface.style.width = '100%'
  surface.style.height = '100%'
  const size = () => {
    element.style.position = 'relative'
    Object.assign(element.style, plotStyle(props, 320))
    const legend = props.legendHoveredIndex
    const key = kind === 'bar' ? 'legend' : 'bkmLegend'
    if (legend === null || legend === undefined) delete element.dataset[key]
    else element.dataset[key] = String(legend)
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
  let publishedPhase
  const publish = () => {
    const phase = timeSeriesChartPhase(state)
    element.dataset.chartPhase = phase
    if (phase !== publishedPhase) {
      publishedPhase = phase
      notify({ index: focused, phase })
    }
  }
  const observe = {
    sweep: (event) => {
      state = observeSweep(state, event)
      schedule()
    },
    drag: (kind, x, index) => {
      const {
        focusedIndex,
        focusSource: _source,
        ...changes
      } = observeDrag(state, { kind, x, index })
      state = { ...state, ...changes }
      if (focusedIndex !== undefined) {
        focused = Option.getOrNull(focusedIndex)
        notify({ index: focused, phase: timeSeriesChartPhase(state) })
      }
      schedule()
    },
    domains: (current, target, viewport) => {
      const tween = yDomainsTween(current, target)
      const nextViewport = viewport === undefined ? state.viewport : Option.some(viewport)
      if (
        state.updateStep !== 'snap' &&
        JSON.stringify(state.domains) === JSON.stringify(current) &&
        state.yTweens === tween &&
        JSON.stringify(state.viewport) === JSON.stringify(nextViewport)
      )
        return
      state = {
        ...state,
        domains: current,
        viewport: nextViewport,
        yTweens: tween,
        ...(state.updateStep === 'snap'
          ? { updateStep: tween ? 'glide' : 'none', yDomainFrom: {} }
          : {}),
      }
      schedule()
    },
    deadline: (generation) => {
      const plan = phasePlan(state, false)
      if (generation === state.generation && plan !== null) {
        state = advanceInteraction(state, plan.next)
        schedule()
      }
    },
    candidates: (indices) => {
      state = {
        ...state,
        focusCandidates: Option.some(
          indices.filter((index) => index >= 0 && index < props.data.length),
        ),
      }
    },
    timing: (generation, elapsed, at) => {
      state = observePhaseTiming(state, { generation, elapsed, at })
      schedule()
    },
    revealed: (generation) => {
      if (generation === state.generation) {
        state = { ...state, revealReady: true }
        schedule()
      }
    },
  }
  const resource =
    kind === 'bar'
      ? mountBarResource(element, observe, options(props), `${props.id}-live`, clock)
      : mountTimeSeriesResource(
          { drawingHost: element, visualRoot: undefined },
          observe,
          options(props),
          `${props.id}-live`,
          clock,
          { modelViewport: 'RenderContext' },
        )
  const attachment = panel === undefined ? undefined : acquireTooltipAttachment(surface, panel)
  const tooltipExtension =
    panel === undefined
      ? undefined
      : nativeTooltip(
          panel,
          () => kind === 'bar' && props.orientation === 'horizontal',
          attachment?.park,
        )
  const renderer = new CartesianMotionRenderer()
  const drawing = () =>
    compile(
      kind,
      { ...props, id: `${props.id}-live` },
      state,
      (next) => {
        snapshot = next
      },
      clock,
      tooltipExtension,
      props.id,
    )
  const hostOptions = () => ({
    definition: drawing(),
    renderer: renderer.get(undefined, props.animationDuration ?? 1100),
    idPrefix: `${props.id}-live`,
    ariaLabel: props.ariaLabel,
    ariaDescription: props.ariaDescription,
    ...plotHostSize(props, 320),
    onFocusChange: (focus) => {
      const at = focus == null ? -1 : props.data.indexOf(focus.datum?.source ?? focus.datum)
      focused = at < 0 ? null : at
      notify({ index: focused, phase: timeSeriesChartPhase(state) })
      resource.update(state, props.data, focused)
    },
  })
  let host
  const paint = () => {
    publish()
    if (snapshot) resource.draw(snapshot)
    resource.update(state, props.data, focused)
  }
  const redraw = () => {
    if (disposed || !host) return
    resource.prepare?.(state, props.data)
    host.update(hostOptions())
    paint()
  }
  try {
    resource.prepare?.(state, props.data)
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
        attachment?.release()
        surface.remove()
      }
    }
    throw error
  }
  return {
    update(next) {
      if (next.id !== initial.id) throw new TypeError('Chart id must remain stable while mounted')
      const replay = props.revealSignature !== next.revealSignature
      props = next
      size()
      state = configureInteraction(state, configuration(kind, props))
      if (kind === 'bar') state = { ...state, phase: state.configuration.status }
      if (replay) {
        focused = null
        notify({ index: null, phase: timeSeriesChartPhase(state) })
      }
      resource.configure?.(options(props))
      redraw()
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(frame)
      try {
        resource.destroy()
      } finally {
        try {
          host.destroy()
        } finally {
          attachment?.release()
          surface.remove()
        }
      }
    },
  }
}

export function cartesianTooltipRows(kind, props, row, includeMissing = false) {
  if (kind === 'composed') return composedTooltipRows(props.layers)(row)
  return resolveBarSeries(props.layers)
    .filter(
      (item) =>
        includeMissing ||
        props.missingValues !== 'gap' ||
        (row[item.key] !== null && row[item.key] !== undefined),
    )
    .map((item) => {
      const stroke = (item.bar ?? item.squares)?.stroke
      const color = stroke === undefined || stroke === '' ? item.fill : stroke
      return {
        color: color === '' ? 'var(--chart-line-primary)' : color,
        label: item.key,
        value: toNumber(row[item.key]),
      }
    })
    .filter(
      (item) => includeMissing || props.missingValues !== 'gap' || Number.isFinite(item.value),
    )
}

// Original square-paints.ts geometry; view construction is native Effect UI.
export function cartesianSquareGradients(props) {
  if (props.orientation === 'horizontal' || props.stacked === true) return []
  const config = options(props)
  const series = resolveBarSeries(config.children)
  const categories = props.data.map((row) => String(row[props.xDataKey ?? 'name']))
  const datums = buildBarData(props.data, props.xDataKey ?? 'name', series, props.missingValues)
  const domains = configuredBarDomains(datums, categories, series, config)
  const domain = domains.left ?? [0, 100]
  const margin = { top: 40, right: 40, bottom: 40, left: 40, ...props.margin }
  const viewport = plotServerSize(props, 320)
  const innerWidth = viewport.width - margin.left - margin.right
  const innerHeight = viewport.height - margin.top - margin.bottom
  if (innerHeight <= 0) return []
  const valueScales = barValueScales(domains, innerWidth, innerHeight, false)
  const plot = barPlot(categories, domain, innerWidth, innerHeight, config)
  return series.flatMap((item) => {
    const square = item.squares
    const valueScale = valueScales[item.yAxisId]
    if (square?.useGradient !== true || valueScale === undefined) return []
    return datums
      .filter((value) => value.series === item.key)
      .flatMap((datum) => {
        const frame = squareColumnFrame({
          centre: (plot.categoryBand(datum.category) ?? Number.NaN) + plot.bandWidth / 2,
          bandwidth: plot.bandWidth,
          baseline: valueScale(0),
          top: valueScale(datum.value),
          value: datum.value,
          slot: item.index,
          slots: series.length,
          groupGap: square.groupGap ?? 4,
          squareGap: square.squareGap ?? 3,
          fit: square.squareFit ?? false,
        })
        if (frame === null) return []
        return [props.id, `${props.id}-live`].map((uid) => ({
          id: squarePaintIds(uid, item.index, datum.index).gradient,
          baseline: margin.top + frame.baseline,
          top: margin.top + frame.columnTop,
          stops:
            square.gradientStops !== undefined && square.gradientStops.length >= 2
              ? square.gradientStops
              : [
                  { offset: 0, color: item.fill },
                  { offset: 100, color: item.fill },
                ],
        }))
      })
  })
}
