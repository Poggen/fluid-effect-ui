import type { SeriesMark } from './build-state'
import { guideResourceId } from './guide-resources'
import type { GuideResources } from './guide-resources'

export interface SeriesPlot {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
  readonly resources: GuideResources
}

type EdgeFade = true | 'left' | 'right'

function addFadeGradient(
  id: string,
  fade: EdgeFade,
  { left, width, resources }: SeriesPlot,
  color: string,
) {
  resources.nodes.push({
    tag: 'linearGradient',
    attributes: { id, gradientUnits: 'userSpaceOnUse', x1: left, x2: left + width, y1: 0, y2: 0 },
    children: [
      { offset: 0, opacity: fade === 'right' ? 1 : 0 },
      { offset: 0.15, opacity: 1 },
      { offset: 0.85, opacity: 1 },
      { offset: 1, opacity: fade === 'left' ? 1 : 0 },
    ].map(({ offset, opacity }) => ({
      tag: 'stop',
      attributes: { offset, 'stop-color': color, 'stop-opacity': opacity },
    })),
  })
}

export function fadeStroke(key: string, fade: EdgeFade, plot: SeriesPlot, color: string) {
  const id = guideResourceId(key) + '-stroke'
  addFadeGradient(id, fade, plot, color)
  return `url(#${id})`
}

export function signFadeMask(key: string, fade: EdgeFade, plot: SeriesPlot, bleed: number) {
  const { left, top, width, height, resources } = plot
  const paint = guideResourceId(key)
  const gradient = paint + '-fade'
  const mask = paint + '-mask'
  const bounds = {
    x: left - bleed,
    y: top - bleed,
    width: width + 2 * bleed,
    height: height + 2 * bleed,
  }
  addFadeGradient(gradient, fade, plot, 'white')
  resources.nodes.push({
    tag: 'mask',
    attributes: { id: mask, maskUnits: 'userSpaceOnUse', ...bounds },
    children: [{ tag: 'rect', attributes: { ...bounds, fill: `url(#${gradient})` } }],
  })
  resources.css.push(`.${paint}{mask:url(#${mask})}`)
  return paint
}

export function maskLine<Row>(mark: SeriesMark<Row>, paint: string): SeriesMark<Row> {
  return {
    ...mark,
    initialize(context) {
      const initialized = mark.initialize(context)
      return {
        ...initialized,
        render(context) {
          const scene = initialized.render(context)
          return {
            ...scene,
            nodes: scene.nodes.map((node) => ({
              ...node,
              className: [node.className, paint].filter(Boolean).join(' '),
            })),
          }
        },
      }
    },
  }
}
