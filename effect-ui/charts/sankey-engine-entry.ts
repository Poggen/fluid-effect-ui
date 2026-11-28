import { createChartRuntime } from '@tanstack/charts/runtime'
import { SankeyHost } from '../chart-core/sankey/host'
import { sankeyDefinition } from '../chart-core/sankey/build'
import type { SankeyChartProps as SourceProps } from '../chart-core/sankey/props'
import type { State, Observation, Inputs } from '../chart-core/sankey/host-contract'
import type { SankeyChartProps } from './sankey-props'
export type SankeyFocus = {
  readonly kind: 'node' | 'link' | 'none'
  readonly index: number | null
}
function formatter(props: SankeyChartProps) {
  const format = new Intl.NumberFormat(
    undefined,
    props.valueFormat?.options ?? { maximumFractionDigits: 0 },
  )
  return (value: number) =>
    `${props.valueFormat?.prefix ?? ''}${format.format(value)}${props.valueFormat?.suffix ?? ''}`
}
function sourceProps(props: SankeyChartProps): SourceProps {
  return {
    ...props,
    data: {
      nodes: props.data.nodes.map((n) => ({ ...n })),
      links: props.data.links.map((l) => ({ ...l })),
    },
    children: [
      {
        role: 'node',
        props: {
          ...props.node,
          formatValue: formatter(props),
          getNodeColor: (_node, index) =>
            props.data.nodes[index]?.color ?? `var(--chart-${(index % 5) + 1})`,
        },
      },
      {
        role: 'link',
        props: {
          ...props.link,
          ...(props.link?.useGradient === false ||
          props.data.links.some((link) => link.color !== undefined)
            ? {
                getLinkColor: (_link: unknown, index: number) =>
                  props.data.links[index]?.color ??
                  props.data.nodes[props.data.links[index]?.source ?? -1]?.color ??
                  'var(--chart-1)',
              }
            : {}),
        },
      },
      { role: 'tooltip', props: props.tooltip ?? {} },
    ],
  }
}
export function mountSankey(
  element: HTMLElement,
  initial: SankeyChartProps,
  observe: (focus: SankeyFocus) => void,
) {
  let props = initial
  let source = sourceProps(props)
  let state: State = {
    id: `${props.id}-live`,
    revision: 0,
    epoch: 1,
    mounted: true,
    entered: false,
    width: 0,
    height: 0,
    focusedKind: 'none',
    focusedIndex: null,
    focusRevision: 0,
    hoveredNodeIndex: props.hoveredNodeIndex ?? null,
    hoveredLinkIndex: null,
    nodeControlled: props.hoveredNodeIndex !== undefined,
    tooltipKind: 'none',
    tooltipIndex: null,
    tooltipRevision: 0,
    tooltipAnchor: null,
  }
  let host: SankeyHost | undefined
  let destroyed = false
  let scheduled = false
  const tooltip = document.createElement('div')
  tooltip.id = `${state.id}-tooltip`
  tooltip.className = 'ts-chart-tooltip'
  tooltip.hidden = true
  const body = document.createElement('div')
  body.className =
    'ts-chart-tooltip__body min-w-[140px] overflow-hidden rounded-lg text-chart-tooltip-foreground shadow-lg bg-chart-tooltip-background backdrop-blur-md'
  body.dataset.bkmSankeyCustomContent = 'true'
  tooltip.append(body)
  // The source tooltip extension resolves the committed body by id during renderer creation.
  element.append(tooltip)
  const paintTooltip = () => {
    body.dataset.bkmTooltipBodyKey =
      state.tooltipIndex === null ? 'none' : `${state.tooltipKind}:${state.tooltipIndex}`
    const node =
      state.tooltipKind === 'node' ? props.data.nodes[state.tooltipIndex ?? -1] : undefined
    const link =
      state.tooltipKind === 'link' ? props.data.links[state.tooltipIndex ?? -1] : undefined
    const title = document.createElement('div')
    title.textContent =
      node?.tooltipTitle ??
      node?.name ??
      link?.label ??
      (link
        ? `${props.data.nodes[link.source]?.name ?? ''} → ${props.data.nodes[link.target]?.name ?? ''}`
        : '')
    const value = document.createElement('div')
    const index = state.tooltipIndex ?? -1
    const nodeValue = Math.max(
      props.data.links.filter((l) => l.source === index).reduce((v, l) => v + l.value, 0),
      props.data.links.filter((l) => l.target === index).reduce((v, l) => v + l.value, 0),
    )
    value.textContent =
      node?.tooltipValue ?? link?.tooltipValue ?? formatter(props)(link?.value ?? nodeValue)
    body.replaceChildren(title, value)
  }
  const inputs: Inputs = {
    configure: () => host?.configure(source),
  }
  const sync = () => {
    if (scheduled || destroyed) return
    scheduled = true
    queueMicrotask(() => {
      scheduled = false
      if (destroyed) return
      paintTooltip()
      host?.update(state, inputs)
    })
  }
  const observed = (event: Observation) => {
    switch (event._tag) {
      case 'ObservedFocus':
        state = {
          ...state,
          focusedKind: event.kind,
          focusedIndex: event.index,
          hoveredNodeIndex:
            event.nodeControlled === true
              ? state.hoveredNodeIndex
              : event.kind === 'node'
                ? event.index
                : null,
          hoveredLinkIndex: event.kind === 'link' ? event.index : null,
          tooltipKind: event.kind,
          tooltipIndex: event.index,
          tooltipAnchor: null,
        }
        observe({ kind: event.kind, index: event.index })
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
      case 'ObservedNodeControl':
        state = { ...state, nodeControlled: event.controlled }
        break
      case 'ObservedNodeHoverRequest':
        observe({
          kind: event.index === null ? 'none' : 'node',
          index: event.index,
        })
        break
    }
    sync()
  }
  // The source host replaces its mount element contents; keep the view-owned tooltip outside that surface.
  const surface = document.createElement('div')
  element.append(surface)
  paintTooltip()
  try {
    host = new SankeyHost(surface, state, source, observed, () => performance.now())
  } catch (error) {
    surface.remove()
    tooltip.remove()
    throw error
  }
  return {
    update(next: SankeyChartProps) {
      if (next.id !== initial.id) throw new TypeError('Sankey chart id must remain stable')
      props = next
      source = sourceProps(props)
      state = {
        ...state,
        hoveredNodeIndex:
          props.hoveredNodeIndex === undefined ? state.hoveredNodeIndex : props.hoveredNodeIndex,
        nodeControlled: props.hoveredNodeIndex !== undefined,
        focusRevision: state.focusRevision + 1,
      }
      sync()
    },
    destroy() {
      destroyed = true
      host?.destroy()
      host = undefined
      surface.remove()
      tooltip.remove()
    },
  }
}
export function sankeyScene(props: SankeyChartProps) {
  const runtime = createChartRuntime()
  try {
    return runtime.render(
      sankeyDefinition(
        sourceProps({ ...props, animationDuration: 0 }),
        props.id,
        () => {},
        () => 0,
      ),
      { width: props.width ?? 720, height: props.height ?? 360 },
    )
  } finally {
    runtime.destroy()
  }
}
