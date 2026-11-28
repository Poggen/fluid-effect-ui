import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Calendar, RangeCalendar } from '@effect-ui-visuals/fluid/calendar'
import { DatePicker } from '@effect-ui-visuals/fluid/date-picker'
import { RangeDatePicker } from '@effect-ui-visuals/fluid/range-date-picker'
import { DateTime, Schema } from 'effect'
import { Appearance } from './preferences'

const day = (value: string) => DateTime.makeUnsafe(value + 'T00:00:00Z')
const Day = Schema.DateTimeUtc
const Span = Schema.Struct({ start: Day, end: Day })
const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Day) },
  RangePicked: { range: Span },
  MonthChanged: { month: Day },
  OpenChanged: { open: Schema.Boolean },
  RangeOpenChanged: { rangeOpen: Schema.Boolean },
})
export const DateDemos = Html.component({
  name: 'Showcase.DateDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['calendar', 'date-picker']),
    appearance: Appearance,
  }),
  model: Schema.Struct({
    date: Schema.NullOr(Day),
    range: Schema.NullOr(Span),
    month: Day,
    open: Schema.Boolean,
    rangeOpen: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({
    date: day('2026-11-17'),
    range: null,
    month: day('2026-11-01'),
    open: false,
    rangeOpen: false,
  }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    RangePicked: ($, { range }) => $.evolve({ range }),
    MonthChanged: ($, { month }) => $.evolve({ month }),
    OpenChanged: ($, { open }) => $.evolve({ open }),
    RangeOpenChanged: ($, { rangeOpen }) => $.evolve({ rangeOpen }),
  },
  view: (h, { date, range, month, open, rangeOpen }) => {
    const common = {
      month,
      today: day('2026-11-27'),
      compact: h.props.appearance.size === 'compact',
      locale: 'en-US',
      onRequestedMonth: (month: DateTime.Utc) => Message.MonthChanged({ month }),
      booked: (date: DateTime.Utc) => DateTime.formatIsoDate(date) === '2026-11-23',
    }
    return h.props.kind === 'date-picker'
      ? h.div.class('grid justify-items-start gap-8').children(
          DatePicker(h, {
            ...common,
            key: 'date-picker',
            label: 'Departure',
            value: date,
            open,
            onPicked: (date) => Message.Picked({ date }),
            onRequestedOpen: (open) => Message.OpenChanged({ open }),
          }),
          RangeDatePicker(h, {
            key: 'range-picker',
            props: {
              label: 'Report dates',
              open: rangeOpen,
              value: range,
              today: common.today,
              locale: common.locale,
              compact: common.compact,
              presets: [
                {
                  id: 'week',
                  label: 'Last 7 days',
                  value: { start: day('2026-11-21'), end: common.today },
                },
                {
                  id: 'month',
                  label: 'Month to date',
                  value: { start: day('2026-11-01'), end: common.today },
                },
              ],
            },
            onEmit: {
              Committed: ({ value }) => Message.RangePicked({ range: value }),
              OpenChangeRequested: ({ open }) => Message.RangeOpenChanged({ rangeOpen: open }),
            },
          }),
        )
      : h.div.class('grid gap-8').children(
          h.section.class('grid justify-items-start gap-4').children(
            h.h2.class('text-sm font-medium').children('Single date'),
            Calendar(h, {
              ...common,
              key: 'calendar',
              value: date,
              onPicked: (date) => Message.Picked({ date }),
            }),
          ),
          h.section.class('grid justify-items-start gap-4').children(
            h.h2.class('text-sm font-medium').children('Range'),
            RangeCalendar(h, {
              ...common,
              key: 'range',
              value: range,
              onPicked: (range) => Message.RangePicked({ range }),
            }),
          ),
        )
  },
})
