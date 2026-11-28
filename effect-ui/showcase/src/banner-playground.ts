/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  Banner,
  BannerAction,
  BannerActions,
  BannerDescription,
  BannerTitle,
  type BannerStatus,
} from '@effect-ui-visuals/fluid/banner'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { Examples } from './examples'
import { dateControlSelect, dateControlSwitch } from './date-playground-controls'
import { makePlaygroundPreset } from './playground-presets'

export const BANNER_COPY: Record<
  BannerStatus,
  { title: string; description: string; primary: string; secondary: string; ghost: string }
> = {
  default: {
    title: 'Banner is new in Fluid Functionalism',
    description: '5 statuses, 2 contrasts and a dismiss that collapses its height.',
    primary: 'Read the docs',
    secondary: 'Changelog',
    ghost: 'Not now',
  },
  info: {
    title: 'The registry has new components',
    description: 'Run the install command again to pull the latest versions.',
    primary: 'Copy command',
    secondary: "What's new",
    ghost: 'Later',
  },
  success: {
    title: 'Fluid Functionalism is installed',
    description: 'Button, Card and Dialog were added to components/ui.',
    primary: 'Open the docs',
    secondary: 'Add more',
    ghost: 'Share',
  },
  warning: {
    title: 'Inter is missing its opsz axis',
    description:
      'Labels shift when their weight changes. Add axes: ["opsz"] to your next/font call.',
    primary: 'Show the fix',
    secondary: 'Read the guide',
    ghost: 'Ignore',
  },
  error: {
    title: "Couldn't reach the registry",
    description: "shadcn couldn't fetch button.json from fluidfunctionalism.com.",
    primary: 'Retry',
    secondary: 'Status page',
    ghost: 'Report issue',
  },
}

const Variant = Schema.Literals(['inline', 'fixed'])
const Status = Schema.Literals(['default', 'info', 'success', 'warning', 'error'])
const Contrast = Schema.Literals(['low', 'high'])
const Field = Schema.Literals(['variant', 'status', 'contrast'])
const Flag = Schema.Literals(['description', 'primary', 'secondary', 'ghost', 'dismissible'])
const fields = [
  { key: 'description', label: 'Description' },
  { key: 'primary', label: 'Primary action' },
  { key: 'secondary', label: 'Secondary action' },
  { key: 'ghost', label: 'Ghost action' },
  { key: 'dismissible', label: 'Dismissible' },
] satisfies ReadonlyArray<{ key: typeof Flag.Type; label: string }>
const initial = {
  variant: 'inline' as const,
  status: 'success' as const,
  contrast: 'low' as const,
  open: true,
  menu: null,
  description: true,
  primary: true,
  secondary: true,
  ghost: false,
  dismissible: true,
  action: '',
}
const PresetConfig = Schema.Struct({
  variant: Variant,
  status: Status,
  contrast: Contrast,
  description: Schema.Boolean,
  primary: Schema.Boolean,
  secondary: Schema.Boolean,
  ghost: Schema.Boolean,
  dismissible: Schema.Boolean,
})
const preset = makePlaygroundPreset({
  family: 'banner',
  schema: PresetConfig,
  defaults: {
    variant: initial.variant,
    status: initial.status,
    contrast: initial.contrast,
    description: initial.description,
    primary: initial.primary,
    secondary: initial.secondary,
    ghost: initial.ghost,
    dismissible: initial.dismissible,
  },
  source: (
    config,
    appearance,
  ) => `import { Banner, BannerTitle, BannerDescription, BannerActions, BannerAction } from '@effect-ui-visuals/fluid/banner'

// The parent owns model.open; copy supplies the status-specific text.
Banner(h, {
  key: 'banner', props: { open: model.open, status: ${JSON.stringify(config.status)}, contrast: ${JSON.stringify(config.contrast)}, variant: ${JSON.stringify(config.variant)} },
  shape: ${JSON.stringify(appearance.shape)}, size: ${JSON.stringify(appearance.size)},
  described: ${config.description}, dismissible: ${config.dismissible},
  onEmit: (event) => event._tag === 'DismissRequested' ? Message.Open({ open: false }) : undefined,
  children: [
    BannerTitle(h, { size: ${JSON.stringify(appearance.size)}, children: [copy.title] }),
    ${config.description ? `BannerDescription(h, { size: '${appearance.size}', children: [copy.description] }),` : ''}
    ${
      config.primary || config.secondary || config.ghost
        ? `BannerActions(h, { size: '${appearance.size}', children: [${(
            ['primary', 'secondary', 'ghost'] as const
          )
            .filter((key) => config[key])
            .map(
              (variant) =>
                `BannerAction(h, { shape: '${appearance.shape}', variant: '${variant}', children: [copy.${variant}], onPress: Message.Acted({ label: copy.${variant} }) })`,
            )
            .join(', ')}] }),`
        : ''
    }
  ],
})`,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: PresetConfig },
  Choice: { field: Field, value: Schema.String },
  OpenMenu: { field: Schema.NullOr(Field) },
  Flag: { key: Flag, checked: Schema.Boolean },
  Open: { open: Schema.Boolean },
  Acted: { label: Schema.String },
  Reset: {},
})
export const BannerPlayground = Html.component({
  name: 'Showcase.BannerPlayground',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    variant: Variant,
    status: Status,
    contrast: Contrast,
    menu: Schema.NullOr(Field),
    open: Schema.Boolean,
    description: Schema.Boolean,
    primary: Schema.Boolean,
    secondary: Schema.Boolean,
    ghost: Schema.Boolean,
    dismissible: Schema.Boolean,
    action: Schema.String,
  }),
  message: Message,
}).make({
  init: () => initial,
  update: {
    Restored: ($, { config }) => $.evolve({ ...config }),
    Choice: ($, { field, value }) => {
      switch (field) {
        case 'variant':
          return Schema.is(Variant)(value)
            ? $.evolve({ variant: value, menu: null, open: true })
            : $.model
        case 'status':
          return Schema.is(Status)(value)
            ? $.evolve({ status: value, menu: null, open: true })
            : $.model
        case 'contrast':
          return Schema.is(Contrast)(value)
            ? $.evolve({ contrast: value, menu: null, open: true })
            : $.model
      }
    },
    OpenMenu: ($, { field }) => $.evolve({ menu: field }),
    Flag: ($, { key, checked }) => $.evolve({ [key]: checked, open: true }),
    Open: ($, { open }) => $.evolve({ open }),
    Acted: ($, { label }) => $.evolve({ action: label }),
    Reset: ($) => $.set(initial),
  },
  view: (h, model) => {
    const config = {
      variant: model.variant,
      status: model.status,
      contrast: model.contrast,
      description: model.description,
      primary: model.primary,
      secondary: model.secondary,
      ghost: model.ghost,
      dismissible: model.dismissible,
    }
    const { shape, size } = h.props.appearance
    const copy = BANNER_COPY[model.status]
    const fixed = model.variant === 'fixed'
    const select = (field: typeof Field.Type, label: string, choices: readonly string[]) =>
      dateControlSelect(h, {
        id: 'banner-playground-' + field,
        label,
        shape,
        size,
        open: model.menu === field,
        value: model[field],
        options: choices.map((value) => [value, value.charAt(0).toUpperCase() + value.slice(1)]),
        onOpen: (open) => Message.OpenMenu({ field: open ? field : null }),
        onPick: (value) => Message.Choice({ field, value }),
      })
    const actions = (['primary', 'secondary', 'ghost'] as const).filter((key) => model[key])
    const banner = Banner(h, {
      key: 'banner',
      props: {
        open: model.open,
        status: model.status,
        contrast: model.contrast,
        variant: model.variant,
      },
      shape,
      size,
      described: model.description,
      dismissible: model.dismissible,
      onEmit: (event) =>
        event._tag === 'DismissRequested' ? Message.Open({ open: false }) : undefined,
      children: [
        BannerTitle(h, { size, children: [copy.title] }),
        model.description && BannerDescription(h, { size, children: [copy.description] }),
        actions.length > 0 &&
          BannerActions(h, {
            size,
            children: actions.map((variant) =>
              BannerAction(h, {
                shape,
                variant,
                children: [copy[variant]],
                onPress: Message.Acted({ label: copy[variant] }),
              }),
            ),
          }),
      ],
    })
    const preview = fixed
      ? h.div
          .class(
            'h-[280px] w-full min-w-0 max-w-[560px] overflow-auto rounded-xl border border-border/60',
          )
          .children(
            h.header
              .class(
                'sticky top-0 z-40 flex h-10 items-center border-b border-border bg-background px-3 text-sm',
              )
              .children('Registry'),
            h.div.class('relative min-h-[400px]').children(
              h.div.class('sticky top-10 z-30').children(banner),
              h.div
                .class('grid gap-5 p-5')
                .attr('aria-hidden', 'true')
                .children(
                  ...Array.from({ length: 6 }, (_, index) =>
                    h.span.key(String(index)).class('block h-8 rounded-sm bg-hover'),
                  ),
                ),
            ),
          )
      : h.div
          .class('flex w-full min-w-0 max-w-[560px] flex-col gap-3')
          .children(
            h.div.attr('aria-hidden', 'true').class('h-4 w-[45%] rounded-full bg-muted'),
            banner,
            h.div.attr('aria-hidden', 'true').class('h-4 w-[85%] rounded-full bg-muted'),
            h.div.attr('aria-hidden', 'true').class('h-4 w-[60%] rounded-full bg-muted'),
          )
    const controls = h.section
      .attr('aria-label', 'Banner playground controls')
      .class('min-w-0 space-y-3')
      .children(
        h.div
          .class('flex items-center justify-between gap-2 border-b border-border px-2 pb-2')
          .children(
            h.h2.class('text-site-caption font-medium').children('Playground variant'),
            Button(h, {
              shape,
              buttonSize: 'compact',
              variant: 'ghost',
              children: ['Reset'],
              onPress: Message.Reset(),
            }),
          ),
        h.fieldset
          .class('min-w-0 space-y-1 px-2')
          .children(
            h.legend.class('text-site-caption font-medium').children('Banner'),
            select('variant', 'Variant', Variant.literals),
            select('status', 'Status', Status.literals),
            select('contrast', 'Contrast', Contrast.literals),
          ),
        h.fieldset.class('min-w-0 space-y-1 px-2').children(
          h.legend.class('text-site-caption font-medium').children('Content'),
          fields.map(({ key, label }) =>
            dateControlSwitch(h, {
              id: 'banner-playground-' + key,
              label,
              checked: model[key],
              shape,
              size,
              onToggle: (checked) => Message.Flag({ key, checked }),
            }),
          ),
        ),
        !model.open &&
          Button(h, {
            shape,
            buttonSize: 'compact',
            variant: 'secondary',
            children: ['Show banner'],
            onPress: Message.Open({ open: true }),
          }),
        model.action && h.output.class('px-2 text-sm text-muted-foreground').children(model.action),
        preset.tools(h, config, h.props.appearance),
      )
    return h.div
      .class('w-full min-w-0')
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .children(
        Examples(h, {
          key: 'banner-docs',
          props: { doc: 'banner', appearance: h.props.appearance },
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
