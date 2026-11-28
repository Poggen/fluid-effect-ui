/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { Calendar as NativeCalendar, RangeCalendar as NativeRangeCalendar } from '@effect/ui-kit'
import type {
  CalendarProps as NativeCalendarProps,
  RangeCalendarProps as NativeRangeProps,
} from '@effect/ui-kit'
import type { Html } from '@effect/ui/html'
import type { DateTime } from 'effect'
import { calendarContent, type CalendarAppearance } from './calendar-parts.js'
export {
  Calendar as CalendarHeadless,
  RangeCalendar as RangeCalendarHeadless,
} from '@effect/ui-kit'
export type { CalendarAppearance } from './calendar-parts.js'

export interface CalendarProps<Msg> extends NativeCalendarProps, CalendarAppearance {
  readonly key: string
  readonly onPicked: (date: DateTime.Utc) => NoInfer<Msg>
  readonly onRequestedMonth: (month: DateTime.Utc) => NoInfer<Msg>
}
/** Controlled date and month; emitted days are midnight UTC, never host-local dates. */
export function Calendar<Msg>(h: Html.H<Msg>, props: CalendarProps<Msg>) {
  return NativeCalendar(h, {
    key: props.key,
    props,
    onEmit: {
      Picked: ({ date }) => props.onPicked(date),
      RequestedMonth: ({ month }) => props.onRequestedMonth(month),
    },
    view: (parts) => calendarContent(h, parts, props),
  })
}
export interface RangeCalendarProps<Msg> extends NativeRangeProps, CalendarAppearance {
  readonly key: string
  readonly onPicked: (range: {
    readonly start: DateTime.Utc
    readonly end: DateTime.Utc
  }) => NoInfer<Msg>
  readonly onRequestedMonth: (month: DateTime.Utc) => NoInfer<Msg>
}
/** The native child owns the in-progress anchor; caller owns the committed range. */
export function RangeCalendar<Msg>(h: Html.H<Msg>, props: RangeCalendarProps<Msg>) {
  return NativeRangeCalendar(h, {
    key: props.key,
    props,
    onEmit: {
      Picked: ({ start, end }) => props.onPicked({ start, end }),
      RequestedMonth: ({ month }) => props.onRequestedMonth(month),
    },
    view: (parts) => calendarContent(h, parts, props),
  })
}
