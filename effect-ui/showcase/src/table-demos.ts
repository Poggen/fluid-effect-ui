import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { DataTable, DataTableProps, Filters, Sorting } from '@effect-ui-visuals/fluid/data-table'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import '@effect-ui-visuals/fluid/data-table.css'

const columns = [
  { id: 'component', header: 'Component', width: 200, pin: 'left', filter: 'text' },
  {
    id: 'primitives',
    header: 'Primitives',
    width: 220,
    filter: 'options',
    options: [
      { value: 'Native', label: 'Native' },
      { value: 'None', label: 'None' },
    ],
  },
  { id: 'fluid', header: 'Fluid hover', width: 160, filter: 'text' },
] satisfies typeof DataTableProps.Type.columns
const rows = ['Accordion', 'Badge', 'Banner', 'Breadcrumb', 'Button', 'Calendar', 'Card'].map(
  (component, index) => ({
    id: component,
    values: {
      component,
      primitives: index === 1 ? 'None' : 'Native',
      fluid: index % 2 === 0 ? 'Yes' : 'No',
    },
  }),
)

const Message = UiSchema.TaggedEnum({
  Filtered: { filters: Filters },
  Sorted: { sorting: Sorting },
  Selected: { selectedIds: Schema.Array(Schema.String) },
  Searched: { search: Schema.String },
  Paged: { pageIndex: Schema.Natural },
  Acted: { rowId: Schema.String, action: Schema.String },
})
export const DataTableDemos = Html.component({
  name: 'Showcase.DataTableDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({
    filters: Filters,
    sorting: Sorting,
    selectedIds: Schema.Array(Schema.String),
    search: Schema.String,
    pageIndex: Schema.Natural,
    lastAction: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({
    filters: [],
    sorting: [],
    selectedIds: [],
    search: '',
    pageIndex: 0,
    lastAction: '',
  }),
  update: {
    Filtered: ($, { filters }) => $.evolve({ filters, pageIndex: 0 }),
    Sorted: ($, { sorting }) => $.evolve({ sorting }),
    Selected: ($, { selectedIds }) => $.evolve({ selectedIds }),
    Searched: ($, { search }) => $.evolve({ search, pageIndex: 0 }),
    Paged: ($, { pageIndex }) => $.evolve({ pageIndex }),
    Acted: ($, { rowId, action }) => $.evolve({ lastAction: rowId + ': ' + action }),
  },
  view: (h, model) =>
    h.div.class('space-y-3').children(
      DataTable(h, {
        key: 'components-table',
        props: {
          id: 'components-table',
          label: 'Component data',
          columns,
          rows,
          filters: model.filters,
          sorting: model.sorting,
          selectedIds: model.selectedIds,
          search: model.search,
          pageIndex: model.pageIndex,
          selectable: true,
          size: h.props.appearance.size,
          shape: h.props.appearance.shape,
          rowActions: [
            { value: 'details', label: 'Details' },
            { value: 'copy', label: 'Copy name' },
          ],
        },
        onEmit: {
          FiltersRequested: ({ filters }) => Message.Filtered({ filters }),
          SortingRequested: ({ sorting }) => Message.Sorted({ sorting }),
          SelectionRequested: ({ selectedIds }) => Message.Selected({ selectedIds }),
          SearchRequested: ({ search }) => Message.Searched({ search }),
          PageRequested: ({ pageIndex }) => Message.Paged({ pageIndex }),
          RowActionRequested: ({ rowId, action }) => Message.Acted({ rowId, action }),
        },
      }),
      h.output.class('block text-sm').children(model.lastAction),
    ),
})

export const ScrollAreaDemos = Html.component({
  name: 'Showcase.ScrollAreaDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      key: 'scrolling-projects',
      ariaLabel: 'Projects',
      shape: h.props.appearance.shape,
      fade: true,
      dividers: true,
      className: 'h-64 max-w-sm border border-border',
      children: [
        h.ul.class('divide-y divide-border').children(
          Array.from({ length: 25 }, (_, index) =>
            h.li
              .key(String(index))
              .class('px-4 py-3 text-sm')
              .children('Project ' + (index + 1)),
          ),
        ),
      ],
    }),
})
