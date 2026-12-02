import type { PopoverDismissReason } from '@effect/ui-kit/Popover'
import { popover, type PopoverOpenChangeReason } from '@ui-sdk/core/popover'
import { createParts } from '@ui-sdk/effect/primitive'

export const SdkPopover = createParts(
  popover,
  { trigger: 'button', content: 'div', title: 'h2' },
  { yieldTo: { trigger: ['data-slot'], content: ['data-slot'] } },
)

export function fluidPopoverReason(
  reason: PopoverOpenChangeReason,
): PopoverDismissReason | undefined {
  switch (reason) {
    case 'trigger-press':
    case 'trigger-hover':
    case 'outside-press':
    case 'escape-key':
    case 'close-press':
    case 'focus-out':
      return reason
    case 'back':
      return 'close-watcher'
    case 'anchor-hidden':
    case 'window-blur':
      return 'focus-out'
    default:
      return undefined
  }
}
