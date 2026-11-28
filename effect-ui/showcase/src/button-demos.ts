import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance } from './preferences'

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
const Message = UiSchema.TaggedEnum({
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

export const ButtonPlayground = Html.component({
  name: 'Showcase.ButtonPlayground',
  props: Schema.Struct({ appearance: Appearance }),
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
    const { shape, size } = h.props.appearance
    return h.section
      .attr('aria-label', 'Button playground')
      .class('space-y-4')
      .children(
        h.div.class('flex flex-wrap items-center justify-between gap-3').children(
          h.h2.class('text-sm font-medium').children('Playground'),
          h.div.class('flex gap-2').children(
            Button(h, {
              shape,
              buttonSize: 'compact',
              variant: 'ghost',
              children: ['Reset'],
              onPress: Message.Reset(),
            }),
            Button(h, {
              shape,
              buttonSize: 'compact',
              variant: 'secondary',
              children: ['Shuffle'],
              onPress: Message.Shuffle(),
            }),
          ),
        ),
        h.div.class('grid gap-6 border border-border md:grid-cols-[1fr_16rem]').children(
          h.div.class('grid min-h-48 content-center justify-items-center gap-3 p-6').children(
            h.div.attr('data-button-playground-preview', '').children(
              Button(h, {
                shape,
                variant: model.variant,
                buttonSize: model.iconOnly
                  ? model.size === 'compact'
                    ? 'icon-compact'
                    : model.size === 'toolbar'
                      ? 'icon-toolbar'
                      : 'icon'
                  : model.size,
                loading: model.loading,
                active: model.active,
                disabled: model.disabled,
                ariaLabel: model.label || 'Get started',
                ...(model.leadingIcon ? { leadingIcon: icon(h, 'M8 3v10M3 8h10') } : {}),
                ...(model.trailingIcon ? { trailingIcon: icon(h, 'M3 8h10M9 4l4 4-4 4') } : {}),
                children: model.iconOnly ? [icon(h, 'M8 3v10M3 8h10')] : [model.label],
                onPress: Message.Pressed(),
              }),
            ),
            h.output
              .class('text-sm text-muted-foreground')
              .children(
                model.presses
                  ? `Pressed ${model.presses} ${model.presses === 1 ? 'time' : 'times'}`
                  : '',
              ),
          ),
          h.div.class('grid gap-4 border-t border-border p-4 md:border-t-0 md:border-l').children(
            h.div.class('grid gap-1.5').children(
              h.span.class('text-sm text-muted-foreground').children('Variant'),
              Select(h, {
                key: 'variant',
                ariaLabel: 'Button variant',
                shape,
                size,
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
            h.div.class('grid gap-1.5').children(
              h.span.class('text-sm text-muted-foreground').children('Size'),
              Select(h, {
                key: 'size',
                ariaLabel: 'Button size',
                shape,
                size,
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
            h.div.class('grid gap-1.5').children(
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
        ),
      )
  },
})
