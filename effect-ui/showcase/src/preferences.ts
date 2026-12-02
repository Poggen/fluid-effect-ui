import { Html } from 'effect/ui/html'
import { Component, Mount, UiSchema, type View } from 'effect/ui'
import { Schema, Stream } from 'effect'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ColorPickerFormat } from '@effect-ui-visuals/fluid/color-picker'
import { ColorPickerPopover } from '@effect-ui-visuals/fluid/color-picker-popover'
import { Select } from '@effect-ui-visuals/fluid/select'
import { accentPresets } from './accent-presets'

const Theme = Schema.Literals(['system', 'light', 'dark'])
const Preset = Schema.Literals(accentPresets.map(({ value }) => value))
export const AccentHex = Schema.String.check(Schema.isPattern(/^#[\dA-F]{6}$/iu))
export const Accent = Schema.Union([Preset, AccentHex])
const HeadingFont = Schema.Literals(['inter', 'geist-serif', 'custom'])
export const FontFamily = Schema.String.check(Schema.isPattern(/^[\p{L}\p{N} ._-]{1,120}$/u))
export const HeadingWeight = Schema.String.check(Schema.isPattern(/^(auto|[1-9][0-9]{0,2}|1000)$/u))
export const FontStyle = Schema.Literals(['normal', 'italic'])
const browseFonts = 'browse-google-fonts'
export const loadHeadingFonts = () => import('./heading-font-browser')
const HeadingWeightMenu = Component.lazy('Showcase.HeadingWeightMenu', () =>
  loadHeadingFonts().then(({ HeadingWeightMenu }) => HeadingWeightMenu),
)
export const Shape = Schema.Literals(['sharp', 'rounded', 'pill'])
export const Size = Schema.Literals(['default', 'compact'])

export const appearanceSearch = {
  theme: Schema.optionalKey(Theme),
  accent: Schema.optionalKey(Accent),
  font: Schema.optionalKey(HeadingFont),
  family: Schema.optionalKey(FontFamily),
  weight: Schema.optionalKey(HeadingWeight),
  fontStyle: Schema.optionalKey(FontStyle),
  shape: Schema.optionalKey(Shape),
  size: Schema.optionalKey(Size),
}

export const Appearance = Schema.Struct({
  theme: Theme,
  accent: Accent,
  font: HeadingFont,
  family: Schema.optionalKey(FontFamily),
  weight: Schema.optionalKey(HeadingWeight),
  fontStyle: Schema.optionalKey(FontStyle),
  shape: Shape,
  size: Size,
})
export const AppearancePatch = Schema.Struct(appearanceSearch)
export const PreferenceKey = Schema.Literals(['theme', 'accent', 'font', 'shape', 'size', 'weight'])
export const PreferenceShortcut = Schema.Literals(['t', 'a', 'f', 'r', 's'])
export const defaults: typeof Appearance.Type = {
  theme: 'system',
  accent: 'blue',
  font: 'inter',
  shape: 'sharp',
  size: 'default',
  weight: 'auto',
}

export const appearanceFromSearch = (search: typeof AppearancePatch.Type) => ({
  theme: search.theme ?? defaults.theme,
  accent: search.accent ?? defaults.accent,
  font:
    search.font === 'custom' && search.family === undefined
      ? defaults.font
      : (search.font ?? defaults.font),
  ...(search.family !== undefined && { family: search.family }),
  weight: search.weight ?? 'auto',
  ...(search.fontStyle !== undefined && { fontStyle: search.fontStyle }),
  shape: search.shape ?? defaults.shape,
  size: search.size ?? defaults.size,
})

export function cyclePreference(
  key: typeof PreferenceShortcut.Type,
  search: typeof AppearancePatch.Type,
): typeof AppearancePatch.Type {
  const current = appearanceFromSearch(search)
  const next = <T extends string>(values: readonly T[], value: string) =>
    values[(values.findIndex((item) => item === value) + 1) % values.length]
  switch (key) {
    case 't':
      return { theme: next(Theme.literals, current.theme) ?? defaults.theme }
    case 'a':
      return { accent: next(Preset.literals, current.accent) ?? defaults.accent }
    case 'f':
      return {
        font:
          next(
            current.family === undefined ? ['inter', 'geist-serif'] : HeadingFont.literals,
            current.font,
          ) ?? defaults.font,
      }
    case 'r':
      return { shape: next(Shape.literals, current.shape) ?? defaults.shape }
    case 's':
      return { size: next(Size.literals, current.size) ?? defaults.size }
  }
}

export const accentColor = (value: string) => {
  const preset = accentPresets.find((option) => option.value === value)
  return preset
    ? `light-dark(${preset.light}, ${preset.dark})`
    : Schema.is(AccentHex)(value)
      ? value
      : '#6B97FF'
}

const AccentEvents = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Previewed: { value: AccentHex },
  Chosen: { value: Accent },
})
const AccentMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Previewed: { value: AccentHex },
  Chosen: { value: Accent },
  Formatted: { format: ColorPickerFormat },
  SystemThemeChanged: { dark: Schema.Boolean },
})
export const ObserveSystemTheme = Mount.makeStream(
  'Showcase/AccentSystemTheme',
  {},
  (node: HTMLDivElement) => {
    const preference = node.ownerDocument.defaultView?.matchMedia('(prefers-color-scheme: dark)')
    if (!preference) return Stream.empty
    return Stream.concat(
      Stream.succeed(AccentMessage.SystemThemeChanged({ dark: preference.matches })),
      Stream.fromEventListener<MediaQueryListEvent>(preference, 'change').pipe(
        Stream.map(({ matches }) => AccentMessage.SystemThemeChanged({ dark: matches })),
      ),
    )
  },
)
const AccentPicker = Html.component({
  name: 'Showcase.AccentPicker',
  props: Schema.Struct({
    appearance: Appearance,
    open: Schema.Boolean,
    placement: Schema.Literals(['desktop', 'mobile']),
  }),
  model: Schema.Struct({ format: ColorPickerFormat, systemDark: Schema.Boolean }),
  message: AccentMessage,
  events: AccentEvents,
  restore: false,
}).make({
  init: () => ({ format: 'hex', systemDark: false }),
  update: ($, message) => {
    if (message._tag === 'Formatted') return $.evolve({ format: message.format })
    if (message._tag === 'SystemThemeChanged') return $.evolve({ systemDark: message.dark })
    return $.emit(message)
  },
  view: (h, { format, systemDark }) => {
    const { appearance, open, placement } = h.props
    const preset = accentPresets.find(({ value }) => value === appearance.accent)
    const palette =
      appearance.theme === 'dark' || (appearance.theme === 'system' && systemDark)
        ? 'dark'
        : 'light'
    const hex = preset?.[palette] ?? appearance.accent
    const opaque = (value: string) => value.slice(0, 7).toUpperCase()
    return h.div
      .onMount(ObserveSystemTheme({}))
      .class('flex items-center justify-between gap-2')
      .children(
        h.span.class('text-muted-foreground text-site-caption pl-2').children('Accent'),
        ColorPickerPopover(h, {
          key: 'accent-popover',
          props: {
            id: 'accent-' + placement,
            label: 'Accent color',
            value: hex,
            open,
            format,
            size: appearance.size,
            shape: appearance.shape,
            triggerLabel: preset?.label ?? hex,
            triggerAriaLabel: 'Accent',
            triggerClassName: 'border-transparent text-site-body [&_span]:text-foreground',
            triggerShowValue: false,
          },
          slots: {
            footer: h.div
              .attr('aria-label', 'Accent presets')
              .attr('role', 'group')
              .class('grid grid-cols-9 gap-1.5 bg-surface-3 px-3 pb-3')
              .children(
                accentPresets.map((entry) =>
                  h.button
                    .key(entry.value)
                    .attrs({
                      'aria-label': entry.label,
                      'aria-pressed': entry.value === appearance.accent ? 'true' : 'false',
                      type: 'button',
                    })
                    .class(
                      'size-5 rounded-[3px] border border-foreground/15 outline-none focus-visible:ring-2 focus-visible:ring-foreground',
                    )
                    .style({ background: entry[palette] })
                    .on('click', AccentMessage.Chosen({ value: entry.value })),
                ),
              ),
          },
          onEmit: {
            OpenChangeRequested: ({ open }) => AccentMessage.OpenChanged({ open }),
            ChangeRequested: ({ hex }) => AccentMessage.Previewed({ value: opaque(hex) }),
            Committed: ({ hex }) => {
              const normalized = opaque(hex)
              const found = accentPresets.find((entry) => entry[palette] === normalized)?.value
              return AccentMessage.Chosen({ value: found ?? normalized })
            },
            FormatChangeRequested: ({ format }) => AccentMessage.Formatted({ format }),
            RemoveRequested: () => undefined,
          },
        }),
      )
  },
})

const menus = {
  theme: {
    label: 'Theme',
    options: [
      { value: 'system', label: 'System' },
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
    ],
  },
  font: {
    label: 'Heading font',
    options: [
      { value: 'inter', label: 'Inter' },
      { value: 'geist-serif', label: 'Geist Serif' },
    ],
  },
  shape: {
    label: 'Radius',
    options: [
      { value: 'sharp', label: 'Sharp' },
      { value: 'rounded', label: 'Rounded' },
      { value: 'pill', label: 'Pill' },
    ],
  },
  size: {
    label: 'Size',
    options: [
      { value: 'default', label: 'Default' },
      { value: 'compact', label: 'Compact' },
    ],
  },
} as const

export const AppearanceMenu = <Msg>(
  h: Html.H<Msg>,
  {
    selected,
    open,
    onOpen,
    onChange,
    onBrowseFonts,
    placement,
    onAccentDraft,
    onAccentChosen,
  }: {
    readonly selected: typeof Appearance.Type
    readonly open: typeof PreferenceKey.Type | null
    readonly onOpen: (key: typeof PreferenceKey.Type, open: boolean) => Msg
    readonly onChange: (patch: typeof AppearancePatch.Type) => Msg
    readonly onBrowseFonts: () => Msg
    readonly placement: 'desktop' | 'mobile'
    readonly onAccentDraft: (hex: string) => Msg
    readonly onAccentChosen: (accent: string) => Msg
  },
) => {
  const changed = PreferenceKey.literals.some(
    (key) => (key !== 'weight' || selected.font === 'custom') && selected[key] !== defaults[key],
  )
  return h.aside
    .attr('aria-label', 'Customization')
    .class('w-full min-w-0')
    .children(
      h.h2
        .class('text-site-caption mx-2 flex h-8 items-center border-b border-border')
        .children('Make them yours'),
      h.div.class('grid pt-1').children(
        PreferenceKey.literals.flatMap<View.Content<Msg>>((key) => {
          if (key === 'weight') return []
          if (key === 'accent')
            return [
              AccentPicker(h, {
                key: 'accent',
                props: { appearance: selected, open: open === 'accent', placement },
                onEmit: {
                  OpenChanged: ({ open }) => onOpen('accent', open),
                  Previewed: ({ value }) => onAccentDraft(value),
                  Chosen: ({ value }) => onAccentChosen(value),
                },
              }),
            ]
          const { label, options } = menus[key]
          const items =
            key === 'font'
              ? [
                  ...options,
                  ...(selected.family === undefined
                    ? []
                    : [{ value: 'custom', label: selected.family }]),
                  { value: browseFonts, label: 'Browse Google Fonts…' },
                ]
              : options
          const row = h.div
            .key(key)
            .class('flex items-center justify-between gap-2')
            .children(
              h.span.class('text-muted-foreground text-site-caption pl-2').children(label),
              Select(h, {
                key,
                ariaLabel: label,
                variant: 'borderless',
                size: selected.size,
                shape: selected.shape,
                triggerClassName: 'min-w-0',
                props: { open: open === key, items, value: selected[key], align: 'end' },
                onEmit: {
                  RequestedOpen: () => onOpen(key, true),
                  RequestedClose: () => onOpen(key, false),
                  Picked: ({ value }) => {
                    if (key === 'font' && value === browseFonts) return onBrowseFonts()
                    return typeof value === 'string' && Schema.is(Appearance.fields[key])(value)
                      ? onChange({ [key]: value })
                      : undefined
                  },
                  Settled: () => undefined,
                },
              }),
            )
          if (key !== 'font' || selected.font !== 'custom' || selected.family === undefined)
            return row
          return [
            row,
            h.div
              .key('weight')
              .class('flex items-center justify-between gap-2')
              .children(
                h.span
                  .class('text-muted-foreground text-site-caption pl-2')
                  .children('Heading weight'),
                HeadingWeightMenu(h, {
                  props: {
                    family: selected.family,
                    weight: selected.weight ?? 'auto',
                    open: open === 'weight',
                    shape: selected.shape,
                    size: selected.size,
                  },
                  onEmit: {
                    OpenChanged: ({ open }) => onOpen('weight', open),
                    Picked: ({ weight }) => onChange({ weight }),
                  },
                }),
              ),
          ]
        }),
      ),
      changed &&
        Button(h, {
          variant: 'secondary',
          buttonSize: 'compact',
          shape: selected.shape,
          className: 'mt-3 w-full',
          onPress: onChange(defaults),
          children: ['Reset customization'],
        }),
    )
}
