import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Gauge } from './gauge'
import { ChartStatFlow } from './stat-flow'
const Message = UiSchema.TaggedEnum({ Update: {}, Toggle: {}, Rename: {}, Zero: {} })
export const GaugeBrowserApp = Html.component({
  name: 'GaugeBrowserApp',
  model: Schema.Struct({
    value: Schema.Number,
    visible: Schema.Boolean,
    renamed: Schema.Boolean,
    zero: Schema.Number,
  }),
  message: Message,
}).make({
  init: () => ({ value: 50, visible: true, renamed: false, zero: 0 }),
  update: {
    Update: ($) => $.evolve({ value: (value) => (value === 50 ? 75 : 50) }),
    Toggle: ($) => $.evolve({ visible: (visible) => !visible }),
    Rename: ($) => $.evolve({ renamed: (renamed) => !renamed }),
    Zero: ($) => $.evolve({ zero: (zero) => zero + 1 }),
  },
  view: (h, { value, visible, renamed, zero }) =>
    h.main.children(
      h.button.on('click', Message.Update()).children('Update'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      h.button.on('click', Message.Rename()).children('Rename'),
      h.button.on('click', Message.Zero()).children('Signed zero'),
      visible &&
        h.div.attr('id', 'gauges').children(
          ChartStatFlow(h, {
            key: 'stat',
            props: {
              value: value / 10,
              label: renamed ? 'Rate' : 'Requests',
              prefix: '+',
              suffix: '/s',
              formatOptions: renamed
                ? { maximumFractionDigits: 2, minimumFractionDigits: 2 }
                : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
            },
          }),
          ChartStatFlow(h, {
            key: 'zero',
            // SDK component prop equality needs a second change to admit 0 versus -0.
            props: { value: zero % 2 === 0 ? 0 : -0, label: `Zero ${zero}` },
          }),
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
