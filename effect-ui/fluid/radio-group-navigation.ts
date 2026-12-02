import { createRovingFocus, definePrimitive } from '@ui-sdk/core'
import { Effect } from 'effect'

const nativeRadioFocus = definePrimitive({
  name: 'fluid-native-radio-focus',
  state: (_options: {}): { focused: string | null } => ({ focused: null }),
  api: (context) => ({
    roving: createRovingFocus<{ focused: string | null }, HTMLInputElement>(context, {
      key: 'focused',
      slot: 'input',
      remember: false,
      preferred: ({ props: input }) => input.checked,
      focusable: ({ props: input }) => !input.matches(':disabled'),
    }),
  }),
  slots: () => ({}),
})

// Register actual native inputs without applying tabIndex. Only Home/End use
// SDK navigation; arrows, Space, label activation and form state stay native.
export const observeRadioGroupNavigation = (root: HTMLElement) =>
  Effect.gen(function* () {
    const view = root.ownerDocument.defaultView
    if (!view) return
    const group = yield* Effect.acquireRelease(
      Effect.sync(() => nativeRadioFocus({ id: (root.parentElement?.id ?? '') + '/focus' })),
      (instance) => Effect.sync(() => instance.destroy()),
    )
    const bound = new Map<HTMLInputElement, () => void>()
    const sync = () => {
      const inputs = new Set(
        root.querySelectorAll<HTMLInputElement>(
          ':scope > [data-slot=fluid-radio-item] input[data-slot=radio]',
        ),
      )
      for (const [input, release] of bound)
        if (!inputs.has(input)) {
          release()
          bound.delete(input)
        }
      for (const input of inputs)
        if (!bound.has(input))
          bound.set(input, group.api.roving.bind(input, { key: input.value, props: input }))
    }
    const navigate = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.key !== 'Home' && event.key !== 'End') ||
        !(event.target instanceof view.HTMLInputElement) ||
        event.target.getAttribute('aria-readonly') === 'true' ||
        event.target.matches(':disabled')
      )
        return
      sync()
      if (!bound.has(event.target)) return
      const moved = group.api.roving.keydown(event, event.target)
      if (moved)
        group.api.roving
          .items()
          .find((item) => item.key === moved.key)
          ?.el.click()
    }
    yield* Effect.acquireRelease(
      Effect.sync(() => {
        sync()
        root.addEventListener('keydown', navigate)
      }),
      () =>
        Effect.sync(() => {
          root.removeEventListener('keydown', navigate)
          for (const release of bound.values()) release()
          bound.clear()
        }),
    )
  })
