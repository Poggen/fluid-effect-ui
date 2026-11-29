/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Dialog } from '@effect-ui-visuals/fluid/dialog'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })
export const DialogSpecimen = Html.component({
  name: 'Showcase.DialogSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.String }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ open: false }),
  update: { Opened: ($, { open }) => $.evolve({ open }) },
  view: (h, { open }) => {
    const {
      variant,
      appearance: { shape, size },
    } = h.props
    const gallery = variant === 'gallery'
    const basic = variant === 'basic' || gallery
    const width = variant === 'lg' || variant === 'xl' ? variant : 'sm'
    const label = width === 'lg' ? 'Large' : width === 'xl' ? 'Extra large' : 'Small'
    return Dialog(h, {
      key: 'dialog-' + variant,
      props: { open },
      shape,
      density: size,
      size: width,
      title: basic ? 'Create teamspace' : label + ' dialog',
      description: basic
        ? gallery
          ? 'Add a new teamspace to organize your projects.'
          : 'Add a new teamspace to organize your projects and collaborate with your team.'
        : width === 'xl'
          ? '880px: 2 columns, a table, or a sidebar beside a panel.'
          : width === 'lg'
            ? '540px: a short form, or a longer confirmation.'
            : '400px: a confirmation, 1 field, a short message.',
      trigger: gallery ? 'Open Dialog' : basic ? 'Open dialog' : label,
      triggerButton: gallery
        ? { variant: 'secondary', buttonSize: 'compact' }
        : { variant: basic ? 'tertiary' : 'secondary' },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined,
      },
      content: () => undefined,
      footer: (parts) => [
        parts.close(
          Button(h, {
            variant: 'ghost',
            shape,
            buttonSize: size,
            children: [basic ? 'Cancel' : 'Close'],
          }),
        ),
        basic && parts.close(Button(h, { shape, buttonSize: size, children: ['Create'] })),
      ],
    })
  },
})
