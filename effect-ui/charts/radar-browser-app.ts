import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { RadarChart, RadarArea, RadarGrid, RadarAxis, RadarLabels } from './radar'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Hovered: { index: Schema.NullOr(Schema.Int) },
  Controlled: {},
  Resize: {},
  Fluid: {},
})
export const RadarBrowserApp = Html.component({
  name: 'RadarBrowserApp',
  model: Schema.Struct({
    value: Schema.Number,
    visible: Schema.Boolean,
    hovered: Schema.NullOr(Schema.Int),
    controlled: Schema.Boolean,
    size: Schema.Number,
  }),
  message: Message,
}).make({
  init: () => ({ value: 70, visible: true, hovered: null, controlled: false, size: 400 }),
  update: {
    Update: ($) => $.evolve({ value: () => 90 }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
    Hovered: ($, { index }) => $.evolve({ hovered: () => index }),
    Controlled: ($) => $.evolve({ controlled: (v) => !v }),
    Resize: ($) => $.evolve({ size: () => 320 }),
    Fluid: ($) => $.evolve({ size: () => 0 }),
  },
  view: (h, { value, visible, hovered, controlled, size }) =>
    h.main.children(
      h.button.on('click', Message.Update()).children('Update'),
      h.button.on('click', Message.Toggle()).children('Toggle'),
      h.button.on('click', Message.Controlled()).children('Control hover'),
      h.button.on('click', Message.Resize()).children('Resize'),
      h.button.on('click', Message.Fluid()).children('Fluid'),
      h.output.attr('data-hovered', '').children(String(hovered)),
      visible &&
        RadarChart(h, {
          key: 'skills',
          props: {
            id: 'skills',
            ariaLabel: 'Team skills',
            size,
            ...(controlled ? { hoveredIndex: 1 } : {}),
            data: [
              {
                label: 'First',
                color: '#10b981',
                values: { speed: value, quality: 45, scope: 80, safety: 60 },
              },
              {
                label: 'Second',
                color: '#6366f1',
                values: { speed: 30, quality: 80, scope: 55, safety: 75 },
              },
            ],
            metrics: [
              { key: 'speed', label: 'Speed' },
              { key: 'quality', label: 'Quality' },
              { key: 'scope', label: 'Scope' },
              { key: 'safety', label: 'Safety' },
            ],
            children: [
              RadarGrid(),
              RadarAxis(),
              RadarLabels({ interactive: true }),
              RadarArea({ index: 0 }),
              RadarArea({ index: 1 }),
            ],
          },
          onEmit: { HoverChanged: ({ index }) => Message.Hovered({ index }) },
        }),
    ),
})
