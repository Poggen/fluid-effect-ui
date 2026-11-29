/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Dropdown } from '@effect-ui-visuals/fluid/dropdown'
import { InputField } from '@effect-ui-visuals/fluid/input-group'
import {
  Sidebar,
  SidebarAccountFooter,
  SidebarActionButton,
  SidebarBranch,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInsetTopbar,
  SidebarMenu,
  SidebarMenuRow,
  SidebarSection,
  SidebarShell,
  SidebarTrigger,
} from '@effect-ui-visuals/fluid/sidebar'
import { type Scope, Schema } from 'effect'
import { Appearance } from './preferences'
import { dateControlSelect, dateControlSwitch } from './date-playground-controls'
import { Examples } from './examples'
import { SidebarSettings } from './sidebar-settings-demos'
import { SidebarCallouts } from './sidebar-callout-demos'
import {
  AI_NAV,
  AI_THREADS,
  AI_WORKSPACE,
  SIDEBAR_PROJECT_THREADS,
  WIKI_PRIVATE,
  WIKI_RECENT,
  WIKI_SHARED,
  sidebarIcon as icon,
} from './sidebar-example-data'
import userImage from './assets/micka.png'

const Layout = Schema.Literals(['sidebar', 'floating', 'inset'])
const Peek = Schema.Literals(['none', 'hover', 'click'])
const ConfigFlag = Schema.Literals([
  'horizontalHeader',
  'headerAction',
  'collapsibleSections',
  'rowActions',
  'accountFooter',
])
const config = {
  layout: 'inset',
  peek: 'none',
  horizontalHeader: false,
  headerAction: true,
  collapsibleSections: true,
  rowActions: true,
  accountFooter: true,
} as const
const projectLabels = Object.keys(SIDEBAR_PROJECT_THREADS)
const Message = UiSchema.TaggedEnum({
  Selected: { label: Schema.String },
  Expanded: { label: Schema.String, open: Schema.Boolean },
  Query: { value: Schema.String },
  Menu: { value: Schema.NullOr(Schema.String) },
  Action: { label: Schema.String },
  Layout: { value: Layout },
  Peek: { value: Peek },
  Config: { key: ConfigFlag, checked: Schema.Boolean },
  Reset: {},
})
const wiki = [
  { label: 'Private', branches: WIKI_PRIVATE },
  { label: 'Shared', branches: WIKI_SHARED },
  { label: 'Recent', branches: WIKI_RECENT },
]
const layouts = [
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'floating', label: 'Floating' },
  { value: 'inset', label: 'Inset' },
] as const

export const SidebarAdvancedDemos = Html.component({
  name: 'Showcase.SidebarAdvancedDemos',
  props: Schema.Struct({ variant: Schema.String, appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    current: Schema.String,
    query: Schema.String,
    lastAction: Schema.String,
    menu: Schema.NullOr(Schema.String),
    openBranches: Schema.Record(Schema.String, Schema.Boolean),
    layout: Layout,
    peek: Peek,
    horizontalHeader: Schema.Boolean,
    headerAction: Schema.Boolean,
    collapsibleSections: Schema.Boolean,
    rowActions: Schema.Boolean,
    accountFooter: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    ...config,
    current:
      props.variant === 'playground' ? SIDEBAR_PROJECT_THREADS['fluid-functionalism'][0].label : '',
    query: '',
    lastAction: '',
    menu: null,
    openBranches: {
      Private: false,
      Shared: true,
      Recent: true,
      Today: true,
      Yesterday: true,
      Threads: true,
      ...Object.fromEntries(projectLabels.map((label) => [label, true])),
    },
  }),
  update: {
    Selected: ($, { label }) => $.evolve({ current: label }),
    Expanded: ($, { label, open }) =>
      $.evolve({ openBranches: { ...$.model.openBranches, [label]: open } }),
    Query: ($, { value }) => $.evolve({ query: value }),
    Menu: ($, { value }) => $.evolve({ menu: value }),
    Action: ($, { label }) => $.evolve({ lastAction: label, menu: null }),
    Layout: ($, { value }) => $.evolve({ layout: value, menu: null }),
    Peek: ($, { value }) => $.evolve({ peek: value, menu: null }),
    Config: ($, { key, checked }) => $.evolve({ [key]: checked }),
    Reset: ($) =>
      $.evolve({
        ...config,
        query: '',
        menu: null,
        current: SIDEBAR_PROJECT_THREADS['fluid-functionalism'][0].label,
        openBranches: Object.fromEntries(projectLabels.map((label) => [label, true])),
      }),
  },
  view: (h, model) => {
    const { shape, size } = h.props.appearance
    const variant = h.props.variant
    const compact = size === 'compact'
    const playground = variant === 'playground'
    const action = (label: string, glyph: string) =>
      SidebarActionButton(h, label, shape)
        .on('click', Message.Action({ label }))
        .children(icon(h, glyph))
    const header = (horizontal: boolean) =>
      h.div.class('flex w-full min-w-0 flex-col gap-2').children(
        h.div
          .class('flex min-w-0 items-center gap-2 px-2 py-1')
          .children(
            h.span
              .class(
                'grid size-6 shrink-0 place-content-center rounded-md bg-foreground text-xs text-background',
              )
              .children('A'),
            h.span
              .class('min-w-0 flex-1 truncate text-sm font-medium')
              .children(playground ? 'Acme Inc' : AI_WORKSPACE),
            horizontal && action('Search', 'search'),
            horizontal && (!playground || model.headerAction) && action('New thread', 'plus'),
            horizontal && variant === 'alignment' && action('Workspace settings', 'settings'),
          ),
        !horizontal &&
          InputField(h, {
            id: variant + '-search',
            label: 'Search workspace',
            labelHidden: true,
            placeholder: 'Search',
            icon: icon(h, 'search'),
            value: model.query,
            shape,
            size: 'compact',
            onUpdate: Message.Query,
          }),
        playground && !horizontal && model.headerAction && list([row('New', 'plus')]),
      )
    const account = (key: string) =>
      SidebarAccountFooter(h, {
        key,
        ariaLabel: 'Open user menu',
        trigger: h.span
          .class('flex items-center gap-2')
          .children(
            h.img
              .attrs({ src: userImage, alt: '', width: '20', height: '20' })
              .class('size-5 shrink-0 rounded-full'),
            h.span.class('truncate text-foreground').children('Micka Touillaud'),
          ),
        shape,
        size,
        props: {
          open: model.menu === key,
          items: [
            { value: 'Profile', label: 'Profile' },
            { value: 'Settings', label: 'Settings' },
            { value: 'Log out', label: 'Log out' },
          ],
        },
        onEmit: (event) =>
          event._tag === 'RequestedOpen'
            ? Message.Menu({ value: key })
            : event._tag === 'RequestedClose'
              ? Message.Menu({ value: null })
              : event._tag === 'Picked'
                ? Message.Action({ label: event.value })
                : undefined,
      })
    const footer = (key: string, horizontal: boolean) =>
      h.div
        .class(horizontal ? 'flex items-center gap-1 pr-1.5' : 'flex flex-col gap-2')
        .children(
          h.div.class('min-w-0 flex-1').children(account(key)),
          horizontal && action('New message', 'plus'),
          horizontal && action('Account settings', 'settings'),
        )
    const row = (label: string, glyph?: string, badge?: string) =>
      SidebarMenuRow(h, {
        label,
        badge,
        shape,
        compact,
        icon: glyph ? icon(h, glyph) : undefined,
        active: model.current === label,
        onPress: Message.Selected({ label }),
      })
    const list = (children: View.Children<typeof Message.Type, Scope.Scope>) =>
      h.ul.class('relative flex min-w-0 flex-col').children(children)
    const branch = (
      label: string,
      glyph: string,
      children: readonly { label: string; icon?: string; badge?: string }[],
    ) =>
      SidebarBranch(h, {
        key: label,
        label,
        shape,
        compact,
        icon: icon(h, glyph),
        open: model.openBranches[label] ?? false,
        onToggle: (open) => Message.Expanded({ label, open }),
        children: children.map(({ label, icon: glyph, badge }) => row(label, glyph, badge)),
      })
    const filter = (label: string) => label.toLowerCase().includes(model.query.toLowerCase().trim())
    const workspace = (nested: boolean) =>
      SidebarSection(h, {
        key: 'workspace',
        label: 'Workspace',
        shape,
        children: [
          list(
            AI_NAV.filter(({ label }) => filter(label)).map(({ label, icon: glyph, children }) =>
              nested ? branch(label, glyph, children) : row(label, glyph),
            ),
          ),
        ],
      })
    const threadActions = (label: string, key: string) => [
      action('Branch ' + label, 'branch'),
      action('Share ' + label, 'link'),
      Dropdown(h, {
        key,
        trigger: '',
        renderTrigger: (parts) =>
          parts
            .trigger({ element: SidebarActionButton(h, 'More options for ' + label, shape) })
            .children(icon(h, 'more')),
        ariaLabel: 'Thread actions',
        shape,
        size,
        props: {
          open: model.menu === key,
          side: 'bottom',
          align: 'start',
          items: [
            { value: 'Rename', label: 'Rename' },
            { value: 'Delete', label: 'Delete' },
          ],
        },
        onEmit: (event) =>
          event._tag === 'RequestedOpen'
            ? Message.Menu({ value: key })
            : event._tag === 'RequestedClose'
              ? Message.Menu({ value: null })
              : event._tag === 'Picked'
                ? Message.Action({ label: event.value + ' ' + label })
                : undefined,
      }),
    ]
    const threads = (all: boolean, actions: boolean) =>
      SidebarSection(h, {
        key: 'threads',
        label: 'Threads',
        shape,
        actions: actions
          ? [
              action('New thread', 'plus'),
              action('Filter threads', 'sliders'),
              variant === 'alignment' && action('Thread settings', 'settings'),
            ]
          : undefined,
        collapsible: actions
          ? {
              open: model.openBranches.Threads ?? false,
              onToggle: (open) => Message.Expanded({ label: 'Threads', open }),
            }
          : undefined,
        children: [
          list(
            (all ? AI_THREADS : AI_THREADS.slice(0, 3))
              .filter(({ label }) => filter(label))
              .map(({ label, status, badge }, index) =>
                SidebarMenuRow(h, {
                  label,
                  badge,
                  status: status === 'active' ? 'unread' : status,
                  shape,
                  compact,
                  active: model.current === label,
                  actions: actions ? threadActions(label, 'thread-' + index) : undefined,
                  onPress: Message.Selected({ label }),
                }),
              ),
          ),
        ],
      })
    const projects = () =>
      Object.entries(SIDEBAR_PROJECT_THREADS).map(([label, items]) =>
        SidebarSection(h, {
          key: label,
          label,
          shape,
          actions: [action('New thread in ' + label, 'plus')],
          collapsible: model.collapsibleSections
            ? {
                open: model.openBranches[label] ?? true,
                onToggle: (open) => Message.Expanded({ label, open }),
              }
            : undefined,
          children: [
            list(
              items
                .filter((item) => filter(item.label))
                .map(({ label, status }, index) =>
                  SidebarMenuRow(h, {
                    label,
                    status,
                    shape,
                    compact,
                    active: model.current === label,
                    actions: model.rowActions
                      ? threadActions(label, 'project-thread-' + label + '-' + index)
                      : undefined,
                    onPress: Message.Selected({ label }),
                  }),
                ),
            ),
          ],
        }),
      )
    const frame = (children: View.Children<typeof Message.Type, Scope.Scope>, square = false) =>
      h.div
        .class(
          'relative flex min-h-0 w-full overflow-hidden bg-background ' +
            (square ? 'aspect-square' : 'h-[560px] md:h-[640px]'),
        )
        .children(children)
    const shell = (
      layout: typeof Layout.Type,
      peek: typeof Peek.Type,
      open: boolean,
      mobile: boolean,
      nested = false,
    ) =>
      SidebarShell<typeof Message.Type, Scope.Scope>(h, {
        key: 'demonstration-' + variant,
        props: {
          id: 'sidebar-' + variant,
          variant: layout,
          width: playground || mobile ? 256 : 208,
          peek,
          defaultOpen: open,
          persist: false,
          shortcut: '[',
          ...(mobile ? {} : { mobileBreakpoint: 0 }),
        },
        title: 'Workspace navigation',
        showCloseButton: mobile,
        content: ({ occurrence }) => [
          SidebarHeader(h, { children: [header(playground && model.horizontalHeader)] }),
          SidebarContent(h, { children: playground ? projects() : [workspace(nested)] }),
          (!playground || model.accountFooter) &&
            SidebarFooter(h, { children: [footer('account-' + occurrence, playground)] }),
        ],
        inset: (parts) => [
          SidebarInsetTopbar(h, {
            trigger: SidebarTrigger(h, { parts, compact }),
            children: playground
              ? []
              : [h.span.class('text-sm text-muted-foreground').children(model.current)],
          }),
        ],
      })
    if (playground) {
      const flag = (key: typeof ConfigFlag.Type, label: string) =>
        dateControlSwitch(h, {
          ...h.props.appearance,
          id: 'sidebar-playground-' + key,
          label,
          checked: model[key],
          onToggle: (checked) => Message.Config({ key, checked }),
        })
      return Examples(h, {
        key: 'sidebar-docs',
        props: { doc: 'sidebar', appearance: h.props.appearance },
        slots: {
          desktopPreferences: h.slots.desktopPreferences,
          playgroundPreview: frame([shell(model.layout, model.peek, true, false)]),
          playgroundControls: h.section
            .attr('aria-label', 'Sidebar playground controls')
            .class('space-y-3')
            .children(
              h.div
                .class('flex items-center justify-between gap-2 border-b border-border px-2 pb-2')
                .children(
                  h.h2.class('text-site-caption font-medium').children('Playground variant'),
                  Button(h, {
                    variant: 'ghost',
                    shape,
                    buttonSize: 'compact',
                    onPress: Message.Reset(),
                    children: ['Reset'],
                  }),
                ),
              h.fieldset.class('min-w-0 space-y-1 px-2').children(
                h.legend.class('text-site-caption font-medium').children('Layout'),
                dateControlSelect(h, {
                  shape,
                  size,
                  id: 'sidebar-playground-layout',
                  label: 'Design',
                  value: model.layout,
                  options: layouts.map(({ value, label }) => [value, label]),
                  open: model.menu === 'layout',
                  onOpen: (open) => Message.Menu({ value: open ? 'layout' : null }),
                  onPick: (value) =>
                    Schema.is(Layout)(value)
                      ? Message.Layout({ value })
                      : Message.Menu({ value: null }),
                }),
                dateControlSelect(h, {
                  shape,
                  size,
                  id: 'sidebar-playground-peek',
                  label: 'Collapsed',
                  value: model.peek,
                  options: [
                    ['none', 'None'],
                    ['hover', 'Peek on hover'],
                    ['click', 'Peek on click'],
                  ],
                  open: model.menu === 'peek',
                  onOpen: (open) => Message.Menu({ value: open ? 'peek' : null }),
                  onPick: (value) =>
                    Schema.is(Peek)(value)
                      ? Message.Peek({ value })
                      : Message.Menu({ value: null }),
                }),
              ),
              h.fieldset
                .class('min-w-0 space-y-1 px-2')
                .children(
                  h.legend.class('text-site-caption font-medium').children('Header'),
                  flag('horizontalHeader', 'Horizontal stacking'),
                  flag('headerAction', 'New action'),
                ),
              h.fieldset
                .class('min-w-0 space-y-1 px-2')
                .children(
                  h.legend.class('text-site-caption font-medium').children('Sections'),
                  flag('collapsibleSections', 'Collapsible sections'),
                  flag('rowActions', 'Row actions'),
                ),
              h.fieldset
                .class('min-w-0 space-y-1 px-2')
                .children(
                  h.legend.class('text-site-caption font-medium').children('Footer'),
                  flag('accountFooter', 'Account menu'),
                ),
            ),
        },
      })
    }
    if (variant.startsWith('layout-'))
      return frame([shell(phraseLayout(variant), 'hover', true, false)])
    if (variant === 'collapse-click' || variant === 'collapse-hover')
      return frame(
        [
          shell(
            'inset',
            variant === 'collapse-click' ? 'click' : 'hover',
            variant !== 'collapse-click',
            false,
            true,
          ),
        ],
        true,
      )
    if (variant === 'settings')
      return SidebarSettings(h, { key: 'settings', props: { appearance: h.props.appearance } })
    const horizontal = variant === 'header-horizontal' || variant === 'alignment'
    const railContent =
      variant === 'nesting'
        ? wiki.map(({ label, branches }) =>
            SidebarSection(h, {
              key: label,
              label,
              shape,
              collapsible: {
                open: model.openBranches[label] ?? false,
                onToggle: (open) => Message.Expanded({ label, open }),
              },
              children: [
                list(branches.map(({ label, icon, children }) => branch(label, icon, children))),
              ],
            }),
          )
        : [threads(variant === 'actions', variant === 'actions' || variant === 'alignment')]
    return frame(
      [
        Sidebar(h, {
          key: 'rail-' + variant,
          props: { open: true },
          ariaLabel: 'Workspace sidebar',
          collapsible: 'none',
          width: 256,
          className: 'max-w-full max-sm:w-full!',
          onEmit: () => undefined,
          header: header(horizontal),
          children: [SidebarMenu(h, { shape, children: railContent })],
          footer: h.div.children(
            variant.startsWith('callout-') &&
              SidebarCallouts(h, {
                key: 'callouts',
                props: { variant, appearance: h.props.appearance },
              }),
            footer('account', horizontal),
          ),
        }),
        h.div
          .class('hidden min-w-0 flex-1 sm:block')
          .children(
            h.output
              .class('block px-3 py-2 text-sm text-muted-foreground')
              .children(model.lastAction || model.current),
          ),
        variant === 'alignment' &&
          h.div
            .class('pointer-events-none absolute inset-y-0 left-0 z-20 w-64 max-w-full opacity-35')
            .attr('aria-hidden', 'true')
            .children(
              [14, 38, 42, 66, 70, 94].map((inset) =>
                h.span.class('absolute inset-y-0 w-px bg-info').style({ right: inset + 'px' }),
              ),
            ),
      ],
      variant.startsWith('header-') || variant.startsWith('callout-'),
    )
  },
})
function phraseLayout(variant: string): typeof Layout.Type {
  return variant === 'layout-floating'
    ? 'floating'
    : variant === 'layout-inset'
      ? 'inset'
      : 'sidebar'
}
