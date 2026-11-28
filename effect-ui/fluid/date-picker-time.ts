/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Combobox } from '@effect/ui-kit'
import { Schema } from 'effect'
import { cn } from './lib/utils.js'
import { sizeMap } from './lib/size.js'
import { panelClass, positionerClass, rowClass } from './native-menu.js'

export const ClockTime = Schema.String.check(Schema.isPattern(/^(?:[01]\d|2[0-3]):[0-5]\d$/u))
export const TimeRange = Schema.Struct({ start: ClockTime, end: ClockTime })
export type TimeRange = typeof TimeRange.Type
export const LastMinute = 24 * 60 - 1
const Duration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours === 0 ? `${rest}min` : rest === 0 ? `${hours}h` : `${hours}h ${rest}min`
}
export const clockMinutes = (value: string | null | undefined) =>
  value && Schema.is(ClockTime)(value)
    ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3))
    : null
export const clockValue = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

function parseClock(text: string): number | null {
  const normalized = text
    .trim()
    .toLowerCase()
    .replaceAll('.', ':')
    .replace(/\b([ap]):m:?$/u, '$1m')
  const compact = /^(\d{3,4})\s*([ap]m?)?$/u.exec(normalized)
  const digits = compact?.[1]?.padStart(4, '0')
  if (digits) return parseClock(digits.slice(0, 2) + ':' + digits.slice(2) + (compact?.[2] ?? ''))
  const parts = /^(\d{1,2})(?::(\d{1,2}))?\s*([ap]m?)?$/u.exec(normalized)
  if (parts === null) return null
  const hour = Number(parts[1])
  const minute = parts[2] === undefined ? 0 : Number(parts[2])
  const half = parts[3]
  if (minute > 59) return null
  if (half === undefined) return hour < 24 ? hour * 60 + minute : null
  if (hour === 0 || hour > 12) return null
  return (hour % 12) * 60 + (half.startsWith('p') ? 720 : 0) + minute
}
const Props = Schema.Struct({
  label: Schema.String,
  placeholder: Schema.String,
  value: Schema.NullOr(ClockTime),
  after: Schema.optional(Schema.Number),
  step: Schema.Number,
  locale: Schema.optional(Schema.String),
  hourCycle: Schema.optional(Schema.Literals([12, 24])),
  shape: Schema.optional(Schema.Literals(['sharp', 'rounded', 'pill'])),
  compact: Schema.Boolean,
  disabled: Schema.Boolean,
  motion: Schema.optional(Schema.Literals(['user', 'always', 'never'])),
})
const Message = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Picked: { value: Schema.String },
  Open: {},
  Close: { reason: Schema.String },
  Enter: {},
})
const Event = UiSchema.TaggedEnum({ Committed: { value: ClockTime } })

export const DatePickerTimeSlot = Html.component({
  name: 'FluidDatePickerTimeSlot',
  props: Props,
  model: Schema.Struct({
    open: Schema.Boolean,
    draft: Schema.NullOr(Schema.String),
  }),
  message: Message,
  events: Event,
  restore: false,
}).make({
  init: () => ({ open: false, draft: null }),
  update: ($, message) => {
    if ($.props.disabled) return $.evolve({ open: false, draft: null })
    if (message._tag === 'Open') return $.evolve({ open: true })
    if (message._tag === 'Typed') return $.evolve({ draft: message.value })
    const next = $.evolve({ open: false, draft: null })
    if (
      message._tag === 'Close' &&
      message.reason !== 'focus-out' &&
      message.reason !== 'outside-press'
    )
      return next
    const proposed =
      message._tag === 'Picked' ? clockMinutes(message.value) : parseClock($.model.draft ?? '')
    return proposed === null || proposed <= ($.props.after ?? -1)
      ? next
      : next.emit(Event.Committed({ value: clockValue(proposed) }))
  },
  view: (h, model) => {
    const props = h.props
    const presentation = {
      shape: props.shape ?? 'rounded',
      size: props.compact ? ('compact' as const) : ('default' as const),
      reducedMotion: props.motion ?? 'user',
    }
    const size = sizeMap[presentation.size]
    const time = new Intl.DateTimeFormat(props.locale ?? 'en-US', {
      hour: props.hourCycle === 24 ? '2-digit' : 'numeric',
      minute: '2-digit',
      hourCycle: props.hourCycle === 24 ? 'h23' : props.hourCycle === 12 ? 'h12' : undefined,
      timeZone: 'UTC',
    })
    const format = (minutes: number) => time.format(minutes * 60 * 1_000)
    const step = Math.max(1, Math.round(props.step))
    const start = props.after === undefined ? 0 : Math.min(props.after + step, LastMinute)
    const choices = new Set<number>()
    if (start > (props.after ?? -1))
      for (let minute = start; minute <= LastMinute; minute += step) choices.add(minute)
    const accepted = clockMinutes(props.value)
    if (accepted !== null && accepted > (props.after ?? -1)) choices.add(accepted)
    const times = Array.from(choices).sort((left, right) => left - right)
    const items = times.map((minutes) => ({ value: clockValue(minutes), label: format(minutes) }))
    const display = model.draft ?? (accepted === null ? '' : format(accepted))
    return Combobox(h, {
      key: 'time-slot',
      props: {
        open: model.open && !props.disabled,
        inputValue: display,
        value: props.value,
        items,
        filteredItems: items,
        disabled: props.disabled,
        modal: false,
        openOnInputClick: true,
        clearOnEscape: false,
        highlightItemOnHover: false,
        sideOffset: 6,
      },
      onEmit: {
        Highlighted: () => undefined,
        RequestedOpen: () => Message.Open(),
        RequestedInputValue: ({ inputValue }) => Message.Typed({ value: inputValue }),
        RequestedClose: ({ reason }) => Message.Close({ reason }),
        Picked: ({ value }) => (typeof value === 'string' ? Message.Picked({ value }) : undefined),
        Settled: () => undefined,
      },
      view: (parts) =>
        h.div
          .attrs({ 'data-slot': 'date-picker-time', 'data-fluid-hover-index': props.label })
          .class('relative z-[1] min-w-0')
          .children(
            parts
              .inputGroup(h.div)
              .class('flex min-w-0 items-center gap-1.5 rounded')
              .children(
                parts
                  .input(h.input)
                  .attrs({ 'aria-label': props.label, placeholder: props.placeholder })
                  .class(
                    cn(
                      'w-[9ch] min-w-0 rounded bg-transparent px-1.5 text-foreground tabular-nums outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                      size.text,
                      size.control,
                    ),
                  )
                  .on(
                    'keydown',
                    ({ key, composing }) =>
                      key === 'Enter' && !composing && parts.highlighted === null
                        ? Message.Enter()
                        : undefined,
                    { preventDefault: true },
                  ),
                props.after !== undefined &&
                  accepted !== null &&
                  accepted > props.after &&
                  h.span
                    .class(
                      cn(
                        'shrink-0 pr-1.5 text-muted-foreground opacity-60 tabular-nums',
                        size.text,
                      ),
                    )
                    .children(Duration(accepted - props.after)),
              ),
            parts
              .positioner(h.div)
              .class(positionerClass)
              .children(
                parts
                  .popup(h.div)
                  .class(panelClass(presentation))
                  .children(
                    parts
                      .list(h.div)
                      .attr('aria-label', props.label)
                      .class('max-h-56 overflow-y-auto')
                      .children(
                        parts.items.map((item) =>
                          parts
                            .item({ element: h.div, value: item.value })
                            .class(rowClass(presentation))
                            .children(
                              h.span.class('text-foreground tabular-nums').children(item.label),
                              props.after !== undefined &&
                                h.span
                                  .class('text-muted-foreground opacity-60 tabular-nums')
                                  .children(
                                    Duration(
                                      (clockMinutes(item.value) ?? props.after) - props.after,
                                    ),
                                  ),
                            ),
                        ),
                      ),
                  ),
              ),
          ),
    })
  },
})
