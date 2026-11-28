/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { Slider as NativeSlider } from '@effect/ui-kit'
import type { Html } from '@effect/ui/html'
import { shapeMap, type ShapeVariant } from './lib/shape.js'
import { cn } from './lib/utils.js'
export { Slider as SliderHeadless } from '@effect/ui-kit'
export type SliderValue = number | ReadonlyArray<number>
export interface SliderProps<Msg> {
  readonly key: string
  readonly value: SliderValue
  readonly label: string
  readonly onMoved: (value: SliderValue) => NoInfer<Msg>
  readonly onCommitted?: (value: SliderValue) => NoInfer<Msg>
  readonly min?: number
  readonly max?: number
  readonly step?: number
  readonly largeStep?: number
  readonly minStepsBetweenValues?: number
  readonly thumbCollisionBehavior?: 'push' | 'swap' | 'none'
  readonly disabled?: boolean
  readonly name?: string
  readonly thumbLabels?: ReadonlyArray<string>
  readonly variant?: 'compact' | 'comfortable' | 'pips'
  readonly shape?: ShapeVariant
  readonly showValue?: boolean
  readonly formatValue?: (value: number) => string
  readonly reducedMotion?: 'user' | 'always' | 'never'
  readonly className?: string
}
/** Native kit owns pointer capture, keyboard, focus and its scoped drag stream. */
export function Slider<Msg>(h: Html.H<Msg>, props: SliderProps<Msg>) {
  const compact = props.variant === 'compact'
  const values = typeof props.value === 'number' ? [props.value] : props.value
  const shape = shapeMap[props.shape ?? 'rounded']
  const format = props.formatValue ?? String
  const min = props.min ?? 0
  const max = props.max ?? 100
  const step = props.step ?? 1
  const count = Math.floor((max - min) / step) + 1
  return NativeSlider(h, {
    key: props.key,
    props: {
      value: props.value,
      min,
      max,
      step,
      largeStep: props.largeStep,
      minStepsBetweenValues: props.minStepsBetweenValues,
      thumbCollisionBehavior: props.thumbCollisionBehavior ?? 'none',
      disabled: props.disabled,
    },
    onEmit: {
      Moved: ({ value }) => props.onMoved(value),
      Committed: ({ value }) => props.onCommitted?.(value),
    },
    view: (slider) =>
      slider
        .root(h.div)
        .attrs({
          'aria-label': props.label,
          'data-slot': 'fluid-slider',
          'data-slider-engine': compact ? 'compact' : 'comfortable',
          'data-reduced-motion': props.reducedMotion ?? 'user',
        })
        .class(cn('relative w-full select-none', props.disabled && 'opacity-50', props.className))
        .children(
          slider
            .control(h.div)
            .class(
              cn(
                'fluid-slider-control relative w-full touch-none cursor-ew-resize',
                compact
                  ? 'h-9 px-[10px]'
                  : cn('h-8 px-[11px] border border-border overflow-hidden', shape.bg),
              ),
            )
            .children(
              slider
                .track(h.div)
                .class(
                  cn(
                    'absolute',
                    compact ? 'left-[10px] right-[10px] top-[9px] h-[18px]' : 'inset-x-3 inset-y-0',
                  ),
                )
                .children(
                  compact &&
                    h.div.class(
                      cn(
                        'absolute -inset-x-2 inset-y-0 border border-border',
                        props.shape === 'sharp' ? 'rounded-none' : 'rounded-full',
                      ),
                    ),
                  slider
                    .indicator(h.div)
                    .class(
                      cn(
                        'fluid-slider-fill absolute inset-y-0 pointer-events-none',
                        compact ? 'bg-selected/50 dark:bg-accent/40' : 'bg-active',
                      ),
                    ),
                  props.variant === 'pips' && count > 0 && count <= 101
                    ? Array.from({ length: count }, (_, index) =>
                        h.span
                          .attr('aria-hidden', 'true')
                          .class(
                            'absolute top-1/2 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground opacity-30',
                          )
                          .style({ left: `${count === 1 ? 0 : (index / (count - 1)) * 100}%` }),
                      )
                    : undefined,
                  values.map((_, index) =>
                    slider.thumb({
                      index,
                      element: h.span
                        .attrs({ 'data-slider-thumb': String(index) })
                        .class(
                          cn(
                            'fluid-slider-thumb absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2',
                            compact
                              ? cn(
                                  'size-4 bg-white shadow-sm',
                                  props.shape === 'sharp' ? 'rounded-none' : 'rounded-full',
                                )
                              : 'h-4 w-[2px] bg-foreground/30',
                          ),
                        ),
                      input: h.input.attrs({
                        name: props.name,
                        'aria-label':
                          props.thumbLabels?.[index] ??
                          (values.length === 1 ? props.label : `${props.label} ${index + 1}`),
                      }),
                    }),
                  ),
                ),
              !compact &&
                h.div
                  .attr('aria-hidden', 'true')
                  .class(
                    'pointer-events-none absolute inset-0 flex items-center gap-3 px-4 text-[length:var(--fs-body,13px)] text-muted-foreground',
                  )
                  .children(
                    h.span.children(props.label),
                    h.span.class('flex-1'),
                    props.showValue !== false &&
                      h.span.class('tabular-nums').children(values.map(format).join(' – ')),
                  ),
            ),
          compact &&
            props.showValue !== false &&
            slider
              .value(h.output)
              .class('text-[length:var(--fs-body,13px)] tabular-nums text-muted-foreground')
              .children(values.map(format).join(' – ')),
        ),
  })
}
