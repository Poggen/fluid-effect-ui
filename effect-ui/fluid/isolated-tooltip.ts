import {
  createPopup,
  definePrimitive,
  popupSlots,
  popupState,
  isFocusFromKeyboard,
} from '@ui-sdk/core'
import { tooltipPreset } from '@ui-sdk/core/tooltip'
import type { ChangeDetails } from '@ui-sdk/core'
import { createParts } from '@ui-sdk/effect/primitive'

const { group: _globalWarmGroup, ...isolatedPreset } = tooltipPreset
interface Options {
  open: boolean
  disabled?: boolean
  delay?: number
  closeDelay?: number
  onOpenChange?: (open: boolean, details: ChangeDetails<string>) => void
  onOpenChangeComplete?: (open: boolean) => void
}
const isolatedTooltip = definePrimitive({
  name: 'fluid-isolated-tooltip',
  options: {
    open: 'boolean',
    disabled: 'boolean',
    delay: 'number',
    closeDelay: 'number',
    onOpenChange: 'callback',
    onOpenChangeComplete: 'callback',
  },
  state: (options: Options) => popupState(options),
  sync: (options) => ({ open: options.open }),
  api: (context) => {
    let clearHover: (() => void) | undefined
    const preset = {
      ...isolatedPreset,
      hover: (...args: Parameters<typeof isolatedPreset.hover>) => {
        const hover = isolatedPreset.hover(...args)
        clearHover = hover.clear
        return hover
      },
    }
    const popup = createPopup(context, { preset })
    return { ...popup, cancelPendingHover: () => clearHover?.() }
  },
  slots: (slot) => {
    const slots = popupSlots(slot)
    const { press: _press, ...trigger } = slots.trigger
    return {
      ...slots,
      content: slot({ ...slots.content, role: 'presentation' }),
      trigger: slot({
        ...trigger,
        on: {
          ...slots.trigger.on,
          pointerdown: (_event, { api }) => api.cancelPendingHover(),
          focusin: (event, { el, api }) => {
            if (!el?.matches(':focus-visible')) return
            if (api.isOpen()) void api.open({ reason: 'trigger-focus', event })
            else api.setOpen(true, { reason: 'trigger-focus', event })
          },
        },
        // A composed control owns its ARIA and open/disabled flags. The legacy
        // adapter supplies distinct tooltip metadata without replacing that state.
        attrs: () => ({}),
        bind: (el, part) => {
          isFocusFromKeyboard()
          return slots.trigger.bind?.(el, part)
        },
      }),
    }
  },
})
export const IsolatedTooltip = createParts(
  isolatedTooltip,
  { trigger: 'button', content: 'div', arrow: 'div' },
  { yieldTo: { trigger: ['data-slot'] } },
)
