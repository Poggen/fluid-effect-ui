import { createListbox, definePrimitive, isComposing } from '@ui-sdk/core'
import { createParts } from '@ui-sdk/effect/primitive'

interface SuggestionOptions {
  readonly enabled: boolean
  readonly suggestions: ReadonlyArray<string>
  readonly onAccept?: (value: string) => void
}
const suggestions = definePrimitive({
  name: 'fluid-message-suggestions',
  options: { enabled: 'boolean', suggestions: 'value', onAccept: 'callback' },
  state: (_options: SuggestionOptions): { highlighted: string | null } => ({ highlighted: null }),
  api: (context) => {
    const { options, store } = context
    const listbox = createListbox(context, {
      key: 'highlighted',
      focus: 'virtual',
      loop: () => false,
      items: () => options().suggestions.map((label, index) => ({ value: String(index), label })),
    })
    const activeKey = (key: string | null) =>
      options().enabled && key !== null && options().suggestions[Number(key)] !== undefined
        ? key
        : null
    const accept = (key: string) => {
      const active = activeKey(key)
      const value = active === null ? undefined : options().suggestions[Number(active)]
      if (value === undefined) return
      listbox.highlight(null)
      options().onAccept?.(value)
    }
    return {
      listbox,
      clear: () => listbox.highlight(null),
      activeKey: (state: { highlighted: string | null }) => activeKey(state.highlighted),
      activeId: (state: { highlighted: string | null }) =>
        activeKey(state.highlighted) === null ? undefined : listbox.activeId(state),
      accept,
      keydown(event: KeyboardEvent) {
        if (
          !options().enabled ||
          isComposing(event) ||
          event.shiftKey ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return
        const active = activeKey(store.get().highlighted)
        if (event.key === 'ArrowUp') {
          if (active === null) return
          if (active === '0') {
            event.preventDefault()
            listbox.highlight(null)
            return
          }
        }
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          listbox.keydown(event)
        } else if (active !== null && event.key === 'Escape') {
          event.preventDefault()
          listbox.highlight(null)
        } else if (active !== null && event.key === 'Enter') {
          event.preventDefault()
          accept(active)
        }
      },
    }
  },
  slots: (slot) => ({
    textarea: slot({
      attrs: (state, { api }) => ({ 'aria-activedescendant': api.activeId(state) }),
      on: {
        keydown: (event, { api }) => api.keydown(event),
      },
    }),
    option: slot<{ value: string; label: string }>({
      props: { value: 'id', label: 'string' },
      role: 'option',
      focus: 'active-descendant',
      attrs: (state, part) => ({
        ...part.api.listbox.attrs(state, part),
        tabindex: '-1',
        'aria-selected': String(part.api.activeKey(state) === part.key),
      }),
      on: { mouseenter: (event, { api, key }) => api.listbox.highlight(key, { event }) },
      press: ({ api, key }) => api.accept(key),
      bind: (el, part) => part.api.listbox.bind(el, part),
    }),
  }),
})
export const MessageSuggestions = createParts(suggestions, {
  textarea: 'textarea',
  option: 'button',
})
