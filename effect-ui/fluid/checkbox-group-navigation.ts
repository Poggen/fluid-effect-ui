/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Component, Mount } from '@effect/ui'
import { createRovingFocus, createSelection, definePrimitive } from '@ui-sdk/core'
import { createParts } from '@ui-sdk/effect/primitive'
import { Effect } from 'effect'

const nativeFocus = definePrimitive({
  name: 'fluid-native-checkbox-focus',
  state: (_options: {}): { focused: string | null } => ({ focused: null }),
  api: (context) => ({
    roving: createRovingFocus<{ focused: string | null }, HTMLInputElement>(context, {
      key: 'focused',
      slot: 'input',
      loop: () => true,
      focusable: ({ props: input }) => !input.disabled,
    }),
  }),
  slots: () => ({}),
})

// A DOM adapter for the existing native Checkbox component. Register its actual
// inputs without applying roving.tabIndex, preserving individual form/Tab stops.
export const ObserveCheckboxGroupNavigation = Mount.make(
  'Fluid.CheckboxGroup/Navigation',
  {},
  (root: HTMLElement) =>
    Effect.gen(function* () {
      const view = root.ownerDocument.defaultView
      if (!view) return Component.noop
      const group = yield* Effect.acquireRelease(
        Effect.sync(() => nativeFocus({ id: root.id + '/focus' })),
        (instance) => Effect.sync(() => instance.destroy()),
      )
      const bound = new Map<HTMLInputElement, () => void>()
      const sync = () => {
        const inputs = new Set(
          root.querySelectorAll<HTMLInputElement>(
            ':scope > [data-fluid-hover-root] > [data-fluid-hover-index] input[type=checkbox]',
          ),
        )
        for (const [input, release] of bound)
          if (!inputs.has(input)) {
            release()
            bound.delete(input)
          }
        for (const input of inputs)
          if (!bound.has(input))
            bound.set(input, group.api.roving.bind(input, { key: input.id, props: input }))
      }
      const onKeyDown = (event: KeyboardEvent) => {
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          !(event.target instanceof view.HTMLInputElement)
        )
          return
        sync()
        if (!bound.has(event.target) || event.target.disabled) return
        if (event.key === 'Enter') {
          event.preventDefault()
          if (!event.repeat && event.target.getAttribute('aria-readonly') !== 'true')
            event.target.click()
        } else group.api.roving.keydown(event, event.target)
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          sync()
          root.addEventListener('keydown', onKeyDown)
        }),
        () =>
          Effect.sync(() => {
            root.removeEventListener('keydown', onKeyDown)
            for (const release of bound.values()) release()
            bound.clear()
          }),
      )
      return Component.noop
    }),
)

interface SelectionOptions {
  value: string[]
  onChangeRequested?: (value: string[]) => void
}
const checkboxSelection = definePrimitive({
  name: 'fluid-checkbox-selection',
  options: { value: 'list', onChangeRequested: 'callback' },
  state: (options: SelectionOptions) => ({ value: options.value }),
  sync: (options) => ({ value: options.value }),
  api: (context) => {
    const selection = createSelection(context, {
      key: 'value',
      multiple: () => true,
      order: () => context.store.get().value,
      set: (value) => {
        context.options().onChangeRequested?.(value)
        return true
      },
    })
    return {
      setChecked: (key: string, checked: boolean) => {
        if (selection.isSelected(key) === checked)
          context.options().onChangeRequested?.([...context.store.get().value])
        else selection.toggle(key, { reason: 'native-change' })
      },
    }
  },
  slots: (slot) => ({ root: slot({}) }),
})
export const CheckboxGroupSelection = createParts(checkboxSelection, {})
