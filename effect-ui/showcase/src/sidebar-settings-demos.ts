/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Dialog } from '@effect-ui-visuals/fluid/dialog'
import { Input } from '@effect-ui-visuals/fluid/input'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Sidebar, SidebarMenuRow } from '@effect-ui-visuals/fluid/sidebar'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { AI_WORKSPACE } from './sidebar-example-data'

const Settings = Schema.Literals(['General', 'Members', 'Notifications', 'Billing'])
const Message = UiSchema.TaggedEnum({
  SettingsOpen: { open: Schema.Boolean },
  SettingsSection: { value: Settings },
  SectionPicker: { open: Schema.Boolean },
  WorkspaceName: { value: Schema.String },
})
export const SidebarSettings = Html.component({
  name: 'Showcase.SidebarSettings',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({
    settingsOpen: Schema.Boolean,
    settingsSection: Settings,
    sectionPicker: Schema.Boolean,
    workspaceName: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({
    settingsOpen: false,
    settingsSection: 'General',
    sectionPicker: false,
    workspaceName: AI_WORKSPACE,
  }),
  update: {
    SettingsOpen: ($, { open }) => $.evolve({ settingsOpen: open, sectionPicker: false }),
    SettingsSection: ($, { value }) => $.evolve({ settingsSection: value, sectionPicker: false }),
    SectionPicker: ($, { open }) => $.evolve({ sectionPicker: open }),
    WorkspaceName: ($, { value }) => $.evolve({ workspaceName: value }),
  },
  view: (h, model) => {
    const { shape, size } = h.props.appearance
    const compact = size === 'compact'
    return Dialog(h, {
      key: 'settings-dialog',
      props: { open: model.settingsOpen },
      trigger: 'Open settings',
      title: 'Settings',
      size: 'xl',
      shape,
      contentClassName: 'p-0! overflow-hidden',
      onEmit: (event) =>
        event._tag === 'RequestedOpen'
          ? Message.SettingsOpen({ open: true })
          : event._tag === 'RequestedClose'
            ? Message.SettingsOpen({ open: false })
            : undefined,
      content: () =>
        h.div.class('flex h-[min(580px,68dvh)] min-h-0 min-w-0').children(
          Sidebar(h, {
            key: 'fixed-settings',
            props: { open: true },
            ariaLabel: 'Workspace settings',
            collapsible: 'none',
            width: 208,
            className: 'max-sm:hidden bg-surface-2',
            onEmit: () => undefined,
            header: h.span.class('text-sm font-medium').children('Workspace'),
            children: [
              h.ul.class('min-w-0').children(
                Settings.literals.map((value) =>
                  SidebarMenuRow(h, {
                    label: value,
                    onPress: Message.SettingsSection({ value }),
                    active: value === model.settingsSection,
                    shape,
                    compact,
                  }),
                ),
              ),
            ],
          }),
          ScrollArea(h, {
            key: 'settings-content',
            ariaLabel: 'Settings content',
            shape,
            className: 'min-w-0 flex-1',
            children: [
              h.div.class('grid gap-4 p-4 sm:p-6').children(
                h.div.class('sm:hidden').children(
                  Select(h, {
                    key: 'responsive-sections',
                    ariaLabel: 'Settings section',
                    shape,
                    size,
                    props: {
                      open: model.sectionPicker,
                      value: model.settingsSection,
                      items: Settings.literals.map((value) => ({ value, label: value })),
                    },
                    onEmit: (event) =>
                      event._tag === 'RequestedOpen'
                        ? Message.SectionPicker({ open: true })
                        : event._tag === 'RequestedClose'
                          ? Message.SectionPicker({ open: false })
                          : event._tag === 'Picked' && Schema.is(Settings)(event.value)
                            ? Message.SettingsSection({ value: event.value })
                            : undefined,
                  }),
                ),
                h.h3.class('font-medium').children(model.settingsSection),
                h.label
                  .attr('for', 'sidebar-settings-workspace')
                  .class('text-sm')
                  .children('Workspace name'),
                Input(h, {
                  id: 'sidebar-settings-workspace',
                  value: model.workspaceName,
                  shape,
                  size,
                  onUpdate: Message.WorkspaceName,
                }),
              ),
            ],
          }),
        ),
    })
  },
})
