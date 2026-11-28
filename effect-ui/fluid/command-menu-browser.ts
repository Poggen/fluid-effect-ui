import { UiSchema } from '@effect/ui'
import { Html, BrowserHost } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { CommandMenuFooter } from './command-menu-parts.js'
import { CommandMenuDialog } from './command-menu-dialog.js'
import './native-menu-browser.css'
export const items = [
  {
    value: 'overview',
    label: 'Overview',
    description: 'Usage dashboard',
    group: 'Navigate',
    keywords: ['home'],
    shortcut: '⌘ 1',
  },
  { value: 'blocked', label: 'Unavailable', group: 'Navigate', disabled: true },
  {
    value: 'people',
    label: 'People',
    description: 'Team members',
    group: 'Navigate',
    shortcut: '⌘ 2',
  },
  { value: 'theme', label: 'Change theme', group: 'Actions', action: 'Change' },
]
const Message = UiSchema.TaggedEnum({
  Open: { open: Schema.Boolean },
  Query: { query: Schema.String },
  Pick: { value: Schema.String },
  Reject: {},
})
export const App = Html.component({
  name: 'CommandMenuProbe',
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    picked: Schema.String,
    reject: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ open: false, query: '', picked: '', reject: false }),
  update: {
    Open: ($, { open }) =>
      $.model.reject ? $.model : $.evolve({ open, query: open ? $.model.query : '' }),
    Query: ($, { query }) => ($.model.reject ? $.model : $.evolve({ query })),
    Pick: ($, { value }) => $.evolve({ picked: value, open: false, query: '' }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
  },
  view: (h, m) =>
    h.main.class('m-8').children(
      CommandMenuDialog(h, {
        key: 'command-dialog',
        onShortcut: (open) => Message.Open({ open }),
        props: { open: m.open },
        title: 'Global search',
        trigger: 'Search commands',
        onEmit: {
          RequestedOpen: () => Message.Open({ open: true }),
          RequestedClose: () => Message.Open({ open: false }),
          Settled: () => undefined,
        },
        menu: {
          key: 'commands',
          props: { id: 'commands', items, query: m.query },
          ariaLabel: 'Search commands',
          reducedMotion: 'always',
          footer: (activeItem) => CommandMenuFooter(h, { activeItem, inDialog: true, mac: true }),
          onEmit: {
            RequestedOpen: () => undefined,
            RequestedClose: () => undefined,
            RequestedInputValue: ({ inputValue, reason }) =>
              reason === 'input-change' ? Message.Query({ query: inputValue }) : undefined,
            Picked: ({ value }) =>
              typeof value === 'string' ? Message.Pick({ value }) : undefined,
            Highlighted: () => undefined,
            Settled: () => undefined,
          },
        },
      }),
      h.button
        .id('reject')
        .on('click', Message.Reject())
        .children(m.reject ? 'Rejecting' : 'Accepting'),
      h.output.children(JSON.stringify(m)),
    ),
})
const root = document.querySelector('#app')
if (root === null) throw new Error('Missing root')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
