import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { InputMessage, MessageFile, QueuedMessage } from '@effect-ui-visuals/fluid/input-message'
import { Schema } from 'effect'
import { Appearance } from './preferences'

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
  props: Schema.Struct({ appearance: Appearance }),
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
  init: () => ({ value: '', files: [], queue: [], sent: '', streaming: false, serial: 0 }),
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
    h.div.class('grid gap-3').children(
      InputMessage(h, {
        key: 'composer',
        props: {
          id: 'composer',
          value: model.value,
          files: model.files,
          queue: model.queue,
          status: model.streaming ? 'streaming' : 'idle',
          supportsQueue: true,
          supportsStop: true,
          supportsFiles: true,
          multiple: true,
          size: h.props.appearance.size,
          shape: h.props.appearance.shape,
          placeholder: 'Type a message…',
          textareaLabel: 'Message',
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
