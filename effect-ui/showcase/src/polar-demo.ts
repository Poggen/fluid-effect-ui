import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { PieChart, RingChart } from '@effect-ui-visuals/charts/pie-ring'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import { pieDocsData, ringDocsData } from './chart-docs-data'

const Message = UiSchema.TaggedEnum({ Updated: {} })

export const PolarDemo = Html.component({
  name: 'Showcase.PolarDemo',
  props: Schema.Struct({ kind: Schema.Literals(['pie', 'ring']) }),
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { Updated: ($) => $.set(!$.model) },
  view: (h, updated) => {
    const kind = h.props.kind
    return h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
      Button(h, {
        variant: 'secondary',
        buttonSize: 'compact',
        children: ['Update data'],
        onPress: Message.Updated(),
      }),
      h.div.class('flex w-full justify-center').children(
        kind === 'pie'
          ? PieChart(h, {
              key: 'sales',
              props: {
                id: 'sales',
                size: 280,
                data: updated
                  ? pieDocsData.map((point, index) =>
                      index === 0 ? { ...point, value: 4720 } : point,
                    )
                  : pieDocsData,
                slices: pieDocsData.map((_, index) => ({ index })),
                ariaLabel: 'Sales by category',
              },
            })
          : RingChart(h, {
              key: 'sessions',
              props: {
                id: 'sessions',
                size: 320,
                data: updated
                  ? ringDocsData.map((point, index) =>
                      index === 0 ? { ...point, value: 4520 } : point,
                    )
                  : ringDocsData,
                rings: ringDocsData.map((_, index) => ({ index })),
                centers: [{ defaultLabel: 'Total Sessions' }],
                ariaLabel: 'Sessions by source',
              },
            }),
      ),
    )
  },
})
