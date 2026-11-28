import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { ScatterChart } from './scatter'
const Message = UiSchema.TaggedEnum({ Update: {}, Toggle: {} })
export const ScatterBrowserApp = Html.component({
  name: 'ScatterBrowserApp',
  model: Schema.Struct({ value: Schema.Number, visible: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ value: 12, visible: true }),
  update: {
    Update: ($) => $.evolve({ value: () => 18 }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
  },
  view: (h, { value, visible }) =>
    h.main.children(
      h.button.on('click', Message.Update()).children('Update'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      visible &&
        ScatterChart(h, {
          key: 'samples',
          props: {
            id: 'samples',
            ariaLabel: 'Daily samples',
            width: 640,
            height: 300,
            series: [
              { dataKey: 'first', label: 'First', yGradient: true, outlineWidth: 1 },
              { dataKey: 'second', label: 'Second', fill: '#6366f1', stroke: '#111827', radius: 4 },
            ],
            data: [
              { date: 1704067200000, first: value, second: 20 },
              { date: 1704153600000, first: 20, second: 12 },
              { date: 1704240000000, first: 16, second: 8 },
            ],
          },
        }),
    ),
})
