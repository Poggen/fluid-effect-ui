import type { Appearance } from './preferences'
import type { DatePickerSettings } from './date-picker-playground'
import type { CalendarSettings } from './calendar-playground'

const today = "const today = DateTime.makeUnsafe('2026-11-27T00:00:00Z')"
const bookings = [
  'const bookedDays = [3, 4, 5, 11, 12].map((days) => DateTime.add(today, { days }))',
  'const isBooked = (date: DateTime.Utc) => bookedDays.some((day) => DateTime.formatIsoDate(day) === DateTime.formatIsoDate(date))',
]

export function datePickerSource(config: DatePickerSettings, appearance: typeof Appearance.Type) {
  const range = config.mode === 'range'
  const compact = (config.pickerSize === 'site' ? appearance.size : config.pickerSize) === 'compact'
  const clearRange = range && config.variant === 'outline' && config.clearable
  const common = [
    "today, open: model.open, locale: 'en-US',",
    `variant: '${config.variant}', shape: '${appearance.shape}', compact: ${compact},`,
    `typeable: ${config.typeable}, disabled: ${config.disabled}, months: ${config.months},`,
    `orientation: '${config.months === '2' ? config.orientation : 'auto'}', showWeekNumber: ${config.weekNumbers},`,
  ]
  const heading = [
    "import { DateTime } from 'effect'",
    `import { ${range ? 'RangeDatePicker' : 'DatePicker'} } from '@effect-ui-visuals/fluid/${range ? 'range-date-picker' : 'date-picker'}'`,
    ...(clearRange ? ["import { Button } from '@effect-ui-visuals/fluid/button'"] : []),
    '',
    '// Inside your component view. Parent owns accepted values and open/month state.',
    today,
    ...(config.days === 'booked' ? bookings : []),
    ...(range && config.presets
      ? [
          "const datePresets = [7, 30].map((days) => ({ id: String(days), label: 'Next ' + days + ' days', value: { start: today, end: DateTime.add(today, { days: days - 1 }) } }))",
        ]
      : []),
  ]
  if (range)
    return [
      ...heading,
      'RangeDatePicker(h, {',
      "  key: 'period',",
      '  props: {',
      ...common.map((line) => '    ' + line),
      "    label: 'Date range', value: model.range, commitOnSelection: true,",
      ...(config.presets ? ['    presets: datePresets,'] : []),
      ...(config.days === 'booked' ? ['    min: today, booked: bookedDays,'] : []),
      '  },',
      '  onEmit: {',
      '    Committed: ({ value }) => Message.Range({ range: value }),',
      '    OpenChangeRequested: ({ open }) => Message.Picker({ open }),',
      '  },',
      ...(clearRange
        ? [
            '  slots: { clear: Button(h, {',
            "    ariaLabel: 'Clear date range', variant: 'ghost',",
            `    buttonSize: '${compact ? 'compact' : 'default'}', shape: '${appearance.shape}', disabled: ${config.disabled},`,
            '    onPress: Message.Range({ range: null }),',
            "    leadingIcon: h.svg.attrs({ width: '14', height: '14', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'aria-hidden': 'true' }).children(h.path.attr('d', 'm18 6-12 12M6 6l12 12')),",
            '  }) },',
          ]
        : []),
      '})',
    ].join('\n')
  return [
    ...heading,
    'DatePicker(h, {',
    "  key: 'date',",
    ...common.map((line) => '  ' + line),
    `  label: 'Date', value: model.date, month: model.month, clearable: ${config.clearable},`,
    ...(config.days === 'booked' ? ['  min: today, booked: isBooked,'] : []),
    ...(config.time === 'none'
      ? []
      : [
          `  step: ${config.step},`,
          ...(config.clock === 'locale' ? [] : [`  hourCycle: ${config.clock},`]),
          ...(config.time === 'time'
            ? ['  time: model.time, onTimeChange: (time) => Message.Time({ time }),']
            : [
                '  timeRange: model.timeRange, onTimeRangeChange: (timeRange) => Message.TimeRange({ timeRange }),',
              ]),
        ]),
    '  onPicked: (date) => Message.Date({ date }),',
    '  onRequestedMonth: (month) => Message.Month({ month }),',
    '  onRequestedOpen: (open) => Message.Picker({ open }),',
    '  onClear: () => Message.ClearDate(),',
    '})',
  ].join('\n')
}

export function calendarSource(config: CalendarSettings, appearance: typeof Appearance.Type) {
  const single = config.mode === 'single'
  return [
    "import { DateTime } from 'effect'",
    `import { ${single ? 'Calendar' : 'RangeCalendar'} } from '@effect-ui-visuals/fluid/calendar'`,
    '',
    '// Inside your component view. Dates are midnight UTC.',
    today,
    ...(config.days === 'booked' ? bookings : []),
    `${single ? 'Calendar' : 'RangeCalendar'}(h, {`,
    `  key: 'calendar', today, month: model.month, value: model.${single ? 'date' : 'range'},`,
    `  months: ${config.months}, orientation: '${config.months === '2' ? config.orientation : 'auto'}', showWeekNumber: ${config.weekNumbers},`,
    `  compact: ${appearance.size === 'compact'}, shape: '${appearance.shape}', locale: 'en-US',`,
    ...(config.cellSize === 'auto' ? [] : [`  cellSize: ${config.cellSize},`]),
    ...(config.days === 'all'
      ? []
      : config.days === 'booked'
        ? ['  min: today, booked: isBooked,']
        : ["  unavailable: (date) => [0, 6].includes(DateTime.getPartUtc(date, 'weekDay')),"]),
    `  onPicked: (${single ? 'date' : 'range'}) => Message.${single ? 'Date({ date })' : 'Range({ range })'},`,
    '  onRequestedMonth: (month) => Message.Month({ month }),',
    '})',
  ].join('\n')
}
