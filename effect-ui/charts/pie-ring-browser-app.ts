import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { PieChart, RingChart } from './pie-ring'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Hovered: { index: Schema.NullOr(Schema.Int) },
})
export const PolarBrowserApp = Html.component({
  name: 'PolarBrowserApp',
  model: Schema.Struct({
    value: Schema.Finite,
    visible: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
  }),
  message: Message,
}).make({
  init: () => ({ value: 40, visible: true, index: null }),
  update: {
    Update: ($) => $.evolve({ value: (value) => (value === 40 ? 70 : 40) }),
    Toggle: ($) => $.evolve({ visible: (visible) => !visible }),
    Hovered: ($, { index }) => $.evolve({ index: () => index }),
  },
  view: (h, { value, visible, index }) => {
    const data = [
      { label: 'Alpha', value, color: '#f87171' },
      { label: 'Beta', value: 100 - value, color: '#60a5fa' },
    ]
    return h.main.children(
      h.button.id('update').on('click', Message.Update()).children('Update'),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.output.id('observed').children(String(index)),
      visible &&
        h.div.id('charts').children(
          PieChart(h, {
            key: 'pie',
            props: {
              id: 'pie',
              data: [
                { label: 'Alpha', value, fill: 'url(#gradient)' },
                data[1] ?? { label: 'Beta', value: 60 },
              ],
              size: 320,
              innerRadius: 60,
              centers: [{ defaultLabel: 'Pie total' }],
              slices: [{ index: 0, hoverEffect: 'grow' }],
              resources: [
                {
                  id: 'gradient',
                  stops: [
                    { offset: '0%', color: '#f87171' },
                    { offset: '100%', color: '#fb923c' },
                  ],
                },
              ],
              ariaLabel: 'Revenue share',
            },
            onEmit: { HoverChanged: Message.Hovered },
          }),
          RingChart(h, {
            key: 'ring',
            props: {
              id: 'ring',
              data: data.map((row) => ({ ...row, maxValue: 100 })),
              size: 320,
              centers: [{ defaultLabel: 'Ring total' }],
              ariaLabel: 'Targets',
            },
            onEmit: { HoverChanged: Message.Hovered },
          }),
        ),
    )
  },
})
