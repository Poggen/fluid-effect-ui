import { SunburstHost } from '../chart-core/sunburst/host'
import { buildArcs } from '../chart-core/sunburst/arcs'
import type { SunburstNode as SourceNode } from '../chart-core/sunburst/arcs'
import { sunburstPlan } from '../chart-core/sunburst/build'
import { arcPath, geometryFor } from '../chart-core/sunburst/public-geometry'
import type { SunburstChartProps as SourceProps } from '../chart-core/sunburst/props'
import type { State, Inputs, Observation } from '../chart-core/sunburst/host-contract'
import type { SunburstChartProps, SunburstNode, SunburstSnapshot } from './sunburst-props'
export { SUNBURST_DESCRIPTION } from '../chart-core/sunburst/host'
function node(source: SunburstNode): SourceNode {
  const { children, ...fields } = source
  return { ...fields, ...(children ? { children: children.map(node) } : {}) }
}
function sourceProps(props: SunburstChartProps): SourceProps {
  const children: SourceProps['children'] = [
    ...(props.segments ?? []).map((props) => ({ role: 'segment' as const, props })),
    ...(props.center === false ? [] : [{ role: 'center' as const, props: {} }]),
    ...(props.labels ? [{ role: 'labels' as const, props: props.labels }] : []),
  ]
  return { ...props, data: node(props.data), children }
}
function initialState(props: SunburstChartProps): State {
  return {
    id: `${props.id}-live`,
    revision: 0,
    epoch: 1,
    mounted: true,
    entered: false,
    width: 0,
    height: 0,
    focusId: props.focusId ?? null,
    hoveredIndex: props.hoveredIndex ?? null,
  }
}
export function buildSunburstArcs(data: SunburstNode) {
  return buildArcs(node(data))
}
export function sunburstSnapshot(
  props: SunburstChartProps,
  focusId: string | null = null,
  hoveredIndex: number | null = null,
): SunburstSnapshot {
  const model = buildArcs(node(props.data))
  const focus =
    model.focusById.get(props.focusId ?? focusId ?? model.rootId) ??
    model.focusById.get(model.rootId)
  if (!focus) throw new TypeError('Sunburst root focus missing')
  const hovered = model.arcs.at(
    props.hoveredIndex === undefined ? (hoveredIndex ?? -1) : (props.hoveredIndex ?? -1),
  )
  return {
    focusId: focus.id,
    hoveredIndex: props.hoveredIndex === undefined ? hoveredIndex : props.hoveredIndex,
    hint: hovered
      ? hovered.trail.join('  ›  ')
      : focus.depth === 0
        ? 'Click a segment to zoom in · hover to inspect'
        : 'Click the center to zoom out',
    trail: [...model.focusById.values()]
      .filter((item) => focus.id === item.id || focus.id.startsWith(`${item.id} / `))
      .map(({ id, name }) => ({ id, name })),
  }
}
export function sunburstGeometry(props: SunburstChartProps) {
  const plan = sunburstPlan(sourceProps(props), initialState(props))
  const radius = plan.size / 2 - plan.padding
  return {
    size: plan.size,
    paths: plan.model.arcs.flatMap((arc) => {
      const geometry = geometryFor(arc, plan.focus, plan.model.maxDepth, radius)
      const path = geometry && arcPath(geometry, 1)
      return path ? [{ id: arc.id, d: path, fill: plan.fillOf(arc.id) }] : []
    }),
  }
}
export function mountSunburst(
  element: HTMLElement,
  initial: SunburstChartProps,
  observe: (snapshot: SunburstSnapshot) => void,
) {
  let props = initial
  let source = sourceProps(props)
  let state = initialState(props)
  let host: SunburstHost | undefined
  let destroyed = false
  let scheduled = false
  const inputs: Inputs = {
    configure: () => host?.configure(source),
  }
  const label = () => {
    if (props.ariaLabel !== undefined)
      host?.root
        .querySelectorAll('[role="img"]')
        .forEach((node) => node.setAttribute('aria-label', props.ariaLabel ?? ''))
  }
  const sync = () => {
    if (scheduled || destroyed) return
    scheduled = true
    queueMicrotask(() => {
      scheduled = false
      if (!destroyed) {
        host?.update(state, inputs)
        label()
      }
    })
  }
  const observed = (event: Observation) => {
    let requestedFocus: string | undefined
    let requestedHover: number | null | undefined
    switch (event._tag) {
      case 'ObservedControlledFocus':
        requestedFocus = event.id
        break
      case 'ObservedControlledHover':
        requestedHover = event.index
        break
      case 'ObservedFocus':
        state = { ...state, focusId: event.id, hoveredIndex: null }
        requestedFocus = event.id ?? props.data.name
        break
      case 'ObservedHover':
        state = { ...state, hoveredIndex: event.index }
        requestedHover = event.index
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
    observe({
      ...sunburstSnapshot(props, state.focusId, state.hoveredIndex),
      ...(requestedFocus === undefined ? {} : { requestedFocus }),
      ...(requestedHover === undefined ? {} : { requestedHover }),
    })
    if (event._tag !== 'ObservedControlledHover' && event._tag !== 'ObservedControlledFocus') sync()
  }
  const labels = new MutationObserver(label)
  labels.observe(element, { childList: true, subtree: true })
  try {
    host = new SunburstHost(element, state, source, observed, () => performance.now())
  } catch (error) {
    labels.disconnect()
    throw error
  }
  label()
  return {
    update(next: SunburstChartProps) {
      if (next.id !== initial.id) throw new TypeError('Sunburst id must remain stable')
      props = next
      source = sourceProps(props)
      sync()
    },
    focus(id: string) {
      if (props.focusId === undefined) state = { ...state, focusId: id, hoveredIndex: null }
      observe({ ...sunburstSnapshot(props, state.focusId, state.hoveredIndex), requestedFocus: id })
      sync()
    },
    destroy() {
      destroyed = true
      labels.disconnect()
      host?.destroy()
      host = undefined
    },
  }
}
