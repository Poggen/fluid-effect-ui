import { LiveLineHost } from '../chart-core/live-line/host'
import { LiveState, advanceLive } from '../chart-core/live-line/state'
import type { LiveClock } from '../chart-core/live-line/state'
import type { LiveCursor, LiveLineChartProps } from '../chart-core/live-line/options'
import type { LiveLineFact, LiveLineProps } from './live-line-props'

const sourceProps = (props: LiveLineProps, reduced: boolean): LiveLineChartProps => ({
  data: props.data,
  value: props.value,
  ...(props.window === undefined ? {} : { window: props.window }),
  ...(props.numXTicks === undefined ? {} : { numXTicks: props.numXTicks }),
  ...(props.nowOffsetUnits === undefined ? {} : { nowOffsetUnits: props.nowOffsetUnits }),
  ...(props.exaggerate === undefined ? {} : { exaggerate: props.exaggerate }),
  ...(props.lerpSpeed === undefined ? {} : { lerpSpeed: props.lerpSpeed }),
  paused: reduced || props.paused === true,
  ...(props.margin === undefined ? {} : { margin: props.margin }),
  style: { height: props.height ?? 300 },
  ariaLabel: props.ariaLabel,
  ...(props.ariaDescription === undefined ? {} : { ariaDescription: props.ariaDescription }),
  children: [
    {
      kind: 'liveLine',
      props: {
        dataKey: 'value',
        stroke: props.stroke ?? 'var(--chart-1, #6366f1)',
        ...(props.strokeWidth === undefined ? {} : { strokeWidth: props.strokeWidth }),
        ...(props.fill === undefined ? {} : { fill: props.fill }),
        pulse: !reduced && props.pulse !== false,
        ...(props.dotSize === undefined ? {} : { dotSize: props.dotSize }),
        ...(props.badge === undefined ? {} : { badge: props.badge }),
        ...(props.momentumColors === undefined ? {} : { momentumColors: props.momentumColors }),
        formatValue: (value) => (props.valuePrefix ?? '') + value.toFixed(props.valueDecimals ?? 2),
      },
    },
    { kind: 'liveXAxis', props: {} },
    {
      kind: 'liveYAxis',
      props: {
        position: props.yAxisPosition ?? 'left',
        allowDecimals: props.allowDecimals !== false,
        ...(props.valuePrefix === undefined
          ? {}
          : {
              formatValue: (value) => props.valuePrefix + value.toFixed(props.valueDecimals ?? 2),
            }),
      },
    },
    ...(props.tooltip === false ? [] : [{ kind: 'tooltip' as const, props: {} }]),
  ],
})

/** Source host retains its chart, keyed rows, tail compositor and measured frame clock. */
export function mountLiveLine(
  element: HTMLElement,
  initial: LiveLineProps,
  notify: (fact: LiveLineFact) => void,
) {
  let props = initial
  const media = element.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  let presentation = sourceProps(props, media?.matches ?? false)
  let state = new LiveState()
  let width = 0
  let revision = 0
  let signature = JSON.stringify(props)
  let cursor: LiveCursor | null = null
  let tooltip: LiveLineFact['tooltip'] = null
  let disposed = false
  const clock = (): LiveClock => ({
    timeOrigin: performance.timeOrigin,
    now: performance.now(),
    wallNow: Date.now(),
    timelineNow: performance.now(),
    displayFrameMs: 1000 / 60,
  })
  const size = () => {
    element.style.width = props.width === undefined ? '100%' : `${props.width}px`
    element.style.height = `${props.height ?? 300}px`
    element.style.maxWidth = '100%'
    element.style.position = 'relative'
  }
  size()
  state = advanceLive(state, presentation, revision, width, clock(), signature)
  const publish = () => notify({ tooltip, index: cursor?.index ?? null })
  let host: LiveLineHost
  const paint = (time = clock()) => {
    if (disposed) return
    state = advanceLive(state, presentation, revision, width, time, signature)
    host.update(presentation.data, null, state, cursor, state.clockActive)
  }
  host = new LiveLineHost(
    element,
    presentation,
    `${props.id}-live`,
    state,
    () => performance.now(),
    (next) => {
      width = next
      paint()
    },
    (time) => paint(time),
    () => Date.now(),
    (next) => {
      tooltip = next
      publish()
    },
    (next) => {
      cursor = next
      publish()
      paint()
    },
    null,
    state.clockActive,
  )
  host.update(presentation.data, null, state, cursor, state.clockActive)
  const update = (next: LiveLineProps) => {
    const nextSignature = JSON.stringify(next)
    if (nextSignature === signature) return
    props = next
    signature = nextSignature
    revision++
    presentation = sourceProps(props, media?.matches ?? false)
    if (media?.matches) state = new LiveState()
    size()
    host.configure(presentation)
    paint()
  }
  const reduce = () => {
    presentation = sourceProps(props, media?.matches ?? false)
    revision++
    if (media?.matches) state = new LiveState()
    host.configure(presentation)
    paint()
  }
  media?.addEventListener('change', reduce)
  return {
    update,
    destroy() {
      if (disposed) return
      disposed = true
      media?.removeEventListener('change', reduce)
      host.destroy()
    },
  }
}
