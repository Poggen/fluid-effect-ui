import { Command, UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Option, Schema } from 'effect'
import { InputMessage, InputMessageEvents, MessageFile, QueuedMessage } from './input-message.js'
import { InputMessageFiles } from './input-message-files.js'
import './input-message-browser.css'
const Message = UiSchema.TaggedEnum({
  Observed: { event: InputMessageEvents },
  Retained: { files: Schema.Array(MessageFile) },
  Receipt: { value: Schema.String },
  ToggleStreaming: {},
  ToggleDisabled: {},
  ToggleVisible: {},
})
class Retain extends Command.Service<Retain>()('InputMessageProbe/Retain', {
  args: { event: InputMessageEvents },
  success: Message,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const owner = yield* InputMessageFiles
      return ({ event }) =>
        event._tag === 'FilesPicked'
          ? owner.retain(event.files).pipe(Effect.map((files) => Message.Retained({ files })))
          : Effect.succeed(Message.Receipt({ value: 'Unexpected retain request' }))
    }),
  )
}
class Send extends Command.Service<Send>()('InputMessageProbe/Send', {
  args: { text: Schema.String, files: Schema.Array(MessageFile) },
  success: Message,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const owner = yield* InputMessageFiles
      return ({ text, files }) =>
        Effect.gen(function* () {
          const contents = yield* Effect.forEach(files, (metadata) =>
            Effect.gen(function* () {
              const file = yield* owner.file(metadata.id)
              return Option.isNone(file)
                ? 'missing capability'
                : yield* Effect.promise(() => file.value.text())
            }),
          )
          yield* owner.release(files.map((file) => file.id))
          return Message.Receipt({ value: JSON.stringify({ text, contents }) })
        })
    }),
  )
}
class Release extends Command.Service<Release>()('InputMessageProbe/Release', {
  args: { id: Schema.String },
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const owner = yield* InputMessageFiles
      return ({ id }) => owner.release([id])
    }),
  )
}
const App = Html.component({
  name: 'InputMessageProductionProbe',
  model: Schema.Struct({
    value: Schema.String,
    files: Schema.Array(MessageFile),
    queue: Schema.Array(QueuedMessage),
    streaming: Schema.Boolean,
    disabled: Schema.Boolean,
    visible: Schema.Boolean,
    result: Schema.String,
    sequence: Schema.Number,
  }),
  message: Message,
}).make({
  init: () => ({
    value: '',
    files: [],
    queue: [],
    streaming: false,
    disabled: false,
    visible: true,
    result: '',
    sequence: 0,
  }),
  update: {
    ToggleStreaming: ($) => $.evolve({ streaming: !$.model.streaming }),
    ToggleDisabled: ($) => $.evolve({ disabled: !$.model.disabled }),
    ToggleVisible: ($) => $.evolve({ visible: !$.model.visible }),
    Retained: ($, { files }) =>
      $.evolve({ files: [...$.model.files, ...files], result: 'retained' }),
    Receipt: ($, { value }) => $.evolve({ result: value }),
    Observed: ($, { event }) => {
      switch (event._tag) {
        case 'ValueChanged':
          return $.evolve({ value: event.value })
        case 'FilesPicked':
          return $.run(Retain.make({ event }))
        case 'FilesRejected':
          return $.evolve({ result: event.reason })
        case 'RemoveFileRequested':
          return $.evolve({ files: $.model.files.filter((file) => file.id !== event.id) }).run(
            Release.make({ id: event.id }),
          )
        case 'Sent':
          return $.evolve({ value: '', files: [] }).run(
            Send.make({ text: event.text, files: event.files }),
          )
        case 'QueueRequested':
          return $.evolve({
            value: '',
            files: [],
            sequence: $.model.sequence + 1,
            queue: [
              ...$.model.queue,
              { id: `queued-${$.model.sequence}`, text: event.text, files: event.files },
            ],
            result: 'queued',
          })
        case 'Stopped':
          return $.evolve({ streaming: false, result: 'stopped' })
        case 'EditQueuedRequested': {
          const item = $.model.queue.find((row) => row.id === event.id)
          return !item
            ? $.model
            : $.evolve({
                value: item.text,
                files: item.files,
                queue: $.model.queue.filter((row) => row.id !== event.id),
              })
        }
        case 'RemoveQueuedRequested': {
          const item = $.model.queue.find((row) => row.id === event.id)
          return $.evolve({ queue: $.model.queue.filter((row) => row.id !== event.id) }).run(
            ...(item?.files ?? []).map((file) => Release.make({ id: file.id })),
          )
        }
        case 'MoveQueuedRequested': {
          const queue = [...$.model.queue]
          const source = queue.findIndex((row) => row.id === event.id)
          const other = source + event.direction
          const current = queue[source]
          const destination = queue[other]
          if (!current || !destination) return $.model
          queue[source] = destination
          queue[other] = current
          return $.evolve({ queue })
        }
        case 'Focused':
        case 'Blurred':
          return $.model
      }
    },
  },
  view: (h, m) =>
    h.main.class('mx-auto mt-12 flex w-[520px] max-w-full flex-col gap-6 px-4').children(
      h.h1.class('text-lg').children('Native composer production probe'),
      m.visible &&
        InputMessage(h, {
          key: 'composer',
          props: {
            id: 'composer',
            value: m.value,
            files: m.files,
            queue: m.queue,
            disabled: m.disabled,
            status: m.streaming ? 'streaming' : 'idle',
            supportsQueue: true,
            supportsStop: true,
            supportsFiles: true,
            accept: ['text/plain', 'application/pdf'],
            liveMessage: m.result,
          },
          onEmit: (event) => Message.Observed({ event }),
        }),
      h.div.class('flex gap-4').children(
        h.button
          .id('streaming')
          .on('click', Message.ToggleStreaming())
          .children(m.streaming ? 'Set idle' : 'Set streaming'),
        h.button
          .id('disabled')
          .on('click', Message.ToggleDisabled())
          .children(m.disabled ? 'Enable' : 'Disable'),
        h.button.id('visible').on('click', Message.ToggleVisible()).children('Toggle composer'),
      ),
      h.output.id('receipt').children(m.result),
      h.pre.id('state').children(
        JSON.stringify({
          value: m.value,
          files: m.files,
          queue: m.queue,
          streaming: m.streaming,
        }),
      ),
    ),
})
const target = document.querySelector('#app')
if (!target) throw new Error('Missing production probe target')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, target)
  return yield* Effect.never
}).pipe(
  Effect.provide([Retain.layer, Send.layer, Release.layer]),
  Effect.provide(InputMessageFiles.layer),
  Effect.scoped,
  Effect.runFork,
)
