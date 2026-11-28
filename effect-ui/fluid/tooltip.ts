/* @license Fluid presentation, native Effect UI tooltip semantics. MIT. See NOTICE. */
import { Tooltip as NativeTooltip } from '@effect/ui-kit'
import type { TooltipProps as NativeTooltipProps, TooltipEvents } from '@effect/ui-kit/Tooltip'
import type { Html } from '@effect/ui/html'
import type { View } from '@effect/ui'
import { TooltipShortcut } from './tooltip-shortcut.js'
import { fontWeights } from './lib/font-weight.js'
import { cn } from './lib/utils.js'
import { shapeMap } from './lib/shape.js'
import type { Presentation } from './card-presentation.js'

export { TooltipShortcut } from './tooltip-shortcut.js'
export { TooltipEvents, TooltipProvider, TooltipProviderProps } from '@effect/ui-kit/Tooltip'
export type TooltipParts = Parameters<Parameters<typeof NativeTooltip>[1]['view']>[0]
export type TooltipOptions<Msg, R = never> = View.Child.Options<
  NativeTooltipProps,
  TooltipEvents,
  NoInfer<Msg>
> &
  Presentation & {
    readonly label: string
    readonly description?: string
    readonly shortcut?: string | ReadonlyArray<string>
    readonly className?: string
    readonly trigger: (parts: TooltipParts) => View.Input<Msg, R>
  }
/** One native trigger per tooltip; scope/timers/positioning belong to ui-kit. */
export function Tooltip<Msg, R = never>(h: Html.H<Msg>, options: TooltipOptions<Msg, R>) {
  return NativeTooltip(h, {
    ...options,
    view: (parts) =>
      h.span.class('contents').children(
        options.trigger(parts),
        parts
          .positioner(h.div)
          .class(
            'm-0 overflow-visible border-0 bg-transparent p-0 transition-[display,overlay] transition-discrete duration-80 motion-reduce:transition-none',
          )
          .children(
            parts
              .popup(h.div)
              .attr('data-slot', 'tooltip')
              .class(
                cn(
                  'relative flex items-center gap-2 whitespace-nowrap bg-foreground text-background text-[length:var(--fs-caption,12px)] leading-[var(--lh-caption,16px)] px-2 py-1 [text-box:trim-both_cap_alphabetic] supports-[text-box:trim-both]:py-2',
                  shapeMap[options.shape ?? 'rounded'].bg,
                  'origin-(--transform-origin) transition-[opacity,translate] duration-80 data-closed:duration-60 motion-reduce:transition-none data-instant:transition-none data-closed:opacity-0 starting:opacity-0 [--tooltip-x:0px] [--tooltip-y:0px] data-[side=top]:[--tooltip-y:4px] data-[side=bottom]:[--tooltip-y:-4px] data-[side=left]:[--tooltip-x:4px] data-[side=right]:[--tooltip-x:-4px] starting:translate-x-(--tooltip-x) starting:translate-y-(--tooltip-y) data-closed:translate-x-(--tooltip-x) data-closed:translate-y-(--tooltip-y) motion-reduce:translate-x-0 motion-reduce:translate-y-0',
                  options.className,
                ),
              )
              .style({ fontVariationSettings: fontWeights.normal })
              .children(
                h.span.attr('data-slot', 'tooltip-label').children(options.label),
                options.description &&
                  h.span.class('text-background/70').children(options.description),
                options.shortcut && TooltipShortcut(h, { children: options.shortcut }),
              ),
          ),
      ),
  })
}
