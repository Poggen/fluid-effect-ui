import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Slider } from '@effect-ui-visuals/fluid/slider'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Changed: { index: Schema.Number, value: Schema.Array(Schema.Finite) },
})
export const SliderDemos = Html.component({
  name: 'Showcase.SliderDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Array(Schema.Array(Schema.Finite)),
  message: Message,
}).make({
  init: () => [
    [25],
    [25, 75],
    [50],
    [50],
    [75],
    [2],
    [50],
    [2],
    [40],
    [60],
    [50],
    [0.7],
    [35],
    [60],
  ],
  update: {
    Changed: ($, { index, value }) =>
      $.set($.model.map((previous, i) => (i === index ? value : previous))),
  },
  view: (h, values) => {
    const variant = h.props.variant ?? 'compact'
    const changed = (index: number) => (value: number | ReadonlyArray<number>) =>
      Message.Changed({ index, value: typeof value === 'number' ? [value] : value })
    const common = { shape: h.props.appearance.shape }
    const slider = (
      index: number,
      options: Omit<
        Parameters<typeof Slider>[1],
        'key' | 'value' | 'onMoved' | 'onCommitted' | 'shape'
      >,
    ) =>
      Slider(h, {
        ...common,
        ...options,
        key: `slider-${variant}-${index}`,
        value: index === 1 ? (values[index] ?? [25, 75]) : (values[index]?.[0] ?? 0),
        onMoved: changed(index),
      })
    const uniformSteps = (index: number, step: number) =>
      slider(index, {
        label: `Steps of ${step}`,
        step,
        showSteps: true,
        valueLabel: '',
        valuePosition: 'left',
      })
    if (variant === 'gallery') {
      return h.div.class('mx-auto flex w-full max-w-[280px] flex-col gap-8').children(
        h.div
          .class('flex w-full flex-col gap-1.5')
          .children(
            h.div
              .class('flex items-center justify-between text-site-body text-muted-foreground')
              .children(
                'Opacity',
                h.span.class('tabular-nums').children(String(values[12]?.[0] ?? 35)),
              ),
            slider(12, { label: 'Opacity', showValue: false, valuePosition: 'left' }),
          ),
        slider(13, {
          label: 'Volume',
          variant: 'scrubber',
          min: 0,
          max: 100,
          formatValue: (value) => `${value}%`,
        }),
      )
    }
    return h.div
      .class('grid w-72 max-w-full ' + (variant === 'value-display' ? 'gap-6' : ''))
      .children(
        variant === 'non-uniform-steps'
          ? slider(11, {
              label: 'Rating',
              steps: [0.1, 0.5, 0.7, 1.1, 1.3],
              showSteps: true,
              valuePosition: 'left',
              formatValue: (value) => `${value} A`,
            })
          : variant === 'scrubber'
            ? slider(6, {
                label: 'Volume',
                variant: 'scrubber',
                formatValue: (value) => `${value}%`,
              })
            : variant === 'value-display'
              ? [
                  slider(8, {
                    label: 'Volume left',
                    valueLabel: 'Volume',
                    variant: 'compact',
                    valuePosition: 'left',
                  }),
                  slider(9, {
                    label: 'Volume right',
                    valueLabel: 'Volume',
                    variant: 'compact',
                    valuePosition: 'right',
                  }),
                  h.div.class('pt-4').children(
                    slider(10, {
                      label: 'Tooltip value',
                      valueLabel: '',
                      variant: 'compact',
                      valuePosition: 'tooltip',
                    }),
                  ),
                ]
              : variant === 'range'
                ? slider(1, {
                    label: 'Range',
                    valueLabel: '',
                    valuePosition: 'left',
                    variant: 'compact',
                    thumbLabels: ['Minimum', 'Maximum'],
                  })
                : variant === 'steps'
                  ? [uniformSteps(2, 25), uniformSteps(3, 10)]
                  : variant === 'format'
                    ? slider(4, {
                        label: 'Opacity',
                        valuePosition: 'left',
                        variant: 'compact',
                        showValue: true,
                        formatValue: (value) => `${value}%`,
                      })
                    : variant === 'disabled'
                      ? slider(2, {
                          label: 'Disabled slider',
                          valueLabel: '',
                          valuePosition: 'left',
                          variant: 'compact',
                          disabled: true,
                        })
                      : variant === 'default'
                        ? slider(5, {
                            label: 'Roundness',
                            min: 0,
                            max: 4,
                            variant: 'pips',
                            showValue: true,
                          })
                        : variant === 'default-format'
                          ? slider(7, {
                              label: 'Quality',
                              min: 0,
                              max: 4,
                              variant: 'pips',
                              showValue: true,
                              formatValue: (value) =>
                                ['Off', 'Low', 'Medium', 'High', 'Ultra'][value] ?? String(value),
                            })
                          : variant === 'default-disabled'
                            ? slider(5, {
                                label: 'Roundness',
                                min: 0,
                                max: 4,
                                variant: 'pips',
                                disabled: true,
                              })
                            : slider(0, {
                                label: 'Value',
                                valueLabel: '',
                                valuePosition: 'left',
                                variant: 'compact',
                              }),
      )
  },
})
