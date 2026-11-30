import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { DateTime, Schema } from 'effect'
import { PeriodEditor } from './report-period'
import { DateRange } from './vendor/effect-ui/fluid/range-date-picker'
import { FilterToolbar, Filters } from './vendor/effect-ui/fluid/filter-toolbar'
import { Select } from './vendor/effect-ui/fluid/select'

const utc = (day: number) => DateTime.makeUnsafe(Date.UTC(2026, 9, day))
const Bucket = Schema.Literals(['day', 'week'])
const Message = UiSchema.TaggedEnum({
  Range: { value: DateRange },
  BucketOpen: { open: Schema.Boolean },
  Bucket: { value: Bucket },
  Filters: { filters: Filters },
})

export const IconToolbar = Html.component({
  name: 'ConsumerIconToolbar',
  model: Schema.Struct({
    range: DateRange,
    bucket: Bucket,
    bucketOpen: Schema.Boolean,
    filters: Filters,
  }),
  message: Message,
}).make({
  init: () => ({
    range: { start: utc(1), end: utc(31) },
    bucket: 'day',
    bucketOpen: false,
    filters: [],
  }),
  update: {
    Range: ($, { value }) => $.evolve({ range: value }),
    BucketOpen: ($, { open }) => $.evolve({ bucketOpen: open }),
    Bucket: ($, { value }) => $.evolve({ bucket: value, bucketOpen: false }),
    Filters: ($, { filters }) => $.evolve({ filters }),
  },
  view: (h, model) =>
    h.section
      .attr('aria-label', 'Icon report toolbar')
      .class('grid grid-cols-[1fr_auto]')
      .children(
        FilterToolbar(h, {
          key: 'filters',
          props: {
            id: 'icon-report-filters',
            layout: 'table-icons',
            className: 'col-start-2 row-start-1',
            chipsClassName: 'col-span-full',
            size: 'compact',
            initiallyHidden: true,
            filters: model.filters,
            fields: [
              {
                id: 'owner',
                label: 'Owner',
                defaultValue: { kind: 'text', op: 'contains', query: '' },
              },
            ],
          },
          slots: {
            beforeTrigger: [
              PeriodEditor(h, {
                key: 'period',
                props: { value: model.range, iconOnly: true },
                onEmit: { Changed: Message.Range },
              }),
              Select(h, {
                key: 'bucket',
                ariaLabel: 'Bucket',
                triggerTooltip: `Bucket: ${model.bucket}`,
                triggerIcon: h.svg
                  .attrs({ viewBox: '0 0 24 24', 'aria-hidden': 'true' })
                  .children(h.path.attrs({ d: 'M3 5h18M3 12h12M3 19h6', stroke: 'currentColor' })),
                size: 'compact',
                variant: 'borderless',
                props: {
                  value: model.bucket,
                  open: model.bucketOpen,
                  items: [
                    { value: 'day', label: 'Day' },
                    { value: 'week', label: 'Week' },
                  ],
                },
                onEmit: {
                  RequestedOpen: () => Message.BucketOpen({ open: true }),
                  RequestedClose: () => Message.BucketOpen({ open: false }),
                  Picked: ({ value }) =>
                    Schema.is(Bucket)(value) ? Message.Bucket({ value }) : undefined,
                  Settled: () => undefined,
                },
              }),
            ],
          },
          onEmit: { FiltersRequested: Message.Filters },
        }),
        h.output
          .attr('aria-label', 'Icon range start')
          .class('col-start-1 row-start-1')
          .children(DateTime.formatIsoDate(model.range.start)),
      ),
})
