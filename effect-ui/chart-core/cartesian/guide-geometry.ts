import { curveLinear, curveMonotoneX, curveNatural, line } from 'd3-shape'
import type { CurveFactory } from 'd3-shape'
export type Point = readonly [number, number]
export function guideCurve(kind: 'natural' | 'linear' | 'monotone' | undefined): CurveFactory {
  return kind === 'linear' ? curveLinear : kind === 'monotone' ? curveMonotoneX : curveNatural
}
export function curvePath(points: ReadonlyArray<Point>, curve: CurveFactory) {
  return (
    line<Point>()
      .x((p) => p[0])
      .y((p) => p[1])
      .curve(curve)(points) ?? ''
  )
}
