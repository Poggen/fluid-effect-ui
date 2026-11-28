/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
/* @license Calendar SVG data from Lucide 0.564.0. See NOTICE. */
import { Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Popover, PopoverDismissReason, RangeCalendar as NativeRangeCalendar } from '@effect/ui-kit'
import { DateTime, Schema, Stream } from 'effect'
import { calendarContent } from './calendar-parts.js'
import { sizeMap } from './lib/size.js'
import { cn } from './lib/utils.js'

export const DateRange = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })
export type DateRange = typeof DateRange.Type
export const RangeDatePickerPreset = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  value: DateRange,
})
export const RangeDatePickerProps = Schema.Struct({
  value: Schema.NullOr(DateRange),
  open: Schema.Boolean,
  today: Schema.DateTimeUtc,
  label: Schema.String,
  id: Schema.optionalKey(Schema.String),
  placeholder: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
  months: Schema.optionalKey(Schema.Number),
  firstDayOfWeek: Schema.optionalKey(Schema.Literals([0, 1, 2, 3, 4, 5, 6])),
  min: Schema.optionalKey(Schema.DateTimeUtc),
  max: Schema.optionalKey(Schema.DateTimeUtc),
  disabled: Schema.optionalKey(Schema.Boolean),
  readOnly: Schema.optionalKey(Schema.Boolean),
  compact: Schema.optionalKey(Schema.Boolean),
  cellSize: Schema.optionalKey(Schema.Number),
  reducedMotion: Schema.optionalKey(Schema.Literals(['user', 'always', 'never'])),
  className: Schema.optionalKey(Schema.String),
  presets: Schema.optionalKey(Schema.Array(RangeDatePickerPreset)),
})
export type RangeDatePickerProps = typeof RangeDatePickerProps.Type
export const RangeDatePickerEvents = UiSchema.TaggedEnum({
  Committed: { value: DateRange },
  OpenChangeRequested: {
    open: Schema.Boolean,
    reason: Schema.Literals([...PopoverDismissReason.literals, 'apply', 'cancel']),
  },
})
const Message = UiSchema.TaggedEnum({
  Open: {},
  Close: { reason: Schema.Literals([...PopoverDismissReason.literals, 'cancel']) },
  Picked: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Preset: { value: DateRange },
  Month: { month: Schema.DateTimeUtc },
  Apply: {},
  Sync: {},
})
const signature = (props: RangeDatePickerProps) =>
  `${props.open}:${props.value === null ? '' : `${DateTime.formatIsoDate(props.value.start)}/${DateTime.formatIsoDate(props.value.end)}`}`
const normalize = (value: DateRange | null) =>
  value === null
    ? null
    : {
        start: DateTime.removeTime(DateTime.min(value.start, value.end)),
        end: DateTime.removeTime(DateTime.max(value.start, value.end)),
      }
const initialMonth = (props: RangeDatePickerProps) =>
  DateTime.setPartsUtc(normalize(props.value)?.start ?? props.today, { day: 1 })
const withinBounds = (value: DateRange, props: RangeDatePickerProps) =>
  (props.min === undefined ||
    DateTime.isGreaterThanOrEqualTo(
      DateTime.removeTime(DateTime.min(value.start, value.end)),
      DateTime.removeTime(props.min),
    )) &&
  (props.max === undefined ||
    DateTime.isLessThanOrEqualTo(
      DateTime.removeTime(DateTime.max(value.start, value.end)),
      DateTime.removeTime(props.max),
    ))
const label = (props: RangeDatePickerProps) => {
  const value = normalize(props.value)
  if (value === null) return props.placeholder ?? 'Choose a date range'
  const currentYear = DateTime.getPartUtc(props.today, 'year')
  const withYear = [value.start, value.end].some(
    (date) => DateTime.getPartUtc(date, 'year') !== currentYear,
  )
  const formatter = new Intl.DateTimeFormat(props.locale ?? 'en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })
  return `${formatter.format(DateTime.toEpochMillis(value.start))} → ${formatter.format(DateTime.toEpochMillis(value.end))}`
}
const calendarIcon = <Msg>(h: Html.H<Msg>, compact: boolean) => {
  const size = String(sizeMap[compact ? 'compact' : 'default'].icon)
  return h.svg
    .attrs({
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('lucide lucide-calendar shrink-0 text-muted-foreground')
    .children(
      h.path.attr('d', 'M8 2v4'),
      h.path.attr('d', 'M16 2v4'),
      h.rect.attrs({ width: '18', height: '18', x: '3', y: '4', rx: '2' }),
      h.path.attr('d', 'M3 10h18'),
    )
}
/** Native state owns only the popup draft. A commit is a request; the parent owns accepted dates and open state. */
export const RangeDatePicker = Html.component({
  name: 'FluidRangeDatePicker',
  props: RangeDatePickerProps,
  model: Schema.Struct({
    draft: Schema.NullOr(DateRange),
    month: Schema.DateTimeUtc,
    generation: Schema.Number,
    signature: Schema.String,
  }),
  message: Message,
  events: RangeDatePickerEvents,
  restore: false,
}).make({
  init: ({ props }) => ({
    draft: normalize(props.value),
    month: initialMonth(props),
    generation: 0,
    signature: signature(props),
  }),
  update: {
    Open: ($) =>
      $.props.disabled
        ? $.model
        : $.evolve({
            draft: normalize($.props.value),
            month: initialMonth($.props),
            generation: $.model.generation + 1,
          }).emit(
            RangeDatePickerEvents.OpenChangeRequested({ open: true, reason: 'trigger-press' }),
          ),
    Close: ($, { reason }) =>
      $.evolve({ draft: normalize($.props.value), generation: $.model.generation + 1 }).emit(
        RangeDatePickerEvents.OpenChangeRequested({ open: false, reason }),
      ),
    Picked: ($, value) =>
      $.props.disabled || $.props.readOnly ? $.model : $.evolve({ draft: normalize(value) }),
    Preset: ($, { value }) =>
      $.props.disabled || $.props.readOnly || !withinBounds(value, $.props)
        ? $.model
        : $.evolve({
            draft: normalize(value),
            month: DateTime.setPartsUtc(value.start, { day: 1 }),
            generation: $.model.generation + 1,
          }),
    Month: ($, { month }) => $.evolve({ month }),
    Apply: ($) =>
      $.props.disabled ||
      $.props.readOnly ||
      $.model.draft === null ||
      !withinBounds($.model.draft, $.props)
        ? $.model
        : $.emit(RangeDatePickerEvents.Committed({ value: $.model.draft })).emit(
            RangeDatePickerEvents.OpenChangeRequested({ open: false, reason: 'apply' }),
          ),
    Sync: ($) =>
      $.evolve({
        draft: normalize($.props.value),
        month: initialMonth($.props),
        generation: $.model.generation + 1,
        signature: signature($.props),
      }),
  },
  subscriptions: ({ props, model }) =>
    signature(props) !== model.signature
      ? [Subscription.make('accepted-range', [signature(props)], () => Stream.make(Message.Sync()))]
      : [],
  view: (h, model) =>
    Popover(h, {
      key: 'popup',
      props: {
        open: h.props.open && h.props.disabled !== true,
        side: 'bottom',
        align: 'start',
        sideOffset: 6,
        positionMethod: 'fixed',
        modal: false,
      },
      onEmit: {
        RequestedOpen: () => Message.Open(),
        RequestedClose: ({ reason }) => Message.Close({ reason }),
        Settled: () => undefined,
      },
      view: (popover) =>
        h.div
          .class(cn('inline-flex', h.props.className))
          .attrs({ 'data-slot': 'range-date-picker' })
          .children(
            popover
              .trigger({
                element: h.button
                  .attr('id', h.props.id)
                  .disabled(h.props.disabled === true)
                  .attr('aria-label', h.props.label)
                  .attrs({ 'data-slot': 'date-picker-trigger' })
                  .class(
                    cn(
                      'group/date-picker relative inline-flex items-center gap-2 border border-border bg-transparent p-0.5 rounded-lg min-w-[160px] text-[13px] outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] disabled:opacity-50 disabled:cursor-default',
                      h.props.compact ? 'h-7' : 'h-8',
                    ),
                  ),
              })
              .children(
                h.span.class('px-2').children(calendarIcon(h, h.props.compact === true)),
                h.span.class('pr-2 whitespace-nowrap').children(label(h.props)),
              ),
            popover.portal(h.dialog)?.children(
              popover.positioner(h.div.class('z-50 max-w-[calc(100vw-16px)]')).children(
                popover
                  .popup(
                    h.div
                      .attrs({ 'data-slot': 'date-picker-popup' })
                      .class(
                        'rounded-xl border border-border bg-background text-foreground shadow-lg outline-none max-h-[min(560px,var(--available-height,560px))] overflow-y-auto p-2',
                      ),
                  )
                  .children(
                    popover.title(h.h2.class('sr-only')).children(h.props.label),
                    NativeRangeCalendar(h, {
                      key: `draft-${model.generation}`,
                      props: {
                        value: model.draft,
                        month: model.month,
                        today: h.props.today,
                        months: h.props.months ?? 2,
                        locale: h.props.locale ?? 'en-US',
                        firstDayOfWeek: h.props.firstDayOfWeek,
                        min: h.props.min,
                        max: h.props.max,
                        disabled: h.props.disabled,
                        readOnly: h.props.readOnly,
                      },
                      onEmit: { Picked: Message.Picked, RequestedMonth: Message.Month },
                      view: (calendar) =>
                        h.div.children(
                          calendarContent(h, calendar, h.props),
                          h.props.presets !== undefined && h.props.presets.length > 0
                            ? h.div
                                .attr('role', 'group')
                                .attr('aria-label', 'Presets')
                                .class('flex flex-wrap gap-1 border-t border-border mt-2 pt-2')
                                .children(
                                  h.props.presets.map((preset) =>
                                    h.button
                                      .key(preset.id)
                                      .attrs({ type: 'button', 'data-preset': preset.id })
                                      .disabled(
                                        h.props.disabled === true ||
                                          h.props.readOnly === true ||
                                          !withinBounds(preset.value, h.props),
                                      )
                                      .class(
                                        'px-2 py-1 text-[13px] rounded-md hover:bg-foreground/8 focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] outline-none disabled:opacity-50',
                                      )
                                      .on('click', Message.Preset({ value: preset.value }))
                                      .children(preset.label),
                                  ),
                                )
                            : undefined,
                          h.div
                            .class(
                              'flex items-center justify-end gap-2 border-t border-border mt-2 pt-2',
                            )
                            .children(
                              h.button
                                .attrs({ type: 'button', 'data-slot': 'date-picker-cancel' })
                                .class(
                                  'rounded-md px-3 py-1.5 text-[13px] hover:bg-foreground/8 outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                                )
                                .on('click', Message.Close({ reason: 'cancel' }))
                                .children('Cancel'),
                              h.button
                                .attrs({ type: 'button', 'data-slot': 'date-picker-apply' })
                                .disabled(
                                  calendar.anchor !== null ||
                                    model.draft === null ||
                                    h.props.disabled === true ||
                                    h.props.readOnly === true ||
                                    !withinBounds(model.draft, h.props),
                                )
                                .class(
                                  'rounded-md px-3 py-1.5 text-[13px] bg-foreground text-background outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] disabled:opacity-40 disabled:cursor-default',
                                )
                                .on('click', Message.Apply())
                                .children('Apply'),
                            ),
                        ),
                    }),
                  ),
              ),
            ),
          ),
    }),
})
