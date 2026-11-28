import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { SunburstChart } from './sunburst'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Control: {},
  Hovered: { index: Schema.NullOr(Schema.Int) },
  Focused: { id: Schema.String },
})
export const SunburstBrowserApp = Html.component({
  name: 'SunburstBrowserApp',
  model: Schema.Struct({
    value: Schema.Finite,
    visible: Schema.Boolean,
    controlled: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
    focus: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({ value: 20, visible: true, controlled: false, index: null, focus: 'Root' }),
  update: {
    Update: ($) => $.evolve({ value: (v) => (v === 20 ? 35 : 20) }),
    Control: ($) => $.evolve({ controlled: (value) => !value }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
    Hovered: ($, { index }) => $.evolve({ index: () => index }),
    Focused: ($, { id }) => $.evolve({ focus: () => id }),
  },
  view: (h, { value, visible, controlled, index, focus }) =>
    h.main.children(
      h.button.id('update').on('click', Message.Update()).children('Update'),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.button.id('control').on('click', Message.Control()).children('Control'),
      h.output.id('observed').children(String(index)),
      h.output.id('focused').children(focus),
      SunburstChart(h, {
        key: 'showcase',
        props: {
          id: 'showcase',
          size: 260,
          breadcrumb: false,
          labels: {},
          data: {
            name: 'Studio',
            children: [
              {
                name: 'Product',
                children: [
                  { name: 'Web', value: 28 },
                  { name: 'Mobile', value: 22 },
                ],
              },
              {
                name: 'Design',
                children: [
                  { name: 'Brand', value: 18 },
                  { name: 'Systems', value: 20 },
                ],
              },
              { name: 'Research', children: [{ name: 'Discovery', value: 12 }] },
            ],
          },
        },
      }),
      visible &&
        SunburstChart(h, {
          key: 'hierarchy',
          props: {
            id: 'hierarchy',
            ariaLabel: 'Revenue hierarchy',
            ...(controlled ? { focusId: focus, hoveredIndex: index } : {}),
            size: 520,
            labels: {},
            data: {
              name: 'Root',
              children: [
                {
                  name: 'Alpha',
                  children: [
                    { name: 'First', value },
                    { name: 'Second', value: 10 },
                  ],
                },
                { name: 'Beta', value: 20 },
              ],
            },
          },
          onEmit: { HoverChanged: Message.Hovered, FocusChanged: Message.Focused },
        }),
    ),
})
