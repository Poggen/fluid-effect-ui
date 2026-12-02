import { button } from '@ui-sdk/core/button'
import { popover } from '@ui-sdk/core/popover'
import { createParts } from '@ui-sdk/effect/primitive'

export const OverlayButton = createParts(
  button,
  { root: 'button' },
  {
    name: 'MapcnButton',
    yieldTo: { root: ['data-slot', 'aria-label', 'tabindex'] },
  },
)
export const OverlayPopover = createParts(
  popover,
  {
    trigger: 'button',
    content: 'div',
    title: 'h2',
    close: 'button',
  },
  {
    name: 'MapcnPopover',
    yieldTo: { trigger: ['data-slot', 'aria-label', 'tabindex'], content: ['data-slot'] },
  },
)

export const popupClass =
  'pointer-events-auto z-[var(--z-popover,60)] m-0 max-w-[min(248px,calc(100vw-16px))] rounded-md border border-border bg-popover p-3 text-popover-foreground shadow-surface-3 outline-none origin-(--transform-origin) transition-[opacity,translate,scale] duration-160 ease-out data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95 data-instant:transition-none motion-reduce:transition-none'
