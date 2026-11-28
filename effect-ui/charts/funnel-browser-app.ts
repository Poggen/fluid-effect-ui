import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { FunnelChart } from './funnel'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Control: {},
  Hovered: { index: Schema.NullOr(Schema.Int) },
})
export const FunnelBrowserApp = Html.component({
  name: 'FunnelBrowserApp',
  model: Schema.Struct({
    value: Schema.Finite,
    visible: Schema.Boolean,
    controlled: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
  }),
  message: Message,
}).make({
  init: () => ({ value: 100, visible: true, controlled: false, index: null }),
  update: {
    Update: ($) => $.evolve({ value: (value) => (value === 100 ? 180 : 100) }),
    Toggle: ($) => $.evolve({ visible: (visible) => !visible }),
    Control: ($) => $.evolve({ controlled: (controlled) => !controlled, index: () => 1 }),
    Hovered: ($, { index }) => $.evolve({ index: () => index }),
  },
  view: (h, { value, visible, controlled, index }) =>
    h.main.children(
      h.button.id('update').on('click', Message.Update()).children('Update'),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.button.id('control').on('click', Message.Control()).children('Control'),
      h.output.id('observed').children(String(index)),
      visible &&
        h.div.id('charts').children(
          FunnelChart(h, {
            key: 'funnel',
            props: {
              id: 'funnel',
              data: [
                {
                  label: 'Visited',
                  value,
                  displayValue: `${value} users`,
                  gradient: [
                    { offset: 0, color: '#60a5fa' },
                    { offset: 1, color: '#a78bfa' },
                  ],
                },
                { label: 'Signed in', value: 60, color: '#60a5fa' },
                { label: 'Contributed', value: 30, color: '#818cf8' },
              ],
              ...(controlled ? { hoveredIndex: index } : {}),
              ariaLabel: 'User conversion',
              ariaDescription: 'Visited, signed in and contributed',
              enterTransition: { type: 'tween', duration: 0.28 },
              staggerDelay: 0.04,
            },
            onEmit: { HoverChanged: Message.Hovered },
          }),
          FunnelChart(h, {
            key: 'vertical',
            props: {
              id: 'vertical',
              orientation: 'vertical',
              data: [
                { label: 'A', value },
                { label: 'B', value: 30 },
              ],
              edges: 'straight',
              layers: 2,
              grid: true,
              labelLayout: 'grouped',
              percentageFormat: { maximumFractionDigits: 1, style: 'percent' },
              ariaLabel: 'Vertical conversion',
            },
          }),
        ),
    ),
})
