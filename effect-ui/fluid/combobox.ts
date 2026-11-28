/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { Combobox as NativeCombobox } from '@effect/ui-kit'
import type { ComboboxProps, ComboboxEvents } from '@effect/ui-kit/Combobox'
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { ComboboxChipFocus } from './combobox-focus.js'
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

export { Combobox as ComboboxHeadless } from '@effect/ui-kit'
export { ComboboxProps, ComboboxEvents } from '@effect/ui-kit/Combobox'
/** This presentation is the field variant; other native anatomies use ComboboxHeadless. */
export type ComboboxFieldProps = Omit<
  ComboboxProps,
  'inputInPopup' | 'inline' | 'grid' | 'virtualized'
> & {
  readonly inputInPopup?: false
  readonly inline?: false
  readonly grid?: false
  readonly virtualized?: false
}
export type ComboboxOptions<Msg, R = never> = View.Child.Options<
  ComboboxFieldProps,
  ComboboxEvents,
  NoInfer<Msg>
> &
  MenuPresentation & {
    readonly ariaLabel: string
    readonly invalid?: boolean
    readonly error?: string
    readonly variant?: 'bordered' | 'borderless'
    readonly clearable?: boolean
    readonly emptyText?: string
    readonly leading?: View.Content<Msg, R>
    readonly renderIcon?: (item: ComboboxProps['items'][number]) => View.Content<Msg, R>
  }

/** Store all native requests in the parent: open, inputValue and value are controlled. */
export function Combobox<Msg, R = never>(h: Html.H<Msg>, options: ComboboxOptions<Msg, R>) {
  const size = sizeMap[options.size ?? 'default']
  const shape = shapeMap[options.shape ?? 'rounded']
  const errorId = `${options.props.id ?? options.key ?? 'fluid-combobox'}-error`
  const invalid = options.invalid === true || !!options.error
  const icon = (path: string) =>
    h.svg
      .attrs({
        width: String(size.icon),
        height: String(size.icon),
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
        'aria-hidden': 'true',
      })
      .children(h.path.attr('d', path))
  const fieldButton = cn(
    'flex shrink-0 items-center justify-center text-muted-foreground outline-none transition-colors duration-80 hover:text-foreground focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
    size.variant === 'compact' ? 'size-5' : 'size-6',
    shape.input,
  )
  return NativeCombobox(h, {
    ...options,
    props: { modal: false, sideOffset: 4, highlightItemOnHover: false, ...options.props },
    view: (parts) => {
      const input = parts
        .input(h.input)
        .attrs({
          'aria-label': options.ariaLabel,
          'aria-invalid': invalid ? 'true' : undefined,
          'aria-describedby': options.error ? errorId : undefined,
          placeholder:
            options.props.multiple && parts.selectedItems.length > 0
              ? ''
              : (options.props.placeholder ?? 'Search…'),
          size: options.props.multiple
            ? String(Math.max(1, options.props.inputValue.length + 1))
            : undefined,
          'data-combo-input': '',
        })
        .class(
          cn(
            'min-w-0 flex-1 rounded-none bg-transparent text-foreground placeholder:text-muted-foreground outline-none font-[inherit]',
            size.field,
            options.props.multiple
              ? size.variant === 'compact'
                ? 'h-5 leading-5 w-full'
                : 'h-6 leading-6 w-full'
              : size.variant === 'compact'
                ? 'leading-5'
                : 'leading-6',
          ),
        )
      return h.div.class(cn('relative flex flex-col gap-1', options.className)).children(
        parts
          .inputGroup(h.div)
          .onMount(ComboboxChipFocus({}))
          .attr('data-combo-field', '')
          .class(
            cn(
              'group flex items-center ring-1 cursor-text transition-[color,background-color,border-radius,box-shadow,opacity] duration-80 data-disabled:opacity-50 data-disabled:pointer-events-none motion-reduce:transition-none',
              options.variant === 'borderless'
                ? 'ring-transparent bg-transparent hover:bg-muted/50 hover:ring-border focus-within:bg-card focus-within:ring-border'
                : 'ring-border bg-transparent hover:bg-muted/50 focus-within:bg-card',
              shape.input,
              size.gap,
              size.variant === 'compact' ? 'px-2 min-w-[128px]' : 'px-2.5 min-w-[160px]',
              options.props.multiple
                ? size.variant === 'compact'
                  ? '!items-start min-h-7 py-1'
                  : '!items-start min-h-9 py-1.5'
                : size.control,
              invalid && 'ring-destructive/50',
            ),
          )
          .children(
            options.leading,
            options.props.multiple
              ? parts
                  .chips(h.div)
                  .attr('data-combo-chip-rows', '')
                  .class(
                    cn(
                      'relative flex min-w-0 flex-1 flex-wrap items-center gap-1',
                      parts.selectedItems.length > 0 && options.leading === undefined && '-ml-1',
                    ),
                  )
                  .children(
                    parts.selectedItems.map((item) =>
                      parts
                        .chip({ element: h.div, value: item.value })
                        .attrs({ 'data-combo-chip': item.value, 'aria-label': item.label })
                        .class(
                          cn(
                            'inline-flex max-w-full shrink-0 items-center gap-0.5 bg-hover pl-2 pr-0.5 text-foreground outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                            options.shape === 'pill'
                              ? 'rounded-full'
                              : options.shape === 'sharp'
                                ? 'rounded-[1px]'
                                : 'rounded-md',
                            size.variant === 'compact' ? 'h-5' : 'h-6',
                            size.type.caption,
                          ),
                        )
                        .children(
                          h.span.class('truncate').children(item.label),
                          parts
                            .chipRemove({ element: h.button, value: item.value })
                            .attr('aria-label', `Remove ${item.label}`)
                            .class(
                              cn(
                                'inline-flex shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-active hover:text-foreground',
                                size.variant === 'compact' ? 'size-4' : 'size-5',
                              ),
                            )
                            .children(icon('M18 6 6 18M6 6l12 12')),
                        ),
                    ),
                    h.span.class('flex min-w-6 max-w-full flex-auto').children(input),
                  )
              : input,
            options.clearable !== false &&
              parts
                .clear({ element: h.button })
                ?.attrs({ 'aria-label': 'Clear selection', 'data-combo-clear': '' })
                .class(fieldButton)
                .children(icon('M6 6l12 12M6 18L18 6')),
            parts
              .trigger(h.button)
              .attrs({ 'aria-label': 'Toggle options', 'data-combo-toggle': '' })
              .class(fieldButton)
              .children(parts.icon(h.span).children(icon('M6 9l6 6 6-6'))),
          ),
        options.props.modal === true && parts.backdrop(h.div)?.class(backdropClass),
        parts
          .positioner(h.div)
          .class(positionerClass)
          .children(
            parts
              .popup(h.div)
              .attrs({
                'data-fluid-combobox-panel': '',
                'data-reduced-motion': options.reducedMotion ?? 'user',
              })
              .class(panelClass(options))
              .children(
                parts
                  .empty(h.div)
                  .attr('data-fluid-empty-results', '')
                  .class(
                    cn('text-center text-muted-foreground [&:not(:empty)]:py-6 px-3', size.text),
                  )
                  .children(options.emptyText ?? 'No results found.'),
                parts
                  .list(h.div)
                  .attr('aria-label', options.ariaLabel)
                  .children(
                    parts.items.map((item) =>
                      parts
                        .item({ element: h.div, value: item.value })
                        .attr('data-combo-value', item.value)
                        .class(rowClass(options))
                        .children(
                          options.renderIcon?.(item),
                          h.span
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
          ),
        options.error &&
          h.p.id(errorId).class(cn(size.text, 'text-destructive')).children(options.error),
      )
    },
  })
}
