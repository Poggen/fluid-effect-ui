import { Mount, Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ColorPicker, ColorPickerFormat } from '@effect-ui-visuals/fluid/color-picker'
import { Schema, Stream } from 'effect'
import { accentPresets } from './accent-presets'
import { Accent, AccentHex, Appearance, ObserveSystemTheme } from './preferences'

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String, hex: Schema.String },
  Committed: { hex: Schema.String },
  FormatChanged: { format: ColorPickerFormat },
  SystemThemeChanged: { dark: Schema.Boolean },
  ClearGalleryDraft: {},
})
const Events = UiSchema.TaggedEnum({
  AccentPreviewed: { value: AccentHex },
  AccentChosen: { value: Accent },
})

const paletteFor = (appearance: typeof Appearance.Type, systemDark: boolean) =>
  appearance.theme === 'dark' || (appearance.theme === 'system' && systemDark) ? 'dark' : 'light'

const acceptedAccent = (appearance: typeof Appearance.Type, systemDark: boolean) => {
  const palette = paletteFor(appearance, systemDark)
  return (
    accentPresets.find(({ value }) => value === appearance.accent)?.[palette] ?? appearance.accent
  )
}

const gallerySwatches = {
  light: accentPresets.map(({ light: color, label }) => ({ color, label })),
  dark: accentPresets.map(({ dark: color, label }) => ({ color, label })),
}

const opaque = (hex: string) => hex.slice(0, 7).toUpperCase()

export const ColorPickerDemo = Html.component({
  name: 'Showcase.ColorPickerDemo',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({
    value: Schema.String,
    format: ColorPickerFormat,
    committed: Schema.String,
    galleryDraft: Schema.NullOr(Schema.Struct({ base: AccentHex, value: Schema.String })),
    systemDark: Schema.Boolean,
  }),
  message: Message,
  events: Events,
}).make({
  init: ({ props }) => ({
    value: '#6B97FF',
    format: props.variant === 'oklch-format' ? 'oklch' : 'hex',
    committed: '#6B97FF',
    galleryDraft: null,
    systemDark: false,
  }),
  update: {
    Changed: ($, { value, hex }) => {
      if ($.props.variant !== 'gallery') return $.evolve({ value })
      const base = acceptedAccent($.props.appearance, $.model.systemDark)
      const next = opaque(hex)
      return $.evolve({ galleryDraft: { base, value } }).emit(
        Events.AccentPreviewed({ value: next }),
      )
    },
    Committed: ($, { hex }) => {
      if ($.props.variant !== 'gallery') return $.evolve({ committed: hex })
      const palette = paletteFor($.props.appearance, $.model.systemDark)
      const normalized = opaque(hex)
      const preset = accentPresets.find((entry) => entry[palette] === normalized)?.value
      return $.emit(Events.AccentChosen({ value: preset ?? normalized }))
    },
    FormatChanged: ($, { format }) => $.evolve({ format }),
    SystemThemeChanged: ($, { dark }) => $.evolve({ systemDark: dark }),
    ClearGalleryDraft: ($) =>
      $.model.galleryDraft?.base === acceptedAccent($.props.appearance, $.model.systemDark)
        ? $.model
        : $.evolve({ galleryDraft: null }),
  },
  subscriptions: ({ props, model }) => {
    const base = acceptedAccent(props.appearance, model.systemDark)
    return model.galleryDraft !== null && model.galleryDraft.base !== base
      ? [
          Subscription.make('accepted-accent', [base], () =>
            Stream.make(Message.ClearGalleryDraft()),
          ),
        ]
      : []
  },
  view: (h, model) => {
    const { appearance, variant } = h.props
    const gallery = variant === 'gallery'
    const palette = paletteFor(appearance, model.systemDark)
    const base = acceptedAccent(appearance, model.systemDark)
    const value = gallery
      ? model.galleryDraft?.base === base
        ? model.galleryDraft.value
        : base
      : model.value
    const preview = h.div.class('mx-auto grid w-fit max-w-full gap-3')
    return (
      gallery
        ? preview.onMount(ObserveSystemTheme({}).pipe(Mount.map(Message.SystemThemeChanged)))
        : preview
    ).children(
      ColorPicker(h, {
        key: `accent-picker-${variant ?? 'default'}`,
        props: {
          id: `accent-picker-${variant ?? 'default'}`,
          value,
          format: model.format,
          shape: appearance.shape,
          size: appearance.size,
          ...(gallery ? { label: 'Accent color', swatches: gallerySwatches[palette] } : {}),
        },
        onEmit: {
          ChangeRequested: Message.Changed,
          Committed: ({ hex }) => Message.Committed({ hex }),
          FormatChangeRequested: Message.FormatChanged,
        },
      }),
      variant === 'controlled' &&
        h.p
          .class('text-site-body text-muted-foreground')
          .children(
            'Current: ',
            h.span.class('font-mono').children(value),
            h.output
              .attr('aria-label', 'Committed color')
              .class('sr-only')
              .children(model.committed),
          ),
    )
  },
})
