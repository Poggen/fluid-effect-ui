import type { View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { FilterToolbar } from './vendor/effect-ui/fluid/filter-toolbar'

const Frame = Html.component({
  name: 'FilterToolbarSlotFrame',
  slots: ['controls'],
  model: Schema.Undefined,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => h.div.children(h.slots.controls),
})

const frameWithFilters = <Msg>(h: Html.H<Msg>) =>
  Frame(h, {
    slots: {
      controls: FilterToolbar(h, {
        props: { id: 'filters', fields: [], filters: [], layout: 'table-icons' },
      }),
    },
  })

type ServiceFree<Requirements extends never> = Requirements
export type NestedIconToolbarRequirements = ServiceFree<
  View.Requirements<ReturnType<typeof frameWithFilters>>
>
