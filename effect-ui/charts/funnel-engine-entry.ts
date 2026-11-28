import { FunnelHost } from '../chart-core/funnel/host'
import { funnelDefinition } from '../chart-core/funnel/definition'
import { funnelEntranceVars, funnelHoverVars, funnelStageCss } from '../chart-core/funnel/host-vars'
import { popExtra } from '../chart-core/funnel/marks'
import { createChartRuntime } from '@tanstack/charts/runtime'
import type { FunnelChartProps as SourceProps } from '../chart-core/funnel/options'
import type { FunnelChartProps } from './funnel-props'

function sourceProps(props: FunnelChartProps) {
  const format = new Intl.NumberFormat(props.locale ?? 'en-US', props.valueFormat)
  return {
    ...props,
    formatValue: (value: number) => format.format(value),
    formatPercentage: (value: number) =>
      props.percentageFormat === undefined
        ? `${Math.round(value)}%`
        : new Intl.NumberFormat(props.locale ?? 'en-US', props.percentageFormat).format(
            props.percentageFormat.style === 'percent' ? value / 100 : value,
          ),
  } satisfies SourceProps
}
export function mountFunnel(
  element: HTMLElement,
  initial: FunnelChartProps,
  observe: (index: number | null) => void,
) {
  let props = initial
  let focused = props.hoveredIndex ?? null
  let host: FunnelHost | undefined
  host = new FunnelHost(
    element,
    sourceProps(props),
    `${props.id}-live`,
    props.data,
    focused,
    (index) => {
      if (props.hoveredIndex === undefined) {
        focused = index
        host?.update(props.data, focused)
      }
      observe(index)
    },
    () => performance.now(),
    (size) => host?.acceptLayout(size, true),
    { respectReducedMotion: true },
  )
  return {
    update(next: FunnelChartProps) {
      if (next.id !== initial.id) throw new TypeError('Funnel chart id must remain stable')
      props = next
      if (props.hoveredIndex !== undefined) focused = props.hoveredIndex
      host?.configure(sourceProps(props))
      host?.update(props.data, focused)
    },
    destroy() {
      host?.destroy()
      host = undefined
    },
  }
}
export function funnelScene(props: FunnelChartProps) {
  const runtime = createChartRuntime()
  try {
    return runtime.render(funnelDefinition(sourceProps(props), props.id, false), {
      width: 640,
      height: 640 / (props.orientation === 'vertical' ? 1 / 1.8 : 2.2),
    })
  } finally {
    runtime.destroy()
  }
}
export { funnelEntranceVars, funnelHoverVars, funnelStageCss, popExtra }
