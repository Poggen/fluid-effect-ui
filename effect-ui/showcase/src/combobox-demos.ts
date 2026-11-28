import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Combobox } from '@effect-ui-visuals/fluid/combobox'
import { ContextMenu } from '@effect-ui-visuals/fluid/context-menu'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const ComboMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { value: Schema.Array(Schema.String) },
  Typed: { inputValue: Schema.String },
})
export const ComboboxDemos = Html.component({
  name: 'Showcase.ComboboxDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({
    open: Schema.Boolean,
    inputValue: Schema.String,
    value: Schema.Array(Schema.String),
  }),
  message: ComboMessage,
}).make({
  init: () => ({ open: false, inputValue: '', value: ['design'] }),
  update: {
    OpenChanged: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value, inputValue: '' }),
    Typed: ($, { inputValue }) => $.evolve({ inputValue }),
  },
  view: (h, model) =>
    h.div.class('max-w-xs').children(
      Combobox(h, {
        key: 'categories',
        ariaLabel: 'Categories',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        clearable: true,
        props: {
          ...model,
          multiple: true,
          placeholder: 'Find a category',
          items: [
            { value: 'design', label: 'Design' },
            { value: 'engineering', label: 'Engineering' },
            { value: 'research', label: 'Research' },
          ],
        },
        onEmit: {
          RequestedOpen: () => ComboMessage.OpenChanged({ open: true }),
          RequestedClose: () => ComboMessage.OpenChanged({ open: false }),
          RequestedInputValue: ({ inputValue }) => ComboMessage.Typed({ inputValue }),
          Picked: ({ value }) =>
            ComboMessage.Picked({ value: typeof value === 'string' ? [value] : (value ?? []) }),
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      }),
    ),
})

const ContextMessage = UiSchema.TaggedEnum({
  Changed: { open: Schema.Boolean },
  Picked: { value: Schema.String },
})
export const ContextMenuDemos = Html.component({
  name: 'Showcase.ContextMenuDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, lastAction: Schema.String }),
  message: ContextMessage,
}).make({
  init: () => ({ open: false, lastAction: '' }),
  update: {
    Changed: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ open: false, lastAction: value }),
  },
  view: (h, { open, lastAction }) =>
    h.div.class('space-y-4').children(
      ContextMenu(h, {
        key: 'file-menu',
        ariaLabel: 'File actions',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        trigger: h.div
          .class(
            'border-border flex min-h-28 w-full items-center justify-center border border-dashed p-4 text-sm',
          )
          .children('Right-click or press Shift+F10 here'),
        props: {
          open,
          items: [
            { value: 'Rename', label: 'Rename' },
            { value: 'Delete', label: 'Delete' },
          ],
        },
        onEmit: {
          RequestedOpen: () => ContextMessage.Changed({ open: true }),
          RequestedClose: () => ContextMessage.Changed({ open: false }),
          Picked: ({ value }) => ContextMessage.Picked({ value }),
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      }),
      h.output.class('block text-sm').children(lastAction ? 'Picked ' + lastAction : ''),
    ),
})
