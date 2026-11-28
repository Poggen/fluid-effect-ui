/* @license Derived from Fluid Functionalism 200b4534. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { FileDrop } from '@effect/ui-kit'
import { Schema } from 'effect'
import { Button } from './button.js'
import { resolvePresentation } from './card-presentation.js'
import { fontWeights } from './lib/font-weight.js'
import { fieldTouchClass } from './lib/type-scale.js'
import { cn } from './lib/utils.js'
import { InputMessageEvents, InputMessageProps, inputMessageMode } from './input-message-domain.js'
import { InputMessageAttachments, InputMessageQueue } from './input-message-parts.js'
export {
  InputMessageProps,
  InputMessageEvents,
  MessageFile,
  QueuedMessage,
} from './input-message-domain.js'

const Message = UiSchema.TaggedEnum({
  Edited: { value: Schema.String },
  Submit: {},
  Stop: {},
  Forward: { event: InputMessageEvents },
  Focused: {},
  Blurred: {},
})
/** Draft, attachment retention/upload and asynchronous queue dispatch stay authoritative in the parent. */
export const InputMessage = Html.component({
  name: 'FluidInputMessage',
  props: InputMessageProps,
  model: Schema.Void,
  message: Message,
  events: InputMessageEvents,
  restore: false,
}).make({
  init: () => undefined,
  update: {
    Edited: ($, { value }) =>
      $.props.disabled ? $.model : $.emit(InputMessageEvents.ValueChanged({ value })),
    Submit: ($) => {
      const p = $.props
      const text = p.value.trim()
      const files = p.files ?? []
      if (p.disabled || (!text && files.length === 0)) return $.model
      return $.emit(
        p.status === 'streaming' && p.supportsQueue
          ? InputMessageEvents.QueueRequested({ text, files })
          : InputMessageEvents.Sent({ text, files, queuedId: null }),
      )
    },
    Stop: ($) =>
      $.props.disabled || $.props.status !== 'streaming' || !$.props.supportsStop
        ? $.model
        : $.emit(InputMessageEvents.Stopped()),
    Forward: ($, { event }) => ($.props.disabled ? $.model : $.emit(event)),
    Focused: ($) => $.emit(InputMessageEvents.Focused()),
    Blurred: ($) => $.emit(InputMessageEvents.Blurred()),
  },
  view: (h) => {
    const p = h.props
    const { size, shape } = resolvePresentation(p)
    const compact = size.variant === 'compact'
    const mode = inputMessageMode(p)
    const canSend = !p.disabled && (p.value.trim().length > 0 || Boolean(p.files?.length))
    const textClass = compact
      ? 'text-[length:var(--fs-subtitle-compact,13px)] leading-[var(--lh-subtitle-compact,18px)] px-1.5 py-1.5'
      : 'text-[length:var(--fs-subtitle,14px)] leading-[var(--lh-subtitle,20px)] px-2 py-2'
    const composer = (attach?: View.Content<typeof Message.Type>) =>
      h.div
        .id(p.id)
        .attrs({ 'data-im-composer': '', 'data-disabled': p.disabled ? '' : undefined })
        .class(
          cn(
            'flex flex-col gap-1 p-2 transition-[box-shadow,color] duration-80 bg-surface-2 shadow-surface-2',
            shape.container,
            'focus-within:ring-1 focus-within:ring-foreground/20 motion-reduce:transition-none',
            p.disabled && 'opacity-50 pointer-events-none',
            p.className,
          ),
        )
        .children(
          InputMessageAttachments(h, {
            files: p.files ?? [],
            disabled: p.disabled === true,
            onRemove: (id) =>
              Message.Forward({ event: InputMessageEvents.RemoveFileRequested({ id }) }),
          }),
          p.supportsQueue &&
            p.showQueue !== false &&
            InputMessageQueue(h, {
              items: p.queue ?? [],
              size: p.size ?? 'default',
              disabled: p.disabled === true,
              onAction: (event) => Message.Forward({ event }),
            }),
          h.div.class('relative').children(
            h.textarea
              .id(`${p.id}-textarea`)
              .value(p.value)
              .prop('defaultValue', p.value)
              .attrs({
                'data-im-textarea': '',
                rows: String(Math.max(1, p.minRows ?? 1)),
                placeholder: p.placeholder ?? 'Ask me anything…',
                'aria-label': p.textareaLabel ?? 'Message',
                'aria-describedby': p.textareaDescribedBy,
              })
              .disabled(p.disabled === true)
              .class(
                cn(
                  'w-full resize-none rounded-none bg-transparent outline-none',
                  'text-foreground placeholder:text-muted-foreground',
                  textClass,
                  fieldTouchClass,
                  p.textareaClassName,
                ),
              )
              .style({ fontVariationSettings: fontWeights.normal })
              .on('input', ({ value }) => Message.Edited({ value }))
              .on('focus', Message.Focused())
              .on('blur', Message.Blurred())
              .on(
                'keydown',
                ({ key, shift, composing }) =>
                  key === 'Enter' && !shift && !composing ? Message.Submit() : undefined,
                { preventDefault: true },
              ),
          ),
          h.div
            .class(
              cn(
                'flex items-center justify-between',
                compact
                  ? 'gap-1.5 [&_button]:h-6 [&_button.w-7]:w-6 [&_button]:text-[length:var(--fs-caption-compact,11px)] [&_button]:leading-[var(--lh-caption-compact,14px)]'
                  : 'gap-2',
              ),
            )
            .children(
              h.div.class('flex items-center gap-1.5 min-w-0').children(attach),
              h.div.class('flex items-center gap-1.5 shrink-0').children(
                Button(h, {
                  buttonSize: 'icon-sm',
                  variant: 'primary',
                  disabled: mode === 'stop' ? p.disabled === true : !canSend,
                  ariaLabel:
                    mode === 'stop'
                      ? 'Stop'
                      : mode === 'queue'
                        ? 'Queue message'
                        : (p.sendLabel ?? 'Send'),
                  onPress: mode === 'stop' ? Message.Stop() : Message.Submit(),
                  children: [
                    mode === 'stop'
                      ? h.span.attr('aria-hidden', 'true').class('h-3 w-3 rounded-[3px] bg-current')
                      : h.svg
                          .attrs({
                            viewBox: '0 0 24 24',
                            fill: 'none',
                            stroke: 'currentColor',
                            'stroke-width': '2',
                            'aria-hidden': 'true',
                            width: compact ? '15' : '19',
                            height: compact ? '15' : '19',
                          })
                          .children(h.path.attr('d', 'M12 19V5m-7 7 7-7 7 7')),
                  ],
                }),
              ),
            ),
          h.span
            .attr('role', 'status')
            .attr('aria-live', 'polite')
            .class('sr-only')
            .children(p.liveMessage ?? ''),
        )
    return p.supportsFiles
      ? FileDrop(h, {
          key: 'files',
          props: {
            accept: p.accept ?? ['image/png', 'image/jpeg', 'application/pdf'],
            multiple: p.multiple ?? true,
            disabled: p.disabled,
          },
          onEmit: {
            Picked: ({ files }) =>
              Message.Forward({ event: InputMessageEvents.FilesPicked({ files }) }),
            Rejected: ({ reason }) =>
              Message.Forward({ event: InputMessageEvents.FilesRejected({ reason }) }),
          },
          view: (parts) =>
            parts
              .root(h.div)
              .class(
                'group/im-drop data-drag-over:ring-1 data-drag-over:ring-[color:var(--fluid-accent,#6B97FF)]',
              )
              .children(
                composer(
                  parts
                    .trigger(h.button)
                    .attr('aria-label', 'Attach files')
                    .class(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-hover outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                    )
                    .children(
                      h.svg
                        .attrs({
                          width: '16',
                          height: '16',
                          viewBox: '0 0 24 24',
                          fill: 'none',
                          stroke: 'currentColor',
                          'stroke-width': '1.5',
                          'aria-hidden': 'true',
                        })
                        .children(
                          h.path.attr(
                            'd',
                            'm21 11-8 8a6 6 0 0 1-8-8l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8',
                          ),
                        ),
                    ),
                ),
              ),
        })
      : composer()
  },
})
