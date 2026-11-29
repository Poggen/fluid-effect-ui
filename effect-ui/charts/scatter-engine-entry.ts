import type { ChartTooltipExtension } from '@tanstack/charts/tooltip'
import { nativeTooltip } from '../chart-core/cartesian/native-tooltip'
import { acquireTooltipAttachment } from '../chart-core/cartesian/tooltip-attachment'
import { plotHostSize, plotServerSize, plotStyle } from './plot-viewport'
import { Option } from 'effect'
import { CartesianMotionRenderer } from './motion-renderer'
import { createChartRuntime } from '@tanstack/charts/runtime'
import { mountSceneViewport } from '../chart-core/cartesian/viewport-renderer'
import { buildScatterDefinition } from '../chart-core/scatter/definition'
import { createScatterPaintLayer } from '../chart-core/scatter/paint-layer'
import { gridMaskResource } from '../chart-core/cartesian/grid-mask-runtime'
import { scatterPaintResource } from '../chart-core/scatter/paint-runtime'
import type { ChartPoint } from '@tanstack/charts'
import type { ScatterPaintProjection } from '../chart-core/scatter/paint-runtime'
import { scatterEntranceResource } from '../chart-core/scatter/entrance-resource'
import type { Interaction } from '../chart-core/cartesian/state'
import type { CartesianSnapshot } from '../chart-core/cartesian/definition'
import type { ScatterChartProps } from '../chart-core/scatter/options'
import type { ScatterPoint, ScatterProps } from './scatter-props'

const interaction = (props: ScatterProps, revealReady: boolean): Interaction => ({
  sweepCycles: {},
  dragAnchor: Option.none(),
  focusCandidates: Option.none(),
  domains: {},
  viewport: Option.none(),
  yDomainFrom: {},
  updateStep: 'none',
  configuration: {
    status: 'ready',
    animationDuration: props.animationDuration ?? 1100,
    yDomainTween: false,
    yDomainTweenDuration: 500,
    revealSignature: '',
  },
  phase: 'ready',
  generation: 0,
  elapsedPulseMs: Option.none(),
  phaseClockReady: true,
  phaseClockAt: Option.none(),
  yTweens: false,
  revealReady,
  selection: Option.none(),
  brush: Option.none(),
  hoveredLegend: Option.none(),
  hoveredProfitLossLegend: Option.none(),
})
const presentation = (props: ScatterProps): ScatterChartProps<ScatterPoint> => ({
  ...(props.margin === undefined ? {} : { margin: props.margin }),
  children: [
    ...props.series.map(
      ({ label: _label, ...series }) =>
        ({
          kind: 'scatter',
          props: { ...series, fadeOnHover: false },
        }) satisfies ScatterChartProps<ScatterPoint>['children'][number],
    ),
    { kind: 'xAxis', props: {} },
    ...(props.tooltip === true ? ([{ kind: 'tooltip', props: {} }] as const) : []),
    ...(props.yAxis === false
      ? []
      : [...new Set(['left', ...props.series.map((s) => s.yAxisId ?? 'left')])]
    ).map(
      (yAxisId) =>
        ({
          kind: 'yAxis',
          props: { yAxisId },
        }) satisfies ScatterChartProps<ScatterPoint>['children'][number],
    ),
    ...(props.grid === false
      ? []
      : ([{ kind: 'grid', props: {} }] satisfies ScatterChartProps<ScatterPoint>['children'])),
  ],
  ...(props.animationDuration === undefined
    ? {}
    : { enterTransition: { duration: props.animationDuration / 1000 } }),
})
const compile = (
  props: ScatterProps,
  state: Interaction,
  onBuilt: (snapshot: CartesianSnapshot<ScatterPoint>) => void,
  renderer: ReturnType<typeof createScatterPaintLayer<ScatterPoint>>,
  occurrences: WeakMap<ChartPoint, number>,
  tooltipExtension?: ChartTooltipExtension,
) =>
  buildScatterDefinition(props.data, {
    id: props.id,
    ...(tooltipExtension === undefined ? {} : { tooltipExtension }),
    props: presentation(props),
    state,
    onBuilt,
    renderer,
    occurrences,
    clock: () => 0,
    onPointerResolver: () => {},
  })
export const scatterScene = (props: ScatterProps) => {
  const runtime = createChartRuntime<ScatterPoint, Date, number>()
  let paint: ScatterPaintProjection | undefined
  let css = ''
  try {
    const scene = runtime.render(
      compile(
        { ...props, id: `${props.id}-ssr` },
        interaction(props, true),
        (snapshot) => {
          paint = snapshot.scatterPaint
          css = snapshot.resourceCss ?? ''
        },
        createScatterPaintLayer<ScatterPoint>(),
        new WeakMap(),
      ),
      plotServerSize(props, 300),
    )
    return { scene, paint, css }
  } finally {
    runtime.destroy()
  }
}
export const mountScatter = (
  surface: HTMLElement,
  initial: ScatterProps,
  panel?: HTMLElement,
  observe?: (index: number | null) => void,
) => {
  const attachment = panel === undefined ? undefined : acquireTooltipAttachment(surface, panel)
  attachment?.park()
  const tooltip =
    panel === undefined ? undefined : nativeTooltip(panel, undefined, attachment?.park)

  let props = initial
  const reduced = surface.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  let state = interaction(
    props,
    reduced?.matches === true || props.series.every((s) => s.animate === false),
  )
  const renderer = new CartesianMotionRenderer<ScatterPoint>()
  const layer = createScatterPaintLayer<ScatterPoint>()
  const occurrences = new WeakMap<ChartPoint, number>()
  const entrance = scatterEntranceResource<ScatterPoint>(surface)
  const style = surface.ownerDocument.createElement('style')
  const gradients = surface.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg')
  gradients.setAttribute('width', '0')
  gradients.setAttribute('height', '0')
  gradients.setAttribute('aria-hidden', 'true')
  gradients.style.position = 'absolute'
  surface.append(style, gradients)
  const paint = scatterPaintResource(gradients)
  const gridMasks = gridMaskResource(gradients)
  const options = () => {
    Object.assign(surface.style, plotStyle(props, 300))
    return {
      renderer: renderer.get(undefined, 500),
      definition: compile(
        props,
        state,
        (snapshot) => {
          style.textContent = snapshot.resourceCss ?? ''
          for (const [name, value] of Object.entries(snapshot.resourceAttrs ?? {}))
            surface.setAttribute(name, value)
          for (const [name, value] of Object.entries(snapshot.resourceStyle ?? {}))
            surface.style.setProperty(name, String(value))
          gridMasks.draw(snapshot.sourceGrid)
          paint(snapshot.scatterPaint)
          entrance.draw(snapshot)
        },
        layer,
        occurrences,
        tooltip,
      ),
      idPrefix: `${props.id}-live`,
      ariaLabel: props.ariaLabel,
      ...plotHostSize(props, 300),
      onFocusChange: (focus: { readonly datum: ScatterPoint } | null) => {
        const index = focus === null ? -1 : props.data.indexOf(focus.datum)
        observe?.(index < 0 ? null : index)
      },
    }
  }
  let host: ReturnType<typeof mountSceneViewport<ScatterPoint, Date, number>>
  try {
    host = mountSceneViewport(surface, options())
    surface.append(style, gradients)
    entrance.update(state)
  } catch (error) {
    entrance.destroy()
    style.remove()
    gradients.remove()
    attachment?.release()
    throw error
  }
  const settle = () => {
    state = { ...state, revealReady: true }
    host.update(options())
    entrance.update(state)
    surface.dataset.bkmReady = ''
  }
  if (state.revealReady) surface.dataset.bkmReady = ''
  const timer = setTimeout(settle, (props.animationDuration ?? 1100) + 600)
  const reduce = () => {
    if (reduced?.matches) {
      clearTimeout(timer)
      settle()
    }
  }
  reduced?.addEventListener('change', reduce)
  return {
    update(next: ScatterProps) {
      props = next
      host.update(options())
      entrance.update(state)
    },
    destroy() {
      clearTimeout(timer)
      reduced?.removeEventListener('change', reduce)
      entrance.destroy()
      try {
        host.destroy()
      } finally {
        attachment?.release()
      }
      style.remove()
      gradients.remove()
    },
  }
}
