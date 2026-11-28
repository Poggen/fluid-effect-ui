import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Combobox } from '@effect-ui-visuals/fluid/combobox'
import { ContextMenu } from '@effect-ui-visuals/fluid/context-menu'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const frameworks = [
  { value: 'next', label: 'Next.js' },
  { value: 'sveltekit', label: 'SvelteKit' },
  { value: 'nuxt', label: 'Nuxt' },
  { value: 'remix', label: 'Remix' },
  { value: 'astro', label: 'Astro' },
  { value: 'solid', label: 'SolidStart' },
  { value: 'qwik', label: 'Qwik City' },
]
const components = [
  'Accordion',
  'Badge',
  'Button',
  'Calendar',
  'Card',
  'Combobox',
  'Dialog',
  'Input',
  'Select',
  'Tabs',
].map((label) => ({ value: label.toLowerCase(), label }))
const views = [
  { value: 'shared', label: 'Shared with me' },
  { value: 'starred', label: 'Starred' },
  { value: 'recent', label: 'Recent' },
  { value: 'private', label: 'Private' },
  { value: 'inbox', label: 'Inbox' },
]
const timezones = [
  '(UTC−12) Baker Island',
  '(UTC−10) Honolulu',
  '(UTC−9) Anchorage',
  '(UTC−8) Los Angeles',
  '(UTC−7) Denver',
  '(UTC−6) Mexico City',
  '(UTC−5) New York',
  '(UTC−4) Santiago',
  '(UTC−3) São Paulo',
  '(UTC−2) South Georgia',
  '(UTC−1) Azores',
  '(UTC+0) London',
  '(UTC+1) Paris',
  '(UTC+2) Cairo',
  '(UTC+3) Moscow',
  '(UTC+4) Dubai',
  '(UTC+5) Karachi',
  '(UTC+5:30) Mumbai',
  '(UTC+6) Dhaka',
  '(UTC+7) Bangkok',
  '(UTC+8) Singapore',
  '(UTC+9) Tokyo',
  '(UTC+10) Sydney',
  '(UTC+11) Nouméa',
  '(UTC+12) Auckland',
].map((label) => ({ value: label, label }))
const ComboMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { value: Schema.Array(Schema.String) },
  Typed: { inputValue: Schema.String },
})
const Item = Schema.Struct({ value: Schema.String, label: Schema.String })
const ComboboxSpecimen = Html.component({
  name: 'Showcase.ComboboxSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({
    open: Schema.Boolean,
    inputValue: Schema.String,
    value: Schema.Array(Schema.String),
    created: Schema.Array(Item),
  }),
  message: ComboMessage,
}).make({
  init: ({ props }) => ({
    open: false,
    inputValue: '',
    created: [],
    value:
      props.variant === 'multiple-selection'
        ? ['next', 'astro']
        : props.variant === 'hide-picked-rows' || props.variant === 'create-from-the-query'
          ? ['button', 'combobox']
          : [],
  }),
  update: {
    OpenChanged: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => {
      const create = value.includes('__create__')
      const label = $.model.inputValue.trim()
      const newItem = { value: label.toLowerCase().replace(/\s+/g, '-'), label }
      const multiple = ['multiple-selection', 'create-from-the-query', 'hide-picked-rows'].includes(
        $.props.variant ?? '',
      )
      return $.evolve({
        value: create ? [...value.filter((value) => value !== '__create__'), newItem.value] : value,
        created: create ? [...$.model.created, newItem] : $.model.created,
        inputValue: multiple
          ? ''
          : ([...frameworks, ...views, ...timezones].find((item) => item.value === value[0])
              ?.label ?? ''),
      })
    },
    Typed: ($, { inputValue }) => $.evolve({ inputValue }),
  },
  view: (h, model) => {
    const variant = h.props.variant ?? 'basic'
    const multiple = ['multiple-selection', 'create-from-the-query', 'hide-picked-rows'].includes(
      variant,
    )
    const data =
      variant === 'with-icons'
        ? views
        : variant === 'long-list'
          ? timezones
          : variant === 'create-from-the-query' || variant === 'hide-picked-rows'
            ? [...components, ...model.created]
            : frameworks
    const query = model.inputValue.trim()
    const create =
      variant === 'create-from-the-query' &&
      query !== '' &&
      !data.some((item) => item.label.toLowerCase() === query.toLowerCase())
    const items = [
      ...data,
      ...(create ? [{ value: '__create__', label: `Create “${query}”` }] : []),
    ]
    const icon = (path: string) =>
      h.svg
        .attrs({
          width: '16',
          height: '16',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.5',
          'aria-hidden': 'true',
        })
        .children(h.path.attr('d', path))
    const combo = (borderless = false, disabled = false) =>
      Combobox(h, {
        key: `combo-${variant}-${borderless}-${disabled}`,
        ariaLabel:
          variant === 'long-list'
            ? 'Timezone'
            : variant === 'with-icons'
              ? 'View'
              : multiple
                ? 'Components'
                : 'Framework',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        clearable: true,
        variant: borderless ? 'borderless' : 'bordered',
        emptyText: 'No framework found.',
        ...(variant === 'error-disabled' && !disabled
          ? { error: 'Pick a framework to continue.' }
          : {}),
        ...(variant === 'with-icons' || variant === 'long-list'
          ? { leading: icon('M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0') }
          : {}),
        ...(variant === 'with-icons'
          ? {
              renderIcon: (item: (typeof views)[number]) =>
                icon(
                  item.value === 'starred'
                    ? 'm12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z'
                    : 'M4 20v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
                ),
            }
          : {}),
        props: {
          open: disabled ? false : model.open,
          inputValue: model.inputValue,
          value: multiple ? model.value : (model.value[0] ?? null),
          multiple,
          items,
          disabled,
          placeholder:
            variant === 'long-list'
              ? 'Search timezones…'
              : variant === 'with-icons'
                ? 'Jump to view…'
                : multiple
                  ? 'Add components…'
                  : borderless
                    ? 'Borderless'
                    : variant === 'variants'
                      ? 'Bordered'
                      : 'Select a framework…',
          ...(variant === 'hide-picked-rows' || create
            ? {
                filteredItems: items.filter(
                  (item) =>
                    (variant !== 'hide-picked-rows' || !model.value.includes(item.value)) &&
                    (item.value === '__create__' ||
                      item.label.toLowerCase().includes(query.toLowerCase())),
                ),
              }
            : {}),
        },
        onEmit: {
          RequestedOpen: () => ComboMessage.OpenChanged({ open: true }),
          RequestedClose: () => ComboMessage.OpenChanged({ open: false }),
          RequestedInputValue: ComboMessage.Typed,
          Picked: ({ value }) =>
            ComboMessage.Picked({ value: typeof value === 'string' ? [value] : (value ?? []) }),
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      })
    return h.div
      .class('w-72 max-w-full')
      .children(combo(variant === 'borderless', variant === 'disabled'))
  },
})

export const ComboboxDemos = Html.component({
  name: 'Showcase.ComboboxDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Unused: {} }),
}).make({
  init: () => ({}),
  update: { Unused: ($) => $.model },
  view: (h) =>
    h.props.variant === 'variants' || h.props.variant === 'error-disabled'
      ? h.div.class('grid gap-5').children(
          (h.props.variant === 'variants'
            ? ['bordered', 'borderless']
            : ['error-disabled', 'disabled']
          ).map((variant) =>
            ComboboxSpecimen(h, {
              key: variant,
              props: { appearance: h.props.appearance, variant },
            }),
          ),
        )
      : ComboboxSpecimen(h, { props: h.props }),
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
