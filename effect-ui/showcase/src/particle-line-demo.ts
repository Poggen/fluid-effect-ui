/* @license Derived from Bklit UI 76299da. MIT. See charts NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  PARTICLE_LINE_GOLD,
  ParticleLineChart,
  type ParticleLineEffect,
  type ParticleLineSeries,
} from '@effect-ui-visuals/charts/particle-line'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const tones = {
  assemble: [
    { colors: PARTICLE_LINE_GOLD, stroke: '#ffd45e' },
    { colors: ['#7d8594', '#b4bcc9', '#8d95a3', '#d5dbe4'], stroke: '#b4bcc9' },
  ],
  comet: [
    { colors: ['#2b7fff', '#5cc8ff', '#3aa0ff', '#c8f0ff'], stroke: '#5cc8ff' },
    { colors: ['#7c4dff', '#b39dff', '#9575ff', '#e3d9ff'], stroke: '#b39dff' },
  ],
  stardust: [
    { colors: ['#ff3d7f', '#ff8fb8', '#ff5c9a', '#ffd6e6'], stroke: '#ff8fb8' },
    { colors: ['#13b5a6', '#6fe3d3', '#2fc9b8', '#c9fff6'], stroke: '#6fe3d3' },
  ],
} as const

const data = Array.from({ length: 28 }, (_, index) => {
  const visitors = Math.round(
    1400 +
      index * 38 +
      Math.sin((index / 7) * Math.PI * 2) * 180 +
      Math.sin(index * 2.3) * 90 +
      Math.cos(index * 1.1) * 60,
  )
  return {
    date: Date.UTC(2026, 0, 5 + index),
    visitors,
    previous: Math.round(visitors * 0.78 + Math.cos(index * 0.9) * 110),
  }
})

const Message = UiSchema.TaggedEnum({ Replayed: {} })
const labels = {
  assemble: 'Particle Assemble',
  comet: 'Particle Comet',
  stardust: 'Particle Stardust',
}

export const ParticleLineDemo = Html.component({
  name: 'Showcase.ParticleLineDemo',
  props: Schema.Struct({ variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Natural,
  message: Message,
}).make({
  init: () => 0,
  update: { Replayed: ($) => $.set($.model + 1) },
  view: (h, replay) => {
    const effect: ParticleLineEffect =
      h.props.variant === 'comet' || h.props.variant === 'stardust' ? h.props.variant : 'assemble'
    const [primary, secondary] = tones[effect]
    const particles: readonly ParticleLineSeries[] = [
      {
        dataKey: 'previous',
        label: 'Previous',
        density: 3,
        spread: 110,
        strokeWidth: 1.5,
        effect,
        ...secondary,
      },
      { dataKey: 'visitors', label: 'Visitors', effect, ...primary },
    ]
    return h.div.class('mx-auto w-full min-w-0 max-w-[684px] space-y-3 px-5 py-4 sm:px-4').children(
      Button(h, {
        variant: 'secondary',
        buttonSize: 'compact',
        children: ['Replay'],
        onPress: Message.Replayed(),
      }),
      ParticleLineChart(h, {
        key: 'chart',
        props: {
          chart: {
            id: `particle-demo-${effect}`,
            ariaLabel: labels[effect],
            kind: 'line',
            data,
            responsive: true,
            aspectRatio: 2,
            xAxis: {},
            tooltip: {},
          },
          particles,
          replay,
        },
      }),
    )
  },
})
