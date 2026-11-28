import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { BarChart, ComposedChart, CartesianPhase } from './bar-composed'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Loading: {},
  Focused: { index: Schema.NullOr(Schema.Int) },
  Phased: { phase: CartesianPhase },
})
export const CartesianBrowserApp = Html.component({
  name: 'CartesianBrowserApp',
  model: Schema.Struct({
    value: Schema.Number,
    visible: Schema.Boolean,
    loading: Schema.Boolean,
    focus: Schema.NullOr(Schema.Int),
    phase: CartesianPhase,
  }),
  message: Message,
}).make({
  init: () => ({ value: 20, visible: true, loading: false, focus: null, phase: 'revealing' }),
  update: {
    Update: ($) => $.evolve({ value: (v) => (v === 20 ? 40 : 20) }),
    Focused: ($, { index }) => $.evolve({ focus: index }),
    Phased: ($, { phase }) => $.evolve({ phase }),
    Loading: ($) => $.evolve({ loading: (v) => !v }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
  },
  view: (h, { value, visible, loading, focus, phase }) =>
    h.main.children(
      h.h1.children('Native Bar and Composed'),
      h.output.attr('data-consumer-focus', '').children(String(focus)),
      h.output.attr('data-consumer-phase', '').children(phase),
      h.button.on('click', Message.Update()).children('Update'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      h.button.on('click', Message.Loading()).children('Loading'),
      visible &&
        h.div.attr('id', 'charts').children(
          BarChart(h, {
            key: 'bar',
            onEmit: { FocusChanged: Message.Focused, PhaseChanged: Message.Phased },
            props: {
              id: 'bar',
              ariaLabel: 'Category revenue',
              status: loading ? 'loading' : 'ready',
              animationDuration: 100,
              width: 640,
              height: 320,
              unit: 'currency',
              secondaryUnit: 'percent',
              missingValues: 'gap',
              data: [
                { name: 'Alpha', value, rate: 17 },
                { name: 'Beta', value: null, rate: 60, detail: 'Other costs excluded' },
              ],
              layers: [
                { kind: 'tooltip', props: {} },
                { kind: 'bar', props: { dataKey: 'value', label: 'Revenue', fill: '#ef4444' } },
                { kind: 'bar', props: { dataKey: 'rate', label: 'Margin', yAxisId: 'right' } },
                { kind: 'barXAxis', props: {} },
                { kind: 'yAxis', props: { domain: [0, 80] } },
                { kind: 'yAxis', props: { yAxisId: 'right', domain: [0, 100] } },
                {
                  kind: 'referenceArea',
                  props: { y1: 50, y2: 50, yAxisId: 'right', stroke: '#16a34a' },
                },
              ],
            },
          }),
          ComposedChart(h, {
            key: 'composed',
            onEmit: { FocusChanged: Message.Focused, PhaseChanged: Message.Phased },
            props: {
              id: 'composed',
              ariaLabel: 'Revenue and profit',
              status: loading ? 'loading' : 'ready',
              animationDuration: 100,
              width: 640,
              height: 320,
              data: [
                { date: 1704067200000, revenue: value, profit: 5 },
                {
                  date: '2024-01-02T00:00:00Z',
                  revenue: 50,
                  profit: 15,
                  category: 'Week two',
                  detail: 'Preliminary',
                },
              ],
              layers: [
                {
                  kind: 'tooltip',
                  props: {
                    titleDataKey: 'category',
                    rows: [
                      { dataKey: 'revenue' },
                      { dataKey: 'profit' },
                      { labelDataKey: 'detail' },
                      { dataKey: 'missing', hideIfMissing: true },
                    ],
                  },
                },
                {
                  kind: 'gradient',
                  props: {
                    id: 'revenue-fill',
                    type: 'linear',
                    stops: [
                      { offset: 0, color: '#6366f1' },
                      { offset: 1, color: '#a5b4fc' },
                    ],
                  },
                },
                {
                  kind: 'seriesBar',
                  props: { dataKey: 'revenue', label: 'Revenue', fill: 'url(#revenue-fill)' },
                },
                {
                  kind: 'line',
                  props: {
                    dataKey: 'profit',
                    label: 'Margin',
                    yAxisId: 'right',
                    stroke: '#ef4444',
                  },
                },
                { kind: 'xAxis', props: {} },
                { kind: 'yAxis', props: { unit: 'currency', domain: [0, 80] } },
                { kind: 'yAxis', props: { yAxisId: 'right', unit: 'percent', domain: [0, 100] } },
                {
                  kind: 'referenceArea',
                  props: { y1: 10, y2: 20, yAxisId: 'right', stroke: '#16a34a', fadeEdges: false },
                },
              ],
            },
          }),
        ),
    ),
})
