/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Dialog } from '@effect-ui-visuals/fluid/dialog'
import { InputField, InputGroup } from '@effect-ui-visuals/fluid/input-group'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Sidebar, SidebarMenuRow } from '@effect-ui-visuals/fluid/sidebar'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { overlayIcon } from './dropdown-fixtures'
import { Appearance } from './preferences'

const Section = Schema.Literals(['General', 'Notifications', 'Appearance', 'Security', 'Members'])
const sections = {
  General: { icon: 'General', description: 'Workspace name, language, and region.' },
  Notifications: { icon: 'Notifications', description: 'What reaches your inbox and when.' },
  Appearance: { icon: 'Theme', description: 'Theme and density for this device.' },
  Security: { icon: 'Privacy', description: 'Sign-in protection and active sessions.' },
  Members: { icon: 'users', description: 'Who can access this workspace.' },
}

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  SectionPicked: { value: Section },
  NameChanged: { value: Schema.String },
  PickerOpened: { id: Schema.NullOr(Schema.String) },
  OptionPicked: { id: Schema.String, value: Schema.String },
  Toggled: { id: Schema.String, checked: Schema.Boolean },
})

const options = (labels: ReadonlyArray<string>) => labels.map((label) => ({ label, value: label }))
const languages = options(['English', 'Français', 'Deutsch', '日本語'])
const timezones = options([
  '(UTC−8) Pacific',
  '(UTC−5) Eastern',
  '(UTC+0) London',
  '(UTC+1) Paris',
  '(UTC+9) Tokyo',
])
const themes = options(['System', 'Light', 'Dark'])
const densities = options(['Default', 'Compact'])
const roles = options(['Owner', 'Admin', 'Member'])
const people = [
  { name: 'Jane Doe', email: 'jane@acme.com', role: 'Owner' },
  { name: 'Sam Park', email: 'sam@acme.com', role: 'Admin' },
  { name: 'Ravi Patel', email: 'ravi@acme.com', role: 'Member' },
]

export const DialogSettingsSpecimen = Html.component({
  name: 'Showcase.DialogSettingsSpecimen',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({
    open: Schema.Boolean,
    section: Section,
    name: Schema.String,
    picker: Schema.NullOr(Schema.String),
    values: Schema.Record(Schema.String, Schema.String),
    toggles: Schema.Record(Schema.String, Schema.Boolean),
  }),
  message: Message,
}).make({
  init: () => ({
    open: false,
    section: 'General',
    name: 'Acme Inc',
    picker: null,
    values: {},
    toggles: {},
  }),
  update: {
    Opened: ($, { open }) => $.evolve({ open, picker: null }),
    SectionPicked: ($, { value }) => $.evolve({ section: value, picker: null }),
    NameChanged: ($, { value }) => $.evolve({ name: value }),
    PickerOpened: ($, { id }) => $.evolve({ picker: id }),
    OptionPicked: ($, { id, value }) =>
      $.evolve({ values: { ...$.model.values, [id]: value }, picker: null }),
    Toggled: ($, { id, checked }) => $.evolve({ toggles: { ...$.model.toggles, [id]: checked } }),
  },
  view: (h, model) => {
    const { shape, size } = h.props.appearance
    const { section } = model
    const icon = (name: string) => overlayIcon(h, name, size === 'compact' ? 14 : 16)
    const row = (label: string, description: string, control: View.Input<typeof Message.Type>) =>
      h.div
        .class(
          'flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border/60 py-4 last:border-b-0',
        )
        .children(
          h.div
            .class('flex min-w-0 flex-col gap-0.5')
            .children(
              h.span.class('text-site-body text-foreground').children(label),
              h.span.class('text-site-caption text-muted-foreground').children(description),
            ),
          h.div.class('shrink-0').children(control),
        )
    const pick = (
      label: string,
      items: ReadonlyArray<{ readonly label: string; readonly value: string }>,
      initial: string,
      icons = false,
      borderless = false,
    ) => {
      const value = model.values[label] ?? initial
      return Select(h, {
        key: label,
        ariaLabel: label,
        shape,
        size,
        variant: borderless ? 'borderless' : 'default',
        props: { open: model.picker === label, value, items },
        ...(icons
          ? { leading: icon(value), renderIcon: (item: { label: string }) => icon(item.label) }
          : {}),
        onEmit: {
          RequestedOpen: () => Message.PickerOpened({ id: label }),
          RequestedClose: () => Message.PickerOpened({ id: null }),
          Picked: ({ value }) =>
            typeof value === 'string' ? Message.OptionPicked({ id: label, value }) : undefined,
          Settled: () => undefined,
        },
      })
    }
    const toggle = (label: string, description: string, checked: boolean) =>
      row(
        label,
        description,
        Switch(h, {
          key: label,
          props: {
            id: 'dialog-settings-' + label.replaceAll(' ', '-').toLowerCase(),
            label,
            checked: model.toggles[label] ?? checked,
            shape,
            size,
            className: '[&>span:last-child]:sr-only',
          },
          onEmit: { ChangeRequested: ({ checked }) => Message.Toggled({ id: label, checked }) },
        }),
      )
    const action = (label: string) =>
      Button(h, { variant: 'secondary', shape, buttonSize: 'compact', children: [label] })
    const panel = () => {
      switch (section) {
        case 'Notifications':
          return h.div.children(
            toggle('Daily digest', 'One email each morning with what changed.', true),
            toggle('Mentions', 'When someone @-mentions you.', true),
            toggle('Product updates', 'New features, once a month at most.', false),
          )
        case 'Appearance':
          return h.div.children(
            row(
              'Theme',
              'Follows the system unless you pick one.',
              pick('Theme', themes, 'System', true),
            ),
            row(
              'Density',
              'Row height across lists and tables.',
              pick('Density', densities, 'Default'),
            ),
          )
        case 'Security':
          return h.div.children(
            toggle(
              'Two-factor authentication',
              'A code from your authenticator app at sign-in.',
              true,
            ),
            toggle('New sign-in alerts', 'Email when a new device signs in.', true),
            row(
              'Active sessions',
              '3 devices are signed in right now.',
              action('Sign out everywhere'),
            ),
          )
        case 'Members':
          return h.div.children(
            people.map(({ name, email, role }) =>
              row(name, email, pick(name, roles, role, false, true)),
            ),
            h.div.class('pt-4').children(action('Invite people')),
          )
        case 'General':
          return [
            InputGroup(h, {
              id: 'dialog-settings-workspace',
              shape,
              size,
              children: [
                InputField(h, {
                  id: 'dialog-settings-workspace-name',
                  index: 0,
                  shape,
                  size,
                  label: 'Workspace name',
                  value: model.name,
                  placeholder: 'Acme Inc',
                  onUpdate: Message.NameChanged,
                }),
              ],
            }),
            h.div.children(
              row(
                'Language',
                'Used for the interface and emails.',
                pick('Language', languages, 'English'),
              ),
              row(
                'Timezone',
                'Dates and reminders follow it.',
                pick('Timezone', timezones, '(UTC+1) Paris'),
              ),
            ),
          ]
      }
    }
    return Dialog(h, {
      key: 'settings-dialog',
      props: { open: model.open },
      shape,
      size: 'xl',
      density: size,
      title: 'Settings',
      description: 'Workspace and account settings.',
      headerClassName: 'sr-only',
      contentClassName: 'h-[min(640px,calc(100dvh-4rem))] overflow-hidden p-0',
      trigger: 'Open settings',
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined,
      },
      content: () =>
        h.div.class('flex h-full min-h-0 min-w-0').children(
          Sidebar(h, {
            key: 'dialog-settings-sidebar',
            props: { open: true },
            ariaLabel: 'Workspace settings',
            collapsible: 'none',
            width: 208,
            className:
              'h-full max-sm:hidden bg-[rgb(var(--overlay)/0.03)] [&_[data-sidebar=header]]:px-4 [&_[data-sidebar=header]]:pt-5',
            contentClassName: 'px-2',
            onEmit: () => undefined,
            header: h.span.class('text-site-title text-foreground').children('Settings'),
            children: [
              h.p.class('px-2 py-3 text-site-caption text-muted-foreground').children('Workspace'),
              h.ul.class('flex min-w-0 flex-col gap-0.5').children(
                Section.literals.map((value) =>
                  SidebarMenuRow(h, {
                    label: value,
                    icon: icon(sections[value].icon),
                    active: section === value,
                    compact: size === 'compact',
                    shape,
                    onPress: Message.SectionPicked({ value }),
                  }),
                ),
              ),
            ],
          }),
          h.div.class('flex min-w-0 flex-1 flex-col').children(
            h.div.class('flex shrink-0 flex-col gap-1 px-6 pt-5 pb-4 pr-12').children(
              h.div.class('sm:hidden').children(
                h.p.class('mb-3 text-site-title text-foreground').children('Settings'),
                Select(h, {
                  key: 'settings-section',
                  ariaLabel: 'Settings section',
                  shape,
                  size,
                  props: {
                    open: model.picker === 'section',
                    value: section,
                    items: options(Section.literals),
                  },
                  leading: icon(sections[section].icon),
                  renderIcon: ({ label }) =>
                    Schema.is(Section)(label) ? icon(sections[label].icon) : undefined,
                  onEmit: {
                    RequestedOpen: () => Message.PickerOpened({ id: 'section' }),
                    RequestedClose: () => Message.PickerOpened({ id: null }),
                    Picked: ({ value }) =>
                      Schema.is(Section)(value) ? Message.SectionPicked({ value }) : undefined,
                    Settled: () => undefined,
                  },
                }),
              ),
              h.h3.class('hidden text-site-title text-foreground sm:block').children(section),
              h.p
                .class('hidden text-site-body text-muted-foreground sm:block')
                .children(sections[section].description),
            ),
            ScrollArea(h, {
              key: 'settings-panel',
              className: 'min-h-0 flex-1',
              ariaLabel: 'Settings panel',
              children: [h.div.class('flex flex-col gap-6 px-6 pb-6').children(panel())],
            }),
          ),
        ),
    })
  },
})
