import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { TimeSeriesChart, TimeSeriesPhase } from './time-series'
import type { TimeSeriesProps } from './time-series'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Loading: {},
  Focused: { index: Schema.NullOr(Schema.Int) },
  Phased: { phase: TimeSeriesPhase },
})
const reportData = [
  {
    date: 0,
    epoch: 0,
    category: 'First day',
    detail: 'Billable seats',
    spend: 125.25,
    participation: 12.5,
  },
  {
    date: 1000,
    epoch: 1000,
    category: 'Second day',
    detail: 'Unavailable observation',
    spend: null,
    participation: 25,
  },
  { date: 2000, epoch: 2000, category: 'Third day', spend: 500, participation: 50 },
  { date: 3000, epoch: 3000, category: 'Fourth day', participation: 75 },
  { date: 4000, epoch: 4000, category: 'Fifth day', spend: 750, participation: 100 },
]
const report: TimeSeriesProps = {
  id: 'report',
  kind: 'line',
  ariaLabel: 'Spend and participation',
  width: 720,
  height: 280,
  animationDuration: 280,
  yDomainTween: false,
  xDataKey: 'epoch',
  unit: 'currency',
  secondaryUnit: 'percent',
  data: reportData,
  series: [
    {
      dataKey: 'spend',
      kind: 'line',
      label: 'Spend',
      color: '#123456',
      showMarkers: true,
      fadeEdges: false,
    },
    {
      dataKey: 'participation',
      kind: 'line',
      label: 'Participation',
      color: '#654321',
      yAxisId: 'right',
      fadeEdges: false,
    },
  ],
  yAxes: [
    { yAxisId: 'left', orientation: 'left', domain: [0, 1000], unit: 'currency' },
    { yAxisId: 'right', orientation: 'right', domain: [0, 100], unit: 'percent' },
  ],
  referenceAreas: [{ y1: 250, y2: 250, fillOpacity: 0, stroke: '#ff00ff', fadeEdges: false }],
  tooltip: { titleDataKey: 'category' },
}
export const TimeSeriesBrowserApp = Html.component({
  name: 'TimeSeriesBrowserApp',
  model: Schema.Struct({
    visible: Schema.Boolean,
    large: Schema.Boolean,
    loading: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
    phase: TimeSeriesPhase,
  }),
  message: Message,
}).make({
  init: () => ({ visible: true, large: false, loading: false, index: null, phase: 'revealing' }),
  update: {
    Update: ($) => $.evolve({ large: (value) => !value }),
    Toggle: ($) => $.evolve({ visible: (value) => !value }),
    Loading: ($) => $.evolve({ loading: (value) => !value }),
    Focused: ($, { index }) => $.evolve({ index }),
    Phased: ($, { phase }) => $.evolve({ phase }),
  },
  view: (h, { visible, large, loading, index, phase }) =>
    h.main.children(
      h.h1.children('Native TimeSeries report contract'),
      h.button.on('click', Message.Update()).children('Update domains'),
      h.button.on('click', Message.Loading()).children('Loading'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      h.output.attr('data-consumer-focus', '').children(String(index)),
      h.output.attr('data-consumer-phase', '').children(phase),
      visible &&
        h.div.attr('id', 'charts').children(
          TimeSeriesChart(h, {
            key: 'report',
            props: { ...report, status: loading ? 'loading' : 'ready' },
            onEmit: { FocusChanged: Message.Focused, PhaseChanged: Message.Phased },
          }),
          TimeSeriesChart(h, {
            key: 'custom',
            props: {
              ...report,
              id: 'custom',
              ariaLabel: 'Custom report rows',
              status: loading ? 'loading' : 'ready',
              tooltip: {
                titleDataKey: 'category',
                rows: [
                  { label: 'Invoice total', dataKey: 'spend', unit: 'currency', color: '#123456' },
                  { label: 'Engagement', dataKey: 'participation' },
                  { labelDataKey: 'detail', value: '', hideIfMissing: true },
                ],
              },
            },
            onEmit: { FocusChanged: Message.Focused, PhaseChanged: Message.Phased },
          }),
          TimeSeriesChart(h, {
            key: 'continuity',
            props: {
              id: 'continuity',
              kind: 'line',
              ariaLabel: 'Continuous domains',
              responsive: true,
              height: 280,
              animationDuration: 280,
              yDomainTween: true,
              yDomainTweenDuration: 280,
              tooltip: {},
              data: [
                { date: 0, value: large ? 100 : 10 },
                { date: 1000, value: large ? 80 : 20 },
                { date: 2000, value: large ? 150 : 15 },
              ],
              series: [
                {
                  dataKey: 'value',
                  kind: 'line',
                  color: '#007777',
                  fadeEdges: false,
                  showMarkers: true,
                },
              ],
            },
          }),
        ),
    ),
})
