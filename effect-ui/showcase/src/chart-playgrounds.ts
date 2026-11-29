import { Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { BrushRange, ChartBrush } from '@effect-ui-visuals/charts/brush'
import { LiveLineChart, LiveLinePoint } from '@effect-ui-visuals/charts/live-line'
import { SunburstChart } from '@effect-ui-visuals/charts/sunburst'
import { TimeSeriesChart } from '@effect-ui-visuals/charts/time-series'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Clock, Duration, Schema, Stream } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import { lineChartDocsData, sunburstDocsData } from './chart-docs-data'
import { liveIntervalMs, liveSeed, liveTick, LiveWalk } from './stream-chart-data'

const LiveMessage = UiSchema.TaggedEnum({ Ticked: { time: Schema.Finite }, Toggled: {} })
const ObserveTrade = Subscription.make(
  'Showcase.LiveLineTick',
  Stream.tick(Duration.millis(liveIntervalMs)).pipe(
    Stream.mapEffect(() => Clock.currentTimeMillis),
    Stream.map((millis) => LiveMessage.Ticked({ time: millis / 1000 })),
  ),
)

const LivePriceDemo = Html.component({
  name: 'Showcase.LivePriceDemo',
  props: Schema.Struct({ startPaused: Schema.Boolean }),
  model: Schema.Struct({
    started: Schema.Boolean,
    paused: Schema.Boolean,
    data: Schema.Array(LiveLinePoint),
    walk: LiveWalk,
  }),
  message: LiveMessage,
}).make({
  init: ({ props }) => ({
    started: false,
    paused: props.startPaused,
    ...liveSeed(Date.UTC(2026, 10, 28, 12) / 1000),
  }),
  subscriptions: ({ model }) => (model.paused ? [] : [ObserveTrade]),
  update: {
    Toggled: ($) => $.evolve({ paused: (value) => !value }),
    Ticked: ($, { time }) => {
      if (!$.model.started) return $.evolve({ started: true, ...liveSeed(time) })
      const tick = liveTick($.model.walk, time)
      return $.evolve({
        walk: tick.walk,
        data: [...$.model.data.filter((row) => row.time >= time - 60), tick.point],
      })
    },
  },
  view: (h, { data, paused }) =>
    h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
      Button(h, {
        variant: 'secondary',
        buttonSize: 'compact',
        children: [paused ? 'Resume live data' : 'Pause live data'],
        onPress: LiveMessage.Toggled(),
      }),
      LiveLineChart(h, {
        key: 'live-price',
        props: {
          id: 'live-price',
          ariaLabel: 'Live price',
          height: 260,
          margin: { top: 16, right: 16, bottom: 40, left: 56 },
          window: 30,
          value: data.at(-1)?.value ?? 142.5,
          stroke: 'var(--chart-line-primary)',
          axisLabel: 'Price',
          valuePrefix: '$',
          yAxisPosition: 'left',
          paused,
          tooltip: true,
          data,
        },
      }),
    ),
})

const Message = UiSchema.TaggedEnum({
  Updated: {},
  Selected: { range: BrushRange },
})
export const ChartPlaygrounds = Html.component({
  name: 'Showcase.ChartPlaygrounds',
  props: Schema.Struct({
    kind: Schema.Literals(['live-line', 'brush', 'sunburst']),
    startPaused: Schema.Boolean,
  }),
  model: Schema.Struct({ playKey: Schema.Natural, range: Schema.NullOr(BrushRange) }),
  message: Message,
}).make({
  init: () => ({ playKey: 0, range: null }),
  update: {
    Updated: ($) => $.evolve({ playKey: $.model.playKey + 1 }),
    Selected: ($, { range }) => $.evolve({ range }),
  },
  view: (h, { playKey, range }) => {
    switch (h.props.kind) {
      case 'brush':
        return h.div.class('w-full min-w-0 px-3 py-4 sm:px-4').children(
          TimeSeriesChart(h, {
            key: 'users',
            props: {
              id: 'users-with-brush',
              ariaLabel: 'Users by day',
              kind: 'line',
              responsive: true,
              height: 288,
              data: lineChartDocsData,
              series: [
                {
                  dataKey: 'users',
                  label: 'Users',
                  kind: 'line',
                  color: 'var(--chart-line-primary)',
                  strokeWidth: 2,
                  fadeEdges: true,
                },
              ],
              xAxis: { tickMode: 'data' },
              yAxes: [],
              yDomainTween: true,
              tooltip: {},
              ...(range === null ? {} : { xDomain: [range.start, range.end] }),
            },
          }),
          ChartBrush(h, {
            key: 'users-brush',
            props: {
              id: 'users-brush',
              ariaLabel: 'Visible dates',
              data: lineChartDocsData,
              dataKey: 'users',
              selection: range,
              responsive: true,
              height: 72,
              color: 'var(--chart-line-primary)',
              line: { horizontalInset: 40 },
            },
            onEmit: { SelectionObserved: ({ range }) => Message.Selected({ range }) },
          }),
        )
      case 'live-line':
        return LivePriceDemo(h, {
          key: 'live-price-demo',
          props: { startPaused: h.props.startPaused },
        })
      case 'sunburst':
        return h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
          Button(h, {
            variant: 'secondary',
            buttonSize: 'compact',
            children: ['Replay reveal'],
            onPress: Message.Updated(),
          }),
          h.div.class('flex w-full justify-center').children(
            SunburstChart(h, {
              key: 'revenue',
              props: {
                id: 'revenue',
                ariaLabel: 'Revenue by product, services, and partner channels',
                size: 440,
                labels: {},
                hint: true,
                playKey,
                data: sunburstDocsData,
              },
            }),
          ),
        )
    }
  },
})
