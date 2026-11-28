import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { BarChart, ComposedChart } from '@effect-ui-visuals/charts/bar-composed'
import { BarLoadingSkeleton } from '@effect-ui-visuals/charts/bar-skeleton'
import { CandlestickChart } from '@effect-ui-visuals/charts/candlestick'
import { ScatterChart } from '@effect-ui-visuals/charts/scatter'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import {
  barChartDocsData,
  candlestickChartDocsData,
  composedDocsData,
  scatterChartDocsData,
} from './chart-docs-data'

const Message = UiSchema.TaggedEnum({ Updated: {} })

export const CartesianDemo = Html.component({
  name: 'Showcase.CartesianDemo',
  props: Schema.Struct({
    kind: Schema.Literals(['bar', 'composed', 'candlestick', 'scatter']),
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { Updated: ($) => $.set(!$.model) },
  view: (h, updated) => {
    const { kind, variant = 'overview' } = h.props
    const loading = variant === 'loading' && !updated
    const id = kind + '-' + variant
    const chart = (() => {
      switch (kind) {
        case 'scatter':
          return ScatterChart(h, {
            key: id,
            props: {
              id,
              ariaLabel: 'Sessions and conversions by month',
              responsive: true,
              aspectRatio: 2,
              yAxis: false,
              tooltip: true,
              data: updated
                ? scatterChartDocsData.map((row, index) =>
                    index === 0 ? { ...row, sessions: row.sessions + 25 } : row,
                  )
                : scatterChartDocsData,
              series: [
                { dataKey: 'sessions', label: 'Sessions', fill: 'var(--chart-line-primary)' },
                {
                  dataKey: 'conversions',
                  label: 'Conversions',
                  fill: 'var(--chart-line-secondary)',
                },
              ],
            },
          })
        case 'candlestick':
          return CandlestickChart(h, {
            key: id,
            props: {
              id,
              ariaLabel: 'Daily open, high, low, and close prices',
              responsive: true,
              height: 320,
              margin: { top: 16, right: 16, bottom: 40, left: 16 },
              yAxis: false,
              grid: false,
              tooltip: true,
              fadedOpacity: 0.25,
              data: updated
                ? candlestickChartDocsData.map((row, index) =>
                    index === 0 ? { ...row, close: 106 } : row,
                  )
                : candlestickChartDocsData,
            },
          })
        case 'bar':
          if (variant === 'placeholder')
            return h.svg
              .attrs({ role: 'status', 'aria-label': 'Loading', viewBox: '0 0 640 320' })
              .class('block aspect-[2/1] w-full')
              .children(
                h.g.attrs({ transform: 'translate(40 40)' }).children(
                  BarLoadingSkeleton(h, {
                    key: id,
                    props: { id, innerWidth: 560, innerHeight: 240 },
                  }),
                ),
              )
          return BarChart(h, {
            key: id,
            props: {
              id,
              ariaLabel: 'Revenue and profit by month',
              responsive: true,
              aspectRatio: 2,
              xDataKey: 'month',
              status: loading ? 'loading' : 'ready',
              data:
                variant === 'overview' && updated
                  ? barChartDocsData.map((row, index) =>
                      index === 0 ? { ...row, revenue: row.revenue + 2200 } : row,
                    )
                  : barChartDocsData,
              layers: [
                { kind: 'grid', props: { horizontal: true } },
                {
                  kind: 'bar',
                  props: {
                    dataKey: 'revenue',
                    label: 'Revenue',
                    fill: 'var(--chart-line-primary)',
                    lineCap: 'round',
                  },
                },
                {
                  kind: 'bar',
                  props: {
                    dataKey: 'profit',
                    label: 'Profit',
                    fill: 'var(--chart-line-secondary)',
                    lineCap: 'round',
                  },
                },
                { kind: 'barXAxis', props: {} },
                { kind: 'tooltip', props: {} },
              ],
            },
          })
        case 'composed':
          return ComposedChart(h, {
            key: id,
            props: {
              id,
              ariaLabel: 'Revenue, units, and run rate by day',
              responsive: true,
              aspectRatio: 2,
              barGap: 0,
              maxBarSize: 32,
              data: updated
                ? composedDocsData.map((row, index) =>
                    index === 0 ? { ...row, revenue: row.revenue + 14 } : row,
                  )
                : composedDocsData,
              layers: [
                { kind: 'grid', props: { horizontal: true } },
                {
                  kind: 'area',
                  props: {
                    dataKey: 'runRate',
                    label: 'Run rate',
                    catmullRomAlpha: 0.42,
                    fill: 'var(--chart-4)',
                    fillOpacity: 0.32,
                  },
                },
                {
                  kind: 'seriesBar',
                  props: { dataKey: 'units', label: 'Units', fill: 'var(--chart-3)', radius: 4 },
                },
                {
                  kind: 'line',
                  props: {
                    dataKey: 'revenue',
                    label: 'Revenue',
                    catmullRomAlpha: 0.42,
                    stroke: 'var(--chart-1)',
                    strokeWidth: 2.5,
                  },
                },
                { kind: 'tooltip', props: { showCrosshair: false } },
                { kind: 'xAxis', props: { numTicks: 8 } },
              ],
            },
          })
      }
    })()
    return h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
      variant !== 'placeholder' &&
        Button(h, {
          variant: 'secondary',
          buttonSize: 'compact',
          children: [
            variant === 'overview' ? 'Update data' : loading ? 'Load data' : 'Show loading',
          ],
          onPress: Message.Updated(),
        }),
      chart,
    )
  },
})
