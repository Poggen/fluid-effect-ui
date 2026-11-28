import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { ChartBrush } from './brush'
import { BrushFact, BrushRange } from './brush-props'
import { TimeSeriesChart } from './time-series'
const Message = UiSchema.TaggedEnum({ Select: BrushFact.fields, Toggle: {} })
const data = Array.from({ length: 15 }, (_, i) => ({
  date: 1735689600000 + i * 86400000,
  value: 35 + Math.sin(i / 2) * 8,
}))
export const BrushBrowserApp = Html.component({
  name: 'BrushBrowserApp',
  model: Schema.Struct({ visible: Schema.Boolean, selection: Schema.NullOr(BrushRange) }),
  message: Message,
}).make({
  init: () => ({ visible: true, selection: null }),
  update: {
    Select: ($, { range }) => $.evolve({ selection: range }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
  },
  view: (h, m) =>
    h.main.children(
      h.button.on('click', Message.Toggle()).children('Toggle'),
      h.output
        .attr('id', 'selection')
        .children(m.selection === null ? 'All' : `${m.selection.start},${m.selection.end}`),
      m.visible &&
        h.div.children(
          TimeSeriesChart(h, {
            key: 'main',
            props: {
              id: 'main',
              ariaLabel: 'Selected samples',
              data,
              kind: 'line',
              width: 640,
              height: 240,
              ...(m.selection === null ? {} : { xDomain: [m.selection.start, m.selection.end] }),
            },
          }),
          ChartBrush(h, {
            key: 'brush',
            props: {
              id: 'brush',
              ariaLabel: 'Sample window',
              data,
              dataKey: 'value',
              selection: m.selection,
              width: 640,
              height: 90,
            },
            onEmit: { SelectionObserved: (fact) => Message.Select(fact) },
          }),
        ),
    ),
})
