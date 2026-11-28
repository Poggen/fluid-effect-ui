import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Select } from './select.js'
import { Dropdown } from './dropdown.js'
import './native-menu-browser.css'
const Message = UiSchema.TaggedEnum({
  OpenSelect: {},
  CloseSelect: {},
  Pick: { value: Schema.Union([Schema.String, Schema.Array(Schema.String), Schema.Null]) },
  OpenMenu: {},
  CloseMenu: {},
  Action: { value: Schema.String },
  Reject: {},
  Ignore: {},
})
const App = Html.component({
  name: 'FluidNativeMenusProbe',
  model: Schema.Struct({
    selectOpen: Schema.Boolean,
    menuOpen: Schema.Boolean,
    value: Schema.NullOr(Schema.String),
    last: Schema.String,
    reject: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ selectOpen: false, menuOpen: false, value: null, last: '', reject: false }),
  update: {
    OpenSelect: ($) => $.evolve({ selectOpen: true }),
    CloseSelect: ($) => $.evolve({ selectOpen: false }),
    Pick: ($, { value }) =>
      $.model.reject ? $.model : $.evolve({ value: typeof value === 'string' ? value : null }),
    OpenMenu: ($) => $.evolve({ menuOpen: true }),
    CloseMenu: ($) => $.evolve({ menuOpen: false }),
    Action: ($, { value }) => $.evolve({ last: value }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
    Ignore: ($) => $.model,
  },
  view: (h, m) =>
    h.main.class('m-8 flex flex-col items-start gap-8').children(
      Select(h, {
        key: 'filter',
        ariaLabel: 'Add filter',
        props: {
          ...(new URLSearchParams(location.search).has('nativeHover')
            ? { highlightItemOnHover: true }
            : {}),
          id: 'add-filter',
          open: m.selectOpen,
          value: m.value,
          placeholder: 'Add filter',
          name: 'filter',
          items: [
            { value: 'status', label: 'Status' },
            { value: 'disabled', label: 'Disabled', disabled: true },
            { value: 'owner', label: 'Owner' },
          ],
        },
        onEmit: {
          RequestedOpen: () => Message.OpenSelect(),
          RequestedClose: () => Message.CloseSelect(),
          Picked: ({ value }) => Message.Pick({ value }),
          Settled: () => Message.Ignore(),
        },
      }),
      Dropdown(h, {
        key: 'actions',
        ariaLabel: 'Actions',
        trigger: 'Actions',
        props: {
          open: m.menuOpen,
          items: [
            { value: 'edit', label: 'Edit' },
            { value: 'archive', label: 'Archive' },
          ],
        },
        onEmit: {
          RequestedOpen: () => Message.OpenMenu(),
          RequestedClose: () => Message.CloseMenu(),
          Picked: ({ value }) => Message.Action({ value }),
          Highlighted: () => Message.Ignore(),
          RequestedQuery: () => Message.Ignore(),
          Settled: () => Message.Ignore(),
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
