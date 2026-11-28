/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Combobox } from '@effect-ui-visuals/fluid/combobox'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { Examples } from './examples'
import { playgroundSelect, playgroundSwitch } from './overlay-playground-controls'
import { makePlaygroundPreset } from './playground-presets'

const Variant = Schema.Literals(['bordered', 'borderless'])
const Setting = Schema.Literals([
  'multiple',
  'icon',
  'clearable',
  'error',
  'disabled',
  'creatable',
  'hideSelected',
])
const Controls = Schema.Struct({
  variant: Variant,
  multiple: Schema.Boolean,
  icon: Schema.Boolean,
  clearable: Schema.Boolean,
  error: Schema.Boolean,
  disabled: Schema.Boolean,
  creatable: Schema.Boolean,
  hideSelected: Schema.Boolean,
})
const defaults: typeof Controls.Type = {
  variant: 'bordered',
  multiple: true,
  icon: false,
  clearable: false,
  error: false,
  disabled: false,
  creatable: false,
  hideSelected: false,
}
const settings = [
  { key: 'multiple', label: 'Multiple' },
  { key: 'icon', label: 'Search icon' },
  { key: 'clearable', label: 'Clearable' },
  { key: 'error', label: 'Error' },
  { key: 'disabled', label: 'Disabled' },
  { key: 'creatable', label: 'Create from query' },
  { key: 'hideSelected', label: 'Hide selected' },
] satisfies ReadonlyArray<{ key: typeof Setting.Type; label: string }>
const components = [
  'Accordion',
  'Badge',
  'Button',
  'Card',
  'CheckboxGroup',
  'ColorPicker',
  'Combobox',
  'Dialog',
  'Dropdown',
  'InputGroup',
  'RadioGroup',
  'Select',
  'Sidebar',
  'Slider',
  'Switch',
  'Table',
  'Tabs',
].map((label) => ({ value: label.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(), label }))
const Item = Schema.Struct({ value: Schema.String, label: Schema.String })
const createValue = '__create__'

const preset = makePlaygroundPreset({
  family: 'combobox',
  schema: Controls,
  defaults,
  source: (config, appearance) => `import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Combobox } from '@effect-ui-visuals/fluid/combobox'

const config = ${JSON.stringify(config, null, 2)} as const
const initialItems = ${JSON.stringify(components, null, 2)}
const Item = Schema.Struct({ value: Schema.String, label: Schema.String })
const Message = UiSchema.TaggedEnum({
  Open: { open: Schema.Boolean }, Typed: { inputValue: Schema.String },
  Picked: { value: Schema.Array(Schema.String) },
})
export const ConfiguredCombobox = Html.component({
  name: 'ConfiguredCombobox', props: Schema.Struct({}),
  model: Schema.Struct({ open: Schema.Boolean, inputValue: Schema.String, value: Schema.Array(Schema.String), items: Schema.Array(Item) }),
  message: Message,
}).make({
  init: () => ({ open: false, inputValue: '', value: config.multiple ? ['button', 'combobox'] : [], items: initialItems }),
  update: {
    Open: ($, { open }) => $.evolve({ open }),
    Typed: ($, { inputValue }) => $.evolve({ inputValue }),
    Picked: ($, { value }) => {
      const label = $.model.inputValue.trim()
      const item = { value: label.toLowerCase().replace(/\\s+/g, '-'), label }
      const created = value.includes('__create__')
      const selected = created ? [...value.filter(value => value !== '__create__'), item.value] : value
      const items = created ? [...$.model.items, item] : $.model.items
      return $.evolve({ value: selected, items, inputValue: config.multiple ? '' : items.find(item => item.value === selected[0])?.label ?? '' })
    },
  },
  view: (h, model) => {
    const query = model.inputValue.trim()
    const canCreate = config.creatable && query !== '' && !model.items.some(item => item.label.toLowerCase() === query.toLowerCase())
    const items = [...model.items, ...(canCreate ? [{ value: '__create__', label: 'Create “' + query + '”' }] : [])]
    const filteredItems = items.filter(item => (!config.multiple || !config.hideSelected || !model.value.includes(item.value)) && (item.value === '__create__' || item.label.toLowerCase().includes(query.toLowerCase())))
    return Combobox(h, {
      key: 'components', ariaLabel: 'Components',
      variant: config.variant, clearable: config.clearable,
      shape: ${JSON.stringify(appearance.shape)}, size: ${JSON.stringify(appearance.size)},
      ${config.error ? "error: 'Pick one to continue.'," : ''}
      ${config.icon ? `leading: h.svg.attrs({ width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'aria-hidden': 'true' }).children(h.path.attr('d', 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0')),` : ''}
      emptyText: config.multiple && config.hideSelected && model.value.length === model.items.length ? 'Every component is added.' : 'No component found.',
      props: { open: model.open, inputValue: model.inputValue, value: config.multiple ? model.value : model.value[0] ?? null, multiple: config.multiple, disabled: config.disabled, items, filteredItems, placeholder: config.multiple ? 'Add components…' : 'Pick a component…' },
      onEmit: {
        RequestedOpen: () => Message.Open({ open: true }), RequestedClose: () => Message.Open({ open: false }),
        RequestedInputValue: Message.Typed,
        Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }),
        Highlighted: () => undefined, Settled: () => undefined,
      },
    })
  },
})`,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: Controls },
  Configured: { key: Setting, value: Schema.Boolean },
  Variant: { value: Variant },
  Reset: {},
  Menu: { open: Schema.Boolean },
  Open: { open: Schema.Boolean },
  Typed: { inputValue: Schema.String },
  Picked: { value: Schema.Array(Schema.String) },
})
export const ComboboxDocumentation = Html.component({
  name: 'Showcase.ComboboxDocumentation',
  props: Schema.Struct({ appearance: Appearance, withRail: Schema.optionalKey(Schema.Boolean) }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    controls: Controls,
    menu: Schema.Boolean,
    open: Schema.Boolean,
    inputValue: Schema.String,
    values: Schema.Array(Schema.String),
    single: Schema.Array(Schema.String),
    created: Schema.Array(Item),
  }),
  message: Message,
}).make({
  init: () => ({
    controls: defaults,
    menu: false,
    open: false,
    inputValue: '',
    values: ['button', 'combobox'],
    single: [],
    created: [],
  }),
  update: {
    Reset: ($) =>
      $.evolve({
        controls: defaults,
        menu: false,
        open: false,
        inputValue: '',
        values: ['button', 'combobox'],
        single: [],
      }),
    Restored: ($, { config }) =>
      $.evolve({ controls: config, menu: false, open: false, inputValue: '' }),
    Configured: ($, { key, value }) =>
      $.evolve({ controls: { ...$.model.controls, [key]: value }, open: false, inputValue: '' }),
    Variant: ($, { value }) =>
      $.evolve({ controls: { ...$.model.controls, variant: value }, menu: false }),
    Menu: ($, { open }) => $.evolve({ menu: open }),
    Open: ($, { open }) => $.evolve({ open }),
    Typed: ($, { inputValue }) => $.evolve({ inputValue }),
    Picked: ($, { value }) => {
      const label = $.model.inputValue.trim()
      const item = { value: label.toLowerCase().replace(/\s+/g, '-'), label }
      const created = value.includes(createValue)
      const selected = created
        ? [...value.filter((value) => value !== createValue), item.value]
        : value
      const items = [...components, ...$.model.created, ...(created ? [item] : [])]
      return $.evolve({
        ...($.model.controls.multiple ? { values: selected } : { single: selected }),
        created: created ? [...$.model.created, item] : $.model.created,
        inputValue: $.model.controls.multiple
          ? ''
          : (items.find((item) => item.value === selected[0])?.label ?? ''),
      })
    },
  },
  view: (h, model) => {
    const { appearance } = h.props
    const config = model.controls
    const query = model.inputValue.trim()
    const data = [...components, ...model.created]
    const selected = config.multiple ? model.values : model.single
    const canCreate =
      config.creatable &&
      query !== '' &&
      !data.some((item) => item.label.toLowerCase() === query.toLowerCase())
    const items = [
      ...data,
      ...(canCreate ? [{ value: createValue, label: 'Create “' + query + '”' }] : []),
    ]
    const filteredItems = items.filter(
      (item) =>
        (!config.multiple || !config.hideSelected || !selected.includes(item.value)) &&
        (item.value === createValue || item.label.toLowerCase().includes(query.toLowerCase())),
    )
    const preview = h.div
      .class(
        h.props.withRail
          ? 'flex w-full min-w-0 justify-center'
          : 'grid min-h-[280px] w-full min-w-0 place-items-center',
      )
      .children(
        h.div.class('w-[280px] max-w-full').children(
          Combobox(h, {
            key: config.multiple ? 'multiple' : 'single',
            ariaLabel: 'Components',
            variant: config.variant,
            clearable: config.clearable,
            shape: appearance.shape,
            size: appearance.size,
            ...(config.error ? { error: 'Pick one to continue.' } : {}),
            ...(config.icon
              ? {
                  leading: h.svg
                    .attrs({
                      width: '16',
                      height: '16',
                      viewBox: '0 0 24 24',
                      fill: 'none',
                      stroke: 'currentColor',
                      'stroke-width': '1.5',
                      'aria-hidden': 'true',
                    })
                    .children(h.path.attr('d', 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0')),
                }
              : {}),
            emptyText:
              config.multiple && config.hideSelected && selected.length === data.length
                ? 'Every component is added.'
                : 'No component found.',
            props: {
              open: model.open,
              inputValue: model.inputValue,
              value: config.multiple ? selected : (selected[0] ?? null),
              multiple: config.multiple,
              disabled: config.disabled,
              items,
              filteredItems,
              placeholder: config.multiple ? 'Add components…' : 'Pick a component…',
            },
            onEmit: {
              RequestedOpen: () => Message.Open({ open: true }),
              RequestedClose: () => Message.Open({ open: false }),
              RequestedInputValue: Message.Typed,
              Picked: ({ value }) =>
                Message.Picked({ value: typeof value === 'string' ? [value] : (value ?? []) }),
              Highlighted: () => undefined,
              Settled: () => undefined,
            },
          }),
        ),
      )
    const toggle = (key: typeof Setting.Type) => {
      const { label } = settings.find((setting) => setting.key === key) ?? { label: key }
      return playgroundSwitch(h, {
        appearance,
        id: 'combobox-playground-' + key,
        label,
        checked: config[key],
        disabled: key === 'hideSelected' && !config.multiple,
        onChange: (value) => Message.Configured({ key, value }),
      })
    }
    const controls = h.section
      .attr('aria-label', 'Combobox playground controls')
      .class('grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2')
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .children(
        h.div
          .class('flex items-center justify-between gap-2 border-b border-border px-2 pb-2')
          .children(
            h.h2.class('text-site-caption font-medium').children('Playground variant'),
            Button(h, {
              variant: 'ghost',
              buttonSize: 'compact',
              shape: appearance.shape,
              onPress: Message.Reset(),
              children: ['Reset'],
            }),
          ),
        h.fieldset
          .class('min-w-0 space-y-1')
          .children(
            h.legend.class('px-2 text-site-caption font-medium').children('Combobox'),
            toggle('multiple'),
            toggle('creatable'),
            toggle('hideSelected'),
          ),
        h.fieldset.class('min-w-0 space-y-1').children(
          h.legend.class('px-2 text-site-caption font-medium').children('Field'),
          playgroundSelect(h, {
            appearance,
            label: 'Variant',
            value: config.variant,
            open: model.menu,
            items: Variant.literals.map((value) => ({
              value,
              label: value === 'bordered' ? 'Bordered' : 'Borderless',
            })),
            onOpen: (open) => Message.Menu({ open }),
            onPick: (value) => (Schema.is(Variant)(value) ? Message.Variant({ value }) : undefined),
          }),
          toggle('icon'),
          toggle('clearable'),
          toggle('error'),
          toggle('disabled'),
        ),
        preset.tools(h, config, appearance),
      )
    return h.props.withRail
      ? Examples(h, {
          key: 'examples',
          props: { doc: 'combobox', appearance },
          slots: {
            desktopPreferences: h.slots.desktopPreferences,
            playgroundPreview: preview,
            playgroundControls: controls,
            playgroundSource: preset.source(h, config, appearance),
          },
        })
      : h.div.class('grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4').children(preview, controls)
  },
})
