import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { NavMenu } from '@effect-ui-visuals/fluid/nav-menu'
import {
  Sidebar,
  SidebarAccountFooter,
  SidebarContent,
  SidebarHeader,
  SidebarInsetTopbar,
  SidebarShell,
  SidebarTrigger,
} from '@effect-ui-visuals/fluid/sidebar'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { SidebarAdvancedDemos } from './sidebar-advanced-demos'

const Message = UiSchema.TaggedEnum({
  Toggled: { open: Schema.Boolean },
  AccountOpen: { open: Schema.Boolean },
  Picked: { label: Schema.String },
})

export const SidebarDemos = Html.component({
  name: 'Showcase.SidebarDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optional(Schema.String) }),
  model: Schema.Struct({
    open: Schema.Boolean,
    accountOpen: Schema.Boolean,
    lastAction: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({ open: true, accountOpen: false, lastAction: '' }),
  update: {
    Toggled: ($, { open }) => $.evolve({ open, accountOpen: false }),
    AccountOpen: ($, { open }) => $.evolve({ accountOpen: open }),
    Picked: ($, { label }) => $.evolve({ lastAction: label, accountOpen: false }),
  },
  view: (h, { open, accountOpen, lastAction }) => {
    const variant = h.props.variant
    if (variant !== undefined && variant !== 'basic' && variant !== 'inset')
      return SidebarAdvancedDemos(h, {
        key: variant,
        props: { variant, appearance: h.props.appearance },
      })
    const { shape, size } = h.props.appearance
    return h.div.class('space-y-6').children(
      h.props.variant !== 'inset' &&
        h.div.class('border-border flex h-96 min-h-0 border').children(
          Sidebar(h, {
            key: 'workspace-sidebar',
            ariaLabel: 'Workspace sidebar',
            props: { open },
            width: 190,
            onEmit: {
              Toggled: ({ open }) => Message.Toggled({ open }),
              Settled: () => undefined,
            },
            header: h.strong.class('px-2 py-1 text-sm').children('Workspace'),
            children: [
              NavMenu(h, {
                key: 'workspace-nav',
                ariaLabel: 'Workspace links',
                current: 'overview',
                size,
                shape,
                items: [
                  { value: 'overview', label: 'Overview', href: '#overview' },
                  { value: 'reports', label: 'Reports', href: '#reports' },
                  { value: 'billing', label: 'Billing', href: '#billing', disabled: true },
                  ...Array.from({ length: 20 }, (_, index) => ({
                    value: 'project-' + index,
                    label: 'Project ' + (index + 1),
                    href: '#project-' + index,
                  })),
                ],
              }),
            ],
            footer: SidebarAccountFooter(h, {
              key: 'account-menu',
              ariaLabel: 'Account',
              trigger: 'Jordan',
              shape,
              size,
              props: {
                open: accountOpen,
                items: [
                  { value: 'Profile', label: 'Profile' },
                  { value: 'Sign out', label: 'Sign out' },
                ],
              },
              onEmit: {
                RequestedOpen: () => Message.AccountOpen({ open: true }),
                RequestedClose: () => Message.AccountOpen({ open: false }),
                Picked: ({ value }) => Message.Picked({ label: value }),
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined,
              },
            }),
          }),
          h.div.class('flex-1 p-4 text-sm').children(h.output.children(lastAction || 'Overview')),
        ),
      h.props.variant !== 'basic' &&
        h.div.class('h-96 min-h-0 border border-border').children(
          SidebarShell(h, {
            key: 'inset-shell',
            props: {
              id: 'inset-shell',
              variant: 'inset',
              peek: 'hover',
              width: 256,
              defaultOpen: true,
            },
            title: 'Workspace navigation',
            content: ({ occurrence }) => [
              SidebarHeader(h, {
                children: [h.span.class('text-sm font-medium').children('Workspace')],
              }),
              SidebarContent(h, {
                children: [
                  NavMenu(h, {
                    key: 'links-' + occurrence,
                    ariaLabel: 'Project navigation',
                    current: 'overview',
                    shape,
                    size,
                    items: [
                      { value: 'overview', label: 'Overview', href: '#workspace-overview' },
                      { value: 'reports', label: 'Reports', href: '#workspace-reports' },
                      { value: 'settings', label: 'Settings', href: '#workspace-settings' },
                    ],
                  }),
                ],
              }),
            ],
            inset: (parts) => [
              SidebarInsetTopbar(h, {
                trigger: SidebarTrigger(h, { parts, compact: size === 'compact' }),
                children: [h.h2.class('text-sm font-medium').children('Overview')],
              }),
              h.p
                .class('px-3 text-sm text-muted-foreground')
                .children('Drag the sidebar edge to resize or collapse it.'),
            ],
          }),
        ),
    )
  },
})
