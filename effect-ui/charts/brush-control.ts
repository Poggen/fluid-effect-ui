// Source Bklit numeric-millisecond adapter for native TanStack brushX.
import { Schema } from 'effect'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import type { ChartControl } from '@tanstack/charts'
import { brushX } from '@tanstack/charts/interaction/brush'
import type { BrushRange as Range } from './brush-props'

export const brushControl: (
  range: Range,
  observe: (range: Range, kind: 'preview' | 'commit' | 'cancel') => void,
) => ChartControl<Date, number> = function brushControl(
  range: Range,
  observe: (range: Range, kind: 'preview' | 'commit' | 'cancel') => void,
) {
  const control = brushX<number>({
    range: {
      value: range,
      onChange: (value, context) => {
        observe(value, context.reason.type)
      },
    },
    keyboard: false,
    handleSize: 8,
    handleStyle: { fill: 'transparent', fillOpacity: 0 },
    selectionStyle: {
      fill: 'transparent',
      fillOpacity: 0.12,
      stroke: 'var(--chart-brush-border)',
    },
  })

  return {
    id: control.id,
    resolve: (context) => {
      const { x } = context.scales
      const start = Number(x?.domain[0])
      const end = Number(x?.domain.at(-1))

      if (x === undefined || !Number.isFinite(start) || !Number.isFinite(end)) {
        throw new TypeError('Brush requires a finite time domain')
      }

      const scale = scaleLinear()
        .domain([start, end])
        .range([context.chart.x, context.chart.x + context.chart.width])

      return control.resolve({
        ...context,
        scales: {
          ...context.scales,
          x: {
            id: x.id,
            type: 'linear',
            domain: [start, end],
            map: (value) => {
              if (!Schema.is(Schema.Finite)(value)) {
                throw new TypeError('Brush local values must be numeric milliseconds')
              }

              const position = scale(value)
              if (position === undefined) throw new TypeError('Brush cannot map this time')
              return position
            },
            invert: (position) => scale.invert(position),
            ticks: [],
            bandwidth: 0,
          },
        },
      })
    },
  }
}
