import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { SankeyChart } from './sankey'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Hovered: {
    kind: Schema.Literals(['node', 'link', 'none']),
    index: Schema.NullOr(Schema.Int),
  },
})
export const SankeyBrowserApp = Html.component({
  name: 'SankeyBrowserApp',
  model: Schema.Struct({
    value: Schema.Finite,
    visible: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
  }),
  message: Message,
}).make({
  init: () => ({ value: 20, visible: true, index: null }),
  update: {
    Update: ($) => $.evolve({ value: (v) => (v === 20 ? 35 : 20) }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
    Hovered: ($, { index }) => $.evolve({ index: () => index }),
  },
  view: (h, { value, visible, index }) =>
    h.main.children(
      h.button.id('update').on('click', Message.Update()).children('Update'),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.output.id('observed').children(String(index)),
      visible &&
        SankeyChart(h, {
          key: 'flow',
          props: {
            id: 'flow',
            ariaLabel: 'Journey users',
            ariaDescription: 'Source to outcome flows',
            animationDuration: 280,
            margin: { left: 130, right: 130 },
            data: {
              nodes: [
                { name: 'Start', color: '#f87171' },
                { name: 'Finish', color: '#60a5fa' },
                { name: 'Exit', color: '#c084fc' },
              ],
              links: [
                { source: 0, target: 1, value, label: 'Started and finished' },
                {
                  source: 0,
                  target: 2,
                  value: 10,
                  label: 'Started and exited',
                },
              ],
            },
            link: { useGradient: false },
            valueFormat: { suffix: ' users' },
            tooltip: {},
          },
          onEmit: { HoverChanged: Message.Hovered },
        }),
    ),
})
