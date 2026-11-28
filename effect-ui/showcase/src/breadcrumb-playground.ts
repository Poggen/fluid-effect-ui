import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Breadcrumb, BreadcrumbCollapse } from '@effect-ui-visuals/fluid/breadcrumb'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { makePlaygroundPreset } from './playground-presets'
import { Examples } from './examples'

const StepCount = Schema.Literals(['2', '3', '4', '5', '6'])
const Menu = Schema.Literals(['steps', 'collapse'])
const PresetConfig = Schema.Struct({
  steps: StepCount,
  collapse: BreadcrumbCollapse,
  longLabel: Schema.Boolean,
})
const preset = makePlaygroundPreset({
  family: 'breadcrumb',
  schema: PresetConfig,
  defaults: { steps: '6', collapse: 'overflow', longLabel: false },
  source: (config, appearance) => `import { Breadcrumb } from '@effect-ui-visuals/fluid/breadcrumb'

// items contains ${config.steps} application-owned path segments${config.longLabel ? ', including the long second label' : ''}.
Breadcrumb(h, {
  key: 'path', props: {
    id: 'path', items, expanded: model.expanded,
    collapse: ${JSON.stringify(config.collapse)},
    shape: ${JSON.stringify(appearance.shape)}, size: ${JSON.stringify(appearance.size)},
    ariaLabel: 'Configurable breadcrumb',
  },
  onEmit: {
    ExpandedChanged: Message.Expanded,
    LayoutChanged: ({ hiddenCount }) => Message.Measured({ hiddenCount }),
    NavigateRequested: ({ id }) => Message.Navigate({ id }),
  },
})`,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: PresetConfig },
  Steps: { value: StepCount },
  Collapse: { value: BreadcrumbCollapse },
  LongLabel: { checked: Schema.Boolean },
  Menu: { value: Schema.NullOr(Menu) },
  Expanded: { expanded: Schema.Boolean },
  Measured: { hiddenCount: Schema.Number },
  Reset: {},
})
const initial = {
  steps: '6',
  collapse: 'overflow',
  longLabel: false,
  expanded: false,
  menu: null,
  hiddenCount: 0,
} satisfies {
  steps: typeof StepCount.Type
  collapse: typeof BreadcrumbCollapse.Type
  longLabel: boolean
  expanded: boolean
  menu: typeof Menu.Type | null
  hiddenCount: number
}

export const BreadcrumbDocumentation = Html.component({
  name: 'Showcase.BreadcrumbDocumentation',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    steps: StepCount,
    collapse: BreadcrumbCollapse,
    longLabel: Schema.Boolean,
    expanded: Schema.Boolean,
    menu: Schema.NullOr(Menu),
    hiddenCount: Schema.Number,
  }),
  message: Message,
}).make({
  init: () => initial,
  update: {
    Restored: ($, { config }) => $.evolve({ ...config, expanded: false, menu: null }),
    Steps: ($, { value }) => $.evolve({ steps: value, expanded: false, menu: null }),
    Collapse: ($, { value }) => $.evolve({ collapse: value, expanded: false, menu: null }),
    LongLabel: ($, { checked }) => $.evolve({ longLabel: checked, expanded: false }),
    Menu: ($, { value }) => $.evolve({ menu: value }),
    Expanded: ($, { expanded }) => $.evolve({ expanded }),
    Measured: ($, { hiddenCount }) => $.evolve({ hiddenCount }),
    Reset: ($) => $.set(initial),
  },
  view: (h, model) => {
    const config = { steps: model.steps, collapse: model.collapse, longLabel: model.longLabel }
    const { appearance } = h.props
    const { shape, size } = appearance
    const count = Number.parseInt(model.steps, 10)
    const labels = [
      ...['Home', 'Projects', 'Website', 'Design', 'Assets'].slice(0, count - 1),
      'Roadmap.md',
    ]
    const items = labels.map((label, index) => ({
      id: `breadcrumb-playground-step-${index}`,
      label:
        model.longLabel && count > 2 && index === 1
          ? 'Quarterly roadmap for the website redesign and launch, 2026'
          : label,
    }))
    const preview = h.div
      .class('grid min-h-[280px] w-full min-w-0 content-center justify-items-start gap-4 px-6')
      .children(
        h.div
          .attr('data-breadcrumb-playground-preview', '')
          .class('w-full min-w-0 max-w-sm')
          .children(
            Breadcrumb(h, {
              key: 'configurable-path',
              props: {
                id: 'breadcrumb-playground-path',
                items,
                expanded: model.expanded,
                collapse: model.collapse,
                shape,
                size,
                ariaLabel: 'Configurable breadcrumb',
                className: 'overflow-x-auto',
              },
              onEmit: {
                ExpandedChanged: Message.Expanded,
                LayoutChanged: ({ hiddenCount }) => Message.Measured({ hiddenCount }),
                NavigateRequested: () => undefined,
              },
            }),
          ),
        model.expanded &&
          Button(h, {
            shape,
            buttonSize: 'compact',
            variant: 'ghost',
            children: ['Collapse breadcrumb'],
            onPress: Message.Expanded({ expanded: false }),
          }),
        h.output
          .attr('aria-live', 'polite')
          .class('text-xs text-muted-foreground')
          .children(
            `${count} steps · ${model.expanded || model.collapse === 'never' ? 0 : model.hiddenCount} hidden`,
          ),
      )
    const controls = h.div
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .attr('aria-label', 'Breadcrumb playground controls')
      .class('grid min-w-0 gap-3 px-2')
      .children(
        h.div.class('flex min-w-0 items-center justify-between gap-2').children(
          h.span.class('text-sm text-muted-foreground').children('Steps'),
          Select(h, {
            key: 'step-count',
            ariaLabel: 'Breadcrumb steps',
            variant: 'borderless',
            shape,
            size,
            props: {
              open: model.menu === 'steps',
              value: model.steps,
              items: StepCount.literals.map((value) => ({ value, label: value })),
            },
            onEmit: {
              RequestedOpen: () => Message.Menu({ value: 'steps' }),
              RequestedClose: () => Message.Menu({ value: null }),
              Settled: () => undefined,
              Picked: ({ value }) =>
                Schema.is(StepCount)(value) ? Message.Steps({ value }) : undefined,
            },
          }),
        ),
        h.div.class('flex min-w-0 items-center justify-between gap-2').children(
          h.span.class('text-sm text-muted-foreground').children('Collapse'),
          Select(h, {
            key: 'collapse-mode',
            ariaLabel: 'Breadcrumb collapse mode',
            variant: 'borderless',
            shape,
            size,
            props: {
              open: model.menu === 'collapse',
              value: model.collapse,
              items: [
                { value: 'overflow', label: 'On overflow' },
                { value: 'never', label: 'Never' },
                { value: 'always', label: 'Always' },
              ],
            },
            onEmit: {
              RequestedOpen: () => Message.Menu({ value: 'collapse' }),
              RequestedClose: () => Message.Menu({ value: null }),
              Settled: () => undefined,
              Picked: ({ value }) =>
                Schema.is(BreadcrumbCollapse)(value) ? Message.Collapse({ value }) : undefined,
            },
          }),
        ),
        Switch(h, {
          key: 'long-label',
          props: {
            id: 'breadcrumb-playground-long-label',
            label: 'Long label',
            checked: model.longLabel,
            shape,
            size,
          },
          onEmit: Message.LongLabel,
        }),
        Button(h, {
          shape,
          buttonSize: 'compact',
          variant: 'secondary',
          children: ['Reset breadcrumb'],
          onPress: Message.Reset(),
        }),
      )
    return Examples(h, {
      key: 'examples',
      props: { doc: 'breadcrumb', appearance },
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
