import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { BrushRange, ChartBrush } from '@effect-ui-visuals/charts/brush'
import { LiveLineChart } from '@effect-ui-visuals/charts/live-line'
import { SunburstChart } from '@effect-ui-visuals/charts/sunburst'
import { TimeSeriesChart } from '@effect-ui-visuals/charts/time-series'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const Message = UiSchema.TaggedEnum({
  Updated: {},
  Selected: { range: BrushRange },
})
const second = Date.UTC(2026, 10, 27, 12) / 1000
const pointDate = (index: number) => Date.UTC(2026, 10, index + 1)
const brushSeries = [12, 25, 15, 32, 17, 36, 43, 70, 62, 50, 58, 74].map((value, index) => ({
  date: pointDate(index),
  value,
}))

export const ChartPlaygrounds = Html.component({
  name: 'Showcase.ChartPlaygrounds',
  props: Schema.Struct({ kind: Schema.Literals(['live-line', 'brush', 'sunburst']) }),
  model: Schema.Struct({ step: Schema.Natural, range: BrushRange }),
  message: Message,
}).make({
  init: () => ({ step: 0, range: { start: pointDate(2), end: pointDate(8) } }),
  update: {
    Updated: ($) => $.evolve({ step: $.model.step + 1 }),
    Selected: ($, { range }) => $.evolve({ range }),
  },
  view: (h, { step, range }) => {
    switch (h.props.kind) {
      case 'brush':
        return h.div.class('space-y-3').children(
          TimeSeriesChart(h, {
            key: 'revenue',
            props: {
              id: 'revenue-with-brush',
              ariaLabel: 'Revenue by day',
              kind: 'area',
              width: 600,
              height: 240,
              data: brushSeries,
              xDomain: [range.start, range.end],
            },
          }),
          ChartBrush(h, {
            key: 'revenue-brush',
            props: {
              id: 'revenue-brush',
              ariaLabel: 'Visible dates',
              data: brushSeries,
              dataKey: 'value',
              selection: range,
              width: 600,
              height: 72,
            },
            onEmit: { SelectionObserved: ({ range }) => Message.Selected({ range }) },
          }),
        )
      case 'live-line':
        return h.div.class('space-y-4').children(
          Button(h, { shape: 'sharp', children: ['Update data'], onPress: Message.Updated() }),
          LiveLineChart(h, {
            key: 'live-requests',
            props: {
              id: 'live-requests',
              ariaLabel: 'Live requests',
              width: 600,
              height: 280,
              window: 30,
              value: 42 + (step % 6) * 3,
              badge: true,
              tooltip: true,
              pulse: true,
              data: Array.from({ length: 35 }, (_, index) => ({
                time: second + step * 2 + index,
                value: 40 + ((index + step) % 9) * 2,
              })),
            },
          }),
        )
      case 'sunburst':
        return h.div.class('space-y-4').children(
          Button(h, { shape: 'sharp', children: ['Update data'], onPress: Message.Updated() }),
          SunburstChart(h, {
            key: 'subscriptions',
            props: {
              id: 'subscriptions',
              ariaLabel: 'Subscriptions by market',
              size: 280,
              labels: {},
              data: {
                name: 'Subscriptions',
                children: [
                  {
                    name: 'Europe',
                    color: 'var(--chart-1)',
                    children: [
                      { name: 'North', value: 40 + step },
                      { name: 'South', value: 20 },
                    ],
                  },
                  {
                    name: 'Americas',
                    color: 'var(--chart-2)',
                    children: [
                      { name: 'North', value: 35 },
                      { name: 'South', value: 20 + step },
                    ],
                  },
                ],
              },
            },
          }),
        )
    }
  },
})
