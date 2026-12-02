import { createRovingFocus, definePrimitive } from '@ui-sdk/core'
import { createParts } from '@ui-sdk/effect/primitive'

// Accordion keeps each native Tab stop. Only directional movement is shared:
// omitting roving.tabIndex deliberately preserves that public Fluid contract.
const disclosureNavigation = definePrimitive({
  name: 'fluid-disclosure-navigation',
  state: (_options: {}): { focused: string | null } => ({ focused: null }),
  api: (context) => ({
    roving: createRovingFocus<{ focused: string | null }, { value: string; disabled: boolean }>(
      context,
      {
        key: 'focused',
        slot: 'trigger',
        loop: () => true,
        focusable: ({ props }) => !props.disabled,
      },
    ),
  }),
  slots: (slot) => ({
    trigger: slot<{ value: string; disabled: boolean }>({
      props: { value: 'id', disabled: 'boolean' },
      on: {
        keydown: (event, { api, el }) => {
          if (!event.shiftKey && event.target === el && el) api.roving.keydown(event, el)
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
})

export const DisclosureNavigation = createParts(
  disclosureNavigation,
  { trigger: 'button' },
  {
    yieldTo: {
      trigger: [
        'data-slot',
        'id',
        'type',
        'aria-expanded',
        'aria-controls',
        'aria-disabled',
        'data-open',
        'data-closed',
        'data-disabled',
      ],
    },
  },
)
