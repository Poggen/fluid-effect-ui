import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Calendar, RangeCalendar } from '@effect-ui-visuals/fluid/calendar'
import { DateTime, Option, Schema } from 'effect'
import { Examples } from './examples'
import { makePlaygroundPreset } from './playground-presets'
import { calendarSource } from './date-playground-source'
import { Appearance } from './preferences'
import {
  dateControlSelect,
  dateControlSwitch,
  dateControlTitle,
  isBooked,
  today,
} from './date-playground-controls'

const Date = Schema.DateTimeUtc
const Range = Schema.Struct({ start: Date, end: Date })
const Setting = Schema.Literals(['mode', 'months', 'orientation', 'cellSize', 'days'])
const Settings = Schema.Struct({
  mode: Schema.Literals(['single', 'range']),
  months: Schema.Literals(['1', '2']),
  orientation: Schema.Literals(['auto', 'horizontal', 'vertical']),
  cellSize: Schema.Literals(['auto', '40', '44', '48']),
  days: Schema.Literals(['all', 'booked', 'weekdays']),
  weekNumbers: Schema.Boolean,
})
export type CalendarSettings = typeof Settings.Type
const examples = [
  {
    mode: 'range',
    months: '2',
    orientation: 'auto',
    cellSize: 'auto',
    days: 'all',
    weekNumbers: false,
  },
  {
    mode: 'single',
    months: '1',
    orientation: 'auto',
    cellSize: '44',
    days: 'booked',
    weekNumbers: true,
  },
  {
    mode: 'range',
    months: '2',
    orientation: 'vertical',
    cellSize: '40',
    days: 'weekdays',
    weekNumbers: true,
  },
  {
    mode: 'single',
    months: '2',
    orientation: 'horizontal',
    cellSize: 'auto',
    days: 'all',
    weekNumbers: true,
  },
] as const satisfies ReadonlyArray<typeof Settings.Type>
const initial = examples[0]
const preset = makePlaygroundPreset({
  family: 'calendar',
  schema: Settings,
  defaults: initial,
  source: calendarSource,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: Settings },
  Changed: { key: Setting, value: Schema.String },
  Menu: { key: Schema.NullOr(Setting) },
  WeekNumbers: { checked: Schema.Boolean },
  Date: { date: Date },
  Range: { range: Range },
  Month: { month: Date },
  Shuffle: {},
})

export const CalendarDocumentation = Html.component({
  name: 'Showcase.CalendarDocumentation',
  props: Schema.Struct({ appearance: Appearance }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    settings: Settings,
    open: Schema.NullOr(Setting),
    date: Date,
    range: Schema.NullOr(Range),
    month: Date,
    variation: Schema.Int,
  }),
  message: Message,
}).make({
  init: () => ({
    settings: initial,
    open: null,
    date: today,
    range: null,
    month: DateTime.startOf(today, 'month'),
    variation: 0,
  }),
  update: {
    Restored: ($, { config }) => $.evolve({ settings: config, open: null }),
    Changed: ($, { key, value }) =>
      Option.match(Schema.decodeUnknownOption(Settings)({ ...$.model.settings, [key]: value }), {
        onNone: () => $.model,
        onSome: (settings) => $.evolve({ settings, open: null }),
      }),
    Menu: ($, { key }) => $.evolve({ open: key }),
    WeekNumbers: ($, { checked }) =>
      $.evolve({ settings: { ...$.model.settings, weekNumbers: checked } }),
    Date: ($, { date }) => $.evolve({ date }),
    Range: ($, { range }) => $.evolve({ range }),
    Month: ($, { month }) => $.evolve({ month }),
    Shuffle: ($) => {
      const variation = ($.model.variation + 1) % examples.length
      return $.evolve({ variation, settings: examples[variation] ?? initial, open: null })
    },
  },
  view: (h, model) => {
    const { appearance } = h.props
    const settings = model.settings
    const common = {
      month: model.month,
      today,
      months: Number(settings.months),
      compact: appearance.size === 'compact',
      shape: appearance.shape,
      locale: 'en-US',
      ...(settings.cellSize === 'auto' ? {} : { cellSize: Number(settings.cellSize) }),
      showWeekNumber: settings.weekNumbers,
      orientation: settings.months === '2' ? settings.orientation : ('auto' as const),
      ...(settings.days === 'booked' ? { min: today, booked: isBooked } : {}),
      ...(settings.days === 'weekdays'
        ? {
            unavailable: (date: DateTime.Utc) =>
              [0, 6].includes(DateTime.getPartUtc(date, 'weekDay')),
          }
        : {}),
      onRequestedMonth: (month: DateTime.Utc) => Message.Month({ month }),
    }
    const calendar =
      settings.mode === 'range'
        ? RangeCalendar(h, {
            ...common,
            key: 'range',
            value: model.range,
            onPicked: (range) => Message.Range({ range }),
          })
        : Calendar(h, {
            ...common,
            key: 'single',
            value: model.date,
            onPicked: (date) => Message.Date({ date }),
          })
    const select = (
      key: typeof Setting.Type,
      label: string,
      options: Parameters<typeof dateControlSelect>[1]['options'],
      disabled = false,
    ) =>
      dateControlSelect(h, {
        ...appearance,
        id: 'calendar-playground-' + key,
        label,
        options,
        disabled,
        value: settings[key],
        open: model.open === key,
        onOpen: (open) => Message.Menu({ key: open ? key : null }),
        onPick: (value) => Message.Changed({ key, value }),
      })
    return Examples(h, {
      key: 'calendar-docs',
      props: { doc: 'calendar', appearance },
      slots: {
        playgroundSource: preset.source(h, settings, appearance),
        desktopPreferences: h.slots.desktopPreferences,
        playgroundPreview: h.div
          .class('grid w-full min-w-0 justify-items-center px-3 pt-10 pb-10')
          .children(
            h.div
              .attr('role', 'region')
              .attr('aria-label', 'Scroll to see all configured calendar days')
              .attr('tabindex', '0')
              .class('max-w-full overflow-x-auto')
              .children(calendar),
          ),
        playgroundControls: h.section
          .attr('aria-label', 'Calendar playground controls')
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
              select('mode', 'Mode', [
                ['single', 'Single'],
                ['range', 'Range'],
              ]),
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
              select('cellSize', 'Cell size', [
                ['auto', 'Size'],
                ['40', '40px'],
                ['44', '44px'],
                ['48', '48px'],
              ]),
              select('days', 'Days', [
                ['all', 'All open'],
                ['booked', 'Booked + past'],
                ['weekdays', 'Weekdays only'],
              ]),
              dateControlSwitch(h, {
                ...appearance,
                id: 'calendar-playground-weeks',
                label: 'Week numbers',
                checked: settings.weekNumbers,
                onToggle: (checked) => Message.WeekNumbers({ checked }),
              }),
            ),
          ),
      },
    })
  },
})
