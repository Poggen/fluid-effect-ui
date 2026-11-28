import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Dialog } from '@effect-ui-visuals/fluid/dialog'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Input } from '@effect-ui-visuals/fluid/input'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Changed: { value: Schema.String },
  Section: { value: Schema.String },
})
export const DialogSpecimen = Html.component({
  name: 'Showcase.DialogSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.String }),
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, section: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: false, name: '', section: 'General' }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Changed: ($, { value }) => $.evolve({ name: value }),
    Section: ($, { value }) => $.evolve({ section: value }),
  },
  view: (h, { open, name, section }) => {
    const {
      variant,
      appearance: { shape, size },
    } = h.props
    const sidebar = variant === 'sidebar'
    const width = variant === 'lg' || variant === 'xl' ? variant : sidebar ? 'xl' : 'sm'
    const label =
      variant === 'lg'
        ? 'Large'
        : variant === 'xl'
          ? 'Extra large'
          : variant === 'sm'
            ? 'Small'
            : sidebar
              ? 'Open settings'
              : 'Open dialog'
    return Dialog(h, {
      key: 'dialog-' + variant,
      props: { open },
      shape,
      density: size,
      size: width,
      title: sidebar ? 'Settings' : variant === 'basic' ? 'Create teamspace' : label + ' dialog',
      description: sidebar
        ? 'Manage your workspace preferences.'
        : variant === 'basic'
          ? 'Add a new teamspace to organize your projects.'
          : width === 'xl'
            ? '880px: 2 columns, a table, or a sidebar beside a panel.'
            : width === 'lg'
              ? '540px: a short form, or a longer confirmation.'
              : '400px: a confirmation, 1 field, a short message.',
      trigger: label,
      triggerButton: { variant: variant === 'basic' ? 'tertiary' : 'secondary' },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined,
      },
      content: () =>
        sidebar
          ? h.div.class('flex h-80 min-h-0 gap-6').children(
              h.div.class('w-40 shrink-0 border-r border-border pr-3').children(
                h.div.class('grid gap-1').children(
                  ['General', 'Members', 'Notifications', 'Billing'].map((value) =>
                    Button(h, {
                      shape,
                      buttonSize: size,
                      variant: value === section ? 'secondary' : 'ghost',
                      onPress: Message.Section({ value }),
                      children: [value],
                    }),
                  ),
                ),
              ),
              ScrollArea(h, {
                key: 'settings-content',
                ariaLabel: 'Settings panel',
                className: 'min-w-0 flex-1',
                children: [
                  h.h3.class('mb-4 font-medium').children(section),
                  h.label
                    .class('mb-2 block text-sm')
                    .attr('for', 'settings-name')
                    .children('Workspace name'),
                  Input(h, {
                    id: 'settings-name',
                    shape,
                    size,
                    value: name,
                    placeholder: 'Acme workspace',
                    onUpdate: Message.Changed,
                  }),
                  ...Array.from({ length: 12 }, (_, index) =>
                    h.p
                      .class('mt-4 text-sm text-muted-foreground')
                      .children('Workspace preference ' + (index + 1)),
                  ),
                ],
              }),
            )
          : h.div,
      footer: (parts) =>
        h.div.class('flex justify-end gap-2').children(
          parts.close(
            Button(h, {
              variant: 'ghost',
              shape,
              buttonSize: size,
              children: [variant === 'basic' ? 'Cancel' : 'Close'],
            }),
          ),
          variant === 'basic'
            ? parts.close(Button(h, { shape, buttonSize: size, children: ['Create'] }))
            : null,
        ),
    })
  },
})
