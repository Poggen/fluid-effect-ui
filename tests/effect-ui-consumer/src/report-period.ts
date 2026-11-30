import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { DateTime, Schema } from 'effect'
import { Button } from './vendor/effect-ui/fluid/button'
import { DateRange, RangeDatePicker } from './vendor/effect-ui/fluid/range-date-picker'

const utc = (day: number) => DateTime.makeUnsafe(Date.UTC(2026, 9, day))
const initialRange = { start: utc(1), end: utc(31) }
const PeriodChanged = UiSchema.TaggedEnum({ Changed: { value: DateRange } })
const EditorMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  RangeChanged: { value: DateRange },
})

export const PeriodEditor = Html.component({
  name: 'ConsumerPeriodEditor',
  props: Schema.Struct({ value: DateRange, iconOnly: Schema.optionalKey(Schema.Boolean) }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: EditorMessage,
  events: PeriodChanged,
}).make({
  init: () => ({ open: false }),
  update: {
    OpenChanged: ($, { open }) => $.evolve({ open }),
    RangeChanged: ($, { value }) => $.emit(PeriodChanged.Changed({ value })),
  },
  view: (h, { open }) =>
    RangeDatePicker(h, {
      key: 'picker',
      props: {
        value: h.props.value,
        open,
        today: utc(27),
        label: h.props.iconOnly ? 'Report period in UTC' : 'Report period',
        ...(h.props.iconOnly ? { iconOnly: true, triggerTooltip: 'Choose a date range' } : {}),
        name: 'consumer-period',
        compact: true,
        variant: 'ghost',
        typeable: true,
        commitOnSelection: true,
      },
      onEmit: {
        OpenChangeRequested: ({ open }) => EditorMessage.OpenChanged({ open }),
        Committed: EditorMessage.RangeChanged,
      },
    }),
})

const Message = UiSchema.TaggedEnum({
  Changed: { value: DateRange },
  Apply: {},
})

export const ReportPeriod = Html.component({
  name: 'ConsumerReportPeriod',
  model: Schema.Struct({
    range: DateRange,
    applied: DateRange,
    commits: Schema.Number,
  }),
  message: Message,
}).make({
  init: () => ({ range: initialRange, applied: initialRange, commits: 0 }),
  update: {
    Changed: ($, { value }) => $.evolve({ range: value, commits: $.model.commits + 1 }),
    Apply: ($) => $.evolve({ applied: $.model.range }),
  },
  view: (h, model) =>
    h.section.class('my-4').children(
      h.div.class('flex items-center gap-2').children(
        PeriodEditor(h, {
          key: 'period',
          props: { value: model.range },
          onEmit: { Changed: Message.Changed },
        }),
        Button(h, { children: ['Apply period'], onPress: Message.Apply() }),
      ),
      h.output
        .attr('aria-label', 'Applied period')
        .children(DateTime.formatIsoDate(model.applied.start)),
      h.output.attr('aria-label', 'Period commits').children(String(model.commits)),
    ),
})
