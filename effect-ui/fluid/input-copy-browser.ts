import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { InputCopy, createInputCopyLayer } from './input-copy.js'
import { InputField, InputGroup } from './input-group.js'
import './input-copy-browser.css'
const Message = UiSchema.TaggedEnum({
  Edited: { value: Schema.String },
  Result: { result: Schema.String },
  Toggle: {},
})
const App = Html.component({
  name: 'CopyGroupBrowser',
  model: Schema.Struct({ value: Schema.String, result: Schema.String, visible: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ value: 'saved token', result: '', visible: true }),
  update: {
    Edited: ($, { value }) => $.evolve({ value }),
    Result: ($, { result }) => $.evolve({ result }),
    Toggle: ($) => $.evolve({ visible: !$.model.visible }),
  },
  view: (h, m) =>
    h.main.class('p-8 flex flex-col gap-6 w-96').children(
      InputGroup(h, {
        children: [
          InputField(h, { id: 'name', value: m.value, label: 'Name', onUpdate: Message.Edited }),
          InputField(h, {
            id: 'readonly',
            value: 'read only',
            label: 'Read only',
            readOnly: true,
          }),
          InputField(h, { id: 'disabled', value: 'disabled', label: 'Disabled', disabled: true }),
        ],
      }),
      m.visible &&
        InputCopy(h, {
          key: 'copy',
          props: { id: 'copy', value: m.value, label: 'Token' },
          onEmit: {
            Copied: () => Message.Result({ result: 'success' }),
            CopyFailed: () => Message.Result({ result: 'failure' }),
          },
        }),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.output.children(m.result),
    ),
})
const target = document.querySelector('#app')
if (!target) throw new Error('Missing app')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, target)
  return yield* Effect.never
}).pipe(Effect.provide(createInputCopyLayer(document, navigator)), Effect.scoped, Effect.runFork)
