import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ClockTime, DatePicker, TimeRange } from '@effect-ui-visuals/fluid/date-picker'
import { DateRange, RangeDatePicker } from '@effect-ui-visuals/fluid/range-date-picker'
import { DateTime, Option, Schema } from 'effect'
import { Appearance } from './preferences'
import { Examples } from './examples'
import { makePlaygroundPreset } from './playground-presets'
import { datePickerSource } from './date-playground-source'
import {
  bookedDays,
  dateControlSelect,
  dateControlSwitch,
  dateControlTitle,
  datePresets,
  isBooked,
  today,
} from './date-playground-controls'

const Date = Schema.DateTimeUtc
const SelectSetting = Schema.Literals([
  'variant',
  'mode',
  'time',
  'step',
  'clock',
  'months',
  'orientation',
  'days',
  'pickerSize',
])
const SwitchSetting = Schema.Literals([
  'presets',
  'weekNumbers',
  'clearable',
  'disabled',
  'typeable',
])
const Settings = Schema.Struct({
  variant: Schema.Literals(['outline', 'ghost']),
  mode: Schema.Literals(['single', 'range']),
  time: Schema.Literals(['none', 'time', 'timeRange']),
  step: Schema.Literals(['15', '30', '60']),
  clock: Schema.Literals(['locale', '12', '24']),
  months: Schema.Literals(['1', '2']),
  orientation: Schema.Literals(['auto', 'horizontal', 'vertical']),
  days: Schema.Literals(['all', 'booked']),
  pickerSize: Schema.Literals(['site', 'default', 'compact']),
  presets: Schema.Boolean,
  typeable: Schema.Boolean,
  weekNumbers: Schema.Boolean,
  clearable: Schema.Boolean,
  disabled: Schema.Boolean,
})
export type DatePickerSettings = typeof Settings.Type
const initial: typeof Settings.Type = {
  variant: 'ghost',
  mode: 'single',
  time: 'timeRange',
  step: '15',
  clock: 'locale',
  months: '2',
  orientation: 'auto',
  days: 'all',
  pickerSize: 'site',
  presets: false,
  typeable: false,
  weekNumbers: false,
  clearable: true,
  disabled: false,
}
const examples: ReadonlyArray<typeof Settings.Type> = [
  initial,
  { ...initial, variant: 'outline', time: 'time', months: '1', step: '30', clock: '24' },
  { ...initial, mode: 'range', variant: 'outline', presets: true, weekNumbers: true },
  { ...initial, mode: 'range', orientation: 'vertical', days: 'booked', weekNumbers: true },
  { ...initial, variant: 'outline', time: 'none', pickerSize: 'compact', months: '1' },
]
const preset = makePlaygroundPreset({
  family: 'date-picker',
  schema: Settings,
  defaults: initial,
  source: datePickerSource,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: Settings },
  Changed: { key: SelectSetting, value: Schema.String },
  Toggle: { key: SwitchSetting, checked: Schema.Boolean },
  Menu: { key: Schema.NullOr(SelectSetting) },
  Picker: { open: Schema.Boolean },
  Date: { date: Schema.NullOr(Date) },
  Range: { range: Schema.NullOr(DateRange) },
  Month: { month: Date },
  Time: { time: Schema.NullOr(ClockTime) },
  TimeRange: { timeRange: Schema.NullOr(TimeRange) },
  ClearDate: {},
  Shuffle: {},
})

export const DatePickerDocumentation = Html.component({
  name: 'Showcase.DatePickerDocumentation',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    settings: Settings,
    menu: Schema.NullOr(SelectSetting),
    open: Schema.Boolean,
    date: Schema.NullOr(Date),
    range: Schema.NullOr(DateRange),
    month: Date,
    time: Schema.NullOr(ClockTime),
    timeRange: Schema.NullOr(TimeRange),
    variation: Schema.Int,
  }),
  message: Message,
}).make({
  init: () => ({
    settings: initial,
    menu: null,
    open: false,
    date: today,
    range: null,
    month: DateTime.startOf(today, 'month'),
    time: '11:00',
    timeRange: { start: '11:00', end: '12:45' },
    variation: 0,
  }),
  update: {
    Restored: ($, { config }) => $.evolve({ settings: config, open: false, menu: null }),
    Changed: ($, { key, value }) =>
      Option.match(
        Schema.decodeUnknownOption(Settings)({
          ...$.model.settings,
          [key]: value,
          ...(key === 'mode' ? { months: value === 'single' ? '1' : '2' } : {}),
        }),
        {
          onNone: () => $.model,
          onSome: (settings) =>
            $.evolve({ settings, menu: null, open: key === 'mode' ? false : $.model.open }),
        },
      ),
    Toggle: ($, { key, checked }) =>
      $.evolve({
        settings: { ...$.model.settings, [key]: checked },
        open: key === 'disabled' && checked ? false : $.model.open,
      }),
    Menu: ($, { key }) => $.evolve({ menu: key }),
    Picker: ($, { open }) => $.evolve({ open }),
    Date: ($, { date }) => $.evolve({ date }),
    Range: ($, { range }) => $.evolve({ range }),
    Month: ($, { month }) => $.evolve({ month }),
    Time: ($, { time }) => $.evolve({ time }),
    TimeRange: ($, { timeRange }) => $.evolve({ timeRange }),
    ClearDate: ($) => $.evolve({ date: null, time: null, timeRange: null }),
    Shuffle: ($) => {
      const variation = ($.model.variation + 1) % examples.length
      return $.evolve({
        variation,
        settings: examples[variation] ?? initial,
        open: false,
        menu: null,
      })
    },
  },
  view: (h, model) => {
    const { appearance } = h.props
    const settings = model.settings
    const rangeMode = settings.mode === 'range'
    const hasTime = !rangeMode && settings.time !== 'none'
    const compact =
      (settings.pickerSize === 'site' ? appearance.size : settings.pickerSize) === 'compact'
    const common = {
      today,
      locale: 'en-US',
      open: model.open,
      compact,
      shape: appearance.shape,
      variant: settings.variant,
      disabled: settings.disabled,
      typeable: settings.typeable,
      months: Number(settings.months),
      orientation: settings.months === '2' ? settings.orientation : ('auto' as const),
      showWeekNumber: settings.weekNumbers,
      ...(settings.days === 'booked' ? { min: today } : {}),
    }
    const picker = rangeMode
      ? RangeDatePicker(h, {
          key: 'range-picker',
          props: {
            ...common,
            label: 'Date range',
            value: model.range,
            placeholder: 'Pick dates',
            commitOnSelection: true,
            ...(settings.presets ? { presets: datePresets } : {}),
            ...(settings.days === 'booked' ? { booked: bookedDays } : {}),
          },
          onEmit: {
            Committed: ({ value }) => Message.Range({ range: value }),
            OpenChangeRequested: ({ open }) => Message.Picker({ open }),
          },
          slots: {
            clear:
              settings.clearable &&
              Button(h, {
                ariaLabel: 'Clear date range',
                buttonSize: compact ? 'compact' : 'default',
                shape: appearance.shape,
                variant: 'ghost',
                disabled: settings.disabled,
                onPress: Message.Range({ range: null }),
                leadingIcon: h.svg
                  .attrs({
                    width: '14',
                    height: '14',
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': '1.5',
                    'aria-hidden': 'true',
                  })
                  .children(h.path.attr('d', 'm18 6-12 12M6 6l12 12')),
              }),
          },
        })
      : DatePicker(h, {
          ...common,
          key: settings.time,
          label: 'Date',
          value: model.date,
          month: model.month,
          clearable: settings.clearable,
          step: Number(settings.step),
          ...(settings.clock !== 'locale' ? { hourCycle: settings.clock === '12' ? 12 : 24 } : {}),
          ...(settings.days === 'booked' ? { booked: isBooked } : {}),
          onPicked: (date) => Message.Date({ date }),
          onRequestedMonth: (month) => Message.Month({ month }),
          onRequestedOpen: (open) => Message.Picker({ open }),
          onClear: () => Message.ClearDate(),
          ...(settings.time === 'time'
            ? { time: model.time, onTimeChange: (time) => Message.Time({ time }) }
            : settings.time === 'timeRange'
              ? {
                  timeRange: model.timeRange,
                  onTimeRangeChange: (timeRange) => Message.TimeRange({ timeRange }),
                }
              : {}),
        })
    const select = (
      key: typeof SelectSetting.Type,
      label: string,
      options: Parameters<typeof dateControlSelect>[1]['options'],
      disabled = false,
    ) =>
      dateControlSelect(h, {
        ...appearance,
        id: 'date-playground-' + key,
        label,
        options,
        disabled,
        value: settings[key],
        open: model.menu === key,
        onOpen: (open) => Message.Menu({ key: open ? key : null }),
        onPick: (value) => Message.Changed({ key, value }),
      })
    const toggle = (key: typeof SwitchSetting.Type, label: string, disabled = false) =>
      dateControlSwitch(h, {
        ...appearance,
        id: 'date-playground-' + key,
        label,
        disabled,
        checked: settings[key],
        onToggle: (checked) => Message.Toggle({ key, checked }),
      })
    const divider = () => h.hr.class('border-0 border-t border-border')
    return Examples(h, {
      key: 'date-picker-docs',
      props: { doc: 'date-picker', appearance },
      slots: {
        playgroundSource: preset.source(h, settings, appearance),
        desktopPreferences: h.slots.desktopPreferences,
        playgroundPreview: h.div
          .class('flex w-full justify-start px-4 py-16 sm:px-6')
          .children(picker),
        playgroundControls: h.section
          .attr('aria-label', 'Date picker playground controls')
          .onMount(
            preset
              .mount({ config: settings })
              .pipe(Mount.map((config) => Message.Restored({ config }))),
          )
          .class('space-y-3')
          .children(
            dateControlTitle(h, Message.Shuffle(), appearance.shape),
            preset.tools(h, settings, appearance),
            h.div.class('grid gap-2 px-2').children(
              select('variant', 'Design', [
                ['outline', 'Outline'],
                ['ghost', 'Ghost'],
              ]),
              select('mode', 'Mode', [
                ['single', 'Date'],
                ['range', 'Range'],
              ]),
              select(
                'time',
                'Time',
                [
                  ['none', 'None'],
                  ['time', 'One time'],
                  ['timeRange', 'Start → end'],
                ],
                rangeMode,
              ),
              select(
                'step',
                'Step',
                [
                  ['15', '15 minutes'],
                  ['30', '30 minutes'],
                  ['60', '1 hour'],
                ],
                !hasTime,
              ),
              select(
                'clock',
                'Clock',
                [
                  ['locale', 'Auto'],
                  ['12', '12h'],
                  ['24', '24h'],
                ],
                !hasTime,
              ),
              toggle('presets', 'Presets', !rangeMode),
              toggle('typeable', 'Typeable'),
              divider(),
              select('months', 'Months', [
                ['1', '1'],
                ['2', '2'],
              ]),
              select(
                'orientation',
                'Orientation',
                [
                  ['auto', 'Auto'],
                  ['horizontal', 'Horizontal'],
                  ['vertical', 'Vertical'],
                ],
                settings.months === '1',
              ),
              select('days', 'Days', [
                ['all', 'All open'],
                ['booked', 'Booked + past'],
              ]),
              toggle('weekNumbers', 'Week numbers'),
              divider(),
              select('pickerSize', 'Size', [
                ['site', 'Site'],
                ['default', 'Default'],
                ['compact', 'Compact'],
              ]),
              toggle('clearable', 'Clearable', settings.variant !== 'outline'),
              toggle('disabled', 'Disabled'),
            ),
          ),
      },
    })
  },
})
