import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ChartStatFlow } from '@effect-ui-visuals/charts/stat-flow'
import { Gauge } from '@effect-ui-visuals/charts/gauge'
import { TimeSeriesChart } from '@effect-ui-visuals/charts/time-series'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Maximize } from '@effect-ui-visuals/ramka'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import { areaChartDocsData, gaugeDocsProps } from './chart-docs-data'

const UpdateMessage = UiSchema.TaggedEnum({ Updated: {} })
const useChart = <Msg>(h: Html.H<Msg>, value: number) =>
  TimeSeriesChart(h, {
    key: 'traffic-chart',
    props: {
      id: 'traffic-chart',
      kind: 'area',
      ariaLabel: 'Daily requests',
      responsive: true,
      aspectRatio: 2,
      data: [8, 12, 11, 19, 16, 23, 31, value].map((point, index) => ({
        date: Date.UTC(2026, 10, index + 1),
        value: point,
      })),
    },
  })

export const ChartDemo = Html.component({
  name: 'ChartDemo',
  props: Schema.Struct({
    example: Schema.Literals(['area', 'stat-flow', 'maximize']),
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({ value: Schema.Number }),
  message: UpdateMessage,
}).make({
  init: () => ({ value: 42 }),
  update: { Updated: ($) => $.evolve({ value: (value) => value + 15 }) },
  view: (h, { value }) => {
    const { example, variant = 'overview' } = h.props
    if (example === 'area') {
      const overview = variant === 'overview'
      const placeholder = variant === 'placeholder'
      const loading = placeholder || (!overview && (value - 42) % 30 === 0)
      const loadingStyle = variant === 'sweep-loading' ? 'sweep' : 'pulse'
      return h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
        !placeholder &&
          Button(h, {
            variant: 'secondary',
            buttonSize: 'compact',
            children: [overview ? 'Update data' : loading ? 'Load data' : 'Show loading'],
            onPress: UpdateMessage.Updated(),
          }),
        TimeSeriesChart(h, {
          key: variant,
          props: {
            id: 'area-' + variant,
            ariaLabel: 'Revenue and costs by day',
            kind: 'area',
            responsive: true,
            aspectRatio: 2,
            animationDuration: placeholder ? 0 : 1100,
            status: loading ? 'loading' : 'ready',
            loadingLabel: placeholder ? 'Loading' : '',
            data: placeholder
              ? []
              : overview && value !== 42
                ? areaChartDocsData.map((point, index) =>
                    index === areaChartDocsData.length - 1
                      ? { ...point, revenue: point.revenue + (value - 42) * 40 }
                      : point,
                  )
                : areaChartDocsData,
            yAxes: [],
            xAxis: { tickMode: 'data' },
            series: placeholder
              ? [{ kind: 'area', dataKey: 'skeleton' }]
              : [
                  {
                    kind: 'area',
                    dataKey: 'revenue',
                    label: 'Revenue',
                    fill: 'var(--chart-line-primary)',
                    color: 'var(--chart-line-primary)',
                    fillOpacity: 0.3,
                    fadeEdges: true,
                    loadingStyle,
                  },
                  {
                    kind: 'area',
                    dataKey: 'costs',
                    label: 'Costs',
                    fill: 'var(--chart-line-secondary)',
                    color: 'var(--chart-line-secondary)',
                    fillOpacity: 0.3,
                    fadeEdges: true,
                    loadingStyle,
                  },
                ],
            ...(placeholder ? {} : { tooltip: {} }),
          },
        }),
      )
    }
    const layout = example === 'maximize' ? 'w-full min-w-0 max-w-[600px] space-y-4' : 'space-y-4'
    return h.div.class(layout).children(
      h.div
        .class('flex flex-wrap items-center gap-4')
        .children(
          Button(h, { children: ['Update data'], onPress: UpdateMessage.Updated() }),
          ChartStatFlow(h, { key: 'stat-flow', props: { value, label: 'Requests' } }),
        ),
      example === 'maximize' &&
        Maximize(h, {
          key: 'maximize',
          props: { id: 'maximize-traffic', label: 'Traffic chart', motion: 'live-content' },
          view: (parts) =>
            parts
              .root(h.div)
              .children(
                parts.trigger(h.button).class('mb-3 border px-3 py-1').children('Maximize'),
                parts
                  .content(h.dialog)
                  .children(
                    parts.close(h.button).class('mb-3 border px-3 py-1').children('Close'),
                    parts.stage(h.div).children(useChart(h, value)),
                  ),
              ),
        }),
    )
  },
})

export const GaugeDemo = Html.component({
  name: 'GaugeDemo',
  model: Schema.Struct({ value: Schema.Finite }),
  message: UpdateMessage,
}).make({
  init: () => ({ value: gaugeDocsProps.value }),
  update: {
    Updated: ($) =>
      $.evolve({ value: (value) => (value === gaugeDocsProps.value ? 84 : gaugeDocsProps.value) }),
  },
  view: (h, { value }) =>
    h.div.class('w-full min-w-0 px-3 py-4 sm:px-4').children(
      Button(h, {
        variant: 'secondary',
        buttonSize: 'compact',
        children: ['Update gauge'],
        onPress: UpdateMessage.Updated(),
      }),
      h.div.class('mx-auto w-full min-w-0 max-w-lg py-4').children(
        Gauge(h, {
          key: 'arr-arc',
          props: {
            ...gaugeDocsProps,
            id: 'arr-arc',
            ariaLabel: 'ARR run rate',
            value,
            minWidth: 0,
          },
        }),
        h.div
          .class('mt-6 flex w-full items-center py-6')
          .attr('data-gauge-linear', 'track')
          .children(
            Gauge(h, {
              key: 'arr-track',
              props: {
                id: 'arr-track',
                ariaLabel: 'Linear progress',
                inactiveFillOpacity: 0.4,
                notchCornerRadius: 3,
                notchLengthPercent: 38,
                orientation: 'linear',
                spacing: 0,
                totalNotches: 72,
                useGradient: true,
                value: value === gaugeDocsProps.value ? 72 : value,
                minWidth: 0,
              },
            }),
          ),
        h.div
          .class('flex w-full items-center py-6')
          .attr('data-gauge-linear', 'label')
          .children(
            Gauge(h, {
              key: 'arr-linear',
              props: {
                ...gaugeDocsProps,
                id: 'arr-linear',
                ariaLabel: 'Linear ARR run rate',
                labelAlign: 'center',
                labelPlacement: 'bottom',
                notchCornerRadius: 3,
                orientation: 'linear',
                spacing: 0,
                totalNotches: 72,
                useGradient: true,
                value: value === gaugeDocsProps.value ? 72 : value,
                minWidth: 0,
              },
            }),
          ),
      ),
    ),
})
