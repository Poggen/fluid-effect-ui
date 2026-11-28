import { DateTime } from 'effect'
import { createChartRuntime } from '@tanstack/charts'
import { mountChartRenderer } from '@tanstack/charts/renderer'
import { motion } from '@tanstack/charts/motion'
import type { CartesianSnapshot } from '../chart-core/cartesian/definition'
import { buildTimeSeriesDefinition } from '../chart-core/cartesian/definition'
import { brushControl } from './brush-control'
import type { BrushFact, BrushProps } from './brush-props'
import { brushRange } from './brush-props'
const definition = (
  props: BrushProps,
  onBuilt?: (snapshot: CartesianSnapshot<BrushProps['data'][number]>) => void,
) =>
  buildTimeSeriesDefinition(props.data, {
    id: props.id,
    x: (row) => DateTime.toDateUtc(DateTime.makeUnsafe(row.date)),
    children: [
      {
        kind: 'area',
        props: {
          dataKey: props.dataKey,
          stroke: props.color ?? 'var(--chart-1)',
          fill: props.color ?? 'var(--chart-1)',
          fillOpacity: 0.2,
        },
      },
      { kind: 'xAxis', props: { numTicks: 4 } },
    ],
    margin: { top: 4, right: 8, bottom: 22, left: 8 },
    ...(onBuilt === undefined ? {} : { onBuilt }),
  })
export const brushScene = (props: BrushProps) => {
  const runtime = createChartRuntime()
  try {
    return runtime.render(definition(props), {
      width: props.width ?? 640,
      height: props.height ?? 90,
    })
  } finally {
    runtime.destroy()
  }
}
export const mountBrush = (
  element: HTMLElement,
  initial: BrushProps,
  observe: (fact: BrushFact) => void,
) => {
  let props = initial,
    disposed = false
  let range = brushRange(props)
  let generation = 0
  let redraw = () => {}
  const options = () => {
    const current = ++generation
    const chart = definition(props, (snapshot) => {
      const { margin, innerWidth, innerHeight, domains } = snapshot
      const start = Number(domains.x[0]),
        span = Number(domains.x[1]) - start
      const x0 =
        span <= 0
          ? 0
          : Math.max(0, Math.min(innerWidth, ((range.start - start) / span) * innerWidth))
      const x1 =
        span <= 0
          ? innerWidth
          : Math.max(0, Math.min(innerWidth, ((range.end - start) / span) * innerWidth))
      for (const [key, value] of Object.entries({
        ml: margin.left,
        mt: margin.top,
        w: innerWidth,
        h: innerHeight,
        x0,
        x1,
      }))
        element.style.setProperty(`--bkm-brush-${key}`, `${value}px`)
    })
    return {
      definition: {
        ...chart,
        controls: [
          ...(chart.controls ?? []),
          brushControl(range, (next, kind) => {
            if (disposed || current !== generation) return
            range = next
            observe({
              range: brushRange({ ...props, selection: next }),
              kind: kind === 'preview' ? 'preview' : kind === 'cancel' ? 'cancel' : 'commit',
            })
            if (kind !== 'preview')
              queueMicrotask(() => {
                if (!disposed) {
                  range = brushRange(props)
                  redraw()
                }
              })
          }),
        ],
        pointer: false,
        keyboard: false,
      },
      idPrefix: `${props.id}-live`,
      ariaLabel: props.ariaLabel,
      tabIndex: -1,
      width: props.width ?? 640,
      height: props.height ?? 90,
    }
  }
  element.dataset.bkmChart = 'area'
  element.style.position = 'relative'
  element.style.width = `${props.width ?? 640}px`
  element.style.height = `${props.height ?? 90}px`
  element.style.maxWidth = '100%'
  const renderer = motion({ initial: false })
  const host = mountChartRenderer(element, { ...options(), renderer })
  redraw = () => host.update({ ...options(), renderer })
  return {
    update(next: BrushProps) {
      props = next
      range = brushRange(next)
      element.style.width = `${props.width ?? 640}px`
      element.style.height = `${props.height ?? 90}px`
      host.update({ ...options(), renderer })
    },
    destroy() {
      disposed = true
      generation++
      host.destroy()
    },
  }
}
