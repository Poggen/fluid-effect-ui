/* @license Derived from Fluid Functionalism 200b4534. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import type { Html } from '@effect/ui/html'
import { InputMessageEvents, type MessageFile, type QueuedMessage } from './input-message-domain.js'
import { sizeMap, type SizeVariant } from './lib/size.js'
import { fontWeights } from './lib/font-weight.js'
import { cn } from './lib/utils.js'

export interface InputMessageAttachmentProps<Msg> {
  readonly files: ReadonlyArray<MessageFile>
  readonly disabled: boolean
  readonly onRemove: (id: string) => NoInfer<Msg>
}
/** Plain metadata chips; no browser File or object URL is retained by a view. */
export function InputMessageAttachments<Msg>(
  h: Html.H<Msg>,
  props: InputMessageAttachmentProps<Msg>,
) {
  return (
    props.files.length > 0 &&
    h.ul
      .attr('aria-label', 'Attachments')
      .class('flex flex-wrap items-center gap-2 p-0 m-0 list-none')
      .children(
        props.files.map((file) =>
          h.li
            .key(file.id)
            .class(
              'relative shrink-0 cursor-default group/tile flex items-center gap-1.5 rounded-lg bg-muted pl-2 pr-1 py-1 text-[length:var(--fs-caption,12px)]',
            )
            .children(
              h.span.class('max-w-40 truncate').children(file.name),
              h.button
                .attrs({ type: 'button', 'aria-label': `Remove ${file.name}` })
                .disabled(props.disabled)
                .class(
                  'relative shrink-0 flex h-5 w-5 items-center justify-center rounded-full before:absolute before:-inset-1.5 text-muted-foreground hover:text-foreground hover:bg-hover cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                )
                .on('click', props.onRemove(file.id))
                .children('×'),
            ),
        ),
      )
  )
}
type QueueAction = Extract<
  typeof InputMessageEvents.Type,
  { readonly _tag: 'EditQueuedRequested' | 'RemoveQueuedRequested' | 'MoveQueuedRequested' }
>
export interface InputMessageQueueProps<Msg> {
  readonly items: ReadonlyArray<QueuedMessage>
  readonly size: SizeVariant
  readonly disabled: boolean
  readonly onAction: (action: QueueAction) => NoInfer<Msg>
}
/** The application commits each requested edit/removal/move; controls remain reachable by keyboard. */
export function InputMessageQueue<Msg>(h: Html.H<Msg>, props: InputMessageQueueProps<Msg>) {
  const size = sizeMap[props.size]
  const actionClass =
    'relative shrink-0 flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-hover transition-opacity duration-80 motion-reduce:transition-none cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]'
  return (
    props.items.length > 0 &&
    h.ol
      .attr('aria-label', 'Queued messages')
      .class('m-0 flex list-none flex-col gap-1 p-0')
      .children(
        props.items.map((item, index) => {
          const label =
            item.text || `${item.files.length} attachment${item.files.length === 1 ? '' : 's'}`
          return h.li
            .key(item.id)
            .attr('aria-label', `Queued message ${index + 1} of ${props.items.length}: ${label}`)
            .class(
              cn(
                'group/qrow flex items-center gap-2 rounded-lg bg-muted',
                props.size === 'compact'
                  ? 'h-7 px-2 text-[length:var(--fs-body-compact,12px)] leading-[var(--lh-body-compact,18px)]'
                  : 'h-8 px-2.5 text-[length:var(--fs-body,13px)] leading-[var(--lh-body,20px)]',
                'text-foreground select-none outline-none',
              ),
            )
            .style({ fontVariationSettings: fontWeights.normal })
            .children(
              item.files.length > 0 &&
                h.span
                  .class(
                    cn(
                      'flex shrink-0 items-center gap-0.5 text-muted-foreground',
                      size.type.caption,
                    ),
                  )
                  .children(String(item.files.length)),
              h.button
                .attrs({ type: 'button', 'aria-label': `Edit queued message: ${label}` })
                .disabled(props.disabled)
                .class(
                  'min-w-0 flex-1 truncate text-left cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                )
                .on(
                  'click',
                  props.onAction(InputMessageEvents.EditQueuedRequested({ id: item.id })),
                )
                .children(label),
              h.button
                .attrs({ type: 'button', 'aria-label': `Move queued message up: ${label}` })
                .disabled(props.disabled || index === 0)
                .class(actionClass)
                .on(
                  'click',
                  props.onAction(
                    InputMessageEvents.MoveQueuedRequested({ id: item.id, direction: -1 }),
                  ),
                )
                .children('↑'),
              h.button
                .attrs({ type: 'button', 'aria-label': `Move queued message down: ${label}` })
                .disabled(props.disabled || index === props.items.length - 1)
                .class(actionClass)
                .on(
                  'click',
                  props.onAction(
                    InputMessageEvents.MoveQueuedRequested({ id: item.id, direction: 1 }),
                  ),
                )
                .children('↓'),
              h.button
                .attrs({ type: 'button', 'aria-label': `Remove queued message: ${label}` })
                .disabled(props.disabled)
                .class(actionClass)
                .on(
                  'click',
                  props.onAction(InputMessageEvents.RemoveQueuedRequested({ id: item.id })),
                )
                .children('×'),
            )
        }),
      )
  )
}
