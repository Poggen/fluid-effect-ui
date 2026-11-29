/* @license Derived from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Mount } from '@effect/ui'
import { ObserveSavedViewDrag } from './table-view-gestures'
import type { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Filters, Sorting } from '@effect-ui-visuals/fluid/data-table'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Schema } from 'effect'
import type { Appearance } from './preferences'

export const ViewState = Schema.Struct({
  filters: Filters,
  sorting: Sorting,
  hidden: Schema.Array(Schema.String),
  search: Schema.String,
})
export type ViewState = typeof ViewState.Type
export const SavedView = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  state: ViewState,
})
export type SavedView = typeof SavedView.Type
export const everyone: ViewState = { filters: [], sorting: [], hidden: [], search: '' }
export const initialViews: readonly SavedView[] = [
  {
    id: 'pending',
    name: 'Pending invites',
    state: {
      ...everyone,
      filters: [{ id: 'status', value: { kind: 'options', op: 'is', values: ['Invited'] } }],
      sorting: [{ id: 'lastActive', desc: true }],
    },
  },
  {
    id: 'admins',
    name: 'Admins',
    state: {
      ...everyone,
      filters: [{ id: 'role', value: { kind: 'options', op: 'is', values: ['Owner', 'Admin'] } }],
      sorting: [{ id: 'name', desc: false }],
    },
  },
  {
    id: 'recent',
    name: 'Recently active',
    state: {
      ...everyone,
      filters: [{ id: 'status', value: { kind: 'options', op: 'is', values: ['Active'] } }],
      sorting: [{ id: 'lastActive', desc: true }],
      hidden: ['role'],
    },
  },
]
export function viewKey(state: ViewState) {
  return JSON.stringify([state.filters, state.sorting, [...state.hidden].sort(), state.search])
}

export function savedViewControls<Msg>(
  h: Html.H<Msg>,
  props: {
    readonly appearance: typeof Appearance.Type
    readonly views: readonly SavedView[]
    readonly active: string
    readonly draft: string | null
    readonly dirty: boolean
    readonly deleted: boolean
    readonly select: (id: string) => NoInfer<Msg>
    readonly added: NoInfer<Msg>
    readonly removed: NoInfer<Msg>
    readonly restored: NoInfer<Msg>
    readonly rename: NoInfer<Msg>
    readonly named: (value: string) => NoInfer<Msg>
    readonly renameDone: NoInfer<Msg>
    readonly renameCancelled: NoInfer<Msg>
    readonly reorder: (id: string, target: string) => NoInfer<Msg>
  },
) {
  const { shape, size } = props.appearance
  const active = props.views.find((view) => view.id === props.active)
  const tabs =
    props.views.length > 0 &&
    h.div
      .class('min-w-0 max-w-full')
      .onMount(
        ObserveSavedViewDrag({ ids: props.views.map(({ id }) => id) }).pipe(
          Mount.map(({ id, target }) => props.reorder(id, target)),
        ),
      )
      .children(
        Tabs(h, {
          key: 'saved-table-views',
          ariaLabel: 'Saved views',
          value: props.active,
          onSelected: props.select,
          shape,
          size,
          items: [
            { value: 'everyone', label: 'Everyone' },
            ...props.views.map(({ id, name }) => ({ value: id, label: name })),
          ],
        }),
      )
  const actions = h.div.class('flex min-w-0 flex-wrap items-center gap-1').children(
    active &&
      props.draft === null &&
      h.div.class('flex shrink-0 items-center gap-1').children(
        Button(h, {
          variant: 'ghost',
          buttonSize: 'icon-compact',
          shape,
          ariaLabel: 'Rename ' + active.name,
          onPress: props.rename,
          children: [
            h.svg
              .attrs({
                'aria-hidden': 'true',
                width: '14',
                height: '14',
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': '1.5',
              })
              .children(h.path.attr('d', 'm16 3 5 5-13 13H3v-5ZM14 5l5 5')),
          ],
        }),
        Button(h, {
          variant: 'ghost',
          buttonSize: 'icon-compact',
          shape,
          ariaLabel: 'Delete ' + active.name,
          onPress: props.removed,
          children: ['×'],
        }),
      ),
    props.draft !== null &&
      h.form
        .class('flex items-center gap-1')
        .on('submit', props.renameDone, { preventDefault: true })
        .children(
          Input(h, {
            id: 'data-table-saved-view-name',
            ariaLabel: 'View name',
            value: props.draft,
            shape,
            size,
            onUpdate: ({ value }) => props.named(value),
            className: 'w-36',
          }).on('keydown', ({ key }) => (key === 'Escape' ? props.renameCancelled : undefined), {
            preventDefault: true,
          }),
          Button(h, { type: 'submit', buttonSize: 'compact', shape, children: ['Save name'] }),
        ),
    props.dirty &&
      Button(h, {
        variant: 'secondary',
        buttonSize: 'compact',
        shape,
        onPress: props.added,
        children: ['+ Save view'],
      }),
    props.deleted &&
      Button(h, {
        variant: 'ghost',
        buttonSize: 'compact',
        shape,
        onPress: props.restored,
        children: ['Undo delete'],
      }),
  )
  return { tabs, actions }
}
