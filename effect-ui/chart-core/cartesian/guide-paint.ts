import type { SceneNode } from '@tanstack/charts'
import type { Point } from './guide-geometry'
import type { GuideResources, GuideSvgNode } from './guide-resources'
import { guideResourceId } from './guide-resources'
import { guidePatternPresets } from './guide-patterns'

export interface GuidePaint {
  readonly resourceKey?: string | undefined
  readonly color: string
  readonly opacity: number
  readonly fillType?: 'solid' | 'gradient' | 'pattern' | undefined
  readonly gradientToOpacity?: number | undefined
  readonly pattern?: string | undefined
  readonly patternScale?: number | undefined
  readonly patternStrokeWidth?: number | undefined
  readonly patternColor?: string | undefined
  readonly patternOpacity?: number | undefined
  readonly bounds?:
    | {
        readonly left: number
        readonly right: number
        readonly top: number
        readonly bottom: number
      }
    | undefined
  readonly fade?:
    | {
        readonly left: boolean
        readonly right: boolean
        readonly top: boolean
        readonly bottom: boolean
        readonly size: number
      }
    | undefined
  readonly fadeLength?: number | undefined
  readonly path?: string | undefined
}
const stop = (offset: number, opacity: number, color = 'white'): GuideSvgNode => ({
  tag: 'stop',
  attributes: { offset, 'stop-color': color, 'stop-opacity': opacity },
})
const fadeStops = (start: boolean, end: boolean, size: number) => [
  stop(0, start ? 0 : 1),
  stop(size, 1),
  stop(1 - size, 1),
  stop(1, end ? 0 : 1),
]
const presetFor = (name: string) => {
  const current =
    name === 'diagonal' || name === 'accent' ? 'diagonal-up' : name === 'cross' ? 'grid' : name
  return (
    Object.entries(guidePatternPresets).find(([key]) => key === current)?.[1] ??
    guidePatternPresets['diagonal-up']
  )
}
export function paintGuidePolygon(
  key: string,
  points: ReadonlyArray<Point>,
  paint: GuidePaint,
  resources: GuideResources,
): Array<SceneNode> {
  if (points.length < 3) return []
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const bounds = paint.bounds ?? {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  }
  const width = bounds.right - bounds.left,
    height = bounds.bottom - bounds.top
  if (!(width > 0 && height > 0)) return []
  const uid = guideResourceId(paint.resourceKey ?? key),
    defs: Array<GuideSvgNode> = []
  let fill = paint.color,
    opacity = paint.opacity
  if (paint.fillType === 'pattern') {
    if (paint.pattern === 'none') return []
    const preset = presetFor(paint.pattern ?? 'diagonal-up'),
      scale = paint.patternScale ?? 1.5
    const id = `${uid}-pattern`
    const color = paint.patternColor ?? paint.color
    const children: Array<GuideSvgNode> = []
    if ('fill' in preset)
      children.push({ tag: 'path', attributes: { d: preset.fill, fill: color } })
    if ('stroke' in preset)
      children.push({
        tag: 'path',
        attributes: {
          d: preset.stroke,
          fill: 'none',
          stroke: color,
          'stroke-width': paint.patternStrokeWidth ?? 1,
        },
      })
    defs.push({
      tag: 'pattern',
      attributes: {
        id,
        patternUnits: 'userSpaceOnUse',
        width: preset.size * scale,
        height: preset.size * scale,
        viewBox: `0 0 ${preset.size} ${preset.size}`,
      },
      children,
    })
    fill = `url(#${id})`
    opacity = paint.patternOpacity ?? paint.opacity
  }
  if (paint.fillType === 'gradient') {
    const id = `${uid}-gradient`
    defs.push({
      tag: 'linearGradient',
      attributes: {
        id,
        gradientUnits: 'userSpaceOnUse',
        x1: bounds.left,
        y1: bounds.top,
        x2: bounds.left,
        y2: bounds.bottom,
      },
      children: [
        stop(0, paint.opacity, paint.color),
        stop(1, paint.gradientToOpacity ?? 0, paint.color),
      ],
    })
    fill = `url(#${id})`
    opacity = 1
  }
  const fade = paint.fade
  const size = Math.min(0.5, Math.max(0, fade?.size ?? 0.15))
  let className = ''
  if (fade && (fade.left || fade.right || fade.top || fade.bottom)) {
    const horizontal = `${uid}-fade-x`,
      vertical = `${uid}-fade-y`,
      mask = `${uid}-mask`
    if (fade.left || fade.right)
      defs.push({
        tag: 'linearGradient',
        attributes: {
          id: horizontal,
          gradientUnits: 'userSpaceOnUse',
          x1: bounds.left,
          x2: bounds.right,
          y1: 0,
          y2: 0,
        },
        children:
          paint.fadeLength === undefined
            ? fadeStops(fade.left, fade.right, size)
            : [stop(0, 1), stop(1 - Math.min(1, Math.max(0, paint.fadeLength)), 1), stop(1, 0)],
      })
    if (fade.top || fade.bottom)
      defs.push({
        tag: 'linearGradient',
        attributes: {
          id: vertical,
          gradientUnits: 'userSpaceOnUse',
          x1: 0,
          x2: 0,
          y1: bounds.top,
          y2: bounds.bottom,
        },
        children: fadeStops(fade.top, fade.bottom, size),
      })
    const rect: GuideSvgNode = {
      tag: 'rect',
      attributes: {
        x: bounds.left,
        y: bounds.top,
        width,
        height,
        fill: fade.top || fade.bottom ? `url(#${vertical})` : 'white',
      },
    }
    if ((fade.left || fade.right) && (fade.top || fade.bottom)) {
      const inner = `${uid}-mask-x`
      defs.push({
        tag: 'mask',
        attributes: {
          id: inner,
          maskUnits: 'userSpaceOnUse',
          x: bounds.left,
          y: bounds.top,
          width,
          height,
        },
        children: [
          {
            tag: 'rect',
            attributes: {
              x: bounds.left,
              y: bounds.top,
              width,
              height,
              fill: `url(#${horizontal})`,
            },
          },
        ],
      })
      defs.push({
        tag: 'mask',
        attributes: {
          id: mask,
          maskUnits: 'userSpaceOnUse',
          x: bounds.left,
          y: bounds.top,
          width,
          height,
        },
        children: [{ tag: 'g', attributes: { mask: `url(#${inner})` }, children: [rect] }],
      })
    } else
      defs.push({
        tag: 'mask',
        attributes: {
          id: mask,
          maskUnits: 'userSpaceOnUse',
          x: bounds.left,
          y: bounds.top,
          width,
          height,
        },
        children: [
          {
            ...rect,
            attributes: {
              ...rect.attributes,
              fill: fade.left || fade.right ? `url(#${horizontal})` : `url(#${vertical})`,
            },
          },
        ],
      })
    className = `${uid}-paint`
    if (!resources.css.includes(`.${className}{mask:url(#${mask})}`))
      resources.css.push(`.${className}{mask:url(#${mask})}`)
  }
  for (const def of defs)
    if (!resources.nodes.some((node) => node.attributes.id === def.attributes.id))
      resources.nodes.push(def)
  return [
    {
      kind: 'area',
      key,
      points,
      ...(paint.path === undefined ? {} : { path: paint.path }),
      ...(className === '' ? {} : { className }),
      style: { fill, fillOpacity: opacity, stroke: 'none' },
    },
  ]
}
