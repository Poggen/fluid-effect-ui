import type { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Select } from '@effect-ui-visuals/fluid/select'
import { accentPresets } from './accent-presets'

const Theme = Schema.Literals(['system', 'light', 'dark'])
const Accent = Schema.Literals(accentPresets.map(({ value }) => value))
const HeadingFont = Schema.Literals(['inter', 'geist-serif'])
const Shape = Schema.Literals(['sharp', 'rounded', 'pill'])
const Size = Schema.Literals(['default', 'compact'])

export const appearanceSearch = {
  theme: Schema.optionalKey(Theme),
  accent: Schema.optionalKey(Accent),
  font: Schema.optionalKey(HeadingFont),
  shape: Schema.optionalKey(Shape),
  size: Schema.optionalKey(Size),
}

export const Appearance = Schema.Struct({
  theme: Theme,
  accent: Accent,
  font: HeadingFont,
  shape: Shape,
  size: Size,
})
export const AppearancePatch = Schema.Struct(appearanceSearch)
export const PreferenceKey = Schema.Literals(['theme', 'accent', 'font', 'shape', 'size'])
export const defaults: typeof Appearance.Type = {
  theme: 'system',
  accent: 'blue',
  font: 'inter',
  shape: 'sharp',
  size: 'default',
}

export const appearanceFromSearch = (search: typeof AppearancePatch.Type) => ({
  theme: search.theme ?? defaults.theme,
  accent: search.accent ?? defaults.accent,
  font: search.font ?? defaults.font,
  shape: search.shape ?? defaults.shape,
  size: search.size ?? defaults.size,
})

export const accentColor = (value: string) => {
  const preset = accentPresets.find((option) => option.value === value)
  return preset ? `light-dark(${preset.light}, ${preset.dark})` : '#6B97FF'
}

const menus = {
  theme: {
    label: 'Theme',
    options: [
      { value: 'system', label: 'System' },
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
    ],
  },
  accent: { label: 'Accent', options: accentPresets },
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
  }: {
    readonly selected: typeof Appearance.Type
    readonly open: typeof PreferenceKey.Type | null
    readonly onOpen: (key: typeof PreferenceKey.Type, open: boolean) => Msg
    readonly onChange: (patch: typeof AppearancePatch.Type) => Msg
  },
) => {
  const swatch = (color: string) =>
    h.span
      .attr('aria-hidden', 'true')
      .class('size-3 shrink-0 rounded-[1px]')
      .style({ background: accentColor(color) })
  const changed = PreferenceKey.literals.some((key) => selected[key] !== defaults[key])
  return h.aside
    .attr('aria-label', 'Customization')
    .class('w-full min-w-0')
    .children(
      h.h2
        .class('text-site-caption mx-2 flex h-8 items-center border-b border-border')
        .children('Make them yours'),
      h.div.class('grid pt-1').children(
        PreferenceKey.literals.map((key) => {
          const { label, options } = menus[key]
          return h.div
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
                ...(key === 'accent' && {
                  leading: swatch(selected.accent),
                  renderIcon: (item) => swatch(item.value),
                }),
                props: { open: open === key, items: options, value: selected[key], align: 'end' },
                onEmit: {
                  RequestedOpen: () => onOpen(key, true),
                  RequestedClose: () => onOpen(key, false),
                  Picked: ({ value }) =>
                    typeof value === 'string' && Schema.is(Appearance.fields[key])(value)
                      ? onChange({ [key]: value })
                      : undefined,
                  Settled: () => undefined,
                },
              }),
            )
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
