import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button, type ButtonProps } from '@effect-ui-visuals/fluid/button'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { makePlaygroundPreset } from './playground-presets'
import { Examples } from './examples'

const Variant = Schema.Literals(['primary', 'secondary', 'tertiary', 'ghost', 'destructive'])
const Size = Schema.Literals(['default', 'compact', 'toolbar'])
const Flag = Schema.Literals([
  'iconOnly',
  'leadingIcon',
  'trailingIcon',
  'loading',
  'active',
  'disabled',
])
const flags = [
  { key: 'iconOnly', label: 'Icon only' },
  { key: 'leadingIcon', label: 'Leading icon' },
  { key: 'trailingIcon', label: 'Trailing icon' },
  { key: 'loading', label: 'Loading' },
  { key: 'active', label: 'Active' },
  { key: 'disabled', label: 'Disabled' },
] satisfies ReadonlyArray<{ key: typeof Flag.Type; label: string }>
const defaults = {
  variant: 'primary',
  size: 'default',
  label: 'Get started',
  iconOnly: false,
  leadingIcon: false,
  trailingIcon: false,
  loading: false,
  active: false,
  disabled: false,
} satisfies { variant: typeof Variant.Type; size: typeof Size.Type; label: string } & Record<
  typeof Flag.Type,
  boolean
>
const PresetConfig = Schema.Struct({
  variant: Variant,
  size: Size,
  label: Schema.String,
  iconOnly: Schema.Boolean,
  leadingIcon: Schema.Boolean,
  trailingIcon: Schema.Boolean,
  loading: Schema.Boolean,
  active: Schema.Boolean,
  disabled: Schema.Boolean,
})
const buttonPresentation = (config: typeof PresetConfig.Type) =>
  ({
    buttonSize: config.iconOnly
      ? config.size === 'compact'
        ? 'icon-compact'
        : config.size === 'toolbar'
          ? 'icon-toolbar'
          : 'icon'
      : config.size,
    ariaLabel: config.label || 'Get started',
  }) satisfies Pick<ButtonProps<never>, 'buttonSize' | 'ariaLabel'>
const preset = makePlaygroundPreset({
  family: 'button',
  schema: PresetConfig,
  defaults,
  source: (
    config,
    appearance,
  ) => `import { Button, type ButtonProps } from '@effect-ui-visuals/fluid/button'

// Icons are ordinary native SVG builders, supplied by the application.
Button(h, {
  variant: ${JSON.stringify(config.variant)},
  buttonSize: ${JSON.stringify(buttonPresentation(config).buttonSize)},
  shape: ${JSON.stringify(appearance.shape)},
  loading: ${config.loading}, active: ${config.active}, disabled: ${config.disabled},
  ariaLabel: ${JSON.stringify(buttonPresentation(config).ariaLabel)},
  ${config.leadingIcon ? 'leadingIcon: plusIcon,' : ''}
  ${config.trailingIcon ? 'trailingIcon: arrowIcon,' : ''}
  children: [${config.iconOnly ? 'plusIcon' : JSON.stringify(config.label)}],
  onPress: Message.Pressed(),
})`,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: PresetConfig },
  Variant: { value: Variant },
  Size: { value: Size },
  Label: { value: Schema.String },
  Flag: { key: Flag, checked: Schema.Boolean },
  Menu: { value: Schema.NullOr(Schema.Literals(['variant', 'size'])) },
  Pressed: {},
  Reset: {},
  Shuffle: {},
})
const icon = <Msg>(h: Html.H<Msg>, path: string) =>
  h.svg
    .attrs({
      viewBox: '0 0 16 16',
      width: '16',
      height: '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', path))

export const ButtonDocumentation = Html.component({
  name: 'Showcase.ButtonDocumentation',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    variant: Variant,
    size: Size,
    label: Schema.String,
    iconOnly: Schema.Boolean,
    leadingIcon: Schema.Boolean,
    trailingIcon: Schema.Boolean,
    loading: Schema.Boolean,
    active: Schema.Boolean,
    disabled: Schema.Boolean,
    menu: Schema.NullOr(Schema.Literals(['variant', 'size'])),
    presses: Schema.Natural,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({ ...defaults, size: props.appearance.size, menu: null, presses: 0 }),
  update: {
    Restored: ($, { config }) => $.evolve({ ...config, menu: null }),
    Variant: ($, { value }) => $.evolve({ variant: value, menu: null }),
    Size: ($, { value }) => $.evolve({ size: value, menu: null }),
    Label: ($, { value }) => $.evolve({ label: value }),
    Flag: ($, { key, checked }) => $.set({ ...$.model, [key]: checked }),
    Menu: ($, { value }) => $.evolve({ menu: value }),
    Pressed: ($) => $.evolve({ presses: $.model.presses + 1 }),
    Reset: ($) => $.set({ ...defaults, size: $.props.appearance.size, menu: null, presses: 0 }),
    Shuffle: ($) =>
      $.evolve({
        variant:
          Variant.literals[
            (Variant.literals.indexOf($.model.variant) + 1) % Variant.literals.length
          ] ?? 'primary',
        leadingIcon: !$.model.leadingIcon,
        trailingIcon: !$.model.trailingIcon,
        size: $.model.size === 'default' ? 'compact' : 'default',
        loading: false,
        disabled: false,
        menu: null,
      }),
  },
  view: (h, model) => {
    const config = {
      variant: model.variant,
      size: model.size,
      label: model.label,
      iconOnly: model.iconOnly,
      leadingIcon: model.leadingIcon,
      trailingIcon: model.trailingIcon,
      loading: model.loading,
      active: model.active,
      disabled: model.disabled,
    }
    const { appearance } = h.props
    const { shape, size } = appearance
    const preview = h.div
      .class('grid min-h-[280px] place-content-center justify-items-center gap-3 px-6')
      .children(
        h.div.attr('data-button-playground-preview', '').children(
          Button(h, {
            shape,
            variant: model.variant,
            ...buttonPresentation(config),
            loading: model.loading,
            active: model.active,
            disabled: model.disabled,
            ...(model.leadingIcon ? { leadingIcon: icon(h, 'M8 3v10M3 8h10') } : {}),
            ...(model.trailingIcon ? { trailingIcon: icon(h, 'M3 8h10M9 4l4 4-4 4') } : {}),
            children: model.iconOnly ? [icon(h, 'M8 3v10M3 8h10')] : [model.label],
            onPress: Message.Pressed(),
          }),
        ),
        model.presses > 0 &&
          h.output
            .class('absolute bottom-4 text-sm text-muted-foreground')
            .children(`Pressed ${model.presses} ${model.presses === 1 ? 'time' : 'times'}`),
      )
    const controls = h.section
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .attr('aria-label', 'Button playground controls')
      .class('space-y-3')
      .children(
        h.div
          .class('flex items-center justify-between gap-2 border-b border-border px-2 pb-2')
          .children(
            h.h2.class('text-site-caption font-medium').children('Playground variant'),
            h.div.class('flex items-center gap-1').children(
              Button(h, {
                shape,
                buttonSize: 'compact',
                variant: 'ghost',
                children: ['Reset'],
                onPress: Message.Reset(),
              }),
              Button(h, {
                shape,
                buttonSize: 'icon-compact',
                variant: 'ghost',
                ariaLabel: 'Shuffle',
                children: [icon(h, 'M2 4h2l7 8h3m-3-3 3 3-3 3M2 12h2l7-8h3m-3-3 3 3-3 3')],
                onPress: Message.Shuffle(),
              }),
            ),
          ),
        h.div.class('grid gap-2 px-2').children(
          h.div.class('flex min-w-0 items-center justify-between gap-2').children(
            h.span.class('text-sm text-muted-foreground').children('Variant'),
            Select(h, {
              key: 'variant',
              ariaLabel: 'Button variant',
              shape,
              size,
              variant: 'borderless',
              props: {
                open: model.menu === 'variant',
                value: model.variant,
                items: Variant.literals.map((value) => ({
                  value,
                  label: value.charAt(0).toUpperCase() + value.slice(1),
                })),
              },
              onEmit: {
                RequestedOpen: () => Message.Menu({ value: 'variant' }),
                RequestedClose: () => Message.Menu({ value: null }),
                Settled: () => undefined,
                Picked: ({ value }) =>
                  Schema.is(Variant)(value) ? Message.Variant({ value }) : undefined,
              },
            }),
          ),
          h.div.class('flex min-w-0 items-center justify-between gap-2').children(
            h.span.class('text-sm text-muted-foreground').children('Size'),
            Select(h, {
              key: 'size',
              ariaLabel: 'Button size',
              shape,
              size,
              variant: 'borderless',
              props: {
                open: model.menu === 'size',
                value: model.size,
                items: Size.literals.map((value) => ({
                  value,
                  label: value.charAt(0).toUpperCase() + value.slice(1),
                })),
              },
              onEmit: {
                RequestedOpen: () => Message.Menu({ value: 'size' }),
                RequestedClose: () => Message.Menu({ value: null }),
                Settled: () => undefined,
                Picked: ({ value }) =>
                  Schema.is(Size)(value) ? Message.Size({ value }) : undefined,
              },
            }),
          ),
          h.div.class('flex min-w-0 items-center justify-between gap-2').children(
            h.label
              .attr('for', 'button-playground-label')
              .class('text-sm text-muted-foreground')
              .children('Label'),
            Input(h, {
              id: 'button-playground-label',
              value: model.label,
              onUpdate: Message.Label,
              shape,
              size,
              className: 'max-w-36 text-right',
            }),
          ),
          flags.map(({ key, label }) =>
            Switch(h, {
              key,
              props: { id: `button-playground-${key}`, label, checked: model[key], shape, size },
              onEmit: ({ checked }) => Message.Flag({ key, checked }),
            }),
          ),
        ),
      )
    return Examples(h, {
      key: 'examples',
      props: { doc: 'button', appearance },
      slots: {
        desktopPreferences: h.slots.desktopPreferences,
        playgroundPreview: preview,
        playgroundControls: h.div
          .class('grid gap-3')
          .children(controls, preset.tools(h, config, appearance)),
        playgroundSource: preset.source(h, config, appearance),
      },
    })
  },
})
