import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { RangeCalendar } from '@effect-ui-visuals/fluid/calendar'
import { InputMessage } from '@effect-ui-visuals/fluid/input-message'
import { InputField, InputGroup } from '@effect-ui-visuals/fluid/input-group'
import { Input } from '@effect-ui-visuals/fluid/input'
import { RadioGroup } from '@effect-ui-visuals/fluid/radio-group'
import { sizeMap } from '../../fluid/lib/size'
import { shapeMap } from '../../fluid/lib/shape'
import { fontWeights } from '../../fluid/lib/font-weight'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import {
  Sidebar,
  SidebarMenu,
  SidebarMenuRow,
  SidebarSection,
} from '@effect-ui-visuals/fluid/sidebar'
import { DateTime, Schema, Stream } from 'effect'
import { tableDemo } from './composition-demos'
import { today } from './date-playground-controls'
import { overlayIcon } from './dropdown-fixtures'
import { Appearance } from './preferences'
import portrait from './assets/micka.png'

const radioOptions = [
  { value: 'fast', label: 'Fast spring' },
  { value: 'moderate', label: 'Moderate spring' },
  { value: 'slow', label: 'Slow spring' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'none', label: 'No animation' },
]
const RadioMessage = UiSchema.TaggedEnum({ Picked: { value: Schema.NullOr(Schema.String) } })
export const GalleryRadio = Html.component({
  name: 'Showcase.GalleryRadio',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.NullOr(Schema.String),
  message: RadioMessage,
}).make({
  init: () => 'moderate',
  update: { Picked: ($, { value }) => $.set(value) },
  view: (h, value) =>
    RadioGroup(h, {
      key: 'motion',
      props: {
        ...h.props.appearance,
        id: 'gallery-spring-radio',
        name: 'gallery-spring',
        label: 'Motion preference',
        value,
        items: radioOptions,
        className: 'mx-auto w-full max-w-[220px]',
      },
      onEmit: { ChangeRequested: RadioMessage.Picked },
    }),
})

const galleryFields = [
  { key: 'name', label: 'Name', placeholder: 'Your name', icon: 'user' },
  { key: 'email', label: 'Email', placeholder: 'you@example.com', icon: 'mail' },
  { key: 'website', label: 'Website', placeholder: 'fluidfunctionalism.com', icon: 'globe' },
] as const
const GalleryFields = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  website: Schema.String,
})
const FieldMessage = UiSchema.TaggedEnum({
  Edited: { field: Schema.Literals(['name', 'email', 'website']), value: Schema.String },
})
export const GalleryInputGroup = Html.component({
  name: 'Showcase.GalleryInputGroup',
  props: Schema.Struct({ appearance: Appearance }),
  model: GalleryFields,
  message: FieldMessage,
}).make({
  init: () => ({ name: '', email: '', website: '' }),
  update: { Edited: ($, { field, value }) => $.set({ ...$.model, [field]: value }) },
  view: (h, fields) =>
    InputGroup(h, {
      ...h.props.appearance,
      className: 'mx-auto w-full max-w-[320px]',
      children: galleryFields.map((field, index) => {
        const icon = overlayIcon(h, field.icon, sizeMap[h.props.appearance.size].icon)
        return InputField(h, {
          ...h.props.appearance,
          id: 'gallery-profile-' + field.key,
          index,
          label: field.label,
          placeholder: field.placeholder,
          value: fields[field.key],
          ...(icon === undefined ? {} : { icon }),
          onUpdate: ({ value }) => FieldMessage.Edited({ field: field.key, value }),
        })
      }),
    }),
})

const threads = [
  { label: 'Sidebar component height in demo', status: 'active', badge: '2' },
  { label: 'Dark mode token audit', status: 'unread', badge: '3' },
  { label: 'Scrollbar fade regression', status: 'idle', badge: '1' },
  { label: 'Registry deploy pipeline', status: 'unread', badge: '7' },
] as const
const SidebarMessage = UiSchema.TaggedEnum({ Searched: { value: Schema.String } })
export const GallerySidebar = Html.component({
  name: 'Showcase.GallerySidebar',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.String,
  message: SidebarMessage,
}).make({
  init: () => '',
  update: { Searched: ($, { value }) => $.set(value) },
  view: (h, search) => {
    const { shape } = h.props.appearance
    const shortcut = (keys: string, className: string) =>
      h.kbd
        .attr('aria-hidden', 'true')
        .class(
          'pointer-events-none text-site-caption text-muted-foreground opacity-0 transition-opacity duration-80 ' +
            className,
        )
        .children(keys)
    const searchRow = h.div.class('group/search relative').children(
      h.span
        .class(
          'pointer-events-none absolute left-2 top-1/2 z-10 inline-flex -translate-y-1/2 text-muted-foreground',
        )
        .children(overlayIcon(h, 'search', 14)),
      Input(h, {
        id: 'gallery-sidebar-search',
        ariaLabel: 'Search threads',
        placeholder: 'Search',
        value: search,
        size: 'compact',
        shape,
        className:
          'pl-8 pr-11 border-transparent bg-transparent shadow-none ring-1 ring-transparent hover:bg-muted/50 hover:ring-border focus:bg-card focus:ring-border',
        onUpdate: SidebarMessage.Searched,
      }),
      shortcut(
        '⌘K',
        'absolute right-2 top-1/2 -translate-y-1/2 group-hover/search:opacity-100 group-focus-within/search:opacity-100',
      ),
    )
    return h.div
      .class(
        'flex h-[460px] w-full min-h-0 overflow-hidden border border-border bg-background ' +
          shapeMap[shape].container,
      )
      .children(
        Sidebar(h, {
          key: 'gallery-sidebar',
          props: { open: true },
          collapsible: 'none',
          variant: 'inset',
          width: 224,
          className: 'max-md:w-full!',
          ariaLabel: 'Gallery workspace sidebar',
          onEmit: { Toggled: () => undefined, Settled: () => undefined },
          header: h.div.class('flex flex-col gap-2').children(
            SidebarMenu(h, {
              shape,
              className: '[&_[data-sidebar=menu-button]]:text-foreground',
              children: [
                h.ul.attr('aria-label', 'Workspace').children(
                  SidebarMenuRow(h, {
                    label: 'Acme Inc',
                    shape,
                    compact: true,
                    icon: h.span
                      .class(
                        'flex size-5 shrink-0 items-center justify-center rounded-md bg-foreground text-[10px] text-background',
                      )
                      .style({ fontVariationSettings: fontWeights.semibold })
                      .children('A'),
                  }),
                ),
              ],
            }),
            h.div.class('flex flex-col').children(
              searchRow,
              SidebarMenu(h, {
                shape,
                children: [
                  h.ul.attr('aria-label', 'Create').children(
                    SidebarMenuRow(h, {
                      label: 'New thread',
                      shape,
                      compact: true,
                      icon: overlayIcon(h, 'plus', 14),
                      actions: [
                        shortcut(
                          '⌘N',
                          'group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100',
                        ),
                      ],
                    }),
                  ),
                ],
              }),
            ),
          ),
          children: [
            SidebarSection(h, {
              key: 'threads',
              label: 'Threads',
              shape,
              className: 'p-2',
              children: [
                SidebarMenu(h, {
                  shape,
                  children: [
                    h.ul
                      .class('flex flex-col gap-0.5')
                      .children(
                        threads.map((thread) =>
                          SidebarMenuRow(h, { ...thread, shape, compact: true }),
                        ),
                      ),
                  ],
                }),
              ],
            }),
          ],
          footer: SidebarMenu(h, {
            shape,
            className: '[&_[data-sidebar=menu-button]]:text-foreground',
            children: [
              h.ul.attr('aria-label', 'User').children(
                SidebarMenuRow(h, {
                  label: 'Micka Touillaud',
                  shape,
                  compact: true,
                  icon: h.img
                    .attrs({ src: portrait, alt: '', width: '20', height: '20' })
                    .class(
                      'size-5 shrink-0 rounded-full outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10',
                    ),
                }),
              ),
            ],
          }),
        }),
        h.div.class(
          'm-2 ml-0 hidden min-h-0 min-w-0 flex-1 bg-surface-1 shadow-sm md:block ' +
            shapeMap[shape].container,
        ),
      )
  },
})

const CalendarDay = Schema.DateTimeUtc
const CalendarRange = Schema.Struct({ start: CalendarDay, end: CalendarDay })
const CalendarMessage = UiSchema.TaggedEnum({
  Picked: { range: CalendarRange },
  MonthChanged: { month: CalendarDay },
  FrameChanged: { narrow: Schema.Boolean },
})
const ObserveCalendarFrame = Mount.makeStream(
  'Showcase.GalleryCalendar/NarrowFrame',
  {},
  (node: HTMLElement) => {
    const media = node.ownerDocument.defaultView?.matchMedia('(max-width: 767px)')
    if (!media) return Stream.empty
    return Stream.concat(
      Stream.make(CalendarMessage.FrameChanged({ narrow: media.matches })),
      Stream.fromEventListener<MediaQueryListEvent>(media, 'change').pipe(
        Stream.map(({ matches }) => CalendarMessage.FrameChanged({ narrow: matches })),
      ),
    )
  },
)
export const GalleryCalendar = Html.component({
  name: 'Showcase.GalleryCalendar',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({
    range: CalendarRange,
    month: CalendarDay,
    narrow: Schema.Boolean,
  }),
  message: CalendarMessage,
}).make({
  init: () => ({
    range: { start: DateTime.add(today, { days: 3 }), end: DateTime.add(today, { days: 8 }) },
    month: DateTime.startOf(today, 'month'),
    narrow: false,
  }),
  update: {
    Picked: ($, { range }) => $.evolve({ range }),
    MonthChanged: ($, { month }) => $.evolve({ month }),
    FrameChanged: ($, { narrow }) => $.evolve({ narrow }),
  },
  view: (h, { range, month, narrow }) =>
    h.div
      .class('flex min-w-0 justify-center')
      .onMount(ObserveCalendarFrame({}))
      .children(
        RangeCalendar(h, {
          key: 'landing-calendar',
          value: range,
          month,
          today,
          months: narrow ? 1 : 2,
          orientation: 'horizontal',
          cellSize: 30,
          shape: h.props.appearance.shape,
          compact: h.props.appearance.size === 'compact',
          locale: 'en-US',
          onPicked: (range) => CalendarMessage.Picked({ range }),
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
  view: (h) => tableDemo(h, h.props.appearance, 'gallery'),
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
    h.div.class('mx-auto flex w-fit flex-col items-start gap-3').children(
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
