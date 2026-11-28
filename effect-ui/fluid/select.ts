/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { Select as NativeSelect } from '@effect/ui-kit'
import type { SelectProps, SelectEvents } from '@effect/ui-kit/Select'
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { sizeMap } from './lib/size.js'
import { shapeMap } from './lib/shape.js'
import { cn } from './lib/utils.js'
import {
  backdropClass,
  positionerClass,
  panelClass,
  rowClass,
  checkIcon,
  type MenuPresentation,
} from './native-menu.js'

export { Select as SelectHeadless } from '@effect/ui-kit'
export { SelectEvents, SelectProps } from '@effect/ui-kit/Select'
export type SelectOptions<Msg, R = never> = View.Child.Options<
  SelectProps,
  SelectEvents,
  NoInfer<Msg>
> &
  MenuPresentation & {
    readonly ariaLabel: string
    readonly variant?: 'default' | 'borderless'
    readonly invalid?: boolean
    readonly error?: string
    readonly triggerClassName?: string
    readonly leading?: View.Content<Msg, R>
    readonly renderIcon?: (item: SelectProps['items'][number]) => View.Content<Msg, R>
  }

/** Parent owns open and value; native requests never mutate consumer state implicitly. */
export function Select<Msg, R = never>(h: Html.H<Msg>, options: SelectOptions<Msg, R>) {
  const size = sizeMap[options.size ?? 'default']
  const shape = shapeMap[options.shape ?? 'rounded']
  const errorId = `${options.props.id ?? options.key ?? 'fluid-select'}-error`
  return NativeSelect(h, {
    ...options,
    props: {
      modal: false,
      alignItemWithTrigger: false,
      sideOffset: 4,
      highlightItemOnHover: false,
      ...options.props,
    },
    view: (parts) =>
      h.div.class('flex flex-col gap-1').children(
        parts
          .trigger(h.button)
          .attrs({
            'aria-label': options.ariaLabel,
            'aria-invalid': options.invalid || !!options.error ? 'true' : undefined,
            'aria-describedby': options.error ? errorId : undefined,
            'data-fluid-select-trigger': '',
          })
          .class(
            cn(
              'group inline-flex items-center justify-between outline-none cursor-pointer transition-[color,background-color,border-radius,box-shadow,opacity] duration-80 disabled:opacity-50 disabled:pointer-events-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] bg-transparent text-foreground hover:bg-hover data-popup-open:bg-active',
              options.variant === 'borderless'
                ? 'border border-transparent'
                : 'border border-border',
              size.control,
              size.text,
              size.px,
              size.gap,
              shape.input,
              size.variant === 'compact' ? 'min-w-[128px]' : 'min-w-[160px]',
              (options.invalid || !!options.error) && 'border-destructive/50',
              options.className,
              options.triggerClassName,
            ),
          )
          .children(
            options.leading,
            parts
              .value(h.span)
              .class(
                'min-w-0 flex-1 text-left truncate [text-box:trim-both_cap_alphabetic] py-1 -my-1 data-placeholder:text-muted-foreground',
              ),
            parts
              .icon(h.span)
              .attr('aria-hidden', 'true')
              .children(
                h.svg
                  .attrs({
                    width: String(size.icon),
                    height: String(size.icon),
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': '2',
                  })
                  .children(h.path.attrs({ d: 'M6 9l6 6 6-6' })),
              ),
          ),
        options.props.modal === true && parts.backdrop(h.div)?.class(backdropClass),
        parts
          .positioner(h.div)
          .class(positionerClass)
          .children(
            parts
              .popup(h.div)
              .attrs({
                'data-fluid-select-panel': '',
                'data-fluid-dropdown-panel': '',
                'aria-label': options.ariaLabel,
                'data-reduced-motion': options.reducedMotion ?? 'user',
              })
              .class(cn(panelClass(options), 'max-h-[min(300px,var(--available-height))]'))
              .children(
                options.props.items.map((item) =>
                  parts
                    .item({ element: h.div, value: item.value })
                    .attrs({ 'data-fluid-dropdown-row': '', 'data-value': item.value })
                    .class(rowClass(options))
                    .children(
                      options.renderIcon?.(item),
                      parts
                        .itemText(h.div)
                        .class(
                          'flex-1 min-w-0 truncate [text-box:trim-both_cap_alphabetic] py-1 -my-1',
                        )
                        .children(item.label),
                      h.span
                        .class('shrink-0')
                        .style({ width: `${size.icon}px` })
                        .children(
                          parts
                            .itemIndicator({ element: h.span, value: item.value })
                            ?.children(checkIcon(h, size.icon)),
                        ),
                    ),
                ),
              ),
          ),
        options.error &&
          h.p.id(errorId).class(cn(size.text, 'text-destructive')).children(options.error),
      ),
  })
}
