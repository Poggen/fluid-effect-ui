import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { HeatmapChart } from './heatmap'
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Hovered: { index: Schema.NullOr(Schema.Int) },
})
export const HeatmapBrowserApp = Html.component({
  name: 'HeatmapBrowserApp',
  model: Schema.Struct({
    value: Schema.Finite,
    visible: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
  }),
  message: Message,
}).make({
  init: () => ({ value: 1, visible: true, index: null }),
  update: {
    Update: ($) => $.evolve({ value: (v) => (v === 1 ? 4 : 1) }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
    Hovered: ($, { index }) => $.evolve({ index: () => index }),
  },
  view: (h, { value, visible, index }) =>
    h.main.children(
      h.button.id('update').on('click', Message.Update()).children('Update'),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.output.id('observed').children(String(index)),
      visible &&
        HeatmapChart(h, {
          key: 'calendar',
          props: {
            id: 'calendar',
            currentDate: new Date(2026, 10, 27).getTime(),
            ariaLabel: 'Observed activity',
            ariaDescription: 'Blank dates are unobserved',
            animationDuration: 280,
            data: Array.from({ length: 8 }, (_, column) => ({
              bin: column,
              bins: Array.from({ length: 7 }, (_, row) => ({
                bin: row,
                date: new Date(2026, 9, 4 + column * 7 + row).getTime(),
                count: row === 0 ? value : row % 5,
                observed: row !== 6,
                tooltipLabel: row === 6 ? 'Unavailable' : `${value * 17} requests`,
              })),
            })),
            xAxis: true,
            yAxis: {},
            tooltip: {},
          },
          onEmit: { HoverChanged: Message.Hovered },
        }),
    ),
})
