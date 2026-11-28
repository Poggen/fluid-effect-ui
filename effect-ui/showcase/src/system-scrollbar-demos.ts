/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. See ../../fluid/NOTICE. */
import { Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import type { Scope } from 'effect'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@effect-ui-visuals/fluid/table'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Schema } from 'effect'
import { shapeMap } from '../../fluid/lib/shape'
import { Appearance } from './preferences'

const releases = Array.from(
  { length: 24 },
  (_, index) => `v1.${23 - index}.0 — maintenance release`,
)
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const cities = [
  'Amsterdam',
  'Berlin',
  'Copenhagen',
  'Dublin',
  'Helsinki',
  'Lisbon',
  'London',
  'Madrid',
  'Oslo',
  'Paris',
  'Prague',
  'Stockholm',
  'Vienna',
  'Warsaw',
  'Zurich',
]
const timeline = [0, 800, 1500, 2700, 3300, 4300, 4800, 5500, 6800]
const horizontal = [-22, 132, 132, 132, 132, 132, 132, -22, -22]
const vertical = [150, 112, 112, 112, 112, 112, 112, 150, 150]
const positions = [0, 0, 0, 200, 200, 0, 0, 0, 0]

const ScrollComparison = Mount.make(
  'Showcase.Scrollbars/Comparison',
  { args: {} },
  (root: HTMLElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const view = root.ownerDocument.defaultView
        const plain = root.querySelector<HTMLElement>('[data-scroll-comparison-plain]')
        const fluid = root.querySelector<HTMLElement>(
          '[data-scroll-comparison-fluid] [data-slot=scroll-area-viewport]',
        )
        if (!view || !plain || !fluid) return () => {}
        const motion = view.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)')
        let visible = false
        let inside = root.matches(':hover')
        let frame = 0
        let progress = 0
        let previous = 0
        const paint = (now: number) => {
          progress = (progress + Math.max(0, now - previous)) % 6800
          previous = now
          const next = timeline.findIndex((end) => end > progress)
          const old = next - 1
          const fraction =
            (progress - (timeline[old] ?? 0)) / ((timeline[next] ?? 6800) - (timeline[old] ?? 0))
          const eased = fraction * fraction * (3 - 2 * fraction)
          const interpolate = (values: readonly number[]) => {
            const initial = values[old] ?? 0
            return initial + ((values[next] ?? initial) - initial) * eased
          }
          const scroll = interpolate(positions)
          plain.scrollTop = scroll
          fluid.scrollTop = scroll
          root.style.setProperty('--demo-cursor-x', `${interpolate(horizontal)}px`)
          root.style.setProperty('--demo-cursor-y', `${interpolate(vertical)}px`)
          frame = view.requestAnimationFrame(paint)
        }
        const sync = () => {
          const active = visible && !inside && !motion.matches && !root.ownerDocument.hidden
          root.toggleAttribute('data-scroll-comparison-playing', active)
          if (!active && frame) {
            view.cancelAnimationFrame(frame)
            frame = 0
          } else if (active && !frame) {
            previous = view.performance.now()
            frame = view.requestAnimationFrame(paint)
          }
        }
        const observer = new view.IntersectionObserver(
          ([entry]) => {
            visible = (entry?.intersectionRatio ?? 0) >= 0.35
            sync()
          },
          { threshold: 0.35 },
        )
        const enter = () => {
          inside = true
          sync()
        }
        const leave = () => {
          inside = false
          sync()
        }
        observer.observe(root)
        motion.addEventListener('change', sync)
        root.ownerDocument.addEventListener('visibilitychange', sync)
        root.addEventListener('pointerenter', enter)
        root.addEventListener('pointerleave', leave)
        return () => {
          observer.disconnect()
          view.cancelAnimationFrame(frame)
          motion.removeEventListener('change', sync)
          root.ownerDocument.removeEventListener('visibilitychange', sync)
          root.removeEventListener('pointerenter', enter)
          root.removeEventListener('pointerleave', leave)
        }
      }),
      (release) => Effect.sync(release),
    ).pipe(Effect.as(Component.noop)),
)

function releaseRows<Msg>(h: Html.H<Msg>) {
  return h.div
    .class('flex flex-col p-3')
    .children(
      releases.map((release) =>
        h.div
          .key(release)
          .class('px-3 py-2 text-site-body text-foreground whitespace-nowrap')
          .children(release),
      ),
    )
}

function cursor<Msg>(h: Html.H<Msg>) {
  return h.svg
    .attrs({ width: '20', height: '24', viewBox: '0 0 20 24', 'aria-hidden': 'true' })
    .class(
      'pointer-events-none absolute top-0 left-0 z-30 hidden translate-x-(--demo-cursor-x) translate-y-(--demo-cursor-y) group-data-[scroll-comparison-playing]/comparison:block',
    )
    .children(h.path.attrs({ d: 'M2 2v16l4-4 3 7 3-1-3-7h6L2 2Z', fill: 'black', stroke: 'white' }))
}

function comparison<Msg>(h: Html.H<Msg>, appearance: typeof Appearance.Type) {
  const classes =
    'h-56 w-64 max-w-full border border-border ' + shapeMap[appearance.shape].container
  return h.div
    .class(
      'group/comparison flex w-full min-w-0 flex-col items-center gap-6 md:flex-row md:items-start md:justify-center',
    )
    .onMount(ScrollComparison({}))
    .children(
      h.div.class('min-w-0 w-64 max-w-full flex flex-col gap-2').children(
        h.div.class('relative min-w-0').children(
          h.div
            .attrs({
              tabindex: '0',
              role: 'region',
              'aria-label': 'Native release scrollbar',
              'data-scroll-comparison-plain': '',
            })
            .class(classes + ' overflow-y-auto')
            .children(releaseRows(h)),
          cursor(h),
        ),
        h.p
          .class('text-site-caption text-muted-foreground text-center')
          .children('The native scrollbar hides until you scroll, so the list looks cut off'),
      ),
      h.div.class('min-w-0 w-64 max-w-full flex flex-col gap-2').children(
        h.div
          .attr('data-scroll-comparison-fluid', '')
          .class('relative min-w-0')
          .children(
            ScrollArea(h, {
              key: 'compare',
              ariaLabel: 'Fluid release scrollbar',
              shape: appearance.shape,
              fade: true,
              className: classes,
              children: [releaseRows(h)],
            }),
            cursor(h),
          ),
        h.p
          .class('text-site-caption text-muted-foreground text-center')
          .children('ScrollArea shows its scrollbar on hover and fades the edges'),
      ),
    )
}

const Variant = Schema.Literals(['comparison', 'fade', 'horizontal', 'both'])
const Tab = Schema.Literals(['Preview', 'Code'])
const Message = UiSchema.TaggedEnum({ Selected: { tab: Tab } })
const code: Record<typeof Variant.Type, string> = {
  comparison:
    "h.div.class('h-56 w-64 overflow-y-auto').children(rows)\nScrollArea(h, { key: 'releases', fade: true, className: 'h-56 w-64', children: rows })",
  fade: "ScrollArea(h, { key: 'releases', fade: true, className: 'h-64 w-72', children: rows })",
  horizontal:
    "ScrollArea(h, { key: 'months', orientation: 'horizontal', fade: true, children: months })",
  both: "ScrollArea(h, { key: 'metrics', orientation: 'both', className: 'h-80', children: [table] })",
}

export const ScrollbarSpecimen = Html.component({
  name: 'Showcase.ScrollbarSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Variant, label: Schema.String }),
  model: Tab,
  message: Message,
}).make({
  init: () => 'Preview',
  update: { Selected: ($, { tab }) => $.set(tab) },
  view: (h, tab) => {
    const { appearance, variant, label } = h.props
    let preview
    switch (variant) {
      case 'comparison':
        preview = comparison(h, appearance)
        break
      case 'fade':
        preview = ScrollArea(h, {
          key: 'release-fade',
          ariaLabel: 'Faded release list',
          shape: appearance.shape,
          fade: true,
          className: `h-64 w-72 max-w-full border border-border ${shapeMap[appearance.shape].container}`,
          children: [releaseRows(h)],
        })
        break
      case 'horizontal':
        preview = ScrollArea(h, {
          key: 'months',
          ariaLabel: 'Months',
          orientation: 'horizontal',
          shape: appearance.shape,
          fade: true,
          className: 'w-full',
          children: [
            h.div.class('flex gap-2 p-3 w-max').children(
              months.map((month) =>
                h.div
                  .key(month)
                  .class(
                    'flex items-center justify-center h-20 w-28 shrink-0 border border-border text-site-body text-foreground ' +
                      shapeMap[appearance.shape].bg,
                  )
                  .children(month),
              ),
            ),
          ],
        })
        break
      case 'both':
        preview = ScrollArea(h, {
          key: 'metrics',
          ariaLabel: 'Monthly data for 15 cities',
          orientation: 'both',
          shape: appearance.shape,
          className: 'h-80 w-full',
          children: [
            Table(h, {
              size: appearance.size,
              className: 'w-max',
              children: [
                TableHeader(h, {
                  children: [
                    TableRow(h, {
                      children: [
                        TableHead(h, { children: ['City'] }),
                        ...months.map((month) =>
                          TableHead(h, {
                            className: 'text-right whitespace-nowrap',
                            children: [month],
                          }),
                        ),
                      ],
                    }),
                  ],
                }),
                TableBody(h, {
                  children: cities.map((city, row) =>
                    TableRow(h, {
                      index: row,
                      children: [
                        TableCell(h, {
                          className: 'text-foreground whitespace-nowrap',
                          children: [city],
                        }),
                        ...months.map((_, col) =>
                          TableCell(h, {
                            className: 'text-right tabular-nums whitespace-nowrap',
                            children: [String((((row + 3) * (col + 7) * 37) % 900) + 100)],
                          }),
                        ),
                      ],
                    }),
                  ),
                }),
              ],
            }),
          ],
        })
    }
    return h.div
      .attr('data-scrollbar-specimen', variant)
      .class('not-typeset min-w-0 border border-border/60')
      .children(
        Tabs<typeof Message.Type, InputCopyWrite | Scope.Scope>(h, {
          key: 'preview',
          ariaLabel: label + ' preview mode',
          value: tab,
          shape: appearance.shape,
          size: appearance.size,
          keepMounted: true,
          className: 'mx-0 my-0 border-b border-border/60 px-3 py-3',
          onSelected: (value) => Message.Selected({ tab: value === 'Code' ? 'Code' : 'Preview' }),
          items: [
            {
              value: 'Preview',
              label: 'Preview',
              panel: h.div
                .class(
                  variant === 'comparison' || variant === 'fade'
                    ? 'flex justify-center py-8 px-4 sm:py-12 sm:px-8'
                    : 'min-w-0',
                )
                .children(preview),
            },
            {
              value: 'Code',
              label: 'Code',
              panel: CodeBlock(h, {
                id: 'scrollbar-' + variant + '-code',
                code: code[variant],
                language: 'typescript',
                hideHeader: true,
                label: 'Example source',
                shape: appearance.shape,
                size: appearance.size,
              }),
            },
          ],
        }),
      )
  },
})
