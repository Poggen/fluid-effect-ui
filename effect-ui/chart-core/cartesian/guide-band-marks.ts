import type { SceneNode } from '@tanstack/charts'
import type { Band } from './guide-options'
import type { GuideResources } from './guide-resources'
import { guideResourceId } from './guide-resources'
import { curvePath, guideCurve } from './guide-geometry'
import type { Point } from './guide-geometry'
import { paintGuidePolygon } from './guide-paint'
const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)
const rectPoints = (x: number, y: number, width: number, height: number): Array<Point> => [
  [x, y],
  [x + width, y],
  [x + width, y + height],
  [x, y + height],
]
export function bandNodes<Row extends Readonly<Record<string, unknown>>>(
  key: string,
  props: Band,
  data: ReadonlyArray<Row>,
  x: (row: Row) => number,
  y: (value: number) => number,
  context: { readonly width: number; readonly height: number; readonly resources: GuideResources },
): Array<SceneNode> {
  const segments: Array<Array<{ x: number; upper: number; lower: number }>> = []
  let current: Array<{ x: number; upper: number; lower: number }> = []
  for (const row of data) {
    const upper = row[props.upperKey],
      lower = row[props.lowerKey]
    if (finite(upper) && finite(lower))
      current.push({ x: x(row), upper: y(upper), lower: y(lower) })
    else if (current.length) {
      segments.push(current)
      current = []
    }
  }
  if (current.length) segments.push(current)
  const curve = guideCurve(props.curve),
    fill = props.fill ?? 'var(--chart-line-primary)',
    result: Array<SceneNode> = []
  const all = segments.flat(),
    top = Math.min(...all.flatMap((p) => [p.upper, p.lower])),
    bottom = Math.max(...all.flatMap((p) => [p.upper, p.lower]))
  const fade = props.fadeEdges,
    size = props.fadeSize ?? 0.15
  const sides = {
    left: fade === true || fade === 'left' || (typeof fade === 'object' && fade.left === true),
    right: fade === true || fade === 'right' || (typeof fade === 'object' && fade.right === true),
    top: fade === true || (typeof fade === 'object' && fade.top === true),
    bottom: fade === true || (typeof fade === 'object' && fade.bottom === true),
  }
  for (const [i, segment] of segments.entries()) {
    if (segment.length < 2) continue
    const upper = segment.map((p) => [p.x, p.upper] satisfies Point),
      lower = segment.map((p) => [p.x, p.lower] satisfies Point)
    const polygon = [...upper, ...lower.toReversed()]
    const path = `${curvePath(upper, curve)}${curvePath(lower.toReversed(), curve).replace(/^M/u, 'L')}Z`
    const paint = {
      resourceKey: `${key}:positive`,
      color: fill,
      opacity: props.fillOpacity ?? 0.15,
      fillType: props.fillType,
      gradientToOpacity: props.gradientToOpacity,
      pattern: props.pattern,
      patternScale: props.patternScale ?? 1,
      patternStrokeWidth: props.patternStrokeWidth,
      patternColor: props.patternColor,
      patternOpacity: props.patternOpacity ?? 1,
      bounds: { left: 0, right: context.width, top, bottom },
    }
    if (props.negativeFill === undefined)
      result.push(
        ...paintGuidePolygon(
          `${key}:fill:${i}`,
          polygon,
          {
            ...paint,
            path,
          },
          context.resources,
        ),
      )
    else {
      const first = lower[0],
        last = lower.at(-1)
      if (first !== undefined && last !== undefined)
        for (const [side, color, far] of [
          ['above', fill, -Math.max(context.height, 1) * 3],
          ['below', props.negativeFill, Math.max(context.height, 1) * 3],
        ] as const) {
          const id = guideResourceId(`${key}:clip:${i}:${side}`),
            className = `${id}-paint`
          context.resources.nodes.push({
            tag: 'clipPath',
            attributes: { id },
            children: [
              {
                tag: 'path',
                attributes: {
                  d: `${curvePath(lower, curve)}L${last[0]},${far}L${first[0]},${far}Z`,
                },
              },
            ],
          })
          context.resources.css.push(`.${className}{clip-path:url(#${id})}`)
          result.push({
            kind: 'group',
            key: `${key}:split:${i}:${side}`,
            className,
            children: paintGuidePolygon(
              `${key}:fill:${i}:${side}`,
              polygon,
              {
                ...paint,
                resourceKey: `${key}:${side}`,
                color,
                path,
                ...(side === 'below' ? { patternColor: undefined } : {}),
              },
              context.resources,
            ),
          })
        }
    }
    for (const [edge, points, override] of [
      ['upper', upper, props.upperStroke],
      ['lower', lower, props.lowerStroke],
    ] as const) {
      if (override === false) continue
      const width = override?.strokeWidth ?? props.strokeWidth ?? 1
      if (width <= 0) continue
      result.push({
        kind: 'polyline',
        key: `${key}:${i}:${edge}`,
        points,
        path: curvePath(points, curve),
        style: {
          fill: 'none',
          stroke: override?.stroke ?? props.stroke ?? fill,
          strokeWidth: width,
          strokeOpacity: override?.strokeOpacity ?? props.strokeOpacity ?? 1,
          lineCap: 'round',
          ...((override?.strokeDasharray ?? props.strokeDasharray) === undefined
            ? {}
            : { strokeDasharray: override?.strokeDasharray ?? props.strokeDasharray }),
        },
      })
    }
  }
  if (sides.left || sides.right || sides.top || sides.bottom) {
    const mask = paintGuidePolygon(
      `${key}:mask`,
      rectPoints(0, top, context.width, bottom - top),
      { color: 'white', opacity: 1, fade: { ...sides, size } },
      context.resources,
    )[0]
    return [
      {
        kind: 'group',
        key: `${key}:masked`,
        ...(mask?.className === undefined ? {} : { className: mask.className }),
        children: result,
      },
    ]
  }
  return result
}
