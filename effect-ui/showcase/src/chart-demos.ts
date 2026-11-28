import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ChartStatFlow } from '@effect-ui-visuals/charts/stat-flow'
import { Gauge } from '@effect-ui-visuals/charts/gauge'
import { TimeSeriesChart } from '@effect-ui-visuals/charts/time-series'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Maximize } from '@effect-ui-visuals/ramka'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const UpdateMessage = UiSchema.TaggedEnum({ Updated: {} })
const useChart = <Msg>(h: Html.H<Msg>, type: 'line' | 'area', value: number) =>
  TimeSeriesChart(h, {
    key: 'traffic-chart',
    props: {
      id: 'traffic-chart',
      kind: type,
      ariaLabel: 'Daily requests',
      width: 600,
      height: 280,
      data: [8, 12, 11, 19, 16, 23, 31, value].map((point, index) => ({
        date: Date.UTC(2026, 10, index + 1),
        value: point,
      })),
    },
  })

export const ChartDemo = Html.component({
  name: 'ChartDemo',
  props: Schema.Struct({ example: Schema.Literals(['line', 'area', 'stat-flow', 'maximize']) }),
  model: Schema.Struct({ value: Schema.Number }),
  message: UpdateMessage,
}).make({
  init: () => ({ value: 42 }),
  update: { Updated: ($) => $.evolve({ value: (value) => value + 15 }) },
  view: (h, { value }) => {
    const example = h.props.example
    return h.div.class('space-y-4').children(
      h.div
        .class('flex flex-wrap items-center gap-4')
        .children(
          Button(h, { children: ['Update data'], onPress: UpdateMessage.Updated() }),
          ChartStatFlow(h, { key: 'stat-flow', props: { value, label: 'Requests' } }),
        ),
      example === 'maximize'
        ? Maximize(h, {
            key: 'maximize',
            props: { id: 'maximize-traffic', label: 'Traffic chart' },
            view: (parts) =>
              parts
                .root(h.div)
                .children(
                  parts.trigger(h.button).class('mb-3 border px-3 py-1').children('Maximize'),
                  parts
                    .content(h.dialog)
                    .children(
                      parts.close(h.button).class('mb-3 border px-3 py-1').children('Close'),
                      parts.stage(h.div).children(useChart(h, 'area', value)),
                    ),
                ),
          })
        : example !== 'stat-flow' && useChart(h, example, value),
    )
  },
})

export const GaugeDemo = Html.component({
  name: 'GaugeDemo',
  model: Schema.Struct({ value: Schema.Number }),
  message: UpdateMessage,
}).make({
  init: () => ({ value: 50 }),
  update: { Updated: ($) => $.evolve({ value: (value) => (value < 80 ? value + 25 : 25) }) },
  view: (h, { value }) =>
    h.div.class('space-y-5').children(
      Button(h, { shape: 'sharp', children: ['Update gauge'], onPress: UpdateMessage.Updated() }),
      h.section.class('grid gap-6 sm:grid-cols-2').children(
        Gauge(h, {
          key: 'arc',
          props: {
            id: 'arc',
            ariaLabel: 'Queue progress',
            orientation: 'arc',
            value,
            width: 240,
            totalNotches: 60,
            defaultLabel: 'Queue progress',
            suffix: '%',
          },
        }),
        Gauge(h, {
          key: 'linear',
          props: {
            id: 'linear',
            ariaLabel: 'Capacity',
            orientation: 'linear',
            value,
            width: 240,
            totalNotches: 40,
            defaultLabel: 'Capacity',
            suffix: '%',
          },
        }),
      ),
    ),
})
