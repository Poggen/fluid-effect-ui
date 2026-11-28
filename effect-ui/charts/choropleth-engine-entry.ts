import { applyChartStyle } from '../chart-core/cartesian/style'
import { cn } from '../chart-core/kit/classes'
import { choroplethContext } from '../chart-core/choropleth/context'
import { createChartRuntime } from '@tanstack/charts/runtime'
type Geometry = SourceProps['data']['features'][number]['geometry']
import { ChoroplethHost, choroplethPlan } from '../chart-core/choropleth/host'
import { createDefinition } from '../chart-core/choropleth/definition'
import { createGeoGeometry } from '../chart-core/choropleth/focus'
import type { ProjectionHolder } from '../chart-core/choropleth/focus'
import type { State, Inputs, Observation } from '../chart-core/choropleth/host-contract'
import type {
  ChoroplethChartProps as SourceProps,
  ChoroplethFeature as SourceFeature,
} from '../chart-core/choropleth/types'
import type {
  ChoroplethChartProps,
  ChoroplethGeometry,
  ChoroplethObservation,
} from './choropleth-props'
function geometry(source: ChoroplethGeometry): Geometry {
  switch (source.type) {
    case 'Point':
      return { ...source, coordinates: [...source.coordinates] }
    case 'MultiPoint':
    case 'LineString':
      return { ...source, coordinates: source.coordinates.map((p) => [...p]) }
    case 'MultiLineString':
    case 'Polygon':
      return { ...source, coordinates: source.coordinates.map((l) => l.map((p) => [...p])) }
    case 'MultiPolygon':
      return {
        ...source,
        coordinates: source.coordinates.map((p) => p.map((l) => l.map((p) => [...p]))),
      }
    case 'GeometryCollection':
      return { type: source.type, geometries: source.geometries.map(geometry) }
  }
}
function sourceProps(props: ChoroplethChartProps): SourceProps {
  const { center, translate, initialZoom, ...rest } = props
  const zoom = props.transform ?? initialZoom
  const { step, ...graticule } = props.graticule ?? {}
  return {
    ...rest,
    ...(center ? { center: [center[0], center[1]] } : {}),
    ...(translate ? { translate: [translate[0], translate[1]] } : {}),
    ...(zoom
      ? {
          initialZoom: {
            scaleX: zoom.scale,
            scaleY: zoom.scale,
            translateX: zoom.x,
            translateY: zoom.y,
            skewX: 0,
            skewY: 0,
          },
        }
      : {}),
    data: {
      type: 'FeatureCollection',
      features: props.data.features.map((feature) => ({
        ...feature,
        properties: feature.properties === null ? {} : { ...feature.properties },
        geometry: geometry(feature.geometry),
      })),
    },
    children: [
      {
        role: 'feature',
        props: {
          ...props.feature,
          ...(props.feature?.colors
            ? {
                getFeatureColor: (_feature, index) =>
                  props.feature?.colors?.[index] ?? 'var(--chart-1)',
              }
            : {}),
          ...(props.feature?.patternIds
            ? {
                getFeaturePattern: (_feature, index) =>
                  props.feature?.patternIds?.[index] ?? undefined,
              }
            : {}),
        },
      },
      ...(props.graticule
        ? [
            {
              role: 'graticule' as const,
              props: {
                ...graticule,
                ...(step ? { step: [step[0], step[1]] satisfies [number, number] } : {}),
              },
            },
          ]
        : []),
      ...(props.tooltip
        ? [
            {
              role: 'tooltip' as const,
              props: {
                ...props.tooltip,
                getFeatureName: (feature: SourceFeature, index: number) => {
                  const value = feature.properties?.[props.tooltip?.nameKey ?? 'name']
                  return typeof value === 'string' ? value : `Feature ${index}`
                },
                getFeatureValue: (feature: SourceFeature) => {
                  const value = feature.properties?.[props.tooltip?.valueKey ?? 'value']
                  return typeof value === 'number' ? value : undefined
                },
              },
            },
          ]
        : []),
    ],
  }
}
function initialState(props: ChoroplethChartProps): State {
  const zoom = props.transform ?? props.initialZoom ?? { scale: 1, x: 0, y: 0 }
  return {
    id: `${props.id}-live`,
    revision: 0,
    epoch: 1,
    mounted: true,
    entered: false,
    width: 0,
    height: 0,
    hoveredIndex: props.hoveredIndex ?? null,
    hoverRevision: props.hoveredIndex === undefined ? 0 : 1,
    scale: zoom.scale,
    translateX: zoom.x,
    translateY: zoom.y,
    dragging: false,
  }
}
export function choroplethScene(props: ChoroplethChartProps) {
  const source = sourceProps(props)
  const plan = choroplethPlan(source)
  const zoom = props.transform ?? props.initialZoom ?? { scale: 1, x: 0, y: 0 }
  const holder: ProjectionHolder = {
    projection: undefined,
    transform: { k: zoom.scale, x: zoom.x, y: zoom.y },
  }
  const runtime = createChartRuntime()
  try {
    return runtime.render(
      createDefinition({
        tooltipId: `${props.id}-tooltip`,
        data: source.data,
        margin: plan.margin,
        center: source.center ?? [0, 20],
        scale: source.scale,
        translate: source.translate,
        holder,
        geometry: createGeoGeometry(holder),
        patternPrefix: `${props.id}-`,
        featureConfig: plan.feature,
        graticuleConfig: plan.graticule,
        tooltipConfig: plan.tooltip,
      }),
      { width: 630, height: 630 / ratio(props.aspectRatio ?? '16 / 9') },
    )
  } finally {
    runtime.destroy()
  }
}
function ratio(value: string) {
  const [width = 16, height = 9] = value.split('/').map(Number)
  return width / height
}
export function mountChoropleth(
  element: HTMLElement,
  initial: ChoroplethChartProps,
  observe: (event: ChoroplethObservation) => void,
) {
  element.classList.add('relative', 'w-full', 'ts-chart-surface')
  element.dataset.bkmChart = 'choropleth'
  let props = initial
  let source = sourceProps(props)
  let state = initialState(props)
  let host: ChoroplethHost | undefined
  let destroyed = false
  let scheduled = false
  const surface = document.createElement('div')
  const tooltip = document.createElement('div')
  tooltip.id = `${state.id}-tooltip`
  tooltip.className = 'ts-chart-tooltip'
  tooltip.hidden = true
  const body = document.createElement('div')
  body.className =
    'ts-chart-tooltip__body min-w-[140px] overflow-hidden rounded-lg text-chart-tooltip-foreground shadow-lg bg-chart-tooltip-background backdrop-blur-md'
  tooltip.append(body)
  element.append(surface, tooltip)
  const paintTooltip = () => {
    const index = state.hoveredIndex
    body.dataset.bkmTooltipBodyKey = index === null ? 'none' : `feature:${index}`
    const feature = index === null ? undefined : props.data.features[index]
    if (!props.tooltip || !feature) {
      body.replaceChildren()
      return
    }
    const config = props.tooltip
    const panel = document.createElement('div')
    const hasBackground =
      config.backgroundColor !== undefined &&
      config.backgroundColor.trim() !== '' &&
      !Object.hasOwn(config.panelStyle ?? {}, 'backgroundColor')
    panel.className = cn(
      '[min-width:140px] overflow-hidden',
      hasBackground && '[background-color:var(--bkm-tooltip-panel-background)]',
      config.className ?? '',
    )
    applyChartStyle(panel, {
      ...(hasBackground ? { '--bkm-tooltip-panel-background': config.backgroundColor } : {}),
      ...config.panelStyle,
    })
    const title = document.createElement('div')
    title.className =
      '[font-size:12px] [line-height:16px] [font-weight:500] [margin-bottom:8px] [text-align:left]'
    const content = document.createElement('div')
    content.className = '[min-width:140px] [padding:10px_12px] [font-size:14px]'
    const name = feature.properties?.[config.nameKey ?? 'name']
    title.textContent = typeof name === 'string' ? name : `Feature ${index}`
    content.append(title)
    panel.append(content)
    const value = feature.properties?.[config.valueKey ?? 'value']
    if (typeof value === 'number') {
      const row = document.createElement('div')
      row.className = 'flex items-center [justify-content:space-between] [gap:16px]'
      const group = document.createElement('span')
      group.className = 'flex items-center [gap:8px]'
      const indicator = document.createElement('span')
      indicator.className =
        '[width:10px] [height:10px] shrink-0 [border-radius:50%] [background:var(--chart-1)]'
      const label = document.createElement('span')
      label.className =
        '[color:var(--chart-tooltip-muted,_var(--chart-foreground-muted))] [line-height:20px]'
      label.textContent = config.valueLabel ?? 'Value'
      const reading = document.createElement('span')
      reading.className = '[font-variant-numeric:tabular-nums] [font-weight:500] [line-height:20px]'
      reading.textContent = `${config.prefix ?? ''}${new Intl.NumberFormat(config.locale ?? 'en-US', { maximumFractionDigits: config.maximumFractionDigits ?? 0 }).format(value)}${config.suffix ?? ''}`
      group.append(indicator, label)
      row.append(group, reading)
      content.append(row)
    }
    body.replaceChildren(panel)
  }
  const inputs: Inputs = {
    configure: () => host?.configure(source),
  }
  const sync = () => {
    if (scheduled || destroyed) return
    scheduled = true
    queueMicrotask(() => {
      scheduled = false
      if (!destroyed) {
        paintTooltip()
        host?.update(state, inputs)
      }
    })
  }
  const observed = (event: Observation) => {
    switch (event._tag) {
      case 'ObservedHover':
        state = { ...state, hoveredIndex: event.index }
        observe({ _tag: 'HoverChanged', index: event.index })
        break
      case 'ObservedTransform':
        state = {
          ...state,
          scale: event.scale,
          translateX: event.x,
          translateY: event.y,
          dragging: event.dragging,
        }
        observe({
          _tag: 'TransformChanged',
          scale: event.scale,
          x: event.x,
          y: event.y,
          dragging: event.dragging,
        })
        break
      case 'ObservedSize':
        state = { ...state, width: event.width, height: event.height }
        break
      case 'ObservedEntered':
        state = { ...state, entered: true }
        break
      case 'ObservedReplay':
        state = { ...state, entered: false, epoch: state.epoch + 1 }
        break
    }
    sync()
  }
  paintTooltip()
  try {
    host = new ChoroplethHost(surface, state, source, observed)
  } catch (error) {
    surface.remove()
    tooltip.remove()
    throw error
  }
  if (props.hoveredIndex !== undefined) {
    state = { ...state, hoverRevision: state.hoverRevision + 1 }
    sync()
  }
  return {
    update(next: ChoroplethChartProps) {
      if (next.id !== initial.id) throw new TypeError('Choropleth id must remain stable')
      const previous = props
      props = next
      source = sourceProps(props)
      if (
        props.hoveredIndex !== undefined &&
        (props.hoveredIndex !== previous.hoveredIndex ||
          props.hoverRevision !== previous.hoverRevision)
      )
        state = {
          ...state,
          hoveredIndex: props.hoveredIndex,
          hoverRevision: state.hoverRevision + 1,
        }
      if (
        props.transform &&
        (props.transformRevision !== previous.transformRevision ||
          props.transform.scale !== previous.transform?.scale ||
          props.transform.x !== previous.transform?.x ||
          props.transform.y !== previous.transform?.y)
      )
        state = {
          ...state,
          scale: props.transform.scale,
          translateX: props.transform.x,
          translateY: props.transform.y,
        }
      sync()
    },
    destroy() {
      destroyed = true
      host?.destroy()
      host = undefined
      surface.remove()
      tooltip.remove()
    },
  }
}

/** Pure source projection facade for consumer-owned overlays; dimensions come from that owner. */
export function choroplethProjection(
  props: ChoroplethChartProps,
  viewport: { readonly width: number; readonly height: number },
) {
  const source = sourceProps(props)
  const context = choroplethContext(
    source,
    { ...initialState(props), ...viewport },
    { hover: () => undefined, transform: () => undefined },
    null,
  )
  return {
    featurePaths: context.featurePaths,
    projectPoint: (point: readonly [number, number]) => context.projectPoint([point[0], point[1]]),
    unprojectPoint: (point: readonly [number, number]) =>
      context.unprojectPoint?.([point[0], point[1]]) ?? null,
    featurePath: (index: number) => {
      const feature = source.data.features[index]
      return feature ? context.pathGenerator(feature) : undefined
    },
    geometryPath: (input: ChoroplethGeometry) => context.rawPathGenerator(geometry(input)),
  }
}
