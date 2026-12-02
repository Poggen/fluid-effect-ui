/* @license Derived from Fluid Functionalism 200b4534. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import type { Html } from '@effect/ui/html'
import type { View } from '@effect/ui'
import { tabs } from '@ui-sdk/core/tabs'
import { createParts } from '@ui-sdk/effect/primitive'
import { generateLinearEasing, spring } from 'motion-dom'
import { ObserveFluidHover, fluidHoverClasses } from './fluid-hover-motion.js'
import { fontWeights } from './lib/font-weight.js'
import { sizeMap, type SizeVariant } from './lib/size.js'
import { shapeMap, type ShapeVariant } from './lib/shape.js'
import { cn } from './lib/utils.js'

export { Tabs as TabsHeadless, makeTabs } from '@effect/ui-kit'

const SdkTabs = createParts(
  tabs,
  { root: 'div', list: 'div', tab: 'button', panel: 'div', indicator: 'div' },
  {
    yieldTo: { root: ['data-slot'], list: ['data-slot'], tab: ['data-slot'], panel: ['data-slot'] },
  },
)

const springEasing = (duration: number) => {
  const tween = spring({ keyframes: [0, 1], duration, bounce: 0 })
  return generateLinearEasing((progress) => tween.next(duration * progress).value, duration)
}
const indicatorEasing = springEasing(160)
const labelEasing = springEasing(80)

export interface TabsItem<Msg, R = never> {
  readonly value: string
  readonly label: string
  readonly icon?: View.Content<Msg, R>
  readonly panel?: View.Content<Msg, R> | string
  readonly disabled?: boolean
  readonly keepMounted?: boolean
}

export interface TabsProps<Msg, R = never> {
  readonly key: string
  readonly value: string | null
  readonly items: ReadonlyArray<TabsItem<Msg, R>>
  readonly onSelected: (value: string) => NoInfer<Msg>
  readonly ariaLabel?: string
  readonly orientation?: 'horizontal' | 'vertical'
  readonly direction?: 'ltr' | 'rtl'
  readonly activateOnFocus?: boolean
  readonly loopFocus?: boolean
  readonly keepMounted?: boolean
  readonly activeLabel?: boolean
  readonly size?: SizeVariant
  readonly shape?: ShapeVariant
  readonly reducedMotion?: 'user' | 'always' | 'never'
  readonly className?: string
}

/** The parent accepts selection requests. UI SDK owns focus and indicator geometry. */
export function Tabs<Msg, R = never>(h: Html.H<Msg>, props: TabsProps<Msg, R>) {
  const size = sizeMap[props.size ?? 'default']
  const shape = shapeMap[props.shape ?? 'rounded']
  const panelId = (value: string) => h.id('tabs-panel-' + props.key, value)
  const panelProps = (item: TabsItem<Msg, R>) => ({
    value: item.value,
    keepMounted: item.keepMounted ?? props.keepMounted ?? false,
  })
  return SdkTabs(h, {
    key: props.key,
    props: {
      value: props.value,
      orientation: props.orientation ?? 'horizontal',
      activation: props.activateOnFocus ? 'automatic' : 'manual',
      loop: props.loopFocus ?? true,
    },
    onEmit: {
      ValueChange: ({ args: [value] }) =>
        typeof value === 'string' ? props.onSelected(value) : undefined,
    },
    view: (parts) =>
      parts
        .root(h.div)
        .attrs({ dir: props.direction, 'data-slot': 'fluid-tabs-root' })
        .children(
          parts
            .list(h.div)
            .attrs({
              'aria-label': props.ariaLabel ?? 'Tabs',
              'data-slot': 'fluid-tabs',
              'data-fluid-hover-root': '',
              'data-reduced-motion': props.reducedMotion ?? 'user',
            })
            .style({
              '--fluid-tabs-indicator-easing': indicatorEasing,
              '--fluid-tabs-label-easing': labelEasing,
            })
            .class(
              cn(
                'relative flex items-center gap-0.5 select-none overflow-x-auto max-w-[calc(100%_+_8px)] scrollbar-hide -mx-1 px-1 -my-1 py-1',
                props.orientation === 'vertical' &&
                  'flex-col items-stretch overflow-x-hidden overflow-y-auto',
                props.className,
              ),
            )
            .children(
              parts
                .indicator(h.div)
                .attrs({ 'data-tabs-selected-pill': '', 'aria-hidden': 'true' })
                .class(cn('fluid-tabs-indicator absolute bg-active pointer-events-none', shape.bg)),
              h.div
                .attrs({ 'data-slot': 'fluid-hover-highlight', 'aria-hidden': 'true' })
                .onMount(ObserveFluidHover({ reducedMotion: props.reducedMotion ?? 'user' }))
                .class(
                  cn(
                    fluidHoverClasses,
                    'fluid-tabs-hover bg-active data-visible:opacity-40',
                    shape.bg,
                  ),
                ),
              props.items.map((item, index) => {
                const selected = item.value === props.value
                const collapsed = props.activeLabel === true && item.icon !== undefined
                const panel = panelProps(item)
                const controls =
                  item.panel !== undefined && parts.present('panel', panel)
                    ? panelId(item.value)
                    : undefined
                return parts
                  .tab(h.button.key(item.value), {
                    value: item.value,
                    disabled: item.disabled ?? false,
                  })
                  .attrs({
                    'aria-label': item.label,
                    'aria-controls': controls,
                    'data-active': selected ? '' : undefined,
                    'data-fluid-hover-index': String(index),
                    'data-tabs-collapsible': collapsed ? '' : undefined,
                    'data-slot': 'fluid-tabs-item',
                  })
                  .class(
                    cn(
                      'group/tab fluid-tabs-item relative z-10 flex shrink-0 items-center cursor-pointer bg-transparent border-none outline-none',
                      '[[data-tabs-selected-pill]:not([data-visible])~&]:aria-selected:bg-active',
                      'aria-disabled:opacity-50 aria-disabled:cursor-default focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring,#6B97FF)]',
                      size.control,
                      size.px,
                      !collapsed && size.gap,
                      shape.bg,
                    ),
                  )
                  .children(
                    item.icon &&
                      h.span
                        .attr('aria-hidden', 'true')
                        .class(
                          cn(
                            'fluid-tabs-icon flex shrink-0 items-center justify-center transition-colors duration-80 [&>svg]:size-full',
                            selected
                              ? 'text-foreground'
                              : 'text-muted-foreground group-data-[fluid-hover-active]/tab:text-foreground',
                          ),
                        )
                        .style({ width: `${size.icon}px`, height: `${size.icon}px` })
                        .children(item.icon),
                    h.span
                      .class(
                        cn(
                          'fluid-tabs-label inline-grid overflow-hidden',
                          collapsed && 'fluid-tabs-collapsed',
                        ),
                      )
                      .style(
                        collapsed
                          ? {
                              gridTemplateColumns: selected ? '1fr' : '0fr',
                              opacity: selected ? '1' : '0',
                              marginInlineStart: selected
                                ? `${size.variant === 'compact' ? 6 : 8}px`
                                : '0px',
                            }
                          : {},
                      )
                      .children(
                        h.span
                          .class(
                            cn('min-w-0 overflow-hidden inline-grid whitespace-nowrap', size.text),
                          )
                          .children(
                            h.span
                              .attr('aria-hidden', 'true')
                              .class(
                                'col-start-1 row-start-1 invisible [text-box:trim-both_cap_alphabetic]',
                              )
                              .style({ fontVariationSettings: fontWeights.semibold })
                              .children(item.label),
                            h.span
                              .class(
                                cn(
                                  'col-start-1 row-start-1 transition-[color,font-variation-settings] duration-80 [text-box:trim-both_cap_alphabetic]',
                                  selected
                                    ? 'text-foreground'
                                    : 'text-muted-foreground group-data-[fluid-hover-active]/tab:text-foreground',
                                ),
                              )
                              .style({
                                fontVariationSettings: selected
                                  ? fontWeights.semibold
                                  : fontWeights.normal,
                              })
                              .children(item.label),
                          ),
                      ),
                  )
              }),
            ),
          props.items.map((item, index) => {
            const panel = panelProps(item)
            const active = item.value === props.value
            return item.panel === undefined || !parts.present('panel', panel)
              ? undefined
              : parts
                  .panel(h.div.key(item.value).id(panelId(item.value)), panel)
                  .attrs({
                    'data-slot': 'fluid-tabs-panel',
                    'data-index': String(index),
                    inert: active ? undefined : '',
                    tabindex: active ? '0' : '-1',
                  })
                  .class('outline-none')
                  .children(item.panel)
          }),
        ),
  })
}
