import { PieHost } from '../chart-core/pie/host'
import { RingHost } from '../chart-core/ring/host'
import { buildPieDefinition } from '../chart-core/pie/definition'
import { buildRingDefinition } from '../chart-core/ring/definition'
import { createChartRuntime } from '@tanstack/charts/runtime'
import { ringGeometry } from '../chart-core/ring/geometry'
import type { PieChartProps as SourcePieProps, PieChild } from '../chart-core/pie/options'
import type { RingChartProps as SourceRingProps, RingChild } from '../chart-core/ring/options'
import type { PieChartProps, RingChartProps } from './pie-ring-props'

function pieProps(props: PieChartProps): SourcePieProps {
  const children: PieChild[] = [
    ...(props.slices ?? []).map((props) => ({ kind: 'slice', props }) satisfies PieChild),
    ...(props.centers ?? []).map((props) => ({ kind: 'center', props }) satisfies PieChild),
    ...(props.resources ?? []).map(
      (resource) =>
        ({
          kind: 'resource',
          render: (prefix: string) => {
            const gradient = document.createElementNS(
              'http://www.w3.org/2000/svg',
              'linearGradient',
            )
            gradient.id = `${prefix}-${resource.id}`
            for (const name of ['x1', 'x2', 'y1', 'y2'] as const) {
              const value = resource[name]
              if (value !== undefined) gradient.setAttribute(name, value)
            }
            for (const value of resource.stops) {
              const stop = document.createElementNS(gradient.namespaceURI, 'stop')
              stop.setAttribute('offset', value.offset)
              stop.setAttribute('stop-color', value.color)
              if (value.opacity !== undefined)
                stop.setAttribute('stop-opacity', String(value.opacity))
              gradient.append(stop)
            }
            return gradient
          },
        }) satisfies PieChild,
    ),
  ]
  return { ...props, children }
}
function ringProps(props: RingChartProps): SourceRingProps {
  const children: RingChild[] = [
    ...(props.rings ?? []).map((props) => ({ kind: 'ring', props }) satisfies RingChild),
    ...(props.centers ?? []).map((props) => ({ kind: 'center', props }) satisfies RingChild),
  ]
  return { ...props, children }
}
export function mountPie(
  element: HTMLElement,
  initial: PieChartProps,
  observe: (index: number | null) => void,
) {
  let props = initial
  let focused = props.hoveredIndex ?? null
  let host: PieHost | undefined
  const focus = (index: number | null) => {
    if (props.hoveredIndex === undefined) {
      focused = index
      host?.update(props.data, focused)
    }
    observe(index)
  }
  host = new PieHost(
    element,
    pieProps(props),
    `${props.id}-live`,
    props.data,
    focused,
    focus,
    () => performance.now(),
    () => {},
    { current: null },
  )
  return {
    update(next: PieChartProps) {
      if (next.id !== initial.id) throw new TypeError('Pie chart id must remain stable')
      props = next
      if (props.hoveredIndex !== undefined) focused = props.hoveredIndex
      host?.configure(pieProps(props))
      host?.update(props.data, focused)
    },
    destroy() {
      host?.destroy()
      host = undefined
    },
  }
}
export function mountRing(
  element: HTMLElement,
  initial: RingChartProps,
  observe: (index: number | null) => void,
) {
  let props = initial
  let focused = props.hoveredIndex ?? null
  let host: RingHost | undefined
  const focus = (index: number | null) => {
    if (props.hoveredIndex === undefined) {
      focused = index
      host?.update(props.data, focused)
    }
    observe(index)
  }
  host = new RingHost(
    element,
    ringProps(props),
    `${props.id}-live`,
    props.data,
    focused,
    focus,
    () => performance.now(),
    () => {},
    { current: null },
  )
  return {
    update(next: RingChartProps) {
      if (next.id !== initial.id) throw new TypeError('Ring chart id must remain stable')
      props = next
      if (props.hoveredIndex !== undefined) focused = props.hoveredIndex
      host?.configure(ringProps(props))
      host?.update(props.data, focused)
    },
    destroy() {
      host?.destroy()
      host = undefined
    },
  }
}
export function pieScene(props: PieChartProps) {
  const runtime = createChartRuntime()
  try {
    return runtime.render(buildPieDefinition(pieProps(props), props.size || 640, props.id), {
      width: props.size || 640,
      height: props.size || 640,
    })
  } finally {
    runtime.destroy()
  }
}
export function ringScene(props: RingChartProps) {
  const runtime = createChartRuntime()
  const definition = buildRingDefinition(ringProps(props), props.size || 640, {
    clock: () => 0,
    renderStart: { current: null },
    claim: { current: null },
    hovered: () => props.hoveredIndex ?? null,
    scaleOf: () => 1,
  })
  try {
    return runtime.render(definition, { width: props.size || 640, height: props.size || 640 })
  } finally {
    runtime.destroy()
  }
}
export function ringCenterRadius(props: RingChartProps) {
  return ringGeometry(ringProps(props), props.size || 640).baseInnerRadius
}
