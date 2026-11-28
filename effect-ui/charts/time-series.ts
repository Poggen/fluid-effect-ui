import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { mountTimeSeries } from './engine.js'
import { TimeSeriesProps, TimeSeriesFact } from './time-series-props'
import { TimeSeriesFallback } from './time-series-server'
import { timeSeriesTooltip } from './time-series-tooltip'
export {
  ChartPoint,
  TimeSeriesProps,
  TimeSeriesDefinition,
  TimeSeriesYAxis,
  TimeSeriesUnit,
  TimeSeriesReferenceArea,
  TimeSeriesTooltip,
  TimeSeriesTooltipRow,
  TimeSeriesPhase,
} from './time-series-props'
export { formatTimeSeriesValue } from './time-series-format'

export const TimeSeriesEvents = UiSchema.TaggedEnum({
  FocusChanged: { index: Schema.NullOr(Schema.Int) },
  PhaseChanged: { phase: TimeSeriesFact.fields.phase },
})
const Message = UiSchema.TaggedEnum({ Observed: TimeSeriesFact.fields })
const MountChart = Mount.makeStream(
  'Bklit.TimeSeriesChart',
  { args: { configuration: TimeSeriesProps } },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<TimeSeriesFact>((queue) =>
      Effect.gen(function* () {
        const host = yield* Effect.acquireRelease(
          Effect.sync(() => {
            const panel = node.querySelector<HTMLElement>('[data-time-series-tooltip]')
            if (panel === null)
              throw new TypeError('TimeSeries Mount requires its committed tooltip shell')
            const surface = node.ownerDocument.createElement('div')
            surface.dataset.chartSurface = ''
            const fallback = node.querySelector<HTMLElement>('[data-chart-fallback]')
            node.append(surface)
            try {
              const chart = mountTimeSeries(surface, initial.configuration, panel, (fact) => {
                Queue.offerUnsafe(queue, fact)
              })
              if (fallback !== null) fallback.hidden = true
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
                if (fallback !== null) fallback.hidden = false
              }
            }),
        )
        yield* Effect.forkScoped(
          Stream.runForEach(changes, ({ configuration }) =>
            Effect.sync(() => host.chart.update(configuration)),
          ),
        )
      }),
    ),
)
export const TimeSeriesChart = Html.component({
  name: 'Bklit.TimeSeriesChart',
  props: TimeSeriesProps,
  model: TimeSeriesFact,
  message: Message,
  events: TimeSeriesEvents,
  restore: false,
}).make({
  init: ($) => ({ index: null, phase: $.props.status === 'loading' ? 'loading' : 'revealing' }),
  update: {
    Observed: ($, fact) => {
      const next = $.evolve({ index: fact.index, phase: fact.phase })
      if ($.model.index !== fact.index && $.model.phase !== fact.phase)
        return next.emit(
          TimeSeriesEvents.FocusChanged({ index: fact.index }),
          TimeSeriesEvents.PhaseChanged({ phase: fact.phase }),
        )
      if ($.model.index !== fact.index)
        return next.emit(TimeSeriesEvents.FocusChanged({ index: fact.index }))
      if ($.model.phase !== fact.phase)
        return next.emit(TimeSeriesEvents.PhaseChanged({ phase: fact.phase }))
      return next
    },
  },
  view: (h, model) =>
    h.div
      .key(h.props.id)
      .attr('data-effect-chart', h.props.id)
      .attr('data-chart-phase', model.phase)
      .attr('data-chart-configuration', JSON.stringify(h.props))
      .onMount(MountChart({ configuration: h.props }).pipe(Mount.map(Message.Observed)))
      .children(
        TimeSeriesFallback(h, { key: 'fallback', props: h.props }),
        timeSeriesTooltip(h, h.props, model.index, model.phase === 'ready'),
      ),
})
