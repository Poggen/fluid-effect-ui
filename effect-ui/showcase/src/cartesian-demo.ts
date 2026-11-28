import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { BarChart, ComposedChart } from '@effect-ui-visuals/charts/bar-composed'
import { CandlestickChart } from '@effect-ui-visuals/charts/candlestick'
import { ScatterChart } from '@effect-ui-visuals/charts/scatter'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const Message = UiSchema.TaggedEnum({ Updated: {} })
const day = (index: number) => Date.UTC(2026, 10, 1 + index)

export const CartesianDemo = Html.component({
  name: 'Showcase.CartesianDemo',
  props: Schema.Struct({ kind: Schema.Literals(['bar', 'composed', 'candlestick', 'scatter']) }),
  model: Schema.Finite,
  message: Message,
}).make({
  init: () => 40,
  update: { Updated: ($) => $.set($.model === 40 ? 60 : 40) },
  view: (h, value) => {
    const data = [25, 50, value, 30, value + 16].map((revenue, index) => ({
      date: day(index),
      name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][index] ?? String(index),
      revenue,
      profit: Math.round(revenue * 0.6),
    }))
    const chart = (() => {
      switch (h.props.kind) {
        case 'scatter':
          return ScatterChart(h, {
            key: 'activity-scatter',
            props: {
              id: 'activity-scatter',
              ariaLabel: 'Revenue and profit observations',
              width: 600,
              height: 300,
              data: data.map(({ name: _name, ...row }) => row),
              series: [
                { dataKey: 'revenue', fill: 'var(--chart-1)', radius: 5 },
                { dataKey: 'profit', fill: 'var(--chart-2)', radius: 4, ringGap: 2 },
              ],
            },
          })
        case 'candlestick':
          return CandlestickChart(h, {
            key: 'prices',
            props: {
              id: 'prices',
              ariaLabel: 'Daily prices',
              width: 600,
              height: 300,
              data: [
                { date: day(0), open: 40, high: 55, low: 30, close: 47 },
                { date: day(1), open: 47, high: 62, low: 38, close: value },
                { date: day(2), open: value, high: 70, low: 35, close: 60 },
              ],
            },
          })
        case 'bar':
          return BarChart(h, {
            key: 'daily-bar',
            props: {
              id: 'daily-bar',
              ariaLabel: 'Revenue by day',
              width: 600,
              height: 300,
              data,
              layers: [
                { kind: 'bar', props: { dataKey: 'revenue', fill: 'var(--chart-1)' } },
                { kind: 'bar', props: { dataKey: 'profit', fill: 'var(--chart-2)' } },
              ],
            },
          })
        case 'composed':
          return ComposedChart(h, {
            key: 'daily-mixed',
            props: {
              id: 'daily-mixed',
              ariaLabel: 'Revenue and profit',
              width: 600,
              height: 300,
              data,
              layers: [
                { kind: 'seriesBar', props: { dataKey: 'revenue', fill: 'var(--chart-1)' } },
                { kind: 'line', props: { dataKey: 'profit', stroke: 'var(--chart-2)' } },
              ],
            },
          })
      }
    })()
    return h.div
      .class('space-y-5')
      .children(
        Button(h, { shape: 'sharp', children: ['Update data'], onPress: Message.Updated() }),
        chart,
      )
  },
})
