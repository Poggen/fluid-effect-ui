/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Component, Mount } from '@effect/ui'
import { createRovingFocus, createSelection, definePrimitive } from '@ui-sdk/core'
import { createParts } from '@ui-sdk/effect/primitive'
import { Effect, Schema } from 'effect'

interface QuestionOptions {
  value: string[]
  multiple: boolean
  onChosen?: (value: string[]) => void
}
const questionChoices = definePrimitive({
  name: 'fluid-question-choices',
  options: { value: 'list', multiple: 'boolean', onChosen: 'callback' },
  state: (options: QuestionOptions): { value: string[]; focused: string | null } => ({
    value: options.value,
    focused: null,
  }),
  sync: (options) => ({ value: options.value, focused: null }),
  api: (context) => {
    const roving = createRovingFocus<
      { value: string[]; focused: string | null },
      { value: string }
    >(context, {
      key: 'focused',
      slot: 'option',
      orientation: () => 'both',
      loop: () => true,
      preferred: ({ key }) => context.store.get().value.includes(key),
    })
    const selection = createSelection(context, {
      key: 'value',
      order: () => roving.items().map((item) => item.key),
      multiple: () => context.options().multiple,
      set: (value) => {
        context.options().onChosen?.(value)
        return true
      },
    })
    return {
      roving,
      activate: (key: string) => {
        if (context.options().multiple) selection.toggle(key, { reason: 'option-press' })
        // A repeated single choice must still advance/confirm a question.
        else if (selection.isSelected(key))
          context.options().onChosen?.([...context.store.get().value])
        else selection.choose(key, { reason: 'option-press' })
      },
    }
  },
  slots: (slot) => ({
    option: slot<{ value: string }>({
      props: { value: 'id' },
      attrs: (state, part) => ({ tabindex: part.api.roving.tabIndex(state, part) }),
      press: ({ api, key }) => api.activate(key),
      on: {
        keydown: (event, { api, el }) => {
          if (
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.isComposing ||
            event.target !== el ||
            !el
          )
            return
          if (/^[1-9]$/.test(event.key)) {
            const choice = api.roving.items()[Number(event.key) - 1]
            if (choice) {
              event.preventDefault()
              choice.el.focus()
              choice.el.click()
            }
          } else api.roving.keydown(event, el)
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
})
export const QuestionChoices = createParts(questionChoices, { option: 'button' })

// Page restoration is question-flow policy, distinct from collection navigation.
export const ObserveQuestionNavigation = Mount.make(
  'Fluid.AskUserQuestions/Navigation',
  { args: { restore: Schema.Boolean } },
  (root: HTMLElement, { restore }) =>
    Effect.sync(() => {
      const active = root.ownerDocument.activeElement
      if (
        restore &&
        (active === root.ownerDocument.body || root.closest('section')?.contains(active))
      )
        root
          .querySelector<HTMLElement>('button[data-question-option][tabindex="0"], textarea, input')
          ?.focus()
      return Component.noop
    }),
)
