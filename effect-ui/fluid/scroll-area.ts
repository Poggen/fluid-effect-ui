/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { scrollArea } from '@ui-sdk/core/scroll-area'
import { createParts } from '@ui-sdk/effect/primitive'
import { ObserveScrollEdges } from './scroll-area-edges.js'
import type { ScrollAreaProps as NativeScrollAreaProps } from '@effect/ui-kit/ScrollArea'
import type { Html } from '@effect/ui/html'
import type { View } from '@effect/ui'
import { cn } from './lib/utils.js'
import { shapeMap, type ShapeVariant } from './lib/shape.js'

export interface ScrollAreaProps<Msg, R = never> {
  readonly key: string
  readonly children: View.Children<Msg, R>
  readonly props?: NativeScrollAreaProps
  readonly orientation?: 'vertical' | 'horizontal' | 'both'
  readonly direction?: 'ltr' | 'rtl'
  readonly shape?: ShapeVariant
  readonly ariaLabel?: string
  readonly className?: string
  readonly viewportClassName?: string
  readonly contentClassName?: string
  readonly fade?: boolean
  readonly dividers?: boolean
  readonly keepMountedHorizontal?: boolean
  readonly keepMountedVertical?: boolean
}

const SdkScrollArea = createParts(
  scrollArea,
  { root: 'div', viewport: 'div', content: 'div', scrollbar: 'div', thumb: 'div', corner: 'div' },
  {
    yieldTo: {
      root: ['data-slot'],
      viewport: ['data-slot', 'tabindex'],
      content: ['data-slot'],
      scrollbar: ['data-slot'],
      thumb: ['data-slot'],
    },
  },
)

const fadeY =
  'linear-gradient(to bottom, transparent, black min(24px,var(--scroll-area-overflow-y-start,0px)), black calc(100% - min(24px,var(--scroll-area-overflow-y-end,0px))), transparent)'
const fadeX =
  'linear-gradient(to right, transparent, black min(24px,var(--scroll-area-overflow-x-start,0px)), black calc(100% - min(24px,var(--scroll-area-overflow-x-end,0px))), transparent)'

// UI SDK measures overflow; an authored tab stop preserves native keyboard access with focusable children.
export function ScrollArea<Msg, R = never>(h: Html.H<Msg>, p: ScrollAreaProps<Msg, R>) {
  const orientation = p.orientation ?? 'vertical'
  const vertical = orientation !== 'horizontal'
  const horizontal = orientation !== 'vertical'
  const horizontalFade = p.direction === 'rtl' ? fadeX.replace('to right', 'to left') : fadeX
  return SdkScrollArea(h, {
    key: p.key,
    props: { type: 'hover', scrollHideDelay: 160 },
    view: (parts) => {
      const viewport = parts.stateOf('viewport')
      const overflowX = horizontal && viewport.overflowX
      const overflowY = vertical && viewport.overflowY
      const bar = (axis: 'vertical' | 'horizontal') => {
        const y = axis === 'vertical'
        const overflow = y ? overflowY : overflowX
        const keepMounted = y ? p.keepMountedVertical : p.keepMountedHorizontal
        return parts
          .scrollbar(
            h.div
              .attr('data-slot', 'scroll-area-scrollbar')
              .class(
                cn(
                  'group/scrollbar absolute z-20 flex touch-none select-none opacity-0 transition-opacity duration-120 ease-out delay-160 motion-reduce:transition-none',
                  'data-visible:opacity-100 data-visible:delay-0',
                  y ? 'w-2.5 py-1' : 'h-2.5 flex-col px-1',
                ),
              ),
            { orientation: axis },
          )
          .attrs({ inert: overflow || keepMounted ? undefined : '' })
          .style({ visibility: overflow || keepMounted ? 'visible' : 'hidden' })
          .children(
            parts.thumb(
              h.div
                .attr('data-slot', 'scroll-area-thumb')
                .class(
                  cn(
                    'relative bg-[rgb(var(--overlay)/0.08)] transition-[background-color,width,height] duration-160 ease-in-out motion-reduce:transition-none',
                    'group-hover/scrollbar:bg-[rgb(var(--overlay)/0.12)] active:!bg-[rgb(var(--overlay)/0.16)]',
                    shapeMap[p.shape ?? 'rounded'].bg,
                    y
                      ? 'mx-auto w-1 -translate-x-0.5 group-hover/scrollbar:w-1.5'
                      : 'my-auto h-1 -translate-y-0.5 group-hover/scrollbar:h-1.5',
                  ),
                ),
              { orientation: axis },
            ),
          )
      }
      return parts
        .root(h.div)
        .attrs({ 'data-slot': 'scroll-area', dir: p.direction ?? 'ltr' })
        .class(cn('relative min-h-0 min-w-0 overflow-hidden', p.className))
        .children(
          parts
            .viewport(h.div)
            .attrs({
              'data-slot': 'scroll-area-viewport',
              'aria-label': p.ariaLabel,
              tabindex: overflowX || overflowY ? '0' : '-1',
            })
            .onMount(ObserveScrollEdges({ threshold: p.props?.overflowEdgeThreshold ?? 0 }))
            .class(
              cn(
                'size-full rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--focus-ring,#6B97FF)] [&::-webkit-scrollbar]:hidden',
                p.viewportClassName,
              ),
            )
            .style({
              '--scroll-area-overflow-x-start': 'inherit',
              '--scroll-area-overflow-x-end': 'inherit',
              '--scroll-area-overflow-y-start': 'inherit',
              '--scroll-area-overflow-y-end': 'inherit',
              overflowX: horizontal ? 'scroll' : 'hidden !important',
              overflowY: vertical ? 'scroll' : 'hidden !important',
              ...(p.fade
                ? {
                    maskImage:
                      vertical && horizontal
                        ? `${fadeY}, ${horizontalFade}`
                        : vertical
                          ? fadeY
                          : horizontalFade,
                    maskComposite: 'intersect',
                  }
                : {}),
            })
            .children(
              parts
                .content(h.div)
                .attr('data-slot', 'scroll-area-content')
                .class(p.contentClassName ?? '')
                .style({ minWidth: 'fit-content' })
                .children(p.children),
            ),
          vertical && bar('vertical'),
          horizontal && bar('horizontal'),
          vertical &&
            horizontal &&
            parts.corner(h.div).style({
              visibility: overflowX && overflowY ? 'visible' : 'hidden',
            }),
          p.dividers &&
            vertical &&
            h.div
              .attr('aria-hidden', 'true')
              .attr('data-scroll-divider', 'start')
              .class('pointer-events-none absolute inset-x-2 top-0 z-10 h-px bg-border')
              .style({ opacity: 'var(--fluid-scroll-divider-start,0)' }),
          p.dividers &&
            vertical &&
            h.div
              .attr('aria-hidden', 'true')
              .attr('data-scroll-divider', 'end')
              .class('pointer-events-none absolute inset-x-2 bottom-0 z-10 h-px bg-border')
              .style({ opacity: 'var(--fluid-scroll-divider-end,0)' }),
        )
    },
  })
}
export { ScrollArea as ScrollAreaHeadless } from '@effect/ui-kit'
