import type { ChartTooltipExtension } from '@tanstack/charts/tooltip'
import { nativeTooltip } from '../chart-core/cartesian/native-tooltip'
import { acquireTooltipAttachment } from '../chart-core/cartesian/tooltip-attachment'
import { plotHostSize, plotServerSize } from './plot-viewport'
import { Option } from 'effect'
import { CartesianMotionRenderer } from './motion-renderer'
import { createChartRuntime } from '@tanstack/charts/runtime'
import { mountSceneViewport } from '../chart-core/cartesian/viewport-renderer'
import { buildCandlestickDefinition } from '../chart-core/candlestick/definition'
import { candleEntranceResource } from '../chart-core/candlestick/entrance-resource'
import type { Interaction } from '../chart-core/cartesian/state'
import type { CartesianSnapshot } from '../chart-core/cartesian/definition'
import type { CandlestickChartProps } from '../chart-core/candlestick/options'
import type { CandlePoint, CandlestickProps } from './candlestick-props'

const interaction = (props: CandlestickProps, revealReady: boolean): Interaction => ({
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
  phaseClockReady: false,
  phaseClockAt: Option.none(),
  yTweens: false,
  revealReady,
  selection: Option.none(),
  brush: Option.none(),
  hoveredLegend: Option.none(),
  hoveredProfitLossLegend: Option.none(),
})
const presentation = (props: CandlestickProps): CandlestickChartProps<CandlePoint> => ({
  ...(props.margin === undefined ? {} : { margin: props.margin }),
  ...(props.candleWidth === undefined ? {} : { candleWidth: props.candleWidth }),
  ...(props.candleGap === undefined ? {} : { candleGap: props.candleGap }),
  ...(props.xDomainSlotCount === undefined ? {} : { xDomainSlotCount: props.xDomainSlotCount }),
  ...(props.xDomain === undefined
    ? {}
    : { xDomain: [new Date(props.xDomain[0]), new Date(props.xDomain[1])] }),
  children: [
    {
      kind: 'candlestick',
      props: {
        ...(props.fadedOpacity === undefined ? {} : { fadedOpacity: props.fadedOpacity }),
        ...(props.animate === undefined ? {} : { animate: props.animate }),
        ...(props.positiveFill === undefined ? {} : { positiveFill: props.positiveFill }),
        ...(props.negativeFill === undefined ? {} : { negativeFill: props.negativeFill }),
        ...(props.insideStrokeWidth === undefined
          ? {}
          : { insideStrokeWidth: props.insideStrokeWidth }),
      },
    },
    { kind: 'xAxis', props: {} },
    ...(props.tooltip === true ? ([{ kind: 'tooltip', props: {} }] as const) : []),
    ...(props.yAxis === false ? [] : ([{ kind: 'yAxis', props: {} }] as const)),
    ...(props.grid === false
      ? []
      : ([{ kind: 'grid', props: {} }] satisfies CandlestickChartProps<CandlePoint>['children'])),
  ],
})
const definition = (
  props: CandlestickProps,
  state: Interaction,
  onBuilt: (snapshot: CartesianSnapshot<CandlePoint>) => void,
  tooltipExtension?: ChartTooltipExtension,
) =>
  buildCandlestickDefinition(props.data, {
    id: props.id,
    ...(tooltipExtension === undefined ? {} : { tooltipExtension }),
    props: presentation(props),
    state,
    onBuilt,
    clock: () => 0,
  })

export const candlestickScene = (props: CandlestickProps) => {
  const runtime = createChartRuntime<CandlePoint, Date, number>()
  try {
    return runtime.render(
      definition(props, interaction(props, true), () => {}),
      plotServerSize(props, 300),
    )
  } finally {
    runtime.destroy()
  }
}
export const mountCandlestick = (
  surface: HTMLElement,
  initial: CandlestickProps,
  panel?: HTMLElement,
  observe?: (index: number | null) => void,
) => {
  const attachment = panel === undefined ? undefined : acquireTooltipAttachment(surface, panel)
  attachment?.park()
  const tooltip =
    panel === undefined ? undefined : nativeTooltip(panel, undefined, attachment?.park)

  let props = initial
  const reduced = surface.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  let state = interaction(props, props.animate === false || reduced?.matches === true)
  const renderer = new CartesianMotionRenderer<CandlePoint>()
  const entrance = candleEntranceResource(surface, () => presentation(props))
  const style = surface.ownerDocument.createElement('style')
  const options = () => ({
    renderer: renderer.get(undefined, 500),
    definition: definition(
      props,
      state,
      (snapshot) => {
        style.textContent = snapshot.resourceCss ?? ''
        for (const [name, value] of Object.entries(snapshot.resourceAttrs ?? {}))
          surface.setAttribute(name, value)
        for (const [name, value] of Object.entries(snapshot.resourceStyle ?? {}))
          surface.style.setProperty(name, String(value))
        entrance.draw(snapshot)
        surface.toggleAttribute('data-bkm-ready', state.revealReady)
      },
      tooltip,
    ),
    idPrefix: `${props.id}-live`,
    ariaLabel: props.ariaLabel,
    ...plotHostSize(props, 300),
    onFocusChange: (focus: { readonly datum: CandlePoint } | null) => {
      const index = focus === null ? -1 : props.data.indexOf(focus.datum)
      observe?.(index < 0 ? null : index)
    },
  })
  let host: ReturnType<typeof mountSceneViewport<CandlePoint, Date, number>>
  try {
    host = mountSceneViewport(surface, options())
    surface.append(style)
    entrance.update(state)
  } catch (error) {
    entrance.destroy()
    style.remove()
    attachment?.release()
    throw error
  }
  const settle = () => {
    state = { ...state, revealReady: true }
    host.update(options())
    entrance.update(state)
  }
  const timer = setTimeout(settle, (props.animationDuration ?? 1100) * 1.6 + 200)
  const reduce = () => {
    if (reduced?.matches) {
      clearTimeout(timer)
      settle()
    }
  }
  reduced?.addEventListener('change', reduce)
  return {
    update(next: CandlestickProps) {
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
    },
  }
}
