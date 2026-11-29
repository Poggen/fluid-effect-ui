import { plotHostSize, plotStyle } from './plot-viewport'
import { DateTime } from 'effect'
import { createChartRuntime } from '@tanstack/charts'
import { mountChartRenderer } from '@tanstack/charts/renderer'
import { motion } from '@tanstack/charts/motion'
import type { CartesianSnapshot } from '../chart-core/cartesian/definition'
import { buildTimeSeriesDefinition } from '../chart-core/cartesian/definition'
import { guidePaintResource } from '../chart-core/cartesian/guide-resources'
import type { GuideResources } from '../chart-core/cartesian/guide-resources'
import { brushControl } from './brush-control'
import type { BrushFact, BrushProps } from './brush-props'
import { brushMargins, brushRange } from './brush-props'
const definition = (
  props: BrushProps,
  onBuilt?: (snapshot: CartesianSnapshot<BrushProps['data'][number]>) => void,
) =>
  buildTimeSeriesDefinition(props.data, {
    id: props.id,
    x: (row) => DateTime.toDateUtc(DateTime.makeUnsafe(row.date)),
    children:
      props.line === undefined
        ? [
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
          ]
        : [
            {
              kind: 'line',
              props: {
                dataKey: props.dataKey,
                stroke: props.color ?? 'var(--chart-1)',
                strokeWidth: 2,
                fadeEdges: true,
                animate: false,
                showHighlight: false,
              },
            },
          ],
    margin: brushMargins(props),
    ...(onBuilt === undefined ? {} : { onBuilt }),
  })
export const brushFrame = (props: BrushProps) => {
  const runtime = createChartRuntime()
  let guideResources: GuideResources = { nodes: [], css: [] }
  try {
    const scene = runtime.render(
      definition(props, (snapshot) => {
        if (snapshot.guideResources !== undefined) guideResources = snapshot.guideResources
      }),
      { width: props.width ?? 640, height: props.height ?? 90 },
    )
    return { scene, guideResources }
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
  const paint = element.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg')
  paint.setAttribute('width', '0')
  paint.setAttribute('height', '0')
  paint.setAttribute('aria-hidden', 'true')
  paint.style.position = 'absolute'
  const drawGuides = guidePaintResource(paint)
  const options = () => {
    const current = ++generation
    let guideResources: GuideResources | undefined
    const chart = definition({ ...props, id: `${props.id}-live` }, (snapshot) => {
      guideResources = snapshot.guideResources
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
      ...plotHostSize(props, 90),
      onRender: () => {
        if (!guideResources?.nodes.length) {
          paint.remove()
          return
        }
        drawGuides(guideResources)
        if (paint.parentElement !== element) element.append(paint)
      },
    }
  }
  element.dataset.bkmChart = 'area'
  element.style.position = 'relative'
  Object.assign(element.style, plotStyle(props, 90))
  const renderer = motion({ initial: false })
  const host = mountChartRenderer(element, { ...options(), renderer })
  redraw = () => host.update({ ...options(), renderer })
  return {
    update(next: BrushProps) {
      props = next
      range = brushRange(next)
      Object.assign(element.style, plotStyle(props, 90))
      host.update({ ...options(), renderer })
    },
    destroy() {
      disposed = true
      generation++
      host.destroy()
      paint.remove()
    },
  }
}
