import type { ChartControl, SceneNode } from '@tanstack/charts'
import type { BarChartProps } from './bar-composed-props'

/** Projects categorical reference bands through the live Bar value scales without adding focus points. */
export function barReferenceAreas(props: BarChartProps) {
  return props.layers.flatMap((layer, index) => {
    if (layer.kind !== 'referenceArea') return []
    const area = layer.props
    const horizontal = props.orientation === 'horizontal'
    const axis = String(area.yAxisId ?? 'left')
    const id = `${props.id}:reference-area:${index}`
    const control: ChartControl<never, never> = {
      id,
      resolve: ({ chart, scales }) => {
        const scale = horizontal
          ? axis === 'left'
            ? scales.x
            : undefined
          : scales[axis === 'left' ? 'y' : `y:${axis}`]
        if (!scale) return {}
        const farEdge = horizontal ? chart.x + chart.width : chart.y
        const nearEdge = horizontal ? chart.x : chart.y + chart.height
        const start = area.y1 === undefined ? nearEdge : scale.map(area.y1)
        const end = area.y2 === undefined ? farEdge : scale.map(area.y2)
        if (!Number.isFinite(start) || !Number.isFinite(end)) return {}
        const lower = Math.min(start, end)
        const span = Math.abs(start - end)
        const dash =
          area.strokeStyle === 'solid'
            ? undefined
            : (area.strokeDasharray ?? '4,4').replace(',', ' ')
        const edges = start === end ? [start] : [start, end]
        const nodes: SceneNode[] = [
          {
            kind: 'rect',
            key: `${id}:fill`,
            x: horizontal ? lower : chart.x,
            y: horizontal ? chart.y : lower,
            width: horizontal ? span : chart.width,
            height: horizontal ? chart.height : span,
            style: {
              fill:
                area.fill ?? 'color-mix(in oklch, var(--chart-foreground-muted) 12%, transparent)',
              fillOpacity: area.fillOpacity ?? 1,
            },
          },
          ...edges.map((point, edge) => ({
            kind: 'rule' as const,
            key: `${id}:edge:${edge}`,
            x1: horizontal ? point : chart.x,
            x2: horizontal ? point : chart.x + chart.width,
            y1: horizontal ? chart.y : point,
            y2: horizontal ? chart.y + chart.height : point,
            style: {
              stroke: area.stroke ?? 'var(--chart-foreground-muted)',
              strokeWidth: area.strokeWidth ?? 1,
              ...(dash === undefined ? {} : { strokeDasharray: dash }),
            },
          })),
        ]
        return {
          nodes: [{ kind: 'group', key: id, ariaHidden: true, clip: chart, children: nodes }],
        }
      },
    }
    return [control]
  })
}
