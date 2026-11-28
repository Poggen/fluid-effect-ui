/* @license Derived from Fluid Functionalism 200b4534. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Collapsible } from '@effect/ui-kit'
import { Badge } from './badge.js'
import type { BadgeProps } from './badge.js'
import { type Presentation, resolvePresentation } from './card-presentation.js'
import { fontWeights } from './lib/font-weight.js'
import { cn } from './lib/utils.js'

export interface ThinkingStepsProps<Msg, R = never> extends Presentation {
  readonly key: string
  readonly open: boolean
  readonly onToggled: (open: boolean) => NoInfer<Msg>
  readonly disabled?: boolean
  readonly running?: boolean
  readonly label?: View.Input<Msg, R>
  readonly meta?: View.Input<Msg, R>
  readonly details?: ReadonlyArray<string>
  readonly children?: View.Children<Msg, R>
  readonly className?: string
  readonly triggerClassName?: string
  readonly contentClassName?: string
  readonly compose?: (
    header: View.Content<Msg, R>,
    panel: View.Content<Msg, R> | undefined,
  ) => View.Children<Msg, R>
}

/** Controlled disclosure. The native kit owns ARIA, panel retention and keyboard activation. */
export function ThinkingSteps<Msg, R = never>(h: Html.H<Msg>, props: ThinkingStepsProps<Msg, R>) {
  const { shape, size } = resolvePresentation(props)
  const compact = size.variant === 'compact'
  const details = props.details !== undefined
  return Collapsible(h, {
    key: props.key,
    props: { open: props.open, disabled: props.disabled ?? false, keepMounted: true },
    onEmit: { Toggled: ({ open }) => props.onToggled(open), Settled: () => undefined },
    view: (parts) => {
      const label = props.label ?? (details ? 'Details' : 'Thinking')
      const header = h.div.class('relative w-fit').children(
        parts
          .trigger(h.button)
          .attr('type', 'button')
          .class(
            cn(
              'group relative z-10 flex items-center gap-2.5 cursor-pointer outline-none select-none hover:bg-hover',
              shape.item,
              size.px,
              compact ? 'py-1.5' : 'py-2',
              'focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] focus-visible:ring-offset-0',
              details && 'py-1 px-3 gap-1.5',
              props.triggerClassName,
            ),
          )
          .children(
            h.span.class(cn('inline-grid text-left', size.text)).children(
              h.span
                .attr('aria-hidden', 'true')
                .class('col-start-1 row-start-1 invisible')
                .style({ fontVariationSettings: fontWeights.semibold })
                .children(label),
              h.span
                .class(
                  cn(
                    'col-start-1 row-start-1 transition-[color,font-variation-settings] duration-80 group-hover:text-foreground',
                    props.open ? 'text-foreground' : 'text-muted-foreground',
                    props.running && 'shimmer-text motion-reduce:animate-none',
                  ),
                )
                .style({
                  fontVariationSettings: props.open ? fontWeights.semibold : fontWeights.normal,
                })
                .children(label),
            ),
            props.meta != null &&
              h.span
                .class(cn('shrink-0 tabular-nums text-muted-foreground', size.text))
                .children(props.meta),
            h.svg
              .attrs({
                width: String(size.icon),
                height: String(size.icon),
                viewBox: '0 0 24 24',
                fill: 'none',
                'aria-hidden': 'true',
                stroke: 'currentColor',
                'stroke-width': props.open ? '2' : '1.5',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
              })
              .class(
                cn(
                  'shrink-0 transition-[rotate,color,stroke-width] duration-150 motion-reduce:transition-none',
                  props.open && 'rotate-90',
                ),
              )
              .children(h.path.attr('d', 'M9 18l6-6-6-6')),
          ),
      )
      const panel = parts
        .panel(h.div)
        ?.class(
          'overflow-clip h-(--collapsible-panel-height) transition-[height,opacity] duration-200 data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 motion-reduce:transition-none [&[hidden]]:hidden',
        )
        .children(
          h.div.class(cn('px-3 pb-3 pt-1 text-muted-foreground', size.type.body)).children(
            h.div
              .class(cn('flex flex-col', details && 'gap-0.5 pt-0.5', props.contentClassName))
              .children(
                props.details?.map((text) => ThinkingStepDetailText(h, { ...props, text })),
                props.children,
              ),
          ),
        )
      return parts
        .root(h.div)
        .class(cn(details ? 'mt-1 -ml-3' : 'w-80 max-w-full', props.className))
        .children(props.compose?.(header, panel) ?? [header, panel])
    },
  })
}

export const ThinkingStepDetails = ThinkingSteps

export function ThinkingStepDetailText<Msg>(
  h: Html.H<Msg>,
  props: Presentation & { readonly text: string },
) {
  return h.span
    .class(cn(resolvePresentation(props).size.type.caption, 'text-muted-foreground'))
    .children(props.text)
}

export function ThinkingStepSources<Msg, R = never>(
  h: Html.H<Msg>,
  props: { readonly children: View.Children<Msg, R>; readonly className?: string },
) {
  return h.div.class(cn('flex flex-wrap gap-1.5 mt-1', props.className)).children(props.children)
}

export function ThinkingStepSource<Msg, R = never>(h: Html.H<Msg>, props: BadgeProps<Msg, R>) {
  return Badge(h, { ...props, variant: 'solid', color: props.color ?? 'gray', size: 'compact' })
}

export function ThinkingStepImage<Msg>(
  h: Html.H<Msg>,
  props: Presentation & {
    readonly src: string
    readonly alt: string
    readonly caption?: string
    readonly className?: string
  },
) {
  const { shape, size } = resolvePresentation(props)
  return h.div
    .class(cn('mt-1.5', props.className))
    .children(
      h.img
        .attrs({ src: props.src, alt: props.alt })
        .class(
          cn(
            'w-full max-w-[200px] object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10',
            shape.container,
          ),
        ),
      props.caption &&
        h.span
          .class(cn(size.type.caption, 'text-muted-foreground mt-1 block'))
          .children(props.caption),
    )
}
