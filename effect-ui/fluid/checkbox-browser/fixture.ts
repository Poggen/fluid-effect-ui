import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Checkbox } from '../checkbox.js'
import { RadioGroup } from '../radio-group.js'
import './styles.css'

const Message = UiSchema.TaggedEnum({
  Check: { checked: Schema.Boolean, indeterminate: Schema.Boolean },
  Pick: { value: Schema.NullOr(Schema.String) },
  Reject: {},
  Ignored: {},
})
const App = Html.component({
  name: 'NativeChoiceProbe',
  model: Schema.Struct({
    checked: Schema.Boolean,
    indeterminate: Schema.Boolean,
    value: Schema.NullOr(Schema.String),
    reject: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ checked: false, indeterminate: true, value: 'ssd', reject: false }),
  update: {
    Check: ($, { checked, indeterminate }) =>
      $.model.reject ? $.model : $.evolve({ checked, indeterminate }),
    Pick: ($, { value }) => ($.model.reject ? $.model : $.evolve({ value })),
    Ignored: ($) => $.model,
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
  },
  view: (h, m) =>
    h.form
      .id('choices')
      .class('m-8 flex flex-col gap-5 w-80')
      .children(
        Checkbox(h, {
          key: 'terms',
          props: {
            id: 'terms',
            label: 'Accept terms',
            name: 'terms',
            value: 'yes',
            checked: m.checked,
            indeterminate: m.indeterminate,
            required: true,
          },
          onEmit: Message.Check,
        }),
        Checkbox(h, {
          key: 'disabled',
          props: {
            id: 'disabled',
            label: 'Disabled',
            checked: true,
            disabled: true,
            name: 'disabled',
          },
          onEmit: () => Message.Ignored(),
        }),
        Checkbox(h, {
          key: 'readonly',
          props: {
            id: 'readonly',
            label: 'Read only',
            checked: false,
            readOnly: true,
            name: 'readonly',
          },
          onEmit: () => Message.Ignored(),
        }),
        RadioGroup(h, {
          key: 'storage',
          props: {
            id: 'storage',
            label: 'Storage',
            name: 'storage',
            value: m.value,
            required: true,
            items: [
              { value: 'ssd', label: 'SSD' },
              { value: 'tape', label: 'Tape', disabled: true },
              { value: 'hdd', label: 'HDD' },
            ],
          },
          onEmit: Message.Pick,
        }),
        h.button.attrs({ type: 'reset' }).children('Reset'),
        h.button
          .attrs({ type: 'button', id: 'reject' })
          .on('click', Message.Reject())
          .children(m.reject ? 'Rejecting' : 'Accepting'),
        h.output.children(JSON.stringify(m)),
      ),
})
const target = document.querySelector('#app')
if (target === null) throw new Error('Probe app root missing')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, target)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
