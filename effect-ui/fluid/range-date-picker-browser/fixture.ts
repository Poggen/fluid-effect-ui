import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { DateTime, Effect, Schema } from 'effect'
import { RangeDatePicker, DateRange } from '../range-date-picker.js'
import './styles.css'
const day = (date: string) => DateTime.makeUnsafe(`${date}T00:00:00Z`)
const Message = UiSchema.TaggedEnum({
  Commit: { value: DateRange },
  Open: { open: Schema.Boolean },
  Reject: {},
  External: {},
})
const App = Html.component({
  name: 'RangePickerQualification',
  model: Schema.Struct({
    value: DateRange,
    open: Schema.Boolean,
    reject: Schema.Boolean,
    count: Schema.Number,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({
    value: { start: day('2026-11-01'), end: day('2026-11-07') },
    open: false,
    reject: false,
    count: 0,
  }),
  update: {
    Commit: ($, { value }) =>
      $.model.reject ? $.model : $.evolve({ value, count: $.model.count + 1 }),
    Open: ($, { open }) => $.evolve({ open }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
    External: ($) =>
      $.evolve({ value: { start: day('2026-10-01'), end: day('2026-10-03') }, open: false }),
  },
  view: (h, m) =>
    h.main.class('flex flex-col items-start gap-8').children(
      RangeDatePicker(h, {
        key: 'period',
        props: {
          value: m.value,
          open: m.open,
          today: day('2026-11-27'),
          label: 'Report period in UTC',
          id: 'period',
          className: 'report-date-picker',
          presets: [
            {
              id: 'week',
              label: 'Last 7 days',
              value: { start: day('2026-11-21'), end: day('2026-11-27') },
            },
          ],
        },
        onEmit: { Committed: Message.Commit, OpenChangeRequested: Message.Open },
      }),
      h.button
        .id('reject')
        .on('click', Message.Reject())
        .children(m.reject ? 'Rejecting' : 'Accepting'),
      h.button
        .id('external')
        .style({ position: 'fixed', right: '16px', top: '60px' })
        .on('click', Message.External())
        .children('External date change'),
      h.button
        .id('outside')
        .style({ position: 'fixed', right: '16px', top: '16px' })
        .children('Outside'),
      h.output.children(
        JSON.stringify({
          start: DateTime.formatIsoDate(m.value.start),
          end: DateTime.formatIsoDate(m.value.end),
          open: m.open,
          reject: m.reject,
          count: m.count,
        }),
      ),
    ),
})
const root = document.querySelector('#app')
if (root === null) throw new Error('No root')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
