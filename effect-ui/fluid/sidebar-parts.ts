/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Collapsible } from '@effect/ui-kit'
import type { Html } from '@effect/ui/html'
import type { View } from '@effect/ui'
import { ObserveNavMotion } from './nav-menu-motion.js'
import { cn } from './lib/utils.js'
import { popupShape, type ShapeVariant } from './lib/shape.js'

type Expanded<Msg> = {
  readonly open: boolean
  readonly onToggle: (open: boolean) => NoInfer<Msg>
}
interface SectionProps<Msg, R> {
  readonly key: string
  readonly label: string
  readonly shape?: ShapeVariant
  readonly actions?: View.Children<Msg, R> | undefined
  readonly children: View.Children<Msg, R>
  readonly collapsible?: Expanded<Msg> | undefined
}

const collapsePanelClass =
  'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-160 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none [&[hidden]:not([hidden=until-found])]:hidden'

export function SidebarSection<Msg, R = never>(h: Html.H<Msg>, props: SectionProps<Msg, R>) {
  const labelClass = cn(
    'flex h-7 min-w-0 flex-1 items-center gap-1.5 px-2 text-site-caption text-muted-foreground',
    popupShape(props.shape ?? 'rounded').item,
  )
  const header = (label: View.Input<Msg, R>) =>
    h.div.class('flex min-w-0 items-center gap-1').children(label, props.actions)
  const disclosure = props.collapsible
  if (!disclosure)
    return h.section
      .attr('data-sidebar', 'group')
      .children(header(h.h3.class(labelClass).children(props.label)), props.children)
  return Collapsible(h, {
    key: props.key,
    props: { open: disclosure.open, keepMounted: true },
    onEmit: { Toggled: ({ open }) => disclosure.onToggle(open), Settled: () => undefined },
    view: (parts) =>
      parts
        .root(h.section)
        .attr('data-sidebar', 'group')
        .children(
          header(
            parts
              .trigger(h.button)
              .attrs({ type: 'button', 'data-sidebar': 'group-label' })
              .class(
                cn(
                  labelClass,
                  'outline-none hover:bg-hover focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                ),
              )
              .children(
                disclosureIcon(h, disclosure.open),
                h.span.class('truncate').children(props.label),
              ),
          ),
          parts.panel(h.div)?.class(collapsePanelClass).children(props.children),
        ),
  })
}

export function SidebarActionButton<Msg>(h: Html.H<Msg>, label: string, shape?: ShapeVariant) {
  return h.button
    .attrs({ type: 'button', 'aria-label': label, 'data-sidebar': 'menu-action' })
    .class(
      cn(
        'inline-grid size-6 shrink-0 place-content-center text-muted-foreground outline-none hover:bg-hover hover:text-foreground focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] [&_svg]:size-4',
        popupShape(shape ?? 'rounded').item,
      ),
    )
}

interface MenuRowProps<Msg, R> {
  readonly label: string
  readonly shape?: ShapeVariant
  readonly compact?: boolean
  readonly active?: boolean
  readonly disabled?: boolean
  readonly status?: 'active' | 'unread' | 'idle'
  readonly icon?: View.Content<Msg, R> | undefined
  readonly badge?: string | undefined
  readonly actions?: View.Children<Msg, R> | undefined
  readonly onPress: NoInfer<Msg>
}

function disclosureIcon<Msg>(h: Html.H<Msg>, open: boolean) {
  return h.svg
    .attrs({
      viewBox: '0 0 24 24',
      width: '16',
      height: '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'aria-hidden': 'true',
    })
    .class(
      cn(
        'shrink-0 transition-transform duration-80 motion-reduce:transition-none',
        open && 'rotate-90',
      ),
    )
    .children(h.path.attr('d', 'm9 6 6 6-6 6'))
}

function menuTriggerClass(
  shape: ShapeVariant | undefined,
  compact: boolean | undefined,
  active: boolean | undefined,
) {
  return cn(
    'relative z-10 flex w-full min-w-0 items-center gap-2 px-2 text-left outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
    active
      ? 'bg-active text-foreground'
      : 'text-muted-foreground hover:bg-hover hover:text-foreground',
    compact ? 'h-7 text-xs' : 'h-8 text-[13px]',
    popupShape(shape ?? 'rounded').item,
  )
}

export function SidebarMenuRow<Msg, R = never>(h: Html.H<Msg>, props: MenuRowProps<Msg, R>) {
  return h.li
    .attr('data-sidebar', 'menu-item')
    .class('group/menu-item relative flex min-w-0 items-center')
    .children(
      h.button
        .attrs({
          type: 'button',
          disabled: props.disabled ? '' : undefined,
          'aria-disabled': props.disabled ? 'true' : undefined,
          'data-sidebar': 'menu-button',
          'aria-current': props.active ? 'page' : undefined,
        })
        .class(
          cn(
            menuTriggerClass(props.shape, props.compact, props.active),
            props.disabled && 'pointer-events-none opacity-50',
            props.badge !== undefined && 'pr-8',
            props.actions && 'group-hover/menu-item:pr-28 group-focus-within/menu-item:pr-28',
          ),
        )
        .on('click', props.onPress)
        .children(
          props.icon,
          props.status &&
            h.span
              .attr('aria-hidden', 'true')
              .class(
                cn(
                  'size-2 shrink-0 rounded-full',
                  props.status === 'idle' ? 'border border-current' : 'bg-current',
                ),
              ),
          h.span.class('min-w-0 flex-1 truncate').children(props.label),
          props.status === 'unread' && h.span.class('sr-only').children('Unread'),
        ),
      props.badge !== undefined &&
        h.span
          .attr('data-sidebar', 'menu-badge')
          .class(
            'pointer-events-none absolute right-2 z-20 text-site-caption tabular-nums text-muted-foreground',
          )
          .children(props.badge),
      props.actions !== undefined &&
        h.div
          .attr('data-sidebar', 'menu-actions')
          .class(
            'absolute right-7 z-20 flex items-center gap-1 pointer-coarse:opacity-100 opacity-0 transition-opacity duration-80 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100',
          )
          .children(props.actions),
    )
}

interface BranchProps<Msg, R> extends Expanded<Msg> {
  readonly key: string
  readonly label: string
  readonly shape?: ShapeVariant
  readonly compact?: boolean
  readonly icon?: View.Content<Msg, R> | undefined
  readonly children: View.Children<Msg, R>
}

export function SidebarBranch<Msg, R = never>(h: Html.H<Msg>, props: BranchProps<Msg, R>) {
  return Collapsible(h, {
    key: props.key,
    props: { open: props.open, keepMounted: true },
    onEmit: { Toggled: ({ open }) => props.onToggle(open), Settled: () => undefined },
    view: (parts) =>
      parts
        .root(h.li)
        .attr('data-sidebar', 'menu-item')
        .children(
          parts
            .trigger(h.button)
            .attrs({ type: 'button', 'data-sidebar': 'menu-button' })
            .class(menuTriggerClass(props.shape, props.compact, false))
            .children(
              props.icon,
              h.span.class('min-w-0 flex-1 truncate').children(props.label),
              disclosureIcon(h, props.open),
            ),
          parts
            .panel(h.div)
            ?.class(collapsePanelClass)
            .children(
              h.ul
                .attr('data-sidebar', 'menu-sub')
                .class('ml-4 border-l border-border/60 pl-1.5')
                .children(props.children),
            ),
        ),
  })
}

/** A whole nested menu shares one hover and current-route plane. */
export function SidebarMenu<Msg, R = never>(
  h: Html.H<Msg>,
  props: {
    readonly children: View.Children<Msg, R>
    readonly shape?: ShapeVariant
    readonly reducedMotion?: 'user' | 'always' | 'never'
    readonly className?: string
  },
) {
  return h.div
    .attr('data-sidebar-menu-scope', '')
    .class(
      cn(
        'relative isolate [&_[data-sidebar=menu-button]]:bg-transparent! [&_[data-sidebar=menu-button]]:ring-0!',
        props.className,
      ),
    )
    .onMount(
      ObserveNavMotion({ current: null, layout: '', reducedMotion: props.reducedMotion ?? 'user' }),
    )
    .children(
      h.div
        .attrs({ 'aria-hidden': 'true', 'data-nav-selection': '' })
        .class(
          cn(
            'pointer-events-none absolute left-0 top-0 -z-10 bg-active',
            popupShape(props.shape ?? 'rounded').item,
          ),
        )
        .style({ opacity: '0', height: '0px' }),
      h.div
        .attrs({ 'aria-hidden': 'true', 'data-nav-hover': '' })
        .class(
          cn(
            'pointer-events-none absolute left-0 top-0 -z-10 bg-hover',
            popupShape(props.shape ?? 'rounded').item,
          ),
        )
        .style({ opacity: '0', height: '0px' }),
      h.div
        .attrs({ 'aria-hidden': 'true', 'data-nav-focus': '' })
        .class(
          cn(
            'pointer-events-none absolute left-0 top-0 z-20 border border-[color:var(--focus-ring,#6B97FF)]',
            popupShape(props.shape ?? 'rounded').item,
          ),
        )
        .style({ opacity: '0', height: '0px' }),
      props.children,
    )
}
