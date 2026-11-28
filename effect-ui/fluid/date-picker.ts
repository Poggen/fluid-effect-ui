/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { DatePicker as NativeDatePicker } from '@effect/ui-kit'
import type {
  DatePickerProps as NativeDatePickerProps,
  DatePickerChangeReason,
} from '@effect/ui-kit'
import type { Html } from '@effect/ui/html'
import type { DateTime } from 'effect'
import { calendarContent, type CalendarAppearance } from './calendar-parts.js'
export { DatePicker as DatePickerHeadless } from '@effect/ui-kit'
export interface DatePickerProps<Msg> extends NativeDatePickerProps, CalendarAppearance {
  readonly key: string
  readonly label: string
  readonly placeholder?: string
  readonly onPicked: (date: DateTime.Utc | null) => NoInfer<Msg>
  readonly onRequestedMonth: (month: DateTime.Utc) => NoInfer<Msg>
  readonly onRequestedOpen: (open: boolean, reason: DatePickerChangeReason) => NoInfer<Msg>
}
/** Parent accepts date/month/open requests; native scoped resources own dismissal and focus return. */
export function DatePicker<Msg>(h: Html.H<Msg>, props: DatePickerProps<Msg>) {
  return NativeDatePicker(h, {
    key: props.key,
    props,
    onEmit: {
      Picked: ({ date }) => props.onPicked(date),
      RequestedMonth: ({ month }) => props.onRequestedMonth(month),
      RequestedOpen: ({ reason }) => props.onRequestedOpen(true, reason),
      RequestedClose: ({ reason }) => props.onRequestedOpen(false, reason),
    },
    view: (parts) =>
      h.div
        .attrs({ 'data-slot': 'date-picker' })
        .class('inline-flex items-center gap-2')
        .children(
          parts.input(
            h.input
              .attr('aria-label', props.label)
              .attr('placeholder', props.placeholder)
              .class(
                'rounded-md border border-border bg-transparent px-3 py-2 text-[13px] outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
              ),
          ),
          parts
            .trigger(
              h.button
                .attr('aria-label', `Choose ${props.label.toLowerCase()}`)
                .class('fluid-calendar-nav'),
            )
            .children('▦'),
          parts
            .positioner(h.div.class('z-50'))
            .children(
              parts
                .popup(
                  h.div
                    .attr('aria-label', props.label)
                    .class('rounded-xl border border-border bg-background p-4 shadow-lg'),
                )
                .children(calendarContent(h, parts, props)),
            ),
        ),
  })
}
