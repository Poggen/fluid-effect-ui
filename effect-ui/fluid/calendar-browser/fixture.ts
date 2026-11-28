import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { DateTime, Effect, Schema } from 'effect'
import { Calendar, RangeCalendar, type CalendarProps } from '../calendar.js'
import { DatePicker } from '../date-picker.js'
import './styles.css'
const day = (date: string) => DateTime.makeUnsafe(`${date}T00:00:00Z`)
const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Range: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Month: { month: Schema.DateTimeUtc },
  Open: { open: Schema.Boolean },
  Reject: {},
})
const App = Html.component({
  name: 'FluidCalendarQualification',
  model: Schema.Struct({
    date: Schema.NullOr(Schema.DateTimeUtc),
    range: Schema.NullOr(Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })),
    month: Schema.DateTimeUtc,
    open: Schema.Boolean,
    reject: Schema.Boolean,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({
    date: day('2026-11-15'),
    range: null,
    month: day('2026-11-01'),
    open: false,
    reject: false,
  }),
  update: {
    Picked: ($, { date }) => ($.model.reject ? $.model : $.evolve({ date })),
    Range: ($, { start, end }) => ($.model.reject ? $.model : $.evolve({ range: { start, end } })),
    Month: ($, { month }) => ($.model.reject ? $.model : $.evolve({ month })),
    Open: ($, { open }) => $.evolve({ open }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
  },
  view: (h, m) => {
    const common: Omit<
      CalendarProps<Schema.Schema.Type<typeof Message>>,
      'key' | 'value' | 'onPicked'
    > = {
      month: m.month,
      today: day('2026-11-27'),
      locale: 'en-US',
      firstDayOfWeek: 1,
      onRequestedMonth: (month: DateTime.Utc) => Message.Month({ month }),
      booked: (date: DateTime.Utc) => DateTime.formatIsoDate(date) === '2026-11-20',
    }
    return h.main.class('flex flex-col items-start gap-8').children(
      h.section.id('single').children(
        Calendar(h, {
          ...common,
          key: 'single',
          value: m.date,
          onPicked: (date) => Message.Picked({ date }),
        }),
      ),
      h.section.id('range').children(
        RangeCalendar(h, {
          ...common,
          key: 'range',
          value: m.range,
          months: 2,
          onPicked: Message.Range,
        }),
      ),
      DatePicker(h, {
        ...common,
        key: 'picker',
        label: 'Departure',
        value: m.date,
        open: m.open,
        onPicked: (date) => Message.Picked({ date }),
        onRequestedOpen: (open) => Message.Open({ open }),
      }),
      h.button
        .id('reject')
        .on('click', Message.Reject())
        .children(m.reject ? 'Rejecting' : 'Accepting'),
      h.button.id('outside').children('Outside'),
      h.output.children(
        JSON.stringify({
          date: m.date === null ? null : DateTime.formatIsoDate(m.date),
          range:
            m.range === null
              ? null
              : {
                  start: DateTime.formatIsoDate(m.range.start),
                  end: DateTime.formatIsoDate(m.range.end),
                },
          open: m.open,
          month: DateTime.formatIsoDate(m.month),
          reject: m.reject,
        }),
      ),
    )
  },
})
const root = document.querySelector('#app')
if (root === null) throw new Error('Missing fixture root')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
