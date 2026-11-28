/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import type { Component } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { Calendar } from '@effect/ui-kit'
import { DateTime } from 'effect'
import { cn } from './lib/utils.js'

export interface CalendarAppearance {
  readonly compact?: boolean
  readonly cellSize?: number
  readonly className?: string
  readonly reducedMotion?: 'user' | 'always' | 'never'
  readonly unavailable?: (date: DateTime.Utc) => boolean
  readonly booked?: (date: DateTime.Utc) => boolean
  readonly dayDetail?: (date: DateTime.Utc) => string | undefined
}
export type CalendarParts = Component.Headless.Parts<typeof Calendar>

/** Shared markup keeps single, range and popup calendars visually consistent. */
export function calendarContent<Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  props: CalendarAppearance,
) {
  return calendar
    .root(h.div)
    .attrs({
      'data-slot': 'calendar',
      'data-calendar-cell-size': String(props.cellSize ?? (props.compact ? 32 : 36)),
      'data-reduced-motion': props.reducedMotion ?? 'user',
    })
    .class(
      cn(
        'fluid-native-calendar relative inline-flex flex-col gap-2 select-none text-foreground',
        props.className,
      ),
    )
    .style({ '--cell-size': `${props.cellSize ?? (props.compact ? 32 : 36)}px` })
    .children(
      h.div
        .class('flex items-center justify-between gap-2')
        .children(
          calendar
            .previous(h.button.attr('aria-label', 'Previous month').class('fluid-calendar-nav'))
            .children('‹'),
          h.span.attr('aria-hidden', 'true').class('flex-1'),
          calendar
            .next(h.button.attr('aria-label', 'Next month').class('fluid-calendar-nav'))
            .children('›'),
        ),
      h.div.class('flex flex-wrap gap-6').children(
        calendar.months.map((month) =>
          h.section.key(DateTime.formatIsoDate(month.month)).children(
            month
              .heading(h.h2.class('m-0 pb-2 text-center text-[13px] font-semibold'))
              .children(month.title),
            month.grid(h.table.class('border-collapse')).children(
              h.thead.children(
                h.tr.children(
                  calendar.weekdays.map((weekday, index) =>
                    calendar
                      .weekday({ element: h.th.class('fluid-calendar-weekday'), index })
                      .children(weekday.short),
                  ),
                ),
              ),
              h.tbody.children(
                month.weeks.map((week, index) =>
                  h.tr.key(String(index)).children(
                    week.map((date) => {
                      const booked = props.booked?.(date) === true
                      const detail = props.dayDetail?.(date)
                      return month
                        .cell({ element: h.td.class('fluid-calendar-cell'), date })
                        .children(
                          month
                            .day({
                              element: h.button.class('fluid-calendar-day'),
                              date,
                              unavailable: booked || props.unavailable?.(date) === true,
                            })
                            .attrs({
                              'data-calendar-button': '',
                              'data-date': DateTime.formatIsoDate(date),
                              'data-booked': booked ? '' : undefined,
                              title: detail,
                            })
                            .children(String(DateTime.getPartUtc(date, 'day'))),
                        )
                    }),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    )
}
