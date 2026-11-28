import { createChartRuntime } from '@tanstack/charts/runtime'
import { RadarHost } from '../chart-core/radar/host'
import { radarDefinition } from '../chart-core/radar/build'
import type { RadarRow } from '../chart-core/radar/rows'
import type { RadarProps } from './radar-props'

export const radarScene = (props: RadarProps) => {
  const runtime = createChartRuntime<RadarRow, string | number, number>()
  const size = props.size === undefined || props.size === 0 ? 400 : props.size
  try {
    return runtime.render(radarDefinition({ ...props, animate: false, size }), {
      width: size,
      height: size,
    })
  } finally {
    runtime.destroy()
  }
}
export const mountRadar = (
  element: HTMLElement,
  initial: RadarProps,
  observe: (index: number | null) => void,
) => {
  let props = initial
  let focused = props.hoveredIndex ?? null
  let host: RadarHost | undefined
  const focus = (index: number | null) => {
    if (props.hoveredIndex === undefined) {
      focused = index
      host?.update(props.data, focused)
    }
    observe(index)
  }
  host = new RadarHost(
    element,
    `${props.id}-live`,
    props,
    props.data,
    focused,
    focus,
    () => performance.now(),
    () => {},
  )
  return {
    update(next: RadarProps) {
      if (next.id !== initial.id) throw new TypeError('Radar id must remain stable')
      props = next
      if (props.hoveredIndex !== undefined) focused = props.hoveredIndex
      host?.configure(props)
      host?.update(props.data, focused)
    },
    destroy() {
      host?.destroy()
      host = undefined
    },
  }
}
