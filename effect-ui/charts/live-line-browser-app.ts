import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Clock, Effect, Schema } from 'effect'
import { LiveLineChart } from './live-line'
const fixtureEpoch = Effect.runSync(Clock.currentTimeMillis)
const Message = UiSchema.TaggedEnum({ Update: {}, Toggle: {} })
const seed = (start: number) =>
  Array.from({ length: 35 }, (_, i) => ({ time: start + i, value: 35 + Math.sin(i / 3) * 8 }))
export const LiveLineBrowserApp = Html.component({
  name: 'LiveLineBrowserApp',
  model: Schema.Struct({ visible: Schema.Boolean, step: Schema.Int, start: Schema.Finite }),
  message: Message,
}).make({
  init: () => ({ visible: true, step: 0, start: Math.floor(fixtureEpoch / 1000) - 35 }),
  update: {
    Update: ($) => $.evolve({ step: (s) => s + 1 }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
  },
  view: (h, m) =>
    h.main.children(
      h.button.on('click', Message.Update()).children('Update'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      m.visible &&
        LiveLineChart(h, {
          key: 'live',
          props: {
            id: 'live',
            ariaLabel: 'Live sample values',
            width: 640,
            height: 300,
            window: 30,
            value: 42 + m.step * 3,
            tooltip: true,
            data: [
              ...seed(m.start),
              ...Array.from({ length: m.step }, (_, i) => ({
                time: m.start + 35 + i,
                value: 42 + i * 3,
              })),
            ],
          },
        }),
    ),
})
