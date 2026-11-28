/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { Menu } from '@effect/ui-kit'
import type { MenuProps, MenuEvents } from '@effect/ui-kit/Menu'
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Button } from './button.js'
import { sizeMap } from './lib/size.js'
import {
  backdropClass,
  positionerClass,
  panelClass,
  rowClass,
  checkIcon,
  type MenuPresentation,
} from './native-menu.js'

export { Menu as DropdownHeadless } from '@effect/ui-kit'
export { MenuEvents as DropdownEvents, MenuProps as DropdownProps } from '@effect/ui-kit/Menu'
export type DropdownOptions<Msg, R = never> = View.Child.Options<
  MenuProps,
  MenuEvents,
  NoInfer<Msg>
> &
  MenuPresentation & {
    readonly ariaLabel: string
    readonly trigger: View.Input<Msg, R>
    readonly kinds?: Readonly<Record<string, 'action' | 'checkbox' | 'radio'>>
    readonly closeOnClick?: boolean
    readonly leading?: (item: MenuProps['items'][number]) => View.Content<Msg, R>
  }

/** Checked values, open and optional filter query belong to the parent. */
export function Dropdown<Msg, R = never>(h: Html.H<Msg>, options: DropdownOptions<Msg, R>) {
  const size = sizeMap[options.size ?? 'default']
  return Menu(h, {
    ...options,
    props: { modal: false, sideOffset: 4, ...options.props },
    view: (parts) =>
      h.div.class(options.className ?? '').children(
        parts.trigger({
          element: Button(h, {
            variant: 'secondary',
            buttonSize: options.size ?? 'default',
            shape: options.shape ?? 'rounded',
            ariaLabel: options.ariaLabel,
            children: [h.span.children(options.trigger)],
          }),
        }),
        options.props.modal === true && parts.backdrop(h.div)?.class(backdropClass),
        parts
          .positioner(h.div)
          .class(positionerClass)
          .children(
            parts
              .popup(h.div)
              .attrs({
                'aria-label': options.ariaLabel,
                'data-fluid-dropdown-panel': '',
                'data-reduced-motion': options.reducedMotion ?? 'user',
              })
              .class(`w-72 ${panelClass(options)}`)
              .children(
                options.props.items.map((item) => {
                  const kind =
                    options.kinds?.[item.value] ??
                    (item.checked === undefined ? 'action' : 'checkbox')
                  const args = {
                    element: h.div,
                    value: item.value,
                    closeOnClick: options.closeOnClick,
                  }
                  const row =
                    kind === 'checkbox'
                      ? parts.checkboxItem(args)
                      : kind === 'radio'
                        ? parts.radioItem(args)
                        : parts.item(args)
                  const indicator =
                    kind === 'checkbox'
                      ? parts.checkboxItemIndicator({ element: h.span, value: item.value })
                      : kind === 'radio'
                        ? parts.radioItemIndicator({ element: h.span, value: item.value })
                        : undefined
                  return row
                    .attrs({ 'data-fluid-dropdown-row': '', 'data-value': item.value })
                    .class(rowClass(options))
                    .children(
                      options.leading?.(item),
                      h.span
                        .class(
                          'flex-1 min-w-0 truncate [text-box:trim-both_cap_alphabetic] py-1 -my-1',
                        )
                        .children(item.label),
                      indicator?.children(checkIcon(h, size.icon)),
                    )
                }),
              ),
          ),
      ),
  })
}
