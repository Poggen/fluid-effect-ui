import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { HeatmapChartProps } from './heatmap-props'
import { mountHeatmap, heatmapScene } from './heatmap-engine.js'
import { serverScene } from './server-scene'
export const HeatmapEvents = UiSchema.TaggedEnum({
  HoverChanged: { index: Schema.NullOr(Schema.Int) },
})
const Message = UiSchema.TaggedEnum({
  FocusObserved: { index: Schema.NullOr(Schema.Int) },
})
const MountHeatmap = Mount.makeStream(
  'Bklit.Heatmap',
  { args: { configuration: HeatmapChartProps } },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<{ readonly index: number | null }>((queue) =>
      Effect.gen(function* () {
        const resource = yield* Effect.acquireRelease(
          Effect.sync(() => {
            const surface = node.ownerDocument.createElement('div')
            surface.dataset.heatmapSurface = ''
            const fallback = node.querySelector<HTMLElement>('[data-heatmap-fallback]')
            node.append(surface)
            try {
              const chart = mountHeatmap(surface, initial.configuration, (index) => {
                Queue.offerUnsafe(queue, { index })
              })
              if (fallback) fallback.hidden = true
              return { chart, surface, fallback }
            } catch (error) {
              surface.remove()
              throw error
            }
          }),
          ({ chart, surface, fallback }) =>
            Effect.sync(() => {
              try {
                chart.destroy()
              } finally {
                surface.remove()
                if (fallback) fallback.hidden = false
              }
            }),
        )
        yield* Effect.forkScoped(
          Stream.runForEach(changes, ({ configuration }) =>
            Effect.sync(() => resource.chart.update(configuration)),
          ),
        )
      }),
    ),
)
export const HeatmapChart = Html.component({
  name: 'Bklit.HeatmapChart',
  props: HeatmapChartProps,
  model: Schema.Void,
  message: Message,
  events: HeatmapEvents,
  restore: false,
}).make({
  init: () => undefined,
  update: {
    FocusObserved: ($, { index }) => $.emit(HeatmapEvents.HoverChanged({ index })),
  },
  view: (h) => {
    const scene = heatmapScene(h.props)
    return h.div
      .key(h.props.id)
      .attr('data-effect-heatmap', h.props.id)
      .onMount(MountHeatmap({ configuration: h.props }).pipe(Mount.map(Message.FocusObserved)))
      .children(
        h.div
          .attr('data-heatmap-fallback', '')
          .style({ aspectRatio: `${scene.width} / ${scene.height}` })
          .children(
            serverScene(h, scene, h.props.id, h.props.ariaLabel ?? 'Heatmap chart').attrs({
              'aria-description': h.props.ariaDescription,
            }),
          ),
      )
  },
})
export {
  HeatmapChartProps,
  HeatmapCell,
  HeatmapCells,
  HeatmapYAxis,
  HeatmapTooltip,
  HeatmapSeparator,
} from './heatmap-props'
