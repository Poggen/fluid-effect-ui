import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { CandlestickChart } from './candlestick'
const Message = UiSchema.TaggedEnum({ Update: {}, Toggle: {} })
export const CandlestickBrowserApp = Html.component({
  name: 'CandlestickBrowserApp',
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
        CandlestickChart(h, {
          key: 'price',
          props: {
            id: 'price',
            ariaLabel: 'Daily prices',
            width: 640,
            height: 300,
            data: [
              { date: 1704067200000, open: 10, high: 22, low: 8, close: value },
              { date: 1704153600000, open: 20, high: 23, low: 12, close: 14 },
              { date: 1704240000000, open: 14, high: 20, low: 11, close: 18 },
            ],
          },
        }),
    ),
})
