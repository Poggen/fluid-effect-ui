import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ChatMessage } from '@effect-ui-visuals/fluid/chat-message'
import { Button } from '@effect-ui-visuals/fluid/button'
import {
  InputMessageWithActions,
  MessageFile,
  QueuedMessage,
} from '@effect-ui-visuals/fluid/input-message'
import { Schema } from 'effect'
import { Appearance } from './preferences'

export const ComposerVariant = Schema.Literals([
  'basic',
  'suggestions',
  'left-slot',
  'right-slot',
  'attachments',
  'queued',
  'send-handler',
  'disabled',
])
const Message = UiSchema.TaggedEnum({
  Edited: { value: Schema.String },
  Attached: { files: Schema.Array(MessageFile) },
  Removed: { id: Schema.String },
  Sent: { text: Schema.String, queuedId: Schema.NullOr(Schema.String) },
  Queued: { text: Schema.String, files: Schema.Array(MessageFile) },
  QueueEdited: { id: Schema.String },
  QueueRemoved: { id: Schema.String },
  QueueMoved: { id: Schema.String, direction: Schema.Literals([-1, 1]) },
  Toggled: {},
})
export const ComposerDemos = Html.component({
  name: 'Showcase.ComposerDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(ComposerVariant) }),
  model: Schema.Struct({
    value: Schema.String,
    files: Schema.Array(MessageFile),
    queue: Schema.Array(QueuedMessage),
    sent: Schema.String,
    streaming: Schema.Boolean,
    serial: Schema.Natural,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    value: props.variant === 'disabled' ? 'This composer is disabled' : '',
    files:
      props.variant === 'attachments'
        ? [
            {
              id: 'sample-pdf',
              name: 'Receipt-2581-4039-8265.pdf',
              type: 'application/pdf',
              size: 12400,
              lastModified: 0,
            },
          ]
        : [],
    queue: [],
    sent: '',
    streaming: props.variant === 'queued',
    serial: 0,
  }),
  update: {
    Edited: ($, { value }) => $.evolve({ value }),
    Attached: ($, { files }) =>
      $.evolve({
        files: (existing) =>
          existing.concat(
            files.map((file, index) => ({
              ...file,
              id: 'file-' + ($.model.serial + index),
            })),
          ),
        serial: (serial) => serial + files.length,
      }),
    Removed: ($, { id }) => $.evolve({ files: (files) => files.filter((file) => file.id !== id) }),
    Sent: ($, { text, queuedId }) =>
      $.evolve({
        value: '',
        files: [],
        sent: text,
        queue: (queue) => queue.filter((item) => item.id !== queuedId),
      }),
    Queued: ($, { text, files }) =>
      $.evolve({
        value: '',
        files: [],
        queue: (queue) => queue.concat([{ id: 'queued-' + $.model.serial, text, files }]),
        serial: (serial) => serial + 1,
      }),
    QueueEdited: ($, { id }) => {
      const entry = $.model.queue.find((item) => item.id === id)
      if (!entry) return $.model
      return $.evolve({
        value: entry.text,
        files: entry.files,
        queue: (queue) => queue.filter((item) => item.id !== id),
      })
    },
    QueueRemoved: ($, { id }) =>
      $.evolve({ queue: (queue) => queue.filter((item) => item.id !== id) }),
    QueueMoved: ($, { id, direction }) => {
      const from = $.model.queue.findIndex((item) => item.id === id)
      const to = from + direction
      const item = $.model.queue[from]
      if (!item || to < 0 || to >= $.model.queue.length) return $.model
      const queue = $.model.queue.toSpliced(from, 1).toSpliced(to, 0, item)
      return $.evolve({ queue })
    },
    Toggled: ($) => $.evolve({ streaming: !$.model.streaming }),
  },
  view: (h, model) =>
    h.div.class('w-full min-w-0 max-w-xl grid gap-3').children(
      model.sent &&
        ChatMessage(h, {
          id: 'sent-message-' + (h.props.variant ?? 'basic'),
          from: 'user',
          shape: h.props.appearance.shape,
          size: h.props.appearance.size,
          children: model.sent,
        }),
      InputMessageWithActions(h, {
        key: 'composer',
        props: {
          id: 'composer-' + (h.props.variant ?? 'basic'),
          value: model.value,
          files: model.files,
          queue: model.queue,
          status: model.streaming ? 'streaming' : 'idle',
          supportsQueue: h.props.variant === 'queued',
          supportsStop: h.props.variant === 'queued',
          supportsFiles: h.props.variant === 'attachments' || h.props.variant === 'queued',
          disabled: h.props.variant === 'disabled',
          multiple: true,
          size: h.props.appearance.size,
          shape: h.props.appearance.shape,
          placeholder:
            h.props.variant === 'send-handler'
              ? 'Press Enter to send. Shift+Enter for newline.'
              : 'Ask me anything…',
          textareaLabel: 'Message',
          ...(h.props.variant === 'suggestions'
            ? {
                placeholderSuggestion: 'Why is every other input box so stiff?',
                suggestions: [
                  'What is Fluid Functionalism about?',
                  'How does Micka tune the springs behind these animations?',
                  'Install the InputMessage component in my project',
                  'Draft a short thank-you note to Micka for the library',
                ],
              }
            : {}),
        },
        slots: {
          left:
            h.props.variant === 'left-slot'
              ? Button(h, {
                  variant: 'ghost',
                  buttonSize: 'icon-sm',
                  ariaLabel: 'Attach',
                  shape: h.props.appearance.shape,
                  children: [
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
                      .children(h.path.attr('d', 'M12 5v14M5 12h14')),
                  ],
                })
              : undefined,
          right:
            h.props.variant === 'right-slot'
              ? Button(h, {
                  variant: 'ghost',
                  buttonSize: 'sm',
                  shape: h.props.appearance.shape,
                  children: ['Sonnet 4.6'],
                  trailingIcon: h.svg
                    .attrs({
                      width: '16',
                      height: '16',
                      viewBox: '0 0 24 24',
                      fill: 'none',
                      stroke: 'currentColor',
                      'stroke-width': '1.5',
                      'aria-hidden': 'true',
                    })
                    .children(h.path.attr('d', 'm6 9 6 6 6-6')),
                })
              : undefined,
        },
        onEmit: {
          ValueChanged: Message.Edited,
          FilesPicked: ({ files }) =>
            Message.Attached({
              files: files.map((file) => ({
                id: '',
                name: file.name,
                type: file.type,
                size: file.size,
                lastModified: file.lastModified,
              })),
            }),
          FilesRejected: () => undefined,
          RemoveFileRequested: Message.Removed,
          Sent: ({ text, queuedId }) => Message.Sent({ text, queuedId }),
          QueueRequested: Message.Queued,
          Stopped: () => Message.Toggled(),
          EditQueuedRequested: Message.QueueEdited,
          RemoveQueuedRequested: Message.QueueRemoved,
          MoveQueuedRequested: Message.QueueMoved,
          Focused: () => undefined,
          Blurred: () => undefined,
        },
      }),
      h.props.variant === 'queued' &&
        h.div.class('flex items-center gap-3').children(
          Button(h, {
            variant: 'secondary',
            buttonSize: h.props.appearance.size,
            shape: h.props.appearance.shape,
            children: [model.streaming ? 'End streaming' : 'Simulate streaming'],
            onPress: Message.Toggled(),
          }),
          h.output.class('text-site-body text-muted-foreground').children(model.sent),
        ),
    ),
})
