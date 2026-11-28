import { dot } from '@tanstack/charts'
import type { CartesianLayer } from './layers'
import type { OverlayDot } from './hover-overlay'
import { axisId } from './series'
import { yScaleForAxis } from './build-state'

export function bandFocusMarks<Row extends Readonly<Record<string, unknown>>>(
  layers: ReadonlyArray<CartesianLayer<Row>>,
  data: ReadonlyArray<Row>,
  x: (row: Row) => Date,
) {
  return layers.flatMap((layer, index) =>
    layer.kind === 'band' && layer.props.showInTooltip !== false
      ? [layer.props.lowerKey, layer.props.upperKey].map((key, edge) =>
          dot(
            data.filter((row) => typeof row[key] === 'number' && Number.isFinite(row[key])),
            {
              id: `band-focus:${index}:${edge}`,
              x,
              y: (row) => Number(row[key]),
              ...yScaleForAxis(layer.props.yAxisId),
              r: 0,
              fill: 'transparent',
            },
          ),
        )
      : [],
  )
}
export function bandOverlayDots<Row extends Readonly<Record<string, unknown>>>(
  layers: ReadonlyArray<CartesianLayer<Row>>,
): ReadonlyArray<OverlayDot<Row>> {
  return layers.flatMap((layer) =>
    layer.kind === 'band' && layer.props.showInTooltip !== false
      ? [layer.props.lowerKey, layer.props.upperKey].map((key) => ({
          yAxis: axisId(layer.props.yAxisId),
          valueOf: (row: Row) => {
            const value = row[key]
            return typeof value === 'number' && Number.isFinite(value) ? value : undefined
          },
          glide: true,
          shapes: [
            {
              r: 5,
              fill: layer.props.fill ?? 'var(--chart-line-primary)',
              stroke: 'var(--chart-background)',
              strokeWidth: 2,
            },
          ],
        }))
      : [],
  )
}
