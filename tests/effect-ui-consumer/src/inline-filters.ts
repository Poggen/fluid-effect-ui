import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Schema } from 'effect'
import { Button } from './vendor/effect-ui/fluid/button'
import { FilterToolbar, Filters, type FilterField } from './vendor/effect-ui/fluid/filter-toolbar'

const fields: ReadonlyArray<FilterField> = [
  {
    id: 'teams',
    label: 'Teams',
    searchable: true,
    fixedOperator: true,
    defaultValue: { kind: 'options', op: 'is', values: [] },
    options: [
      { value: 'team-alpha', label: 'Alpha' },
      { value: 'team-platform', label: 'Platform' },
    ],
  },
  {
    id: 'bucket',
    label: 'Bucket',
    selection: 'single',
    fixedOperator: true,
    defaultValue: { kind: 'options', op: 'is', values: ['week'] },
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
    ],
  },
  { id: 'owner', label: 'Owner', defaultValue: { kind: 'text', op: 'contains', query: '' } },
]
const Message = UiSchema.TaggedEnum({
  Changed: { filters: Filters },
  Applied: {},
  HoldToggled: {},
})

export const InlineFilters = Html.component({
  name: 'ConsumerInlineFilters',
  model: Schema.Struct({ draft: Filters, applied: Filters, hold: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ draft: [], applied: [], hold: false }),
  update: {
    Changed: ($, { filters }) => ($.model.hold ? $.model : $.evolve({ draft: filters })),
    Applied: ($) => $.evolve({ applied: $.model.draft }),
    HoldToggled: ($) => $.evolve({ hold: !$.model.hold }),
  },
  view: (h, model) =>
    h.section.attr('aria-label', 'Inline report filters').children(
      FilterToolbar(h, {
        key: 'inline',
        props: { id: 'inline-report-filters', fields, filters: model.draft },
        onEmit: { FiltersRequested: ({ filters }) => Message.Changed({ filters }) },
      }),
      Button(h, { onPress: Message.Applied(), children: ['Apply inline filters'] }),
      Button(h, { onPress: Message.HoldToggled(), children: ['Hold filter edits'] }).attr(
        'aria-pressed',
        model.hold ? 'true' : 'false',
      ),
      h.output.attr('aria-label', 'Applied inline filters').children(JSON.stringify(model.applied)),
    ),
})
