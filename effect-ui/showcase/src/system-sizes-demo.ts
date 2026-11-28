/* @license Adapted from Fluid Functionalism 1f716642. MIT. See ../../fluid/NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { CheckboxGroup } from '@effect-ui-visuals/fluid/checkbox-group'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import { DropdownInline } from '@effect-ui-visuals/fluid/dropdown'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { InputField, InputGroup } from '@effect-ui-visuals/fluid/input-group'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Schema, type Scope } from 'effect'
import { shapeMap } from '../../fluid/lib/shape'
import { sizeMap, type SizeVariant } from '../../fluid/lib/size'
import { Appearance, Size } from './preferences'
import { ObserveSize, SizeMeasurement, sizeReadout } from './system-size-inspector'

const Mode = Schema.Literals(['toolbar', 'region', 'inspector'])
const Sort = Schema.Literals(['updated', 'created', 'name'])
const Panel = Schema.Literals(['Preview', 'Code'])
const sortItems = [
  { value: 'updated', label: 'Last updated' },
  { value: 'created', label: 'Created' },
  { value: 'name', label: 'Name' },
]
const teams = [
  { value: 'design', label: 'Design' },
  { value: 'engineering', label: 'Engineering' },
]
const icons = {
  plus: 'M12 5v14M5 12h14',
  filter: 'M4 7h16M7 12h10m-7 5h4',
  search: 'm21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  table: 'M4 4h16v16H4zm0 6h16m-11 0v10',
  board: 'M4 4h16v16H4zm5 4v4m6-4v8',
}
const sizeTitle = (size: SizeVariant) => (size === 'default' ? 'Default' : 'Compact')
const icon = <Msg>(h: Html.H<Msg>, name: keyof typeof icons, px: number) =>
  h.svg
    .attrs({
      width: String(px),
      height: String(px),
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', icons[name]))

const ToolbarMessage = UiSchema.TaggedEnum({
  Filtered: { query: Schema.String },
  Viewed: { value: Schema.String },
  Opened: { open: Schema.Boolean },
  Sorted: { value: Sort },
})
const Message = UiSchema.TaggedEnum({
  Sized: { size: Size },
  Opened: { open: Schema.Boolean },
  Sorted: { value: Sort },
  Checked: { values: Schema.Array(Schema.String) },
  Measured: { sample: Schema.NullOr(SizeMeasurement) },
  Tabbed: { panel: Panel },
})
const Model = Schema.Struct({
  size: Size,
  open: Schema.Boolean,
  sort: Sort,
  checked: Schema.Array(Schema.String),
  sample: Schema.NullOr(SizeMeasurement),
  panel: Panel,
})

function heightGuides<Msg>(h: Html.H<Msg>, height: number) {
  const line = 'absolute inset-x-0 h-px bg-[var(--fluid-accent,#6B97FF)] opacity-50'
  return h.div
    .attr('aria-hidden', 'true')
    .class('pointer-events-none hidden sm:block')
    .children(
      h.div.class(line + ' top-0'),
      h.div.class(line + ' bottom-0'),
      h.div.class('absolute right-0 inset-y-0 flex items-center gap-1').children(
        h.svg
          .attrs({
            width: '8',
            height: String(height),
            viewBox: '0 0 8 ' + height,
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '1.25',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          })
          .class('text-[var(--fluid-accent,#6B97FF)]')
          .children(
            h.path.attr(
              'd',
              'M4 1.5V' +
                (height - 1.5) +
                'M1.5 5 4 1.5 6.5 5M1.5 ' +
                (height - 5) +
                ' 4 ' +
                (height - 1.5) +
                ' 6.5 ' +
                (height - 5),
            ),
          ),
        h.span.class('text-site-caption tabular-nums text-foreground').children(height + 'px'),
      ),
    )
}

const ToolbarRow = Html.component({
  name: 'Showcase.SizeToolbar',
  props: Schema.Struct({ appearance: Appearance, size: Size }),
  model: Schema.Struct({
    query: Schema.String,
    view: Schema.String,
    open: Schema.Boolean,
    sort: Sort,
  }),
  message: ToolbarMessage,
  restore: false,
}).make({
  init: () => ({ query: '', view: 'Table', open: false, sort: 'updated' }),
  update: {
    Filtered: ($, { query }) => $.evolve({ query }),
    Viewed: ($, { value }) => $.evolve({ view: value }),
    Opened: ($, { open }) => $.evolve({ open }),
    Sorted: ($, { value }) => $.evolve({ sort: value, open: false }),
  },
  view: (h, model) => {
    const { appearance, size } = h.props
    const { gap, controlHeight, icon: pixels } = sizeMap[size]
    const scoped = { size, shape: appearance.shape }
    const label = sizeTitle(size)
    return h.div
      .class('flex w-full min-w-0 flex-col items-start gap-3')
      .attr('data-size-toolbar', size)
      .children(
        h.span
          .class('select-none text-site-caption text-muted-foreground')
          .children(label + ' · ' + controlHeight + 'px'),
        h.div.class('relative w-full').children(
          h.div.class('flex w-full min-w-0 flex-wrap items-center sm:pr-[44px] ' + gap).children(
            Tabs(h, {
              key: 'view',
              ariaLabel: label + ' toolbar view',
              ...scoped,
              activeLabel: true,
              items: [
                { value: 'Table', label: 'Table', icon: icon(h, 'table', pixels) },
                { value: 'Board', label: 'Board', icon: icon(h, 'board', pixels) },
              ],
              value: model.view,
              onSelected: (value) => ToolbarMessage.Viewed({ value }),
            }),
            h.div.class('ml-auto flex min-w-0 items-center ' + gap).children(
              h.div.class('hidden sm:contents').children(
                InputGroup(h, {
                  className: 'w-24',
                  ...scoped,
                  children: (presentation) => [
                    InputField(h, {
                      ...presentation,
                      id: 'size-toolbar-search-' + size,
                      label: 'Search',
                      labelHidden: true,
                      placeholder: 'Search…',
                      value: model.query,
                      icon: icon(h, 'search', pixels),
                      onUpdate: ({ value }) => ToolbarMessage.Filtered({ query: value }),
                    }),
                  ],
                }),
                sortMenu(
                  h,
                  model,
                  scoped,
                  label + ' toolbar sort',
                  'size-toolbar-sort-' + size,
                  'w-32 min-w-0',
                  ToolbarMessage.Opened,
                  ToolbarMessage.Sorted,
                ),
              ),
              filterButton(h, scoped),
              newButton(h, scoped),
            ),
          ),
          heightGuides(h, controlHeight),
        ),
      )
  },
})

type Presentation = Pick<typeof Appearance.Type, 'size' | 'shape'>
type SizeMessage = typeof Message.Type
const filterButton = <Msg>(h: Html.H<Msg>, scoped: Presentation) =>
  Button(h, {
    variant: 'tertiary',
    buttonSize: scoped.size === 'compact' ? 'icon-compact' : 'icon',
    shape: scoped.shape,
    ariaLabel: 'Filter',
    children: [icon(h, 'filter', sizeMap[scoped.size].icon)],
  })
const newButton = <Msg>(h: Html.H<Msg>, scoped: Presentation, label = 'New') =>
  Button(h, {
    buttonSize: scoped.size,
    shape: scoped.shape,
    leadingIcon: icon(h, 'plus', sizeMap[scoped.size].icon),
    children: [label],
  })
function sortMenu<Msg>(
  h: Html.H<Msg>,
  model: Pick<typeof Model.Type, 'open' | 'sort'>,
  scoped: Presentation,
  label: string,
  key: string,
  triggerClassName: string,
  opened: (event: { open: boolean }) => NoInfer<Msg>,
  sorted: (event: { value: typeof Sort.Type }) => NoInfer<Msg>,
) {
  return Select(h, {
    key,
    ariaLabel: label,
    ...scoped,
    triggerClassName,
    props: { id: key, open: model.open, value: model.sort, items: sortItems },
    onEmit: {
      RequestedOpen: () => opened({ open: true }),
      RequestedClose: () => opened({ open: false }),
      Settled: () => undefined,
      Picked: ({ value }) => (Schema.is(Sort)(value) ? sorted({ value }) : undefined),
    },
  })
}

const code = `// One resolved size for a region, shared by its controls and popups.
const presentation = { size: 'compact', shape: 'rounded' } as const
const { gap } = sizeMap[presentation.size]

h.div.class('flex items-center ' + gap).children(
  Tabs(h, { ...presentation, key: 'view', activeLabel: true, items, value, onSelected }),
  Select(h, { ...presentation, key: 'sort', ariaLabel: 'Sort by', props, onEmit }),
  Button(h, { shape: presentation.shape, buttonSize: presentation.size, children: ['New'] }),
)`

export const SizeSpecimen = Html.component({
  name: 'Showcase.SizeSpecimen',
  props: Schema.Struct({ appearance: Appearance, mode: Mode }),
  model: Model,
  message: Message,
  restore: false,
}).make({
  init: ({ props }) => ({
    size: props.mode === 'region' ? 'compact' : 'default',
    open: false,
    sort: 'updated',
    checked: ['design'],
    sample: null,
    panel: 'Preview',
  }),
  update: {
    Sized: ($, { size }) => $.evolve({ size }),
    Opened: ($, { open }) => $.evolve({ open }),
    Sorted: ($, { value }) => $.evolve({ sort: value, open: false }),
    Checked: ($, { values }) => $.evolve({ checked: values }),
    Measured: ($, { sample }) => $.evolve({ sample }),
    Tabbed: ($, { panel }) => $.evolve({ panel }),
  },
  view: (h, model) => {
    const { appearance, mode } = h.props
    const scoped = { size: model.size, shape: appearance.shape }
    const { gap } = sizeMap[model.size]
    const label = mode === 'region' ? 'Region' : 'Token inspector'
    const base = h.div
      .attrs({
        'data-size-specimen': mode,
        'data-size-step': model.size,
        'data-keyboard-scope': '',
      })
      .class(
        'not-typeset relative isolate flex min-w-0 w-full flex-col border border-border/60 ' +
          shapeMap[appearance.shape].container,
      )
    if (mode === 'toolbar') {
      const body = h.div
        .class('flex min-h-[220px] flex-col justify-center gap-8 p-4 sm:p-8')
        .children(
          Size.literals.map((size) => ToolbarRow(h, { key: size, props: { appearance, size } })),
        )
      return base.children(
        Tabs<SizeMessage, InputCopyWrite | Scope.Scope>(h, {
          key: 'preview',
          value: model.panel,
          ariaLabel: 'Toolbar preview mode',
          size: appearance.size,
          shape: appearance.shape,
          className: 'mx-0 my-0 min-h-[52px] border-b border-border/60 px-3 py-3',
          keepMounted: true,
          onSelected: (value) => Message.Tabbed({ panel: value === 'Code' ? 'Code' : 'Preview' }),
          items: [
            { value: 'Preview', label: 'Preview', panel: body },
            {
              value: 'Code',
              label: 'Code',
              panel: CodeBlock(h, {
                id: 'size-toolbar-code',
                code,
                language: 'typescript',
                hideHeader: true,
                label: 'Example source',
                size: appearance.size,
                shape: appearance.shape,
              }),
            },
          ],
        }),
      )
    }

    const body =
      mode === 'region'
        ? h.div
            .class('relative flex min-h-[260px] justify-center bg-background px-4 py-12 sm:px-8')
            .children(
              h.div.class('relative sm:pr-64').children(
                h.div.class('flex flex-col items-start gap-2 sm:w-[272px]').children(
                  h.div
                    .class('flex items-center ' + gap)
                    .children(
                      sortMenu(
                        h,
                        model,
                        scoped,
                        'Region sort',
                        'size-region-sort',
                        'min-w-28',
                        Message.Opened,
                        Message.Sorted,
                      ),
                      filterButton(h, scoped),
                      newButton(h, scoped),
                    ),
                  h.div
                    .attr('inert', '')
                    .class('select-none')
                    .children(
                      DropdownInline(h, {
                        key: 'frozen',
                        ariaLabel: 'Region menu specimen',
                        ...scoped,
                        className: 'w-48',
                        sections: [
                          {
                            items: sortItems.map((item) => ({
                              ...item,
                              checked: model.sort === item.value,
                            })),
                          },
                        ],
                        onPicked: () => undefined,
                      }),
                    ),
                ),
                h.svg
                  .attrs({
                    width: '130',
                    height: '100',
                    viewBox: '0 0 130 100',
                    fill: 'none',
                    'aria-hidden': 'true',
                    stroke: 'currentColor',
                    'stroke-width': '1.5',
                    'stroke-linecap': 'round',
                    'stroke-linejoin': 'round',
                  })
                  .class(
                    'pointer-events-none absolute top-2 left-[200px] hidden text-[var(--fluid-accent,#6B97FF)] sm:block',
                  )
                  .children(h.path.attr('d', 'M112 20Q70 26 22 66m13-3-13 3 4-12')),
                h.span
                  .class(
                    'absolute top-[18px] left-[318px] hidden select-none text-site-caption font-semibold text-foreground sm:block',
                  )
                  .children('The menu inherits', h.br, 'the region’s step'),
              ),
            )
        : h.div
            .class('relative flex min-h-[200px] justify-center bg-background px-4 py-12 sm:px-8')
            .attr('data-size-measure-region', '')
            .onMount(ObserveSize({}).pipe(Mount.map((sample) => Message.Measured({ sample }))))
            .children(
              h.div.class('flex min-w-0 flex-col items-start gap-4').children(
                h.div
                  .class('flex flex-wrap items-center ' + gap)
                  .children(
                    newButton(h, scoped, 'New project'),
                    sortMenu(
                      h,
                      model,
                      scoped,
                      'Token inspector sort',
                      'size-inspector-sort',
                      'min-w-28',
                      Message.Opened,
                      Message.Sorted,
                    ),
                  ),
                CheckboxGroup(h, {
                  key: 'teams',
                  id: 'size-teams',
                  label: 'Teams',
                  value: model.checked,
                  items: teams,
                  ...scoped,
                  className: 'w-44',
                  onChangeRequested: (values) => Message.Checked({ values }),
                }),
              ),
              sizeReadout(h, model.sample, model.size),
            )
    return base.children(
      h.div
        .class(
          'relative z-30 flex min-h-[52px] items-center rounded-t-[inherit] border-b border-border/60 bg-background px-3 py-3',
        )
        .children(
          Tabs(h, {
            key: 'size',
            value: model.size,
            ariaLabel: label + ' size',
            size: appearance.size,
            shape: appearance.shape,
            items: Size.literals.map((value) => ({ value, label: sizeTitle(value) })),
            onSelected: (value) =>
              Message.Sized({ size: value === 'compact' ? 'compact' : 'default' }),
          }),
        ),
      body,
    )
  },
})
