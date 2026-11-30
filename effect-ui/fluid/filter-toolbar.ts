/* @license Derived from Fluid Functionalism f8014098. MIT. See NOTICE. */
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { FilterToolbarProps } from './filter-schema.js'
import type { FilterToolbarEvents } from './filter-toolbar-state.js'
import { FilterToolbarComponent } from './filter-toolbar-component.js'

export {
  FilterField,
  FilterToolbarProps,
  Filters,
  FilterValue,
  TextFilterOperator,
} from './filter-schema.js'
export { FilterToolbarEvents } from './filter-toolbar-state.js'

export interface FilterToolbarOptions<Msg, R = never> extends View.Child.Options<
  FilterToolbarProps,
  FilterToolbarEvents,
  NoInfer<Msg>
> {
  readonly slots?: {
    readonly beforeTrigger?: View.Input<NoInfer<Msg>, R>
    readonly afterTrigger?: View.Input<NoInfer<Msg>, R>
    readonly beforeChips?: View.Input<NoInfer<Msg>, R>
  }
}

/** Controlled filter chips and a native Add filter selector. */
export function FilterToolbar<Msg, R = never>(
  h: Html.H<Msg>,
  options: FilterToolbarOptions<Msg, R>,
): View.Child<Msg, NoInfer<R>> {
  return FilterToolbarComponent(h, options)
}
