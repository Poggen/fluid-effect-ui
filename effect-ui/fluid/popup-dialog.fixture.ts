import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Dialog } from './popup-dialog.js'
import { Select } from './select.js'

const Message = UiSchema.TaggedEnum({
  Filters: { open: Schema.Boolean },
  FiltersSettled: { open: Schema.Boolean },
  Details: { open: Schema.Boolean },
  Bucket: { open: Schema.Boolean },
  Picked: { value: Schema.NullOr(Schema.String) },
  ReplaceContext: {},
})

export const PopupDialogFixture = Html.component({
  name: 'PopupDialogFixture',
  model: Schema.Struct({
    generation: Schema.Natural,
    filters: Schema.Boolean,
    filtersSettled: Schema.Boolean,
    details: Schema.Boolean,
    bucket: Schema.Boolean,
    value: Schema.NullOr(Schema.String),
  }),
  message: Message,
}).make({
  init: () => ({
    generation: 0,
    filters: false,
    filtersSettled: false,
    details: false,
    bucket: false,
    value: 'week',
  }),
  update: {
    Filters: ($, { open }) =>
      $.evolve({ filters: open, filtersSettled: false, details: false, bucket: false }),
    FiltersSettled: ($, { open }) => $.evolve({ filtersSettled: open }),
    Details: ($, { open }) => $.evolve({ details: open }),
    Bucket: ($, { open }) => $.evolve({ bucket: open }),
    Picked: ($, { value }) => $.evolve({ value, bucket: false }),
    ReplaceContext: ($) =>
      $.evolve({
        generation: $.model.generation + 1,
        filters: false,
        filtersSettled: false,
        details: false,
        bucket: false,
        value: 'week',
      }),
  },
  view: (h, model) =>
    h.div.class('bg-white text-black p-4').children(
      h.div
        .id('ambient-report')
        .children(
          h.p.class('text-[#606060]').children('Observed showback'),
          h.button.id('background-control').children('Background action'),
        ),
      h.output.id('notice').children('Report ready'),
      h.div.id('already-inert').attr('inert', '').children('Archived report'),
      Dialog(h, {
        key: `filters-${model.generation}`,
        props: { open: model.filters },
        title: 'Report filters',
        triggerButton: {
          variant: 'tertiary',
          leadingIcon: h.svg
            .attrs({ width: '16', height: '16', viewBox: '0 0 24 24', 'aria-hidden': 'true' })
            .children(h.path.attrs({ d: 'M3 6h18M3 12h18M3 18h18', stroke: 'currentColor' })),
          children: [h.span.attr('data-fixture-trigger-label', '').children('Filter reports')],
        },
        onEmit: {
          RequestedOpen: () => Message.Filters({ open: true }),
          RequestedClose: () => Message.Filters({ open: false }),
          Settled: ({ open }) => Message.FiltersSettled({ open }),
        },
        content: (parts) =>
          h.div.attr('data-filter-settled', String(model.filtersSettled)).children(
            parts.initialFocus(h.button).id('outer-focus').children('Apply'),
            Select(h, {
              key: 'bucket',
              props: {
                open: model.bucket,
                value: model.value,
                items: [
                  { value: 'day', label: 'Day' },
                  { value: 'week', label: 'Week' },
                ],
              },
              ariaLabel: 'Bucket',
              onEmit: {
                RequestedOpen: () => Message.Bucket({ open: true }),
                RequestedClose: () => Message.Bucket({ open: false }),
                Picked: ({ value }) =>
                  Message.Picked({ value: typeof value === 'string' ? value : null }),
                Settled: () => undefined,
              },
            }),
            Dialog(h, {
              key: 'details',
              props: { open: model.details },
              title: 'Details',
              trigger: 'Open details',
              onEmit: {
                RequestedOpen: () => Message.Details({ open: true }),
                RequestedClose: () => Message.Details({ open: false }),
                Settled: () => undefined,
              },
              content: (inner) => inner.initialFocus(h.button).children('Save details'),
            }),
            h.button.on('click', Message.ReplaceContext()).children('Replace filter context'),
          ),
      }),
    ),
})
