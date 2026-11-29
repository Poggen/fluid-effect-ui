/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Accordion } from '@effect-ui-visuals/fluid/accordion'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { Examples } from './examples'
import { makePlaygroundPreset } from './playground-presets'

const Expand = Schema.Literals(['one', 'one-or-none', 'any'])
const modes = [
  { value: 'one', label: 'Exactly one' },
  { value: 'one-or-none', label: 'One or none' },
  { value: 'any', label: 'Allow multiple' },
]
const questions = [
  {
    value: 'item-1',
    label: 'What is Fluid Functionalism?',
    content:
      'A design philosophy where every animation serves a functional purpose — motion is information, not decoration.',
  },
  {
    value: 'item-2',
    label: 'How does fluid hover work?',
    content:
      'The closest item to your cursor is highlighted before you click, reducing targeting errors.',
  },
  {
    value: 'item-3',
    label: 'Why spring physics?',
    content:
      'Springs respond naturally to interruption — if a user reverses mid-transition, the animation adapts.',
  },
  {
    value: 'item-4',
    label: 'Is it compatible with shadcn/ui?',
    content: 'Yes. Your existing theme, radius tokens, and setup apply automatically.',
  },
]
const PresetConfig = Schema.Struct({
  expand: Expand,
  highlight: Schema.Boolean,
})
const preset = makePlaygroundPreset({
  family: 'accordion',
  schema: PresetConfig,
  defaults: { expand: 'one-or-none', highlight: true },
  source: (config, appearance) => `import { Accordion } from '@effect-ui-visuals/fluid/accordion'

// The parent owns expanded values; items are your question/content fixtures.
Accordion(h, {
  key: 'questions', items, value: model.expanded,
  multiple: ${config.expand === 'any'}, collapsible: ${config.expand !== 'one'},
  highlight: ${JSON.stringify(config.highlight ? 'item' : 'trigger')},
  shape: ${JSON.stringify(appearance.shape)}, size: ${JSON.stringify(appearance.size)},
  onToggled: (value) => Message.Expanded({ value }),
})`,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: PresetConfig },
  Expanded: { value: Schema.Array(Schema.String) },
  Mode: { value: Expand },
  Menu: { open: Schema.Boolean },
  Highlight: { checked: Schema.Boolean },
})
export const AccordionPlayground = Html.component({
  name: 'Showcase.AccordionPlayground',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    expand: Expand,
    highlight: Schema.Boolean,
    value: Schema.Array(Schema.String),
    menu: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ expand: 'one-or-none', highlight: true, value: ['item-1'], menu: false }),
  update: {
    Restored: ($, { config }) => $.evolve({ ...config }),
    Expanded: ($, { value }) => $.evolve({ value }),
    Mode: ($, { value }) => $.evolve({ expand: value, value: ['item-1'], menu: false }),
    Menu: ($, { open }) => $.evolve({ menu: open }),
    Highlight: ($, { checked }) => $.evolve({ highlight: checked }),
  },
  view: (h, model) => {
    const config = { expand: model.expand, highlight: model.highlight }
    const { shape, size } = h.props.appearance
    const preview = h.div.class('flex w-full min-w-0 justify-center px-4 py-10 sm:px-6').children(
      Accordion(h, {
        key: 'questions',
        items: questions,
        value: model.value,
        multiple: model.expand === 'any',
        collapsible: model.expand !== 'one',
        highlight: model.highlight ? 'item' : 'trigger',
        shape,
        size,
        onToggled: (value) => Message.Expanded({ value }),
      }),
    )
    const controls = h.div.class('grid min-w-0 gap-4').children(
      h.div
        .class('flex flex-wrap items-center justify-center gap-4 border-t border-border/60 pt-4')
        .children(
          Select(h, {
            key: 'expand',
            ariaLabel: 'Expand',
            shape,
            size,
            props: { open: model.menu, value: model.expand, items: modes },
            onEmit: (event) =>
              event._tag === 'RequestedOpen'
                ? Message.Menu({ open: true })
                : event._tag === 'RequestedClose'
                  ? Message.Menu({ open: false })
                  : event._tag === 'Picked' && Schema.is(Expand)(event.value)
                    ? Message.Mode({ value: event.value })
                    : undefined,
          }),
          Switch(h, {
            key: 'highlight',
            props: {
              id: 'accordion-highlight-expanded',
              label: 'Highlight expanded',
              checked: model.highlight,
              shape,
              size,
            },
            onEmit: ({ checked }) => Message.Highlight({ checked }),
          }),
        ),
      preset.tools(h, config, h.props.appearance),
    )
    return h.div
      .class('w-full min-w-0')
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .children(
        Examples(h, {
          key: 'accordion-docs',
          props: { doc: 'accordion', appearance: h.props.appearance },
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
