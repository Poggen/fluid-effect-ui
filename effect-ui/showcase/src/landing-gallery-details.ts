import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Breadcrumb } from '@effect-ui-visuals/fluid/breadcrumb'
import { Calendar } from '@effect-ui-visuals/fluid/calendar'
import { InputMessage } from '@effect-ui-visuals/fluid/input-message'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { NavMenu } from '@effect-ui-visuals/fluid/nav-menu'
import { Sidebar } from '@effect-ui-visuals/fluid/sidebar'
import { DateTime, Schema } from 'effect'
import { tableDemo } from './composition-demos'
import { Appearance } from './preferences'

const SidebarMessage = UiSchema.TaggedEnum({ Toggled: { open: Schema.Boolean } })
export const GallerySidebar = Html.component({
  name: 'Showcase.GallerySidebar',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: SidebarMessage,
}).make({
  init: () => true,
  update: { Toggled: ($, { open }) => $.set(open) },
  view: (h, open) =>
    h.div.class('flex h-[420px] min-h-0 overflow-hidden border border-border').children(
      Sidebar(h, {
        key: 'gallery-sidebar',
        props: { open },
        width: 190,
        ariaLabel: 'Gallery workspace sidebar',
        onEmit: { Toggled: SidebarMessage.Toggled, Settled: () => undefined },
        header: h.strong.class('text-sm').children('Workspace'),
        children: [
          NavMenu(h, {
            key: 'gallery-nav',
            ariaLabel: 'Gallery workspace links',
            current: 'overview',
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            items: [
              { value: 'overview', label: 'Overview', href: '#fluid-sidebar' },
              { value: 'reports', label: 'Reports', href: '#fluid-table' },
              { value: 'settings', label: 'Settings', href: '#fluid-sidebar', disabled: true },
            ],
          }),
        ],
        footer: h.span.class('text-sm text-muted-foreground').children('Jordan · Personal'),
      }),
      h.div.class('min-w-0 flex-1 p-4 text-sm').children('Overview'),
    ),
})

const CalendarMessage = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  MonthChanged: { month: Schema.DateTimeUtc },
})
const day = (date: string) => DateTime.makeUnsafe(date + 'T00:00:00Z')
export const GalleryCalendar = Html.component({
  name: 'Showcase.GalleryCalendar',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc }),
  message: CalendarMessage,
}).make({
  init: () => ({ date: day('2026-11-17'), month: day('2026-11-01') }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    MonthChanged: ($, { month }) => $.evolve({ month }),
  },
  view: (h, { date, month }) =>
    h.div.class('flex justify-center').children(
      Calendar(h, {
        key: 'landing-calendar',
        value: date,
        month,
        today: day('2026-11-27'),
        compact: h.props.appearance.size === 'compact',
        locale: 'en-US',
        onPicked: (date) => CalendarMessage.Picked({ date }),
        onRequestedMonth: (month) => CalendarMessage.MonthChanged({ month }),
      }),
    ),
})

export const GalleryTable = Html.component({
  name: 'Showcase.GalleryTable',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => tableDemo(h, h.props.appearance),
})

const SwitchMessage = UiSchema.TaggedEnum({
  Notifications: { checked: Schema.Boolean },
  Sound: { checked: Schema.Boolean },
})
export const GallerySwitch = Html.component({
  name: 'Showcase.GallerySwitch',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ notifications: Schema.Boolean, sound: Schema.Boolean }),
  message: SwitchMessage,
}).make({
  init: () => ({ notifications: true, sound: false }),
  update: {
    Notifications: ($, { checked }) => $.evolve({ notifications: checked }),
    Sound: ($, { checked }) => $.evolve({ sound: checked }),
  },
  view: (h, { notifications, sound }) =>
    h.div.class('flex flex-col items-start gap-3').children(
      Switch(h, {
        key: 'notifications',
        props: {
          id: 'gallery-notifications',
          label: 'Notifications',
          checked: notifications,
          shape: h.props.appearance.shape,
          size: h.props.appearance.size,
        },
        onEmit: SwitchMessage.Notifications,
      }),
      Switch(h, {
        key: 'sound',
        props: {
          id: 'gallery-sound',
          label: 'Sound effects',
          checked: sound,
          shape: h.props.appearance.shape,
          size: h.props.appearance.size,
        },
        onEmit: SwitchMessage.Sound,
      }),
    ),
})
const ComposerMessage = UiSchema.TaggedEnum({
  Edited: { value: Schema.String },
  Sent: { text: Schema.String },
})
export const GalleryComposer = Html.component({
  name: 'Showcase.GalleryComposer',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ value: Schema.String, sent: Schema.String }),
  message: ComposerMessage,
}).make({
  init: () => ({ value: '', sent: '' }),
  update: {
    Edited: ($, { value }) => $.evolve({ value }),
    Sent: ($, { text }) => $.evolve({ value: '', sent: text }),
  },
  view: (h, { value, sent }) =>
    h.div.class('grid gap-2').children(
      InputMessage(h, {
        key: 'landing-composer',
        props: {
          id: 'landing-composer',
          value,
          shape: h.props.appearance.shape,
          size: h.props.appearance.size,
          textareaLabel: 'Try the message composer',
          placeholderSuggestion: 'Why is every other input box so stiff?',
          liveMessage: sent ? 'Message sent' : '',
        },
        onEmit: (event) =>
          event._tag === 'ValueChanged'
            ? ComposerMessage.Edited(event)
            : event._tag === 'Sent'
              ? ComposerMessage.Sent(event)
              : undefined,
      }),
      sent && h.output.class('text-sm text-muted-foreground').children(sent),
    ),
})

const BreadcrumbMessage = UiSchema.TaggedEnum({ Expanded: { expanded: Schema.Boolean } })
export const GalleryBreadcrumb = Html.component({
  name: 'Showcase.GalleryBreadcrumb',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: BreadcrumbMessage,
}).make({
  init: () => false,
  update: { Expanded: ($, { expanded }) => $.set(expanded) },
  view: (h, expanded) =>
    Breadcrumb(h, {
      key: 'gallery-path',
      props: {
        id: 'gallery-path',
        expanded,
        collapse: 'overflow',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        ariaLabel: 'Gallery component path',
        items: [
          { id: 'home', label: 'Home', href: '/' },
          { id: 'components', label: 'Components' },
          { id: 'button', label: 'Button' },
        ],
      },
      onEmit: {
        ExpandedChanged: BreadcrumbMessage.Expanded,
        LayoutChanged: () => undefined,
        NavigateRequested: () => undefined,
      },
    }),
})
