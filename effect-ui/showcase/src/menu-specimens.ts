import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Select } from '@effect-ui-visuals/fluid/select'
import { DropdownInline, DropdownSubmenu } from '@effect-ui-visuals/fluid/dropdown'
import { ContextMenu } from '@effect-ui-visuals/fluid/context-menu'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { overlayIcon } from './dropdown-fixtures'

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { value: Schema.String },
})
const fruits = ['Apple', 'Banana', 'Cherry', 'Mango']
const zones = [
  '(UTC-8) Pacific Time',
  '(UTC-7) Mountain Time',
  '(UTC-6) Central Time',
  '(UTC-5) Eastern Time',
  '(UTC-4) Atlantic Time',
  '(UTC-3) Buenos Aires',
  '(UTC-1) Azores',
  '(UTC+0) London',
  '(UTC+1) Paris',
  '(UTC+2) Helsinki',
  '(UTC+3) Moscow',
  '(UTC+5:30) Mumbai',
  '(UTC+8) Singapore',
  '(UTC+9) Tokyo',
  '(UTC+10) Sydney',
  '(UTC+12) Auckland',
]
export const MenuSpecimen = Html.component({
  name: 'Showcase.MenuSpecimen',
  props: Schema.Struct({
    appearance: Appearance,
    variant: Schema.String,
  }),
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: Message,
}).make({
  init: ({ props }) => ({ open: false, value: props.variant === 'icons' ? 'System' : null }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value, open: false }),
  },
  view: (h, { open, value }) => {
    const {
      appearance: { shape, size },
      variant,
    } = h.props
    const icon = (name: string) => overlayIcon(h, name, size === 'compact' ? 14 : 16)
    const listen = {
      RequestedOpen: () => Message.Opened({ open: true }),
      RequestedClose: () => Message.Opened({ open: false }),
      Settled: () => undefined,
    }
    const items = (
      variant === 'groups'
        ? ['Profile', 'Email', 'Notifications', 'Privacy']
        : variant === 'scrollable'
          ? zones
          : variant === 'icons'
            ? ['System', 'Light', 'Dark']
            : variant === 'error'
              ? ['Admin', 'Editor', 'Viewer']
              : variant === 'disabled'
                ? ['Available', 'Unavailable', 'Available again']
                : variant === 'bordered' || variant === 'borderless'
                  ? fruits.slice(0, 3)
                  : variant === 'disabled-trigger'
                    ? fruits.slice(0, 1)
                    : fruits
    ).map((label) => ({ value: label, label, disabled: label === 'Unavailable' }))
    return Select(h, {
      key: 'select-' + variant,
      shape,
      size,
      ariaLabel: variant === 'basic' ? 'Fruit' : variant,
      variant: variant === 'borderless' ? 'borderless' : 'default',
      ...(variant === 'error' ? { error: 'Please select a role to continue.' } : {}),
      ...(variant === 'groups'
        ? {
            groups: [
              { label: 'Account', values: ['Profile', 'Email'] },
              { label: 'Preferences', values: ['Notifications', 'Privacy'] },
            ],
          }
        : {}),
      props: {
        open,
        value,
        disabled: variant === 'disabled-trigger',
        placeholder:
          variant === 'basic'
            ? 'Select a fruit…'
            : variant === 'scrollable'
              ? 'Select timezone…'
              : variant === 'groups'
                ? 'Settings…'
                : variant === 'error'
                  ? 'Select a role…'
                  : variant === 'disabled-trigger'
                    ? 'Disabled'
                    : variant === 'disabled'
                      ? 'Some disabled…'
                      : variant === 'borderless'
                        ? 'Borderless'
                        : 'Bordered',
        items,
      },
      ...(variant === 'icons'
        ? { leading: icon(value ?? 'System'), renderIcon: ({ label }) => icon(label) }
        : variant === 'groups'
          ? { renderIcon: ({ label }) => icon(label) }
          : variant === 'scrollable'
            ? { leading: icon('Globe') }
            : {}),
      onEmit: {
        ...listen,
        Picked: ({ value }) => (typeof value === 'string' ? Message.Picked({ value }) : undefined),
      },
    })
  },
})

const contextFiles = ['Q3 report.pdf', 'Roadmap.fig', 'Notes.md']
const TargetsMessage = UiSchema.TaggedEnum({
  Opened: { triggerId: Schema.NullOr(Schema.String) },
  Closed: {},
  Picked: { action: Schema.String },
})
export const ContextTargetSpecimen = Html.component({
  name: 'Showcase.ContextTargetSpecimen',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, file: Schema.String, last: Schema.String }),
  message: TargetsMessage,
}).make({
  init: () => ({ open: false, file: '', last: '' }),
  update: {
    Opened: ($, { triggerId }) => {
      const index = contextFiles.findIndex((_, index) => 'context-file-' + index === triggerId)
      const file = contextFiles[index]
      return file === undefined ? $.model : $.evolve({ open: true, file })
    },
    Closed: ($) => $.evolve({ open: false }),
    Picked: ($, { action }) => $.evolve({ open: false, last: action + ' ' + $.model.file }),
  },
  view: (h, { open, file, last }) =>
    h.div.class('flex w-full max-w-xs flex-col gap-2').children(
      ContextMenu(h, {
        key: 'context-targets',
        ariaLabel: 'File actions',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        contentClassName: 'w-48',
        leading: ({ label }) =>
          overlayIcon(h, label, h.props.appearance.size === 'compact' ? 14 : 16),
        trigger: 'Files',
        props: {
          open,
          items: ['Rename', 'Duplicate', 'Delete'].map((label) => ({ value: label, label })),
        },
        renderTrigger: (parts) =>
          h.div
            .attr('data-file-list', '')
            .class('flex flex-col gap-1 rounded-lg border border-border p-1')
            .children(
              contextFiles.map((name, index) =>
                parts
                  .trigger(h.div.id('context-file-' + index))
                  .attrs({
                    'aria-label': name,
                    'data-file': name,
                    'data-menu-open': open && file === name ? '' : undefined,
                  })
                  .class(
                    'select-none rounded-md px-2 py-1.5 text-site-body outline-none hover:bg-hover focus-visible:bg-hover data-[menu-open]:bg-hover',
                  )
                  .children(name),
              ),
            ),
        onEmit: {
          RequestedOpen: ({ triggerId }) => TargetsMessage.Opened({ triggerId }),
          RequestedClose: () => TargetsMessage.Closed(),
          Picked: ({ value }) => TargetsMessage.Picked({ action: value }),
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      }),
      h.output
        .attr('aria-live', 'polite')
        .class('h-5 text-site-caption text-muted-foreground')
        .children(last || ' '),
    ),
})

const UsageMessage = UiSchema.TaggedEnum({
  Engaged: {},
  Opened: { open: Schema.Boolean },
  Submenu: { open: Schema.Boolean },
  Picked: { value: Schema.String },
})
const pageActions = [
  { value: 'Back', label: 'Back' },
  { value: 'Forward', label: 'Forward', disabled: true },
  { value: 'Reload', label: 'Reload' },
  { value: 'Share', label: 'Share' },
]
const shareActions = [
  { value: 'Copy link', label: 'Copy link' },
  { value: 'Email', label: 'Email' },
]
export const ContextUsageSpecimen = Html.component({
  name: 'Showcase.ContextUsageSpecimen',
  props: Schema.Struct({ appearance: Appearance, keyboard: Schema.Boolean }),
  model: Schema.Struct({
    engaged: Schema.Boolean,
    open: Schema.Boolean,
    submenu: Schema.Boolean,
    last: Schema.String,
  }),
  message: UsageMessage,
}).make({
  init: ({ props }) => ({ engaged: props.keyboard, open: false, submenu: false, last: '' }),
  update: {
    Engaged: ($) => $.evolve({ engaged: true }),
    Opened: ($, { open }) => $.evolve({ engaged: true, open, submenu: open && $.model.submenu }),
    Submenu: ($, { open }) => $.evolve({ submenu: open }),
    Picked: ($, { value }) => $.evolve({ last: value, open: false, submenu: false }),
  },
  view: (h, { engaged, open, submenu, last }) => {
    const {
      appearance: { size, shape },
      keyboard,
    } = h.props
    const iconSize = size === 'compact' ? 14 : 16
    const leading = ({ label }: { label: string }) => overlayIcon(h, label, iconSize)
    const onEmit = {
      RequestedOpen: () => UsageMessage.Opened({ open: true }),
      RequestedClose: () => UsageMessage.Opened({ open: false }),
      Picked: ({ value }: { value: string }) => UsageMessage.Picked({ value }),
      Highlighted: () => undefined,
      Settled: () => undefined,
    }
    const label = keyboard ? 'Keyboard context actions' : 'Page actions'
    return h.div
      .class(
        keyboard
          ? 'flex w-full max-w-sm flex-col gap-2'
          : 'flex w-full max-w-sm flex-col gap-2 pb-10',
      )
      .on('pointerenter', ({ pointerType }) =>
        pointerType === 'touch' ? undefined : UsageMessage.Engaged(),
      )
      .children(
        h.div.class('relative').children(
          ContextMenu(h, {
            key: 'context-usage',
            ariaLabel: label,
            shape,
            size,
            contentClassName: 'w-56',
            props: { open, items: pageActions },
            leading,
            trigger: undefined,
            renderTrigger: (parts) =>
              parts
                .trigger(h.div)
                .attr('aria-label', label)
                .on('focus', UsageMessage.Engaged())
                .class(
                  'grid h-40 select-none place-items-center rounded-lg border border-dashed border-border text-site-body text-muted-foreground',
                )
                .children(keyboard ? 'Focus here, then press Shift + F10' : 'Right-click here'),
            renderRows: (parts, row) => [
              ...pageActions.slice(0, 3).map(row),
              parts.separator(h.div).class('my-1 -mx-1 h-px shrink-0 bg-border/60'),
              DropdownSubmenu(h, {
                key: 'context-share',
                parent: parts,
                ariaLabel: 'Share',
                triggerValue: 'Share',
                triggerLabel: 'Share',
                triggerIcon: leading({ label: 'Share' }),
                shape,
                size,
                contentClassName: 'w-48',
                leading,
                props: { open: submenu, items: shareActions },
                onEmit: {
                  ...onEmit,
                  RequestedOpen: () => UsageMessage.Submenu({ open: true }),
                  RequestedClose: () => UsageMessage.Submenu({ open: false }),
                  RequestedQuery: () => undefined,
                },
              }),
            ],
            onEmit,
          }),
          !engaged &&
            h.div
              .attrs({ 'aria-hidden': 'true', inert: '' })
              .class(
                'pointer-events-none absolute left-[clamp(0px,50%,calc(100%_-_14rem))] top-24 z-10 w-56 max-w-full max-sm:left-auto max-sm:right-0',
              )
              .children(
                DropdownInline(h, {
                  key: 'context-still',
                  ariaLabel: 'Page actions',
                  shape,
                  size,
                  contentClassName: 'w-56',
                  sections: [{ items: pageActions.slice(0, 3) }, { items: pageActions.slice(3) }],
                  leading,
                  onPicked: () => undefined,
                }),
              ),
        ),
        h.output
          .attr('aria-live', 'polite')
          .class('h-5 text-site-caption text-muted-foreground')
          .children(last ? 'Chose ' + last : ' '),
      )
  },
})
