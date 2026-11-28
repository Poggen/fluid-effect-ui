import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Sidebar, SidebarAccountFooter } from './sidebar.js'
import { NavMenu } from './nav-menu.js'
import './native-menu-browser.css'
const Message = UiSchema.TaggedEnum({
  Toggle: { open: Schema.Boolean },
  Open: {},
  Close: {},
  Pick: { value: Schema.String },
  Ignore: {},
})
const App = Html.component({
  name: 'SidebarProbe',
  model: Schema.Struct({ open: Schema.Boolean, menu: Schema.Boolean, last: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: true, menu: false, last: '' }),
  update: {
    Toggle: ($, { open }) => $.evolve({ open }),
    Open: ($) => $.evolve({ menu: true }),
    Close: ($) => $.evolve({ menu: false }),
    Pick: ($, { value }) => $.evolve({ last: value }),
    Ignore: ($) => $.model,
  },
  view: (h, m) =>
    h.main.class('flex h-screen min-h-0').children(
      Sidebar(h, {
        key: 'sidebar',
        props: { open: m.open },
        onEmit: {
          Toggled: ({ open }) => Message.Toggle({ open }),
          Settled: () => Message.Ignore(),
        },
        header: h.div.children('Workspace'),
        children: [
          NavMenu(h, {
            key: 'nav',
            ariaLabel: 'Workspace pages',
            current: 'overview',
            items: [
              { value: 'overview', label: 'Overview', href: '#overview' },
              { value: 'disabled', label: 'Disabled', href: '#disabled', disabled: true },
              { value: 'people', label: 'People', href: '#people' },
              ...Array.from({ length: 50 }, (_, i) => ({
                value: `item${i}`,
                label: `Item ${i}`,
                href: `#item${i}`,
              })),
            ],
          }),
        ],
        footer: SidebarAccountFooter(h, {
          key: 'account',
          ariaLabel: 'Account menu',
          trigger: h.span.children('Oscar · Account'),
          props: {
            open: m.menu,
            items: [
              { value: 'profile', label: 'Profile' },
              { value: 'sign-out', label: 'Sign out' },
            ],
          },
          onEmit: {
            RequestedOpen: () => Message.Open(),
            RequestedClose: () => Message.Close(),
            Picked: ({ value }) => Message.Pick({ value }),
            Highlighted: () => Message.Ignore(),
            RequestedQuery: () => Message.Ignore(),
            Settled: () => Message.Ignore(),
          },
        }),
      }),
      h.section
        .class('flex-1 p-8')
        .children(
          h.button.id('outside').children('Outside'),
          h.output.id('status').children(m.last),
        ),
    ),
})
const root = document.querySelector('#app')
if (root === null) throw new Error('missing app')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
