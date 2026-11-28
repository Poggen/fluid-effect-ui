import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { PieChart, RingChart } from '@effect-ui-visuals/charts/pie-ring'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const Message = UiSchema.TaggedEnum({ Updated: {} })

export const PolarDemo = Html.component({
  name: 'Showcase.PolarDemo',
  props: Schema.Struct({ kind: Schema.Literals(['pie', 'ring']) }),
  model: Schema.Struct({ value: Schema.Number }),
  message: Message,
}).make({
  init: () => ({ value: 40 }),
  update: { Updated: ($) => $.evolve({ value: (value) => (value === 40 ? 55 : 40) }) },
  view: (h, { value }) => {
    const data = [
      { label: 'Product', value, color: 'var(--chart-1)' },
      { label: 'Engineering', value: 30, color: 'var(--chart-2)' },
      { label: 'Operations', value: 100 - value - 30, color: 'var(--chart-3)' },
    ]
    return h.div.class('space-y-5').children(
      Button(h, { shape: 'sharp', children: ['Update data'], onPress: Message.Updated() }),
      h.props.kind === 'pie'
        ? PieChart(h, {
            key: 'budget',
            props: {
              id: 'budget',
              size: 280,
              data,
              innerRadius: 54,
              padAngle: 0.02,
              centers: [{ defaultLabel: 'Budget', suffix: '%' }],
              ariaLabel: 'Budget by department',
            },
          })
        : RingChart(h, {
            key: 'progress',
            props: {
              id: 'progress',
              size: 280,
              data: data.map((row) => ({ ...row, maxValue: 100 })),
              centers: [{ defaultLabel: 'Progress' }],
              ariaLabel: 'Progress by department',
            },
          }),
    )
  },
})
