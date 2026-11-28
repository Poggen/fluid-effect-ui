import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Dialog } from '@effect-ui-visuals/fluid/dialog'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const PopupMessage = UiSchema.TaggedEnum({
  Toggled: { open: Schema.Boolean },
  ChangedName: { value: Schema.String },
})
export const DialogDemos = Html.component({
  name: 'DialogDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String }),
  message: PopupMessage,
}).make({
  init: () => ({ open: false, name: 'Jordan' }),
  update: {
    Toggled: ($, { open }) => $.evolve({ open }),
    ChangedName: ($, { value }) => $.evolve({ name: value }),
  },
  view: (h, { open, name }) =>
    Dialog(h, {
      key: 'edit-profile',
      props: { open },
      shape: h.props.appearance.shape,
      density: h.props.appearance.size,
      title: 'Edit profile',
      description: 'Update how your name appears.',
      trigger: 'Edit profile',
      triggerButton: {
        variant: 'tertiary',
        leadingIcon: h.svg
          .attrs({
            'aria-hidden': 'true',
            viewBox: '0 0 16 16',
            width: '16',
            height: '16',
            fill: 'none',
            stroke: 'currentColor',
          })
          .children(h.path.attr('d', 'M2 4h12M2 8h12M2 12h12')),
      },
      onEmit: {
        RequestedOpen: () => PopupMessage.Toggled({ open: true }),
        RequestedClose: () => PopupMessage.Toggled({ open: false }),
        Settled: () => undefined,
      },
      content: () =>
        h.div.class('grid gap-2').children(
          h.label.attr('for', 'profile-name').children('Name'),
          Input(h, {
            id: 'profile-name',
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            value: name,
            onUpdate: PopupMessage.ChangedName,
          }),
        ),
      footer: (parts) => parts.close(h.button).class('border px-3 py-1').children('Done'),
    }),
})

export { TabsDemos, BreadcrumbDemos } from './display-navigation-demos'
