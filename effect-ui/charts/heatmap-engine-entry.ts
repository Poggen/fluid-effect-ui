import { createChartRuntime } from '@tanstack/charts/runtime'
import { HeatmapHost } from '../chart-core/heatmap/host'
import { heatmapPlan, heatmapDefinition } from '../chart-core/heatmap/build'
import type { HeatmapChartProps as SourceProps, HeatmapChild } from '../chart-core/heatmap/options'
import type { HeatmapChartProps } from './heatmap-props'
function sourceProps(props: HeatmapChartProps): SourceProps {
  const children: HeatmapChild[] = [
    { kind: 'heatmapCells', props: props.cells ?? {} },
    ...(props.xAxis ? [{ kind: 'heatmapXAxis', props: {} } satisfies HeatmapChild] : []),
    ...(props.yAxis ? [{ kind: 'heatmapYAxis', props: props.yAxis } satisfies HeatmapChild] : []),
    ...(props.separator
      ? [
          {
            kind: 'heatmapSeparator',
            props: props.separator,
          } satisfies HeatmapChild,
        ]
      : []),
    ...(props.tooltip
      ? [
          {
            kind: 'heatmapTooltip',
            props: {
              ...props.tooltip,
              formatLabel: (count: number, date: Readonly<Date>) =>
                props.data.flatMap((c) => c.bins).find((c) => c.date === date.getTime())
                  ?.tooltipLabel ?? `${count} contribution${count === 1 ? '' : 's'}`,
            },
          } satisfies HeatmapChild,
        ]
      : []),
  ]
  const { xDomain, ...rest } = props
  return {
    ...rest,
    data: props.data.map((c) => ({
      ...c,
      bins: c.bins.map((b) => ({ ...b, date: new Date(b.date) })),
    })),
    ...(xDomain === undefined ? {} : { xDomain: [new Date(xDomain[0]), new Date(xDomain[1])] }),
    children,
  }
}
export function mountHeatmap(
  element: HTMLElement,
  initial: HeatmapChartProps,
  observe: (index: number | null) => void,
) {
  let props = initial
  let source = sourceProps(initial)
  let focus: number | null = null
  let entered = false
  let host: HeatmapHost | undefined
  const sync = () => host?.update(source.data, focus, props.highlightedLevel ?? null, entered)
  host = new HeatmapHost(
    element,
    source,
    `${props.id}-live`,
    source.data,
    focus,
    props.highlightedLevel ?? null,
    (index) => {
      focus = index
      sync()
      observe(index)
    },
    () => performance.now(),
    () => {},
    new Date(props.currentDate),
    entered,
    () => {
      entered = true
      sync()
    },
    () => {
      entered = false
    },
  )
  return {
    update(next: HeatmapChartProps) {
      if (next.id !== initial.id) throw new TypeError('Heatmap chart id must remain stable')
      if (next.currentDate !== initial.currentDate)
        throw new TypeError('Heatmap currentDate must remain stable for the chart lifetime')
      props = next
      source = sourceProps(props)
      host?.configure(source)
      sync()
    },
    destroy() {
      host?.destroy()
      host = undefined
    },
  }
}
export function heatmapScene(props: HeatmapChartProps) {
  const runtime = createChartRuntime()
  const source = sourceProps({ ...props, animate: false })
  const date = new Date(props.currentDate)
  const plan = heatmapPlan(source, props.width ?? 720, date)
  try {
    return runtime.render(
      heatmapDefinition(
        source,
        props.width ?? 720,
        props.id,
        { at: null, origin: () => null, now: () => 0 },
        () => null,
        date,
      ),
      {
        width: plan.chartWidth,
        height: plan.chartHeight + (props.gap ?? 2) / 2,
      },
    )
  } finally {
    runtime.destroy()
  }
}
