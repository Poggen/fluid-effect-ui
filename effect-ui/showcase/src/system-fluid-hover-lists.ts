/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  Sidebar,
  SidebarBranch,
  SidebarMenu,
  SidebarMenuRow,
  SidebarSection,
} from '@effect-ui-visuals/fluid/sidebar'
import { Effect, Schema } from 'effect'
import { shapeMap } from '../../fluid/lib/shape'
import { Appearance } from './preferences'

const callouts = [
  {
    key: 'one',
    title: '1 list',
    line: 'Children ride with their parent.',
    side: 'left',
    targets: ['Today', 'Yesterday'],
  },
  {
    key: 'skip',
    title: 'Skipped',
    line: 'Disabled rows are passed over.',
    side: 'right',
    targets: ['Knowledge'],
  },
  {
    key: 'two',
    title: 'New list',
    line: 'A divider means a different kind.',
    side: 'left',
    targets: ['Profile', 'Log out'],
  },
] as const

const ObserveCallouts = Mount.make('Showcase/SidebarCallouts', {}, (canvas: HTMLDivElement) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const view = canvas.ownerDocument.defaultView
      if (!view) return () => {}
      const groups = [...canvas.querySelectorAll<HTMLElement>('[data-sidebar-menu-scope]')]
      let frame = 0
      const measure = () => {
        frame = 0
        const box = canvas.getBoundingClientRect()
        const rows = [...canvas.querySelectorAll<HTMLElement>('[data-sidebar=menu-button]')]
        for (const { key, side, targets } of callouts) {
          const label = canvas.querySelector<HTMLElement>(`[data-list-label=${key}]`)
          const arrow = canvas.querySelector<SVGPathElement>(`[data-list-arrow=${key}]`)
          if (!label || !arrow) continue
          const rects = targets.flatMap((target) => {
            const row = rows.find((button) => button.textContent?.trim() === target)
            const rect = row?.getBoundingClientRect()
            return rect?.height && !row?.closest('[data-starting-style],[data-ending-style]')
              ? [rect]
              : []
          })
          label.style.visibility = rects.length ? 'visible' : 'hidden'
          if (!rects.length) {
            arrow.removeAttribute('d')
            continue
          }
          const y = rects.reduce((sum, r) => sum + r.top + r.height / 2, 0) / rects.length - box.top
          const lines = [...label.children].flatMap((child) => {
            const range = canvas.ownerDocument.createRange()
            range.selectNodeContents(child)
            return [...range.getClientRects()]
          })
          const sign = side === 'left' ? 1 : -1
          const extent = lines.length
            ? (sign === 1
                ? Math.max(...lines.map((line) => line.right))
                : Math.min(...lines.map((line) => line.left))) - box.left
            : sign === 1
              ? 154
              : 500
          const start = extent + 6 * sign
          const end = sign === 1 ? 194 : 466
          label.style.top = `${y - 9}px`
          arrow.setAttribute(
            'd',
            `M${start} ${y}Q${(start + end) / 2} ${y - 6} ${end} ${y}m${-5 * sign} -3.5L${end} ${y}l${-5 * sign} 3.5`,
          )
        }
      }
      const schedule = () => {
        if (!frame) frame = view.requestAnimationFrame(measure)
      }
      const resize = new view.ResizeObserver(schedule)
      resize.observe(canvas)
      groups.forEach((group) => resize.observe(group))
      const changes = new view.MutationObserver(schedule)
      changes.observe(canvas, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-state', 'data-starting-style', 'data-ending-style'],
      })
      schedule()
      return () => {
        view.cancelAnimationFrame(frame)
        resize.disconnect()
        changes.disconnect()
      }
    }),
    (close) => Effect.sync(close),
  ).pipe(Effect.as(Component.noop)),
)

const Message = UiSchema.TaggedEnum({
  Toggled: { open: Schema.Boolean },
  Selected: { label: Schema.String },
})

const rowIcons: Readonly<Record<string, string>> = {
  Chat: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l1.4-3A8.5 8.5 0 1 1 21 11.5Z',
  Agents:
    'M12 5c-2.5-3.5-7.5-1.5-7 2a4 4 0 0 0-1 6.5 4 4 0 0 0 4 5.5c1 2 4 1.2 4-1m0-13c2.5-3.5 7.5-1.5 7 2a4 4 0 0 1 1 6.5 4 4 0 0 1-4 5.5c-1 2-4 1.2-4-1m0-13v13m-7-11c2 0 3 1 3 3m11-3c-2 0-3 1-3 3',
  Knowledge: 'M4 4h16v16H4zM8 8v8m4-8v8m4-8v8',
  Runs: 'm8 5 12 7-12 7z',
  Profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  'Log out': 'M19 12H5m7-7-7 7 7 7',
}

export const FluidHoverLists = Html.component({
  name: 'Showcase.FluidHoverLists',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, current: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: true, current: 'Today' }),
  update: {
    Toggled: ($, { open }) => $.evolve({ open }),
    Selected: ($, { label }) => $.evolve({ current: label }),
  },
  view: (h, model) => {
    const { appearance } = h.props
    const shape = appearance.shape
    const compact = appearance.size === 'compact'
    const icon = (label: string) => {
      const path = rowIcons[label]
      return (
        path &&
        h.svg
          .attrs({
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '1.5',
            'stroke-linejoin': 'round',
            'stroke-linecap': 'round',
            'aria-hidden': 'true',
          })
          .class(compact ? 'size-3.5 shrink-0' : 'size-4 shrink-0')
          .children(h.path.attr('d', path))
      )
    }
    const row = (label: string) =>
      SidebarMenuRow(h, {
        label,
        shape,
        compact,
        disabled: label === 'Knowledge',
        active: model.current === label,
        icon: icon(label) || undefined,
        onPress: Message.Selected({ label }),
      })
    return h.div.class('w-full overflow-x-auto').children(
      h.div
        .class('relative mx-auto h-100 w-160')
        .onMount(ObserveCallouts({}))
        .children(
          h.div
            .class(
              'absolute top-4 left-50 h-92 w-65 overflow-hidden border border-border/60 bg-background',
              shapeMap[shape].container,
            )
            .children(
              Sidebar(h, {
                key: 'list-sidebar',
                props: { open: true },
                ariaLabel: 'Example sidebar',
                width: 258,
                collapsible: 'none',
                className: 'border-0',
                contentClassName: 'pt-1',
                children: [
                  SidebarSection(h, {
                    key: 'workspace',
                    label: 'Workspace',
                    shape,
                    children: [
                      SidebarMenu(h, {
                        shape,
                        children: [
                          h.ul.children(
                            SidebarBranch(h, {
                              key: 'chat',
                              label: 'Chat',
                              shape,
                              compact,
                              open: model.open,
                              icon: icon('Chat') || undefined,
                              onToggle: (open) => Message.Toggled({ open }),
                              children: ['Today', 'Yesterday'].map(row),
                            }),
                            ['Agents', 'Knowledge', 'Runs'].map(row),
                          ),
                        ],
                      }),
                    ],
                  }),
                  h.hr.class('border-border/60'),
                  SidebarSection(h, {
                    key: 'account',
                    label: 'Account',
                    shape,
                    children: [
                      SidebarMenu(h, {
                        shape,
                        children: [h.ul.children(['Profile', 'Log out'].map(row))],
                      }),
                    ],
                  }),
                ],
              }),
            ),
          h.svg
            .attrs({ viewBox: '0 0 640 400', width: '640', height: '400', 'aria-hidden': 'true' })
            .class('pointer-events-none absolute inset-0')
            .children(
              callouts.map(({ key }) =>
                h.path.key(key).attrs({
                  'data-list-arrow': key,
                  fill: 'none',
                  stroke: 'var(--focus-ring, #6B97FF)',
                  'stroke-width': '1.5',
                  'stroke-linecap': 'round',
                  'stroke-linejoin': 'round',
                }),
              ),
            ),
          callouts.map(({ key, side, title, line }) =>
            h.div
              .key(key)
              .attr('data-list-label', key)
              .class(
                'invisible pointer-events-none absolute flex w-max max-w-35 flex-col items-start gap-0.5',
                side === 'left' ? 'left-3.5' : 'left-125',
              )
              .children(
                h.span.class('text-site-caption font-semibold text-foreground').children(title),
                h.span
                  .class('text-balance text-[11px] leading-3.5 text-muted-foreground')
                  .children(line),
              ),
          ),
        ),
    )
  },
})
