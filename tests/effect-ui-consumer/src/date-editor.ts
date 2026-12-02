import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Schema } from 'effect'
import { DataTable, DataTableValue } from './vendor/effect-ui/fluid/data-table'

const Message = UiSchema.TaggedEnum({ Changed: { rowId: Schema.String, value: DataTableValue } })
export const DateEditor = Html.component({
  name: 'Consumer.DateEditor',
  model: Schema.Struct({ empty: DataTableValue, selected: DataTableValue }),
  message: Message,
}).make({
  init: () => ({ empty: null, selected: '2027-02-11' }),
  update: {
    Changed: ($, { rowId, value }) =>
      rowId === 'empty' ? $.evolve({ empty: value }) : $.evolve({ selected: value }),
  },
  view: (h, model) =>
    h.section.attr('aria-label', 'Clock-backed date editor').children(
      DataTable(h, {
        key: 'dates',
        props: {
          id: 'clock-editor-table',
          label: 'Date editor',
          showTitle: false,
          showFilters: false,
          showSearch: false,
          showFooter: false,
          rows: [
            { id: 'empty', values: { due: model.empty } },
            { id: 'selected', values: { due: model.selected } },
          ],
          columns: [{ id: 'due', header: 'Due', editor: { type: 'date' }, width: 240 }],
        },
        onEmit: { CellEditRequested: ({ rowId, value }) => Message.Changed({ rowId, value }) },
      }),
      h.output.attr('data-date-accepted', '').children(JSON.stringify(model)),
    ),
})
