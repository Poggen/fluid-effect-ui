import { bandNodes } from './guide-band-marks'
import { createMark } from '@tanstack/charts'
import type { SceneNode, ChartValue } from '@tanstack/charts'
import { decorative } from '@tanstack/charts/mark/decorative'
import { scaleLinear } from 'd3-scale'
import type { CartesianLayer } from './layers'
import type { YScaleId } from './build-state'
import type { TrendLine } from './guide-options'
import { axisId } from './series'
import type { Point } from './guide-geometry'
import {
  computeWeekendRanges,
  computeWeekendIndexRuns,
  toValidDate,
  detectDateKey,
  firstIndexOnOrAfter,
} from './guide-date-ranges'
import { computeTrendSegment } from './guide-regression'
import { guideResourceId } from './guide-resources'
import type { GuideResources } from './guide-resources'
import { paintGuidePolygon } from './guide-paint'

interface GuideContext<Row> {
  readonly id: string
  readonly data: ReadonlyArray<Row>
  readonly x: (row: Row) => Date
  readonly xDomain: readonly [Date, Date]
  readonly yDomains: ReadonlyMap<string, readonly [number, number]>
  readonly width: number
  readonly height: number
  readonly left: number
  readonly top: number
  readonly resources: GuideResources
  readonly categories?: {
    readonly horizontal: boolean
    readonly center: (index: number) => number
    readonly start: (index: number) => number
    readonly step: number
  }
  readonly hasColumns?: boolean | undefined
}
const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)
const group = (
  key: string,
  className: string,
  nodes: ReadonlyArray<SceneNode>,
  context: { width: number; height: number; left: number; top: number },
): SceneNode => ({
  kind: 'group',
  key,
  className: `bklit-guide ${className}`,
  translateX: context.left,
  translateY: context.top,
  ariaHidden: true,
  clip: { x: 0, y: 0, width: context.width, height: context.height },
  children: nodes,
})
const rectPoints = (x: number, y: number, width: number, height: number): Array<Point> => [
  [x, y],
  [x + width, y],
  [x + width, y + height],
  [x, y + height],
]
export function guideBandValues<Row extends Readonly<Record<string, unknown>>>(
  layers: ReadonlyArray<CartesianLayer<Row>>,
  data: ReadonlyArray<Row>,
) {
  const result = new Map<string, Array<number>>()
  for (const layer of layers)
    if (layer.kind === 'band') {
      const axis = axisId(layer.props.yAxisId),
        values = result.get(axis) ?? []
      for (const row of data)
        for (const key of [layer.props.upperKey, layer.props.lowerKey]) {
          const value = row[key]
          if (finite(value)) values.push(value)
        }
      result.set(axis, values)
    }
  return result
}
export function guideMarks<
  Row extends Readonly<Record<string, unknown>>,
  Datum = never,
  X extends ChartValue = Date,
  Y extends ChartValue = number,
>(
  layers: ReadonlyArray<CartesianLayer<Row>>,
  context: GuideContext<Row>,
  placement: 'under' | 'over',
) {
  const x = scaleLinear()
    .domain(context.xDomain.map((d) => d.getTime()))
    .range([0, context.width])
  const nodes: Array<SceneNode> = []
  const dates = (dateKey: string | undefined) =>
    context.data.map((row) => toValidDate(row[dateKey ?? detectDateKey(context.data[0]) ?? 'date']))
  for (const [index, layer] of layers.entries()) {
    const key = `${context.id}:guide:${layer.kind}:${index}`
    if (layer.kind === 'band' && placement === 'under' && context.categories === undefined) {
      const props = layer.props,
        y = scaleLinear()
          .domain(context.yDomains.get(axisId(props.yAxisId)) ?? [0, 100])
          .range([context.height, 0])
      nodes.push(
        group(
          key,
          `${props.className ?? 'chart-band'} bklit-guide-band`,
          bandNodes(key, props, context.data, (row) => x(context.x(row).getTime()), y, context),
          context,
        ),
      )
    }
    if (layer.kind === 'weekends' && placement === 'under') {
      const props = layer.props,
        categories = context.categories,
        fill = props.fill ?? 'var(--chart-foreground-muted)',
        fillType = props.fillType ?? 'pattern'
      const paints = {
        color: fill,
        opacity: props.fillOpacity ?? (fillType === 'pattern' ? 0.45 : 0.08),
        fillType,
        pattern: props.pattern,
        patternScale: props.patternScale,
        patternStrokeWidth: props.patternStrokeWidth,
      }
      let rectangles: Array<ReadonlyArray<Point>> = []
      if (categories !== undefined) {
        if (categories.step >= (props.minDayWidth ?? 2))
          rectangles = computeWeekendIndexRuns(dates(props.dateKey), props).map(([first, last]) =>
            categories.horizontal
              ? rectPoints(
                  0,
                  categories.start(first),
                  context.width,
                  categories.step * (last - first + 1),
                )
              : rectPoints(
                  categories.start(first),
                  0,
                  categories.step * (last - first + 1),
                  context.height,
                ),
          )
      } else {
        const [from, to] = context.xDomain
        const first = context.data[0],
          date = first === undefined ? undefined : context.x(first)
        const midnight =
          date !== undefined &&
          (props.utc
            ? date.getUTCHours() === 0 && date.getUTCMinutes() === 0
            : date.getHours() === 0 && date.getMinutes() === 0)
        const align =
          props.align === undefined || props.align === 'auto'
            ? context.hasColumns && midnight
              ? 'centered'
              : 'calendar'
            : props.align
        if (
          (context.width * 86_400_000) / Math.max(1, to.getTime() - from.getTime()) >=
          (props.minDayWidth ?? 2)
        )
          rectangles = computeWeekendRanges(from, to, { ...props, align }).map(({ start, end }) =>
            rectPoints(
              x(start.getTime()),
              0,
              x(end.getTime()) - x(start.getTime()),
              context.height,
            ),
          )
      }
      nodes.push(
        group(
          key,
          `${props.className ?? 'chart-weekends'} bklit-guide-weekends`,
          rectangles.flatMap((points, i) =>
            paintGuidePolygon(`${key}:${i}`, points, paints, context.resources),
          ),
          context,
        ),
      )
    }
    if (layer.kind === 'deadline' && placement === 'under') {
      const props = layer.props,
        categories = context.categories
      if (categories?.horizontal) continue
      const rowDates = dates(props.dateKey)
      const first = categories === undefined ? 0 : firstIndexOnOrAfter(rowDates, props.date)
      if (first < 0) continue
      const last = props.endDate === undefined ? -1 : firstIndexOnOrAfter(rowDates, props.endDate)
      const lo = categories === undefined ? x(props.date) : categories.start(first)
      const hi =
        props.endDate === undefined
          ? context.width
          : categories === undefined
            ? x(props.endDate)
            : last < 0
              ? context.width
              : categories.start(last)
      const color = props.color ?? 'var(--chart-negative, var(--color-red-500))',
        fillType = props.fillType ?? 'pattern'
      const content: Array<SceneNode> = []
      if (fillType !== 'none' && hi > lo)
        content.push(
          ...paintGuidePolygon(
            key,
            rectPoints(lo, 0, hi - lo, context.height),
            {
              color,
              fillType,
              opacity:
                props.fillOpacity ??
                (fillType === 'pattern' ? 0.6 : fillType === 'gradient' ? 0.25 : 0.12),
              gradientToOpacity: props.gradientToOpacity,
              pattern: props.pattern,
              patternScale: props.patternScale,
              patternStrokeWidth: props.patternStrokeWidth,
              ...(props.fade === false
                ? {}
                : {
                    fade: { left: false, right: true, top: false, bottom: false, size: 0.5 },
                    fadeLength: props.fadeLength ?? 0.5,
                  }),
            },
            context.resources,
          ),
        )
      if (props.showLine !== false)
        content.push({
          kind: 'rule',
          key: `${key}:line`,
          x1: lo,
          x2: lo,
          y1: 0,
          y2: context.height,
          style: {
            stroke: props.stroke ?? color,
            strokeWidth: props.strokeWidth ?? 1,
            strokeOpacity: props.strokeOpacity ?? 1,
            ...(props.strokeDasharray === undefined
              ? {}
              : { strokeDasharray: props.strokeDasharray }),
          },
        })
      if (props.label !== undefined)
        content.push({
          kind: 'label',
          key: `${key}:label`,
          x: lo + (lo > context.width - 96 ? -6 : 6),
          y: props.labelPosition === 'bottom' ? context.height - 6 : 6,
          anchor: lo > context.width - 96 ? 'end' : 'start',
          baseline: props.labelPosition === 'bottom' ? 'auto' : 'hanging',
          text: props.label,
          fontSize: 11,
          style: { fill: props.labelColor ?? color },
        })
      nodes.push(
        group(key, `${props.className ?? 'chart-deadline'} bklit-guide-deadline`, content, context),
      )
    }
    if (layer.kind === 'trendLine' && placement === 'over') {
      const props = layer.props,
        y = scaleLinear()
          .domain(context.yDomains.get(axisId(props.yAxisId)) ?? [0, 100])
          .range([
            context.categories?.horizontal ? 0 : context.height,
            context.categories?.horizontal ? context.width : 0,
          ])
      const points = context.data.flatMap((row, i) => {
        const value = row[props.dataKey]
        return finite(value)
          ? [{ x: context.categories === undefined ? context.x(row).getTime() : i, y: value }]
          : []
      })
      const segment = computeTrendSegment(points)
      if (segment === null) continue
      const px = (value: number) => context.categories?.center(value) ?? x(value)
      const from: Point = context.categories?.horizontal
        ? [y(segment.y1), px(segment.x1)]
        : [px(segment.x1), y(segment.y1)]
      const to: Point = context.categories?.horizontal
        ? [y(segment.y2), px(segment.x2)]
        : [px(segment.x2), y(segment.y2)]
      nodes.push(
        group(
          key,
          `${props.className ?? 'chart-trend-line'} bklit-guide-trendLine${props.animate === false ? ' bklit-guide-static' : ''}`,
          trendNodes(key, props, from, to, context.resources),
          context,
        ),
      )
    }
  }
  if (nodes.length === 0) return []
  return nodes.map((node) =>
    decorative(
      createMark<Datum, X, Y, 'x', YScaleId>(
        () => ({ id: node.key, channels: {}, render: () => ({ nodes: [node], points: [] }) }),
        (motion) =>
          motion.phase === 'update' &&
          node.key.includes(':trendLine:') &&
          !node.className?.includes('bklit-guide-static')
            ? { transition: { type: 'tween', duration: 500, easing: 'ease-in-out' } }
            : false,
      ),
    ),
  )
}
function trendNodes(
  key: string,
  props: TrendLine,
  from: Point,
  to: Point,
  resources: GuideResources,
): Array<SceneNode> {
  const stroke = props.stroke ?? 'var(--chart-line-primary)',
    uid = guideResourceId(key)
  let paint = stroke,
    className = ''
  const vector = { gradientUnits: 'userSpaceOnUse', x1: from[0], y1: from[1], x2: to[0], y2: to[1] }
  if (props.strokeStyle === 'gradient') {
    const id = `${uid}-stroke`
    resources.nodes.push({
      tag: 'linearGradient',
      attributes: { id, ...vector },
      children: [
        { tag: 'stop', attributes: { offset: 0, 'stop-color': props.gradientStart ?? stroke } },
        {
          tag: 'stop',
          attributes: { offset: 1, 'stop-color': props.gradientEnd ?? 'var(--chart-5)' },
        },
      ],
    })
    paint = `url(#${id})`
  }
  if (props.fadeEdges) {
    const gradient = `${uid}-fade`,
      mask = `${uid}-mask`,
      fade = props.fadeEdges,
      size = Math.min(0.5, Math.max(0, (props.fadeEdgesLength ?? 15) / 100)),
      pad = (props.strokeWidth ?? 2) + 2
    const bounds = {
      x: Math.min(from[0], to[0]) - pad,
      y: Math.min(from[1], to[1]) - pad,
      width: Math.abs(to[0] - from[0]) + pad * 2,
      height: Math.abs(to[1] - from[1]) + pad * 2,
    }
    resources.nodes.push(
      {
        tag: 'linearGradient',
        attributes: { id: gradient, ...vector },
        children: [
          {
            tag: 'stop',
            attributes: {
              offset: 0,
              'stop-color': 'white',
              'stop-opacity': fade !== 'right' ? 0 : 1,
            },
          },
          { tag: 'stop', attributes: { offset: size, 'stop-color': 'white' } },
          { tag: 'stop', attributes: { offset: 1 - size, 'stop-color': 'white' } },
          {
            tag: 'stop',
            attributes: {
              offset: 1,
              'stop-color': 'white',
              'stop-opacity': fade !== 'left' ? 0 : 1,
            },
          },
        ],
      },
      {
        tag: 'mask',
        attributes: { id: mask, maskUnits: 'userSpaceOnUse', ...bounds },
        children: [{ tag: 'rect', attributes: { ...bounds, fill: `url(#${gradient})` } }],
      },
    )
    className = `${uid}-paint`
    resources.css.push(`.${className}{mask:url(#${mask})}`)
  }
  return [
    {
      kind: 'polyline',
      key: `${key}:path`,
      ...(className === '' ? {} : { className }),
      points: [from, to],
      style: {
        fill: 'none',
        stroke: paint,
        strokeWidth: props.strokeWidth ?? 2,
        strokeOpacity: props.opacity ?? 1,
        ...((props.strokeStyle ?? 'dashed') === 'dashed'
          ? { strokeDasharray: props.strokeDasharray ?? '6,4' }
          : {}),
      },
    },
  ]
}
