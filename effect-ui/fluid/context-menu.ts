/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { ContextMenu as NativeContextMenu } from '@effect/ui-kit'
import type { ContextMenuProps, ContextMenuEvents } from '@effect/ui-kit/ContextMenu'
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { sizeMap } from './lib/size.js'
import {
  backdropClass,
  positionerClass,
  panelClass,
  rowClass,
  checkIcon,
  type MenuPresentation,
} from './native-menu.js'

export { ContextMenu as ContextMenuHeadless } from '@effect/ui-kit'
export { ContextMenuProps } from '@effect/ui-kit/ContextMenu'
export type { ContextMenuEvents } from '@effect/ui-kit/ContextMenu'
export type ContextMenuOptions<Msg, R = never> = View.Child.Options<
  ContextMenuProps,
  ContextMenuEvents,
  NoInfer<Msg>
> &
  MenuPresentation & {
    readonly ariaLabel: string
    readonly trigger: View.Input<Msg, R>
    readonly kinds?: Readonly<Record<string, 'action' | 'checkbox' | 'radio'>>
    readonly closeOnClick?: boolean
    readonly leading?: (item: ContextMenuProps['items'][number]) => View.Content<Msg, R>
  }

/** Open and checked values belong to the parent; every native request is forwarded. */
export function ContextMenu<Msg, R = never>(h: Html.H<Msg>, options: ContextMenuOptions<Msg, R>) {
  const size = sizeMap[options.size ?? 'default']
  return NativeContextMenu(h, {
    ...options,
    props: { ...options.props },
    view: (parts) =>
      h.div.class(options.className ?? '').children(
        parts.trigger(h.div).attr('aria-label', options.ariaLabel).children(options.trigger),
        parts.backdrop(h.div)?.class(backdropClass),
        parts
          .positioner(h.div)
          .class(positionerClass)
          .children(
            parts
              .popup(h.div)
              .attrs({
                'aria-label': options.ariaLabel,
                'data-fluid-context-menu-panel': '',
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
