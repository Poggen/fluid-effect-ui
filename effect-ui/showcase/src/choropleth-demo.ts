import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ChoroplethChart, ChoroplethData } from '@effect-ui-visuals/charts/choropleth'
import '@effect-ui-visuals/charts/renderer.css'
import { Schema } from 'effect'
import world from './assets/world.json' with { type: 'json' }

const data = Schema.decodeUnknownSync(ChoroplethData)(world)
const Message = UiSchema.TaggedEnum({ Reset: {}, Zoomed: { scale: Schema.Finite } })

export const ChoroplethDemo = Html.component({
  name: 'Showcase.ChoroplethDemo',
  model: Schema.Struct({ revision: Schema.Int, scale: Schema.Finite }),
  message: Message,
}).make({
  init: () => ({ revision: 0, scale: 1 }),
  update: {
    Reset: ($) => $.evolve({ revision: (value) => value + 1 }),
    Zoomed: ($, { scale }) => $.evolve({ scale }),
  },
  view: (h, { revision, scale }) =>
    h.div.class('grid w-full gap-2').children(
      h.div
        .class('flex items-center justify-between gap-2')
        .children(
          h.output
            .class('text-sm text-muted-foreground')
            .children(`Map zoom ${Math.round(scale * 100)}%`),
          h.button
            .attr('type', 'button')
            .class('rounded-sm border border-border px-2 py-1 text-sm')
            .on('click', Message.Reset())
            .children('Reset zoom'),
        ),
      ChoroplethChart(h, {
        key: 'world',
        props: {
          id: 'world',
          data,
          aspectRatio: '16 / 9',
          ariaLabel: 'World map',
          zoomEnabled: true,
          feature: { fill: 'var(--chart-scale-03)' },
          tooltip: {},
          ...(revision === 0
            ? {}
            : { transform: { scale: 1, x: 0, y: 0 }, transformRevision: revision }),
        },
        onEmit: {
          TransformChanged: ({ scale }) => Message.Zoomed({ scale }),
          HoverChanged: () => undefined,
        },
      }),
    ),
})
