import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Schema } from 'effect'
import { Combobox } from './vendor/effect-ui/fluid/combobox'
import { Dialog } from './vendor/effect-ui/fluid/popup-dialog'
import { Select } from './vendor/effect-ui/fluid/select'

const teams = [
  { label: 'Alpha', value: 'alpha' },
  { label: 'Platform', value: 'platform' },
]
const buckets = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
]
const TeamsValue = Schema.Array(Schema.String)
const TeamsMessage = UiSchema.TaggedEnum({
  Open: { open: Schema.Boolean },
  Typed: { input: Schema.String },
  Picked: { value: Schema.NullOr(Schema.Union([Schema.String, TeamsValue])) },
})
const TeamsEvent = UiSchema.TaggedEnum({ Picked: { values: TeamsValue } })
const Teams = Html.component({
  name: 'ConsumerTeams',
  props: Schema.Struct({
    label: Schema.String,
    clearOnEscape: Schema.optionalKey(Schema.Boolean),
    initialQuery: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({ values: TeamsValue, open: Schema.Boolean, input: Schema.String }),
  message: TeamsMessage,
  events: TeamsEvent,
}).make({
  init: ({ props }) => ({ values: [], open: false, input: props.initialQuery ?? '' }),
  update: {
    Open: ($, { open }) => $.evolve({ open }),
    Typed: ($, { input }) => $.evolve({ input }),
    Picked: ($, { value }) => {
      const values = typeof value === 'string' ? [value] : (value ?? [])
      return $.evolve({ values }).emit(TeamsEvent.Picked({ values }))
    },
  },
  view: (h, model) =>
    Combobox(h, {
      key: 'options',
      ariaLabel: h.props.label,
      props: {
        open: model.open,
        inputValue: model.input,
        value: model.values,
        items: teams,
        multiple: true,
        clearOnEscape: h.props.clearOnEscape,
      },
      onEmit: {
        RequestedOpen: () => TeamsMessage.Open({ open: true }),
        RequestedClose: () => TeamsMessage.Open({ open: false }),
        RequestedInputValue: ({ inputValue }) => TeamsMessage.Typed({ input: inputValue }),
        Picked: TeamsMessage.Picked,
        Highlighted: () => undefined,
        Settled: () => undefined,
      },
    }),
})

const Message = UiSchema.TaggedEnum({
  Filters: { open: Schema.Boolean },
  Settled: { open: Schema.Boolean },
  Bucket: { open: Schema.Boolean },
  PickedBucket: { value: Schema.String },
  PickedTeams: { values: TeamsValue },
})
export const ReportFilters = Html.component({
  name: 'ConsumerReportFilters',
  model: Schema.Struct({
    open: Schema.Boolean,
    settled: Schema.Boolean,
    bucketOpen: Schema.Boolean,
    bucket: Schema.String,
    teams: TeamsValue,
  }),
  message: Message,
}).make({
  init: () => ({ open: false, settled: false, bucketOpen: false, bucket: 'week', teams: [] }),
  update: {
    Filters: ($, { open }) => $.evolve({ open, bucketOpen: false, settled: false }),
    Settled: ($, { open }) => $.evolve({ settled: open }),
    Bucket: ($, { open }) => $.evolve({ bucketOpen: open }),
    PickedBucket: ($, { value }) => $.evolve({ bucket: value, bucketOpen: false }),
    PickedTeams: ($, { values }) => $.evolve({ teams: values }),
  },
  view: (h, model) =>
    h.section.class('mt-8 flex flex-col items-start gap-3').children(
      Dialog(h, {
        key: 'filters',
        props: { open: model.open },
        title: 'Report filters',
        trigger: 'Filter reports',
        onEmit: {
          RequestedOpen: () => Message.Filters({ open: true }),
          RequestedClose: () => Message.Filters({ open: false }),
          Settled: ({ open }) => Message.Settled({ open }),
        },
        content: (parts) =>
          h.div.class('flex flex-col gap-3').children(
            parts.initialFocus(h.button).children('Apply filters'),
            Select(h, {
              key: 'bucket',
              ariaLabel: 'Bucket',
              props: { items: buckets, open: model.bucketOpen, value: model.bucket },
              onEmit: {
                RequestedOpen: () => Message.Bucket({ open: true }),
                RequestedClose: () => Message.Bucket({ open: false }),
                Picked: ({ value }) =>
                  typeof value === 'string' ? Message.PickedBucket({ value }) : undefined,
                Settled: () => undefined,
              },
            }),
            Teams(h, {
              key: 'teams',
              props: { label: 'Teams', clearOnEscape: false },
              onEmit: { Picked: Message.PickedTeams },
            }),
          ),
      }),
      h.output
        .attr('data-report-filter-result', '')
        .attr('data-dialog-settled', String(model.settled))
        .children(JSON.stringify({ bucket: model.bucket, teams: model.teams })),
      Teams(h, {
        key: 'standalone',
        props: { label: 'Standalone teams' },
        onEmit: { Picked: () => undefined },
      }),
      Teams(h, {
        key: 'closed-query',
        props: { label: 'Retained team query', clearOnEscape: false, initialQuery: 'Plat' },
        onEmit: { Picked: () => undefined },
      }),
    ),
})
