import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { AccordionDemos } from './display-accordion-demos'
import { CheckboxGroup } from '@effect-ui-visuals/fluid/checkbox-group'
import { Dropdown } from '@effect-ui-visuals/fluid/dropdown'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const MenuMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { value: Schema.String },
})
export const MenuDemos = Html.component({
  name: 'Showcase.MenuDemos',
  props: Schema.Struct({ kind: Schema.Literals(['select', 'dropdown']), appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: MenuMessage,
}).make({
  init: () => ({ open: false, value: null }),
  update: {
    OpenChanged: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value, open: false }),
  },
  view: (h, { open, value }) => {
    const {
      appearance: { shape, size },
      kind,
    } = h.props
    const listen = {
      RequestedOpen: () => MenuMessage.OpenChanged({ open: true }),
      RequestedClose: () => MenuMessage.OpenChanged({ open: false }),
      Settled: () => undefined,
    }
    return h.div.class('space-y-5').children(
      kind === 'select'
        ? Select(h, {
            key: 'color',
            ariaLabel: 'Color',
            shape,
            size,
            props: {
              open,
              value,
              placeholder: 'Choose a color',
              items: [
                { value: 'red', label: 'Red' },
                { value: 'green', label: 'Green' },
                { value: 'blue', label: 'Blue' },
                { value: 'gray', label: 'Gray', disabled: true },
              ],
            },
            onEmit: {
              ...listen,
              Picked: ({ value }) =>
                typeof value === 'string' ? MenuMessage.Picked({ value }) : undefined,
            },
          })
        : Dropdown(h, {
            key: 'actions',
            ariaLabel: 'Actions',
            trigger: 'Actions',
            shape,
            size,
            props: {
              open,
              items: [
                { value: 'rename', label: 'Rename' },
                { value: 'copy', label: 'Duplicate' },
                { value: 'archive', label: 'Archive' },
              ],
            },
            onEmit: {
              ...listen,
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Picked: ({ value }) => MenuMessage.Picked({ value }),
            },
          }),
      h.output
        .class('block text-sm text-muted-foreground')
        .children(value ? 'Selected ' + value : ''),
    )
  },
})

const GroupMessage = UiSchema.TaggedEnum({ Changed: { value: Schema.Array(Schema.String) } })
export const GroupDemos = Html.component({
  name: 'Showcase.GroupDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['accordion', 'checkbox-group']),
    variant: Schema.optionalKey(Schema.String),
    appearance: Appearance,
  }),
  model: Schema.Array(Schema.String),
  message: GroupMessage,
}).make({
  init: ({ props }) => (props.kind === 'checkbox-group' ? ['apples'] : []),
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) => {
    const {
      appearance: { shape, size },
      kind,
    } = h.props
    const changed = (value: ReadonlyArray<string>) => GroupMessage.Changed({ value })
    return kind === 'accordion'
      ? AccordionDemos(h, {
          props: {
            appearance: h.props.appearance,
            ...(h.props.variant === undefined ? {} : { variant: h.props.variant }),
          },
        })
      : CheckboxGroup(h, {
          key: 'notifications',
          id: 'notification-channels',
          label: 'Fruit',
          value,
          shape,
          size,
          onChangeRequested: changed,
          items: [
            { value: 'apples', label: 'Apples' },
            { value: 'bananas', label: 'Bananas' },
            { value: 'cherries', label: 'Cherries' },
            { value: 'dates', label: 'Dates' },
          ],
        })
  },
})

export { SliderDemos } from './slider-demos'
