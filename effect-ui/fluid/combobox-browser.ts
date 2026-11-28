import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Combobox } from './combobox.js'
import { ContextMenu } from './context-menu.js'
import './native-menu-browser.css'
const Message = UiSchema.TaggedEnum({
  Open: {},
  Close: {},
  Typed: { text: Schema.String },
  Pick: { value: Schema.Union([Schema.String, Schema.Array(Schema.String), Schema.Null]) },
  OpenMenu: {},
  CloseMenu: {},
  Action: { value: Schema.String },
  Reject: {},
})
export const App = Html.component({
  name: 'FluidComboboxContextProbe',
  model: Schema.Struct({
    open: Schema.Boolean,
    text: Schema.String,
    values: Schema.Array(Schema.String),
    menuOpen: Schema.Boolean,
    action: Schema.String,
    reject: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ open: false, text: '', values: [], menuOpen: false, action: '', reject: false }),
  update: {
    Open: ($) => $.evolve({ open: true }),
    Close: ($) => $.evolve({ open: false }),
    Typed: ($, { text }) => $.evolve({ text }),
    Pick: ($, { value }) =>
      $.model.reject
        ? $.model
        : $.evolve({ values: typeof value === 'string' ? [value] : (value ?? []) }),
    OpenMenu: ($) => $.evolve({ menuOpen: true }),
    CloseMenu: ($) => $.evolve({ menuOpen: false }),
    Action: ($, { value }) => $.evolve({ action: value }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
  },
  view: (h, m) =>
    h.main.class('m-8 flex flex-col items-start gap-8').children(
      Combobox(h, {
        key: 'fruit',
        ariaLabel: 'Fruit',
        props: {
          id: 'fruit',
          multiple: true,
          name: 'fruit',
          open: m.open,
          inputValue: m.text,
          value: m.values,
          items: [
            { value: 'apple', label: 'Apple' },
            { value: 'blocked', label: 'Blocked', disabled: true },
            { value: 'pear', label: 'Pear' },
            { value: 'banana', label: 'Banana' },
          ],
        },
        onEmit: {
          RequestedOpen: () => Message.Open(),
          RequestedClose: () => Message.Close(),
          RequestedInputValue: ({ inputValue }) => Message.Typed({ text: inputValue }),
          Picked: ({ value }) => Message.Pick({ value }),
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      }),
      ContextMenu(h, {
        key: 'context',
        ariaLabel: 'File actions',
        trigger: 'Right click this file',
        props: {
          open: m.menuOpen,
          items: [
            { value: 'rename', label: 'Rename' },
            { value: 'delete', label: 'Delete' },
          ],
        },
        onEmit: {
          RequestedOpen: () => Message.OpenMenu(),
          RequestedClose: () => Message.CloseMenu(),
          Picked: ({ value }) => Message.Action({ value }),
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      }),
      h.button
        .id('reject')
        .on('click', Message.Reject())
        .children(m.reject ? 'Rejecting' : 'Accepting'),
      h.button.id('outside').children('Outside'),
      h.output.children(JSON.stringify(m)),
    ),
})
const root = document.querySelector('#app')
if (root === null) throw new Error('Missing root')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
