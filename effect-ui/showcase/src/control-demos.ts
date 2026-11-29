import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { AccordionDemos } from './display-accordion-demos'
import { CheckboxGroup } from '@effect-ui-visuals/fluid/checkbox-group'
import { DropdownInline } from '@effect-ui-visuals/fluid/dropdown'
import { Select } from '@effect-ui-visuals/fluid/select'
import { sizeMap } from '../../fluid/lib/size'
import { Schema } from 'effect'
import { overlayIcon } from './dropdown-fixtures'
import { Appearance } from './preferences'

const MenuMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { value: Schema.String },
})
const roles = ['Owner', 'Editor', 'Viewer', 'Guest']
const galleryMenuItems = [
  { value: 'spring', icon: 'circle', label: 'Spring animations' },
  { value: 'fluid-hover', icon: 'star', label: 'Fluid hover' },
  { value: 'weight', icon: 'plus', label: 'Font weight shifts' },
  { value: 'a11y', icon: 'heart', label: 'Accessible by default' },
  { value: 'primitives', icon: 'check', label: 'Radix or Base UI' },
  { value: 'clarity', icon: 'brain', label: 'Functional clarity' },
]
export const MenuDemos = Html.component({
  name: 'Showcase.MenuDemos',
  props: Schema.Struct({ kind: Schema.Literals(['select', 'dropdown']), appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: MenuMessage,
}).make({
  init: ({ props }) => ({ open: false, value: props.kind === 'select' ? 'Viewer' : 'spring' }),
  update: {
    OpenChanged: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) =>
      $.evolve({
        open: false,
        value: $.props.kind === 'dropdown' && $.model.value === value ? null : value,
      }),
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
    return h.div.class('mx-auto w-full min-w-0 max-w-[280px]').children(
      kind === 'select'
        ? Select(h, {
            key: 'role',
            ariaLabel: 'Role',
            shape,
            size,
            props: {
              open,
              value,
              placeholder: 'Select role...',
              items: roles.map((role) => ({ value: role, label: role })),
            },
            onEmit: {
              ...listen,
              Picked: ({ value }) =>
                typeof value === 'string' ? MenuMessage.Picked({ value }) : undefined,
            },
          })
        : DropdownInline(h, {
            key: 'features',
            ariaLabel: 'Features menu',
            shape,
            size,
            fluidHover: true,
            className: 'w-full',
            sections: [
              {
                items: galleryMenuItems.map((item) => ({ ...item, checked: item.value === value })),
              },
            ],
            leading: (item) =>
              overlayIcon(
                h,
                galleryMenuItems.find((candidate) => candidate.value === item.value)?.icon ?? '',
                sizeMap[size].icon,
              ),
            onPicked: (value) => MenuMessage.Picked({ value }),
          }),
    )
  },
})

const checkboxFruits = ['Apples', 'Bananas', 'Cherries', 'Dates'].map((label) => ({
  value: label.toLowerCase(),
  label,
}))
const checkboxFeatures = [
  { value: 'spring', label: 'Spring physics' },
  { value: 'fluid-hover', label: 'Fluid hover' },
  { value: 'weight', label: 'Font weight transitions' },
  { value: 'kbd', label: 'Keyboard navigation' },
  { value: 'dark', label: 'Dark mode support' },
]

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
  init: ({ props }) => {
    if (props.kind !== 'checkbox-group') return []
    return props.variant === 'gallery' ? ['fluid-hover', 'weight'] : ['apples']
  },
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) => {
    const {
      appearance: { shape, size },
      kind,
    } = h.props
    const changed = (value: ReadonlyArray<string>) => GroupMessage.Changed({ value })
    const gallery = h.props.variant === 'gallery'
    return kind === 'accordion'
      ? AccordionDemos(h, {
          props: {
            appearance: h.props.appearance,
            ...(h.props.variant === undefined ? {} : { variant: h.props.variant }),
          },
        })
      : CheckboxGroup(h, {
          key: 'notifications',
          id: gallery ? 'gallery-checkbox-group' : 'fruit-checkbox-group',
          label: gallery ? 'Features' : 'Fruit',
          value,
          shape,
          size,
          onChangeRequested: changed,
          items: gallery ? checkboxFeatures : checkboxFruits,
          ...(gallery ? { className: 'mx-auto max-w-[220px]' } : {}),
        })
  },
})

export { SliderDemos } from './slider-demos'
