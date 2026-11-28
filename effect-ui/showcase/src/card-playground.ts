/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import {
  Card,
  CardButton,
  CardDescription,
  CardFooter,
  CardGroup,
  CardHeader,
  CardImage,
  CardMedia,
  CardTitle,
} from '@effect-ui-visuals/fluid/card'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance, ObserveSystemTheme } from './preferences'
import { Examples } from './examples'
import { makePlaygroundPreset } from './playground-presets'
import { CARD_BANNER, CARD_THUMB, CARD_DEMO_ITEMS, tintCardArt } from './display-card-art'

const Media = Schema.Literals(['icon', 'logo', 'image', 'none'])
const Orientation = Schema.Literals(['card', 'inline'])
const ColumnCount = Schema.Literals(['1', '2', '3'])
const Border = Schema.Literals(['none', 'outlined'])
const Field = Schema.Literals(['media', 'orientation', 'columns', 'border'])
const Flag = Schema.Literals([
  'description',
  'primary',
  'secondary',
  'ghost',
  'separated',
  'fluidHover',
  'selected',
])
const flags = [
  { key: 'description', label: 'Description' },
  { key: 'primary', label: 'Primary button' },
  { key: 'secondary', label: 'Secondary button' },
  { key: 'ghost', label: 'Ghost button' },
  { key: 'separated', label: 'Separated' },
  { key: 'fluidHover', label: 'Fluid hover' },
  { key: 'selected', label: 'Selected' },
] satisfies ReadonlyArray<{ key: typeof Flag.Type; label: string }>
const initial = {
  media: 'icon' as const,
  orientation: 'card' as const,
  columns: '2' as const,
  border: 'none' as const,
  description: true,
  primary: false,
  secondary: false,
  ghost: false,
  separated: false,
  fluidHover: true,
  selected: false,
  index: 0,
  menu: null,
  action: '',
  systemDark: false,
}
const PresetConfig = Schema.Struct({
  media: Media,
  orientation: Orientation,
  columns: ColumnCount,
  border: Border,
  description: Schema.Boolean,
  primary: Schema.Boolean,
  secondary: Schema.Boolean,
  ghost: Schema.Boolean,
  separated: Schema.Boolean,
  fluidHover: Schema.Boolean,
  selected: Schema.Boolean,
})
const preset = makePlaygroundPreset({
  family: 'card',
  schema: PresetConfig,
  defaults: {
    media: initial.media,
    orientation: initial.orientation,
    columns: initial.columns,
    border: initial.border,
    description: initial.description,
    primary: initial.primary,
    secondary: initial.secondary,
    ghost: initial.ghost,
    separated: initial.separated,
    fluidHover: initial.fluidHover,
    selected: initial.selected,
  },
  source: (
    config,
    appearance,
  ) => `import { Card, CardGroup, CardHeader, CardTitle, CardDescription, CardFooter, CardButton, CardMedia, CardImage } from '@effect-ui-visuals/fluid/card'

// items, artwork and icons are application-owned fixtures.
CardGroup(h, {
  count: items.length, columns: ${config.orientation === 'inline' ? 1 : Number(config.columns)},
  orientation: ${JSON.stringify(config.orientation)}, border: ${JSON.stringify(config.border)},
  separated: ${config.media === 'image' || config.separated}, fluidHover: ${config.fluidHover},
  selectedIndex: ${config.selected ? 'model.selectedIndex' : '-1'},
  shape: ${JSON.stringify(appearance.shape)}, size: ${JSON.stringify(appearance.size)},
  children: (group) => items.map((item, index) => Card(h, {
    group, index, label: item.title,
    ${config.selected ? 'selected: model.selectedIndex === index, onPress: Message.Selected({ index }),' : ''}
    ${config.media === 'image' ? "image: (context) => CardImage(h, { ...context, src: artwork, alt: '' })," : ''}
    children: (context) => [
      CardHeader(h, { ...context, children: [
        ${config.media === 'icon' ? `CardMedia(h, { shape: '${appearance.shape}', density: '${appearance.size}', icon: item.icon }),` : config.media === 'logo' ? 'CardMedia(h, { ...context, size: 32, logo: artwork }),' : ''}
        CardTitle(h, { ...context, children: [item.title] }),
        ${config.description ? 'CardDescription(h, { ...context, children: [item.description] }),' : ''}
      ] }),
      ${
        config.primary || config.secondary || config.ghost
          ? `CardFooter(h, { ...context, children: [${(['primary', 'secondary', 'ghost'] as const)
              .filter((key) => config[key])
              .map(
                (variant) =>
                  `CardButton(h, { ...context, variant: '${variant}', children: ['${variant === 'primary' ? 'Get started' : variant === 'secondary' ? 'Learn more' : 'Connect'}'], onPress: Message.Acted({ label: '${variant === 'primary' ? 'Get started' : variant === 'secondary' ? 'Learn more' : 'Connect'} · ' + item.title }) })`,
              )
              .join(', ')}] }),`
          : ''
      }
    ],
  })),
})`,
})
const Message = UiSchema.TaggedEnum({
  SystemThemeChanged: { dark: Schema.Boolean },
  Restored: { config: PresetConfig },
  Choice: { field: Field, value: Schema.String },
  Flag: { key: Flag, checked: Schema.Boolean },
  Menu: { value: Schema.NullOr(Field) },
  Selected: { index: Schema.Natural },
  Acted: { label: Schema.String },
  Reset: {},
})
export const CardPlayground = Html.component({
  name: 'Showcase.CardPlayground',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    systemDark: Schema.Boolean,
    media: Media,
    orientation: Orientation,
    columns: ColumnCount,
    border: Border,
    description: Schema.Boolean,
    primary: Schema.Boolean,
    secondary: Schema.Boolean,
    ghost: Schema.Boolean,
    separated: Schema.Boolean,
    fluidHover: Schema.Boolean,
    selected: Schema.Boolean,
    index: Schema.Natural,
    menu: Schema.NullOr(Field),
    action: Schema.String,
  }),
  message: Message,
}).make({
  init: () => initial,
  update: {
    SystemThemeChanged: ($, { dark }) => $.evolve({ systemDark: dark }),
    Restored: ($, { config }) => $.evolve({ ...config }),
    Choice: ($, { field, value }) => {
      switch (field) {
        case 'media':
          return Schema.is(Media)(value) ? $.evolve({ media: value, menu: null }) : $.model
        case 'orientation':
          return Schema.is(Orientation)(value)
            ? $.evolve({ orientation: value, menu: null })
            : $.model
        case 'columns':
          return Schema.is(ColumnCount)(value) ? $.evolve({ columns: value, menu: null }) : $.model
        case 'border':
          return Schema.is(Border)(value) ? $.evolve({ border: value, menu: null }) : $.model
      }
    },
    Flag: ($, { key, checked }) => $.evolve({ [key]: checked }),
    Menu: ($, { value }) => $.evolve({ menu: value }),
    Selected: ($, { index }) => ($.model.selected ? $.evolve({ index }) : $.model),
    Acted: ($, { label }) => $.evolve({ action: label }),
    Reset: ($) => $.set({ ...initial, systemDark: $.model.systemDark }),
  },
  view: (h, model) => {
    const config = {
      media: model.media,
      orientation: model.orientation,
      columns: model.columns,
      border: model.border,
      description: model.description,
      primary: model.primary,
      secondary: model.secondary,
      ghost: model.ghost,
      separated: model.separated,
      fluidHover: model.fluidHover,
      selected: model.selected,
    }
    const { shape, size, accent, theme } = h.props.appearance
    const resolvedTheme = theme === 'system' ? (model.systemDark ? 'dark' : 'light') : theme
    const banner = tintCardArt(CARD_BANNER, accent, resolvedTheme)
    const thumb = tintCardArt(CARD_THUMB, accent, resolvedTheme)
    const inline = model.orientation === 'inline'
    const image = model.media === 'image'
    const columns = inline ? 1 : Number(model.columns)
    const items = CARD_DEMO_ITEMS.slice(0, columns === 3 ? 6 : 4)
    const selected = model.selected ? Math.min(model.index, items.length - 1) : -1
    const chooses = (
      field: typeof Field.Type,
      label: string,
      values: readonly string[],
      disabled = false,
    ) =>
      Select(h, {
        key: field,
        ariaLabel: label,
        shape,
        size,
        props: {
          open: model.menu === field,
          value: model[field],
          items: values.map((value) => ({
            value,
            label: value.slice(0, 1).toUpperCase() + value.slice(1),
          })),
          disabled,
        },
        onEmit: (event) =>
          event._tag === 'RequestedOpen'
            ? Message.Menu({ value: field })
            : event._tag === 'RequestedClose'
              ? Message.Menu({ value: null })
              : event._tag === 'Picked' && typeof event.value === 'string'
                ? Message.Choice({ field, value: event.value })
                : undefined,
      })
    const actions = [
      { enabled: model.primary, variant: 'primary', label: 'Get started' },
      { enabled: model.secondary, variant: 'secondary', label: 'Learn more' },
      { enabled: model.ghost, variant: 'ghost', label: 'Connect' },
    ] as const
    const preview = h.div
      .class('grid w-full min-w-0 max-w-[560px] gap-6')
      .onMount(
        ObserveSystemTheme({}).pipe(
          Mount.map((event) => Message.SystemThemeChanged({ dark: event.dark })),
        ),
      )
      .children(
        CardGroup(h, {
          count: items.length,
          shape,
          size,
          orientation: model.orientation,
          columns,
          border: model.border,
          separated: image || model.separated,
          fluidHover: model.fluidHover,
          selectedIndex: selected,
          children: (group) =>
            items.map(({ title, description, icon }, index) =>
              Card(h, {
                group,
                index,
                label: title,
                selected: selected === index,
                onPress: Message.Selected({ index }),
                ...(image
                  ? {
                      image: (
                        context: Parameters<
                          Parameters<typeof Card<typeof Message.Type>>[1]['children']
                        >[0],
                      ) => CardImage(h, { ...context, src: banner, alt: '' }),
                    }
                  : {}),
                children: (context) => {
                  const media =
                    model.media === 'icon'
                      ? CardMedia(h, {
                          shape,
                          density: size,
                          icon: h.svg
                            .attrs({
                              viewBox: '0 0 24 24',
                              width: '20',
                              height: '20',
                              fill: 'none',
                              stroke: 'currentColor',
                              'stroke-width': '1.5',
                              'stroke-linecap': 'round',
                              'stroke-linejoin': 'round',
                              'aria-hidden': 'true',
                            })
                            .children(h.path.attr('d', icon)),
                        })
                      : model.media === 'logo'
                        ? CardMedia(h, { ...context, size: 32, logo: thumb })
                        : null
                  const ordered = inline && !image ? [...actions].reverse() : actions
                  return [
                    inline && media,
                    CardHeader(h, {
                      ...context,
                      children: [
                        !inline && media,
                        CardTitle(h, { ...context, children: [title] }),
                        model.description &&
                          CardDescription(h, { ...context, children: [description] }),
                      ],
                    }),
                    ordered.some((action) => action.enabled) &&
                      CardFooter(h, {
                        ...context,
                        children: ordered
                          .filter((action) => action.enabled)
                          .map(({ variant, label }) =>
                            CardButton(h, {
                              ...context,
                              variant,
                              children: [label],
                              onPress: Message.Acted({ label: label + ' · ' + title }),
                            }),
                          ),
                      }),
                  ]
                },
              }),
            ),
        }),
      )
    const controls = h.div.class('grid min-w-0 gap-4').children(
      h.div
        .attr('aria-label', 'Card configuration')
        .class('grid gap-4 border-t border-border/60 pt-4')
        .children(
          h.div
            .class('flex flex-wrap items-center gap-3')
            .children(
              chooses('media', 'Media', Media.literals),
              chooses('orientation', 'Orientation', Orientation.literals),
              chooses('columns', 'Columns', ColumnCount.literals, inline),
              chooses('border', 'Border', Border.literals),
            ),
          h.div.class('grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2').children(
            flags.map(({ key, label }) =>
              Switch(h, {
                key,
                props: {
                  id: 'card-playground-' + key,
                  label,
                  checked: model[key],
                  disabled: key === 'separated' && image,
                  shape,
                  size,
                },
                onEmit: ({ checked }) => Message.Flag({ key, checked }),
              }),
            ),
          ),
          h.div.class('flex items-center gap-3').children(
            Button(h, {
              variant: 'ghost',
              buttonSize: 'compact',
              shape,
              children: ['Reset'],
              onPress: Message.Reset(),
            }),
            h.output.class('text-sm text-muted-foreground').children(model.action),
          ),
        ),
      preset.tools(h, config, h.props.appearance),
    )
    return h.div
      .class('w-full min-w-0')
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .children(
        Examples(h, {
          key: 'card-docs',
          props: { doc: 'card', appearance: h.props.appearance },
          slots: {
            desktopPreferences: h.slots.desktopPreferences,
            playgroundPreview: preview,
            playgroundControls: controls,
            playgroundSource: preset.source(h, config, h.props.appearance),
          },
        }),
      )
  },
})
