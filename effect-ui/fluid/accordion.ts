/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { accordion } from '@ui-sdk/core/accordion'
import { createParts } from '@ui-sdk/effect/primitive'
import { DisclosureNavigation } from './disclosure-navigation.js'
import type { Html } from '@effect/ui/html'
import type { View } from '@effect/ui'
import { sizeMap, type SizeVariant } from './lib/size.js'
import { shapeMap, type ShapeVariant } from './lib/shape.js'
import { cn } from './lib/utils.js'
import { fontWeights } from './lib/font-weight.js'
import { fluidHoverClasses, ObserveFluidHover } from './fluid-hover-motion.js'

export { ObserveFluidHover } from './fluid-hover-motion.js'

export { Accordion as AccordionHeadless, AccordionItem } from '@effect/ui-kit'
const SdkAccordion = createParts(
  accordion,
  { root: 'div', item: 'div', header: 'h3', trigger: 'button', panel: 'div' },
  { yieldTo: { root: ['data-slot'], trigger: ['aria-controls'], panel: ['aria-labelledby'] } },
)

export interface AccordionEntry<Msg, R = never> {
  readonly value: string
  readonly label: string
  readonly content: View.Content<Msg, R> | string
  readonly disabled?: boolean
}
export interface AccordionProps<Msg, R = never> {
  readonly key: string
  readonly value: ReadonlyArray<string>
  readonly items: ReadonlyArray<AccordionEntry<Msg, R>>
  readonly onToggled: (value: ReadonlyArray<string>) => NoInfer<Msg>
  readonly multiple?: boolean
  readonly collapsible?: boolean
  readonly disabled?: boolean
  readonly keepMounted?: boolean
  readonly highlight?: 'item' | 'trigger'
  readonly hiddenUntilFound?: boolean
  readonly size?: SizeVariant
  readonly shape?: ShapeVariant
  readonly reducedMotion?: 'user' | 'always' | 'never'
  readonly className?: string
}
/** The caller owns open values. Stable item keys retain mounted child state. */
export function Accordion<Msg, R = never>(h: Html.H<Msg>, props: AccordionProps<Msg, R>) {
  const triggerId = (value: string) => h.id('accordion-trigger-' + props.key, value)
  const panelId = (value: string) => h.id('accordion-panel-' + props.key, value)
  const size = sizeMap[props.size ?? 'default']
  const shape = shapeMap[props.shape ?? 'rounded']
  return DisclosureNavigation<Msg, R>(h, {
    key: `${props.key}/navigation`,
    view: (navigation) =>
      SdkAccordion<Msg, R>(h, {
        key: props.key,
        props: {
          value: [...props.value],
          collapsible: props.collapsible ?? true,
          multiple: props.multiple ?? false,
          disabled: props.disabled ?? false,
          keepMounted: props.keepMounted ?? true,
          hiddenUntilFound: props.hiddenUntilFound ?? false,
        },
        onEmit: {
          ItemOpenChange: () => undefined,
          ItemOpenChangeComplete: () => undefined,
          ValueChange: ({ args: [value] }) =>
            props.collapsible === false && value.length === 0 ? undefined : props.onToggled(value),
        },
        view: (accordion) =>
          accordion
            .root(h.div)
            .attrs({
              'data-slot': 'fluid-accordion',
              'data-orientation': 'vertical',
              'data-fluid-hover-root': '',
              'data-highlight': props.highlight ?? 'item',
              'data-reduced-motion': props.reducedMotion ?? 'user',
            })
            .class(
              cn(
                'relative isolate flex w-72 max-w-full flex-col gap-0.5 select-none',
                props.className,
              ),
            )
            .onMount(ObserveFluidHover({ reducedMotion: props.reducedMotion ?? 'user' }))
            .children(
              h.div
                .attrs({ 'data-slot': 'fluid-hover-highlight', 'aria-hidden': 'true' })
                .class(cn(fluidHoverClasses, 'z-0', shape.bg)),
              props.items.map((entry, index) => {
                const itemProps = { value: entry.value, disabled: entry.disabled ?? false }
                const open = props.value.includes(entry.value)
                const panelProps = { value: entry.value }
                const controls = accordion.present('panel', panelProps)
                  ? panelId(entry.value)
                  : undefined
                return accordion
                  .item(h.div.key(entry.value), itemProps)
                  .attrs({ 'data-index': String(index), 'data-orientation': 'vertical' })
                  .class(cn('fluid-accordion-item relative', shape.item))
                  .children(
                    accordion
                      .header(h.h3, { value: entry.value })
                      .attrs({ 'data-index': String(index), 'data-orientation': 'vertical' })
                      .class('m-0')
                      .children(
                        navigation
                          .trigger(
                            accordion.trigger(h.button.id(triggerId(entry.value)), {
                              value: entry.value,
                            }),
                            {
                              value: entry.value,
                              disabled: !!props.disabled || !!entry.disabled,
                            },
                          )
                          .attrs({
                            'data-accordion-trigger': entry.value,
                            'data-index': String(index),
                            'data-orientation': 'vertical',
                            'data-panel-open': open ? '' : undefined,
                            'aria-controls': controls,
                            disabled: props.disabled || entry.disabled ? '' : undefined,
                            'data-fluid-hover-index': String(index),
                            'aria-disabled':
                              props.disabled ||
                              entry.disabled ||
                              (props.collapsible === false && open && props.value.length === 1)
                                ? 'true'
                                : undefined,
                          })
                          .class(
                            cn(
                              'group relative z-10 flex w-full items-center cursor-pointer outline-none border-0 bg-transparent text-left focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] disabled:opacity-50 disabled:cursor-default',
                              size.gap,
                              shape.item,
                              size.px,
                              size.variant === 'compact' ? 'py-1' : 'py-2',
                            ),
                          )
                          .children(
                            h.span.class(cn('inline-grid flex-1 text-left', size.text)).children(
                              h.span
                                .attr('aria-hidden', 'true')
                                .class('col-start-1 row-start-1 invisible')
                                .style({ fontVariationSettings: fontWeights.semibold })
                                .children(entry.label),
                              h.span
                                .class(
                                  'fluid-accordion-label col-start-1 row-start-1 transition-[color,font-variation-settings] duration-80',
                                )
                                .style({
                                  fontVariationSettings: open
                                    ? fontWeights.semibold
                                    : fontWeights.normal,
                                })
                                .children(entry.label),
                            ),
                            h.svg
                              .attrs({
                                viewBox: '0 0 24 24',
                                width: String(size.icon),
                                height: String(size.icon),
                                fill: 'none',
                                stroke: 'currentColor',
                                'stroke-linecap': 'round',
                                'stroke-linejoin': 'round',
                                'aria-hidden': 'true',
                              })
                              .class(
                                'fluid-accordion-chevron shrink-0 transition-[color,transform,stroke-width] duration-80',
                              )
                              .style({ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' })
                              .children(h.path.attr('d', 'm9 18 6-6-6-6')),
                          ),
                      ),
                    accordion.present('panel', panelProps) &&
                      accordion
                        .panel(
                          h.div
                            .key(`${entry.value}/panel`)
                            .id(panelId(entry.value))
                            .attr('aria-labelledby', triggerId(entry.value))
                            .class('fluid-accordion-panel'),
                          panelProps,
                        )
                        .children(
                          h.div
                            .class(
                              cn(
                                'pt-1 text-muted-foreground',
                                size.px,
                                size.text,
                                size.variant === 'compact' ? 'pb-2.5' : 'pb-3',
                              ),
                            )
                            .children(entry.content),
                        ),
                  )
              }),
            ),
      }),
  })
}
