import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Calendar, RangeCalendar } from '@effect-ui-visuals/fluid/calendar'
import { ClockTime, DatePicker, TimeRange } from '@effect-ui-visuals/fluid/date-picker'
import { RangeDatePicker } from '@effect-ui-visuals/fluid/range-date-picker'
import { DateTime, Schema } from 'effect'
import { Appearance } from './preferences'
import { bookedDays, datePresets, isBooked, today } from './date-playground-controls'

const day = (value: string) => DateTime.makeUnsafe(value + 'T00:00:00Z')
const demoRate = (date: DateTime.Utc) => {
  const parts = DateTime.toPartsUtc(date)
  const seed = parts.year * 400 + (parts.month - 1) * 32 + parts.day
  return 99 + (((Math.imul(seed, 2654435761) >>> 0) >>> 8) % 10) * 10
}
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
    variant: Schema.optionalKey(Schema.String),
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
  init: ({ props }) => ({
    date:
      props.variant === 'gallery'
        ? today
        : props.kind !== 'calendar' || props.variant === 'weekdays-only'
          ? null
          : props.variant === undefined
            ? day('2026-11-17')
            : today,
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
      today,
      compact: h.props.appearance.size === 'compact',
      shape: h.props.appearance.shape,
      locale: 'en-US',
      onRequestedMonth: (month: DateTime.Utc) => Message.MonthChanged({ month }),
    }
    const variant = h.props.variant ?? (h.props.kind === 'calendar' ? 'single' : 'date')
    const rangePicker = () =>
      RangeDatePicker(h, {
        key: `range-picker-${variant}`,
        props: {
          label: variant === 'booked-days' ? 'Check in → check out' : 'Report dates',
          open: rangeOpen,
          value: range,
          today: common.today,
          locale: common.locale,
          compact: common.compact,
          placeholder: variant === 'booked-days' ? 'Check in → check out' : 'Pick dates',
          variant: 'outline',
          shape: common.shape,
          commitOnSelection: true,
          ...(variant === 'booked-days'
            ? { booked: bookedDays, min: today }
            : { presets: datePresets }),
        },
        onEmit: {
          Committed: ({ value }) => Message.RangePicked({ range: value }),
          OpenChangeRequested: ({ open }) => Message.RangeOpenChanged({ rangeOpen: open }),
        },
      })
    if (h.props.kind === 'date-picker')
      return h.div
        .class(
          variant === 'gallery'
            ? 'mx-auto flex w-full max-w-[280px] justify-center'
            : 'flex w-full max-w-full justify-start',
        )
        .children(
          variant === 'range-with-presets' || variant === 'booked-days'
            ? rangePicker()
            : variant === 'date-and-time' || variant === 'single-time'
              ? TimedDateDemo(h, {
                  key: variant,
                  props: {
                    appearance: h.props.appearance,
                    mode: variant === 'date-and-time' ? 'event' : 'deadline',
                  },
                })
              : DatePicker(h, {
                  ...common,
                  key: `date-picker-${variant}`,
                  label: 'Date',
                  variant: 'outline',
                  shape: h.props.appearance.shape,
                  placeholder: 'Pick a date',
                  value: date,
                  open,
                  booked: () => false,
                  onPicked: (date) => Message.Picked({ date }),
                  onRequestedOpen: (open) => Message.OpenChanged({ open }),
                }),
        )
    if (variant === 'range' || variant === 'stacked-months' || variant === 'booked-and-unavailable')
      return RangeCalendar(h, {
        ...common,
        key: `calendar-${variant}`,
        months: variant === 'booked-and-unavailable' ? 1 : 2,
        orientation: variant === 'stacked-months' ? 'vertical' : 'horizontal',
        ...(variant === 'booked-and-unavailable' ? { min: today, booked: isBooked } : {}),
        value: range,
        onPicked: (range) => Message.RangePicked({ range }),
      })
    const calendar = Calendar(h, {
      ...common,
      key: `calendar-${variant}`,
      value: date,
      showWeekNumber: variant === 'week-numbers',
      ...(variant === 'weekdays-only'
        ? {
            unavailable: (date: DateTime.Utc) =>
              [0, 6].includes(DateTime.getPartUtc(date, 'weekDay')),
          }
        : {}),
      ...(variant === 'cell-size'
        ? {
            cellSize: 56,
            dayDetail: (date: DateTime.Utc) => {
              const rate = demoRate(date)
              return h.span
                .class(rate <= 119 ? 'text-[color:var(--success)]' : '')
                .children(`$${rate}`)
            },
          }
        : {}),
      onPicked: (date) => Message.Picked({ date }),
    })
    return variant === 'cell-size'
      ? h.div
          .attr('role', 'region')
          .attr('aria-label', 'Large calendar; scroll horizontally for all days')
          .attr('tabindex', '0')
          .class('w-fit max-w-full min-w-0 overflow-x-auto')
          .children(calendar)
      : calendar
  },
})

const TimedMessage = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Day) },
  Month: { month: Day },
  Open: { open: Schema.Boolean },
  Time: { value: Schema.NullOr(ClockTime) },
  Range: { value: Schema.NullOr(TimeRange) },
  Clear: {},
})
const TimedDateDemo = Html.component({
  name: 'Showcase.TimedDateDemo',
  props: Schema.Struct({ mode: Schema.Literals(['event', 'deadline']), appearance: Appearance }),
  model: Schema.Struct({
    date: Schema.NullOr(Day),
    month: Day,
    open: Schema.Boolean,
    time: Schema.NullOr(ClockTime),
    range: Schema.NullOr(TimeRange),
  }),
  message: TimedMessage,
}).make({
  init: ({ props }) => ({
    date: props.mode === 'event' ? today : null,
    month: DateTime.startOf(today, 'month'),
    open: false,
    time: null,
    range: props.mode === 'event' ? { start: '11:00', end: '12:45' } : null,
  }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Month: ($, { month }) => $.evolve({ month }),
    Open: ($, { open }) => $.evolve({ open }),
    Time: ($, { value }) => $.evolve({ time: value }),
    Range: ($, { value }) => $.evolve({ range: value }),
    Clear: ($) => $.evolve({ date: null, time: null, range: null }),
  },
  view: (h, model) =>
    DatePicker(h, {
      key: 'timed',
      label: h.props.mode === 'event' ? 'Event date' : 'Deadline',
      value: model.date,
      month: model.month,
      open: model.open,
      today,
      locale: 'en-US',
      shape: h.props.appearance.shape,
      compact: h.props.appearance.size === 'compact',
      onPicked: (date) => TimedMessage.Picked({ date }),
      onRequestedMonth: (month) => TimedMessage.Month({ month }),
      onRequestedOpen: (open) => TimedMessage.Open({ open }),
      onClear: () => TimedMessage.Clear(),
      ...(h.props.mode === 'event'
        ? {
            variant: 'ghost' as const,
            timeRange: model.range,
            onTimeRangeChange: (value: typeof TimeRange.Type | null) =>
              TimedMessage.Range({ value }),
          }
        : {
            variant: 'outline' as const,
            time: model.time,
            step: 30,
            onTimeChange: (value: string | null) => TimedMessage.Time({ value }),
          }),
    }),
})
