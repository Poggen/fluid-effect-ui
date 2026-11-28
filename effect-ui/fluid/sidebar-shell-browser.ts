import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import {
  SidebarShell,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarAccountFooter,
  SidebarInsetTopbar,
  SidebarTrigger,
} from './sidebar.js'
import { NavMenu } from './nav-menu.js'
import { Tooltip } from './tooltip.js'
import './native-menu-browser.css'
const side = new URLSearchParams(location.search).get('side') === 'right' ? 'right' : 'left'
const Message = UiSchema.TaggedEnum({
  Open: {},
  Close: {},
  OpenTooltip: {},
  CloseTooltip: {},
  Ignore: {},
  Team: {},
})
const App = Html.component({
  name: 'SidebarShellProbe',
  model: Schema.Struct({ menu: Schema.Boolean, tooltip: Schema.Boolean, current: Schema.String }),
  message: Message,
}).make({
  init: () => ({ menu: false, tooltip: false, current: '/' }),
  update: {
    Open: ($) => $.evolve({ menu: true }),
    Close: ($) => $.evolve({ menu: false }),
    OpenTooltip: ($) => $.evolve({ tooltip: true }),
    CloseTooltip: ($) => $.evolve({ tooltip: false }),
    Ignore: ($) => $.model,
    Team: ($) => $.evolve({ current: '/team' }),
  },
  view: (h, m) =>
    SidebarShell(h, {
      key: 'shell',
      props: {
        id: 'agent-stats-sidebar',
        variant: 'inset',
        side,
        peek: 'hover',
        defaultOpen: true,
        width: 256,
        persist: true,
      },
      className: 'h-screen',
      content: ({ occurrence }) => [
        SidebarHeader(h, { children: [h.div.class('px-2 py-3').children('Agent Stats')] }),
        SidebarContent(h, {
          children: [
            h.div.class('p-2').children(
              NavMenu(h, {
                key: `nav-${occurrence}`,
                ariaLabel: 'Reports',
                current: m.current,
                items: [
                  { value: '/', href: '#overview', label: 'Overview' },
                  { value: '/people', href: '#people', label: 'People' },
                  { value: '/team', href: '#team', label: 'Team costs' },
                  ...Array.from({ length: 30 }, (_, i) => ({
                    value: `${i}`,
                    href: `#${i}`,
                    label: `Report ${i}`,
                  })),
                ],
              }),
            ),
          ],
        }),
        SidebarFooter(h, {
          children: [
            SidebarAccountFooter(h, {
              key: `account-${occurrence}`,
              ariaLabel: 'Account menu',
              trigger: 'Oscar',
              props: { open: m.menu, items: [{ value: 'out', label: 'Sign out' }] },
              onEmit: {
                RequestedOpen: () => Message.Open(),
                RequestedClose: () => Message.Close(),
                Picked: () => Message.Close(),
                Highlighted: () => Message.Ignore(),
                RequestedQuery: () => Message.Ignore(),
                Settled: () => Message.Ignore(),
              },
            }),
          ],
        }),
      ],
      inset: (parts) => [
        SidebarInsetTopbar(h, {
          trigger: Tooltip(h, {
            key: 'toggle-tooltip',
            props: { open: m.tooltip, side: 'bottom', describesTrigger: true },
            label: (parts.mobile ? parts.mobileOpen : parts.open)
              ? 'Close sidebar'
              : 'Open sidebar',
            onEmit: {
              RequestedOpen: () => Message.OpenTooltip(),
              RequestedClose: () => Message.CloseTooltip(),
            },
            trigger: (tooltip) => tooltip.trigger(SidebarTrigger(h, { parts })),
          }),
          children: [h.span.children('Overview')],
        }),
        h.main
          .class('flex-1 p-6')
          .children(
            h.button.id('outside').children('Main action'),
            h.button.on('click', Message.Team()).children('Select team'),
            h.input.attr('aria-label', 'Type here'),
          ),
      ],
    }),
})
const root = document.querySelector('#app')
if (root === null) throw Error('missing root')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
