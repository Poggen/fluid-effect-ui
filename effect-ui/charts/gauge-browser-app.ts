import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Gauge } from './gauge'
const Message = UiSchema.TaggedEnum({ Update: {}, Toggle: {} })
export const GaugeBrowserApp = Html.component({
  name: 'GaugeBrowserApp',
  model: Schema.Struct({ value: Schema.Number, visible: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ value: 50, visible: true }),
  update: {
    Update: ($) => $.evolve({ value: (value) => (value === 50 ? 75 : 50) }),
    Toggle: ($) => $.evolve({ visible: (visible) => !visible }),
  },
  view: (h, { value, visible }) =>
    h.main.children(
      h.button.on('click', Message.Update()).children('Update'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      visible &&
        h.div.attr('id', 'gauges').children(
          Gauge(h, {
            key: 'arc',
            props: {
              id: 'arc',
              value,
              centerValue: value * 10,
              width: 320,
              height: 244,
              notchCornerRadius: 3,
              useGradient: true,
            },
          }),
          Gauge(h, {
            key: 'linear',
            props: {
              id: 'linear',
              orientation: 'linear',
              value,
              centerValue: value,
              suffix: '%',
              totalNotches: 20,
              labelPlacement: 'left',
              labelAlign: 'center',
            },
          }),
        ),
    ),
})
