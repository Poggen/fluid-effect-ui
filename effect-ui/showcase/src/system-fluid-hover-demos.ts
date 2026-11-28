/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  Card,
  CardDescription,
  CardGroup,
  CardHeader,
  CardTitle,
} from '@effect-ui-visuals/fluid/card'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import { DropdownInline } from '@effect-ui-visuals/fluid/dropdown'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Schema } from 'effect'
import type { Scope } from 'effect'
import {
  fluidHoverClasses,
  ObserveFluidHover,
  pickFluidHover,
} from '../../fluid/fluid-hover-motion'
import type { FluidHoverAxis } from '../../fluid/fluid-hover-motion'
import { shapeMap } from '../../fluid/lib/shape'
import { Appearance } from './preferences'
import { MeasureHoverList, PlayHoverComparison } from './system-fluid-hover-runtime'
import { FluidHoverLists } from './system-fluid-hover-lists'

const rows = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash']
const folderTabs = ['Library', 'Recents', 'Favorites', 'Settings']
const cards = [
  ['Inbox', 'Everything new lands here.'],
  ['Drafts', 'Unsent, saved as you type.'],
  ['Sent', 'Delivered and archived.'],
  ['Trash', 'Emptied after 30 days.'],
] as const
const Variant = Schema.Literals(['comparison', 'math', 'axes', 'split', 'cost'])
const Tab = Schema.Literals(['Preview', 'Code'])
const Message = UiSchema.TaggedEnum({
  Switched: { tab: Tab },
  ShowMath: { checked: Schema.Boolean },
  Selected: { item: Schema.String },
  CardPressed: {},
  Paused: {},
})

const ObserveMath = Mount.make('Showcase/FluidHoverMath', {}, (overlay: HTMLDivElement) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const root = overlay.parentElement
      const view = overlay.ownerDocument.defaultView
      const cursor = overlay.querySelector<SVGLineElement>('[data-hover-cursor]')
      const connector = overlay.querySelector<SVGLineElement>('[data-hover-connector]')
      const distance = overlay.querySelector<SVGTextElement>('[data-hover-distance]')
      if (!root || !view || !cursor || !connector || !distance) return () => {}
      const dots = Array.from(overlay.querySelectorAll<SVGCircleElement>('[data-hover-dot]'))
      const boundaries = Array.from(
        overlay.querySelectorAll<SVGLineElement>('[data-hover-boundary]'),
      )
      let frame = 0
      let point: PointerEvent | undefined
      const draw = () => {
        frame = 0
        const parent = root.getBoundingClientRect()
        const rail = parent.width - 20
        const measured = Array.from(
          root.querySelectorAll<HTMLElement>('[data-fluid-hover-index]'),
        ).map((value) => ({ value, rect: value.getBoundingClientRect() }))
        const centers = measured.map(({ rect }) => rect.top + rect.height / 2 - parent.top)
        const selected = point
          ? pickFluidHover('y', point.clientX, point.clientY, measured)
          : undefined
        const current = point ? point.clientY - parent.top : undefined
        const winner = centers[measured.findIndex(({ value }) => value === selected)]
        dots.forEach((dot, index) => {
          const y = centers[index]
          if (y === undefined) return
          dot.setAttribute('cx', String(rail))
          dot.setAttribute('cy', String(y))
          dot.toggleAttribute('data-winner', measured[index]?.value === selected)
        })
        boundaries.forEach((line, index) => {
          const before = centers[index]
          const next = centers[index + 1]
          if (before === undefined || next === undefined) return
          const middle = (before + next) / 2
          line.setAttribute('x2', String(parent.width - 8))
          line.setAttribute('y1', String(middle))
          line.setAttribute('y2', String(middle))
        })
        overlay.toggleAttribute('data-tracing', current !== undefined && winner !== undefined)
        if (current === undefined || winner === undefined) return
        cursor.setAttribute('x2', String(parent.width - 8))
        cursor.setAttribute('y1', String(current))
        cursor.setAttribute('y2', String(current))
        connector.setAttribute('x1', String(rail))
        connector.setAttribute('x2', String(rail))
        connector.setAttribute('y1', String(current))
        connector.setAttribute('y2', String(winner))
        distance.setAttribute('x', String(rail - 8))
        distance.setAttribute('y', String((current + winner) / 2))
        distance.textContent = `${Math.round(Math.abs(current - winner))}px`
      }
      const schedule = () => {
        if (!frame) frame = view.requestAnimationFrame(draw)
      }
      const move = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        point = event
        schedule()
      }
      const leave = () => {
        point = undefined
        schedule()
      }
      const resize = new view.ResizeObserver(schedule)
      resize.observe(root)
      root.addEventListener('pointermove', move, { passive: true })
      root.addEventListener('pointerleave', leave)
      schedule()
      return () => {
        resize.disconnect()
        view.cancelAnimationFrame(frame)
        root.removeEventListener('pointermove', move)
        root.removeEventListener('pointerleave', leave)
      }
    }),
    (release) => Effect.sync(release),
  ).pipe(Effect.as(Component.noop)),
)

const shape = (appearance: typeof Appearance.Type) => shapeMap[appearance.shape]
const buttonClass =
  'relative z-10 h-9 w-full min-w-0 bg-transparent px-3 text-left text-site-body whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring,#6B97FF)]'

function group<Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  label: string,
  axis?: FluidHoverAxis,
  measure = false,
) {
  return h.div
    .attrs({
      role: 'group',
      'aria-label': label,
      'data-fluid-hover-root': '',
      'data-hover-axis': axis,
    })
    .class('relative isolate')
    .onMount(
      ObserveFluidHover({
        reducedMotion: 'user',
        ...(axis === undefined ? {} : { nearest: axis, gapClick: true, gapClickMaxDistance: 4 }),
        ...(measure ? { measure: true } : {}),
      }),
    )
}

function plane<Msg>(h: Html.H<Msg>, appearance: typeof Appearance.Type) {
  return h.div
    .attrs({ 'data-slot': 'fluid-hover-highlight', 'aria-hidden': 'true' })
    .class(fluidHoverClasses, shape(appearance).bg)
}

function row(
  h: Html.H<typeof Message.Type>,
  appearance: typeof Appearance.Type,
  label: string,
  index: number,
  plain = false,
) {
  return h.button
    .key(label)
    .attrs({
      type: 'button',
      'data-fluid-hover-index': plain ? undefined : String(index),
    })
    .class(
      buttonClass,
      shape(appearance).bg,
      plain && 'hover:bg-hover focus-visible:bg-hover data-hover-script:bg-hover',
    )
    .on('click', Message.Selected({ item: label }))
    .children(label)
}

function scriptedCursor<Msg>(h: Html.H<Msg>) {
  return h.span
    .attrs({ 'aria-hidden': 'true', 'data-hover-demo-cursor': '', hidden: '' })
    .class('pointer-events-none absolute -left-[3px] -top-[3px] z-30')
    .children(
      h.svg.attrs({ width: '18', height: '18', viewBox: '0 0 24 24' }).children(
        h.path
          .attrs({
            d: 'm4 4 7.07 17 2.51-7.39L21 11.07z',
            'stroke-width': '1.5',
            'stroke-linejoin': 'round',
          })
          .class('fill-foreground stroke-background'),
      ),
    )
}

function comparison(
  h: Html.H<typeof Message.Type>,
  appearance: typeof Appearance.Type,
  paused: boolean,
) {
  return h.div
    .class('grid w-full max-w-xl gap-5 sm:grid-cols-2')
    .onMount(PlayHoverComparison({ paused }))
    .children(
      h.div.class('flex min-w-0 flex-col items-center gap-3').children(
        h.div
          .attrs({ role: 'group', 'aria-label': 'Plain hover', 'data-hover-plain': '' })
          .class(
            'relative flex w-full flex-col gap-1 border border-border/60 p-2',
            shape(appearance).container,
          )
          .children(
            rows.map((label, index) => row(h, appearance, label, index, true)),
            scriptedCursor(h),
          ),
        h.span
          .class('text-site-caption text-muted-foreground')
          .children('Plain hover blinks at every gap'),
      ),
      h.div.class('flex min-w-0 flex-col items-center gap-3').children(
        group(h, appearance, 'Fluid hover', 'y')
          .attr('data-hover-fluid', '')
          .class(
            'flex w-full flex-col gap-1 border border-border/60 p-2',
            shape(appearance).container,
          )
          .children(
            plane(h, appearance),
            rows.map((label, index) => row(h, appearance, label, index)),
            scriptedCursor(h),
          ),
        h.span
          .class('text-site-caption text-muted-foreground')
          .children('Fluid hover glides, one pass, one target'),
      ),
    )
}

const costRows = Array.from(
  { length: 200 },
  (_, index) => `Message ${String(index + 1).padStart(3, '0')}`,
)

function cost(h: Html.H<typeof Message.Type>, appearance: typeof Appearance.Type) {
  const stats = [
    ['moves', '0', 'counts as you hover'],
    ['pick per move', '0.000 ms', '0.00% of a 16.7 ms frame'],
    ['longest frame', '0.0 ms', 'includes layout and paint'],
    ['layout writes', '0', 'changes to highlight bounds after first placement'],
  ]
  return h.div
    .class('flex w-full max-w-md flex-col items-center gap-4')
    .onMount(MeasureHoverList({}))
    .children(
      group(h, appearance, '200-row hover measurement', 'y', true)
        .attr('data-hover-cost-list', '')
        .class(
          'flex max-h-64 w-full scroll-py-1 flex-col gap-0.5 overflow-y-auto border border-border/60 p-2',
          shape(appearance).container,
        )
        .children(
          plane(h, appearance),
          costRows.map((label, index) => row(h, appearance, label, index).class('shrink-0')),
        ),
      h.div.class('grid w-full grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4').children(
        stats.map(([label, initial, hint], index) =>
          h.div.class('flex flex-col items-center gap-0.5 text-center').children(
            h.output
              .attrs({ 'aria-label': label, 'data-hover-metric': '' })
              .class('font-mono text-site-body tabular-nums text-foreground')
              .children(initial),
            h.span.class('text-site-caption text-muted-foreground').children(label),
            h.span
              .attr('data-hover-budget', index === 1 ? '' : undefined)
              .class('text-[11px] leading-3.5 text-muted-foreground')
              .children(hint),
          ),
        ),
      ),
    )
}

function math(
  h: Html.H<typeof Message.Type>,
  appearance: typeof Appearance.Type,
  showMath: boolean,
) {
  return h.div.class('flex w-full max-w-sm flex-col items-center gap-4').children(
    group(h, appearance, 'Nearest dot list', 'y')
      .attr('data-nearest-list', '')
      .class(
        'flex w-full flex-col gap-1 border border-border/60 px-2 py-6',
        shape(appearance).container,
      )
      .children(
        plane(h, appearance),
        rows.map((label, index) => row(h, appearance, label, index)),
        h.div
          .attrs({ 'aria-hidden': 'true', 'data-math-overlay': '' })
          .class('group/math pointer-events-none absolute inset-0 z-20', !showMath && 'hidden')
          .onMount(ObserveMath({}))
          .children(
            h.svg.class('h-full w-full overflow-visible').children(
              rows
                .slice(1)
                .map((label) =>
                  h.line
                    .key(label)
                    .attrs({ 'data-hover-boundary': '', x1: '8', 'stroke-dasharray': '4 3' })
                    .class('stroke-foreground/20'),
                ),
              h.line
                .attrs({ 'data-hover-cursor': '', x1: '8' })
                .class(
                  'invisible stroke-[color:var(--focus-ring,#6B97FF)] opacity-70 group-data-[tracing]/math:visible',
                ),
              rows.map((label) =>
                h.circle
                  .key(label)
                  .attrs({ 'data-hover-dot': '', r: '4' })
                  .class('fill-foreground/25 data-[winner]:fill-[color:var(--focus-ring,#6B97FF)]'),
              ),
              h.line
                .attr('data-hover-connector', '')
                .class(
                  'invisible stroke-[color:var(--focus-ring,#6B97FF)] group-data-[tracing]/math:visible',
                ),
              h.svgText
                .attrs({
                  'data-hover-distance': '',
                  'text-anchor': 'end',
                  'dominant-baseline': 'middle',
                })
                .class(
                  'invisible fill-foreground font-mono text-[11px] group-data-[tracing]/math:visible',
                ),
            ),
          ),
      ),
    Switch(h, {
      key: 'show-math',
      props: {
        id: 'hover-show-math',
        label: 'Show the math',
        checked: showMath,
        shape: appearance.shape,
        size: appearance.size,
      },
      onEmit: { ChangeRequested: ({ checked }) => Message.ShowMath({ checked }) },
    }),
  )
}

function axes(
  h: Html.H<typeof Message.Type>,
  appearance: typeof Appearance.Type,
  selected: string,
) {
  const note = (axis: FluidHoverAxis, hint: string) =>
    h.p
      .class('flex items-baseline gap-2 text-site-caption')
      .children(
        h.code.class('font-mono font-semibold text-foreground').children(`axis="${axis}"`),
        h.span.class('text-muted-foreground').children(hint),
      )
  const presentation = { shape: appearance.shape, size: appearance.size }
  return h.div.class('flex w-full max-w-md flex-col gap-8').children(
    h.div.class('flex flex-col gap-3').children(
      note('x', 'strips: tabs'),
      Tabs(h, {
        ...presentation,
        key: 'folders',
        value: selected,
        ariaLabel: 'Folders',
        items: folderTabs.map((label) => ({ label, value: label })),
        onSelected: (item) => Message.Selected({ item }),
      }),
    ),
    h.div.class('flex flex-col gap-3').children(
      note('y', 'lists: menus, tables, radios'),
      DropdownInline(h, {
        ...presentation,
        key: 'axis-menu',
        ariaLabel: 'Folders',
        className: 'w-56',
        fluidHover: true,
        sections: [{ items: rows.map((label) => ({ label, value: label })) }],
        onPicked: () => undefined,
      }),
    ),
    h.div.class('flex flex-col gap-3').children(
      note('xy', 'grids: card groups'),
      CardGroup(h, {
        ...presentation,
        columns: 2,
        border: 'outlined',
        separated: true,
        count: cards.length,
        children: (group) =>
          cards.map(([title, description], index) =>
            Card(h, {
              index,
              group,
              label: title,
              onPress: Message.CardPressed(),
              children: (context) => [
                CardHeader(h, {
                  ...context,
                  children: [
                    CardTitle(h, { ...context, children: [title] }),
                    CardDescription(h, { ...context, children: [description] }),
                  ],
                }),
              ],
            }),
          ),
      }),
    ),
  )
}

const code: Record<typeof Variant.Type, string> = {
  comparison:
    "import { ObserveFluidHover } from '@effect-ui-visuals/fluid/accordion'\n\n// Mark the root, the shared plane, and its indexed items.\nh.div.attr('data-fluid-hover-root', '')\n  .onMount(ObserveFluidHover({ reducedMotion: 'user', nearest: 'y' }))\n  .children(plane, rows)",
  math: '// The pointer and item rectangles share viewport coordinates.\n// A containing row wins. Otherwise use the nearest center on the y-axis.\nconst center = row.top + row.height / 2\nconst distance = Math.abs(pointer.clientY - center)',
  axes: "Tabs(h, { key: 'folders', value, items, onSelected })\nDropdownInline(h, { key: 'menu', ariaLabel: 'Folders', sections, onPicked, fluidHover: true })\nCardGroup(h, { columns: 2, border: 'outlined', separated: true, count, children })",
  split:
    'SidebarSection(h, { key: "workspace", label: "Workspace", children: [SidebarMenu(h, { children: [chatBranch, agents, knowledge, runs] })] })\nSidebarSection(h, { key: "account", label: "Account", children: [SidebarMenu(h, { children: [profile, logout] })] })',
  cost: 'ObserveFluidHover({ reducedMotion: "user", nearest: "y", measure: true })\n\n// fluid-hover-pick carries milliseconds spent picking the row.\n// Cached row rectangles are refreshed when their geometry changes.',
}

export const FluidHoverSpecimen = Html.component({
  name: 'Showcase.FluidHoverSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Variant, label: Schema.String }),
  model: Schema.Struct({
    tab: Tab,
    showMath: Schema.Boolean,
    selected: Schema.String,
    paused: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ tab: 'Preview', showMath: true, selected: 'Library', paused: false }),
  update: {
    Switched: ($, { tab }) => $.evolve({ tab }),
    ShowMath: ($, { checked }) => $.evolve({ showMath: checked }),
    Selected: ($, { item }) => $.evolve({ selected: item }),
    CardPressed: ($) => $.model,
    Paused: ($) => $.evolve({ paused: !$.model.paused }),
  },
  view: (h, model) => {
    const { appearance, variant, label } = h.props
    const content =
      variant === 'comparison'
        ? comparison(h, appearance, model.paused)
        : variant === 'math'
          ? math(h, appearance, model.showMath)
          : variant === 'axes'
            ? axes(h, appearance, model.selected)
            : variant === 'split'
              ? FluidHoverLists(h, { key: 'split', props: { appearance } })
              : cost(h, appearance)
    return h.div
      .attr('data-hover-specimen', variant)
      .class('not-typeset relative min-w-0 border border-border/60')
      .children(
        variant === 'comparison' &&
          model.tab === 'Preview' &&
          h.button
            .attrs({
              type: 'button',
              'aria-label': model.paused ? 'Play hover comparison' : 'Pause hover comparison',
            })
            .class(
              'absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-sm hover:bg-hover focus-visible:outline-2',
            )
            .on('click', Message.Paused())
            .children(
              h.svg
                .attrs({ width: '16', height: '16', viewBox: '0 0 16 16', 'aria-hidden': 'true' })
                .children(
                  h.path
                    .attr('d', model.paused ? 'M5 3l8 5-8 5z' : 'M4 3h3v10H4zM9 3h3v10H9z')
                    .class('fill-current'),
                ),
            ),
        Tabs<typeof Message.Type, InputCopyWrite | Scope.Scope>(h, {
          key: 'preview',
          ariaLabel: `${label} preview mode`,
          value: model.tab,
          shape: appearance.shape,
          size: appearance.size,
          className: 'mx-0 my-0 border-b border-border/60 px-3 py-3',
          onSelected: (value) => Message.Switched({ tab: value === 'Code' ? 'Code' : 'Preview' }),
          items: [
            {
              value: 'Preview',
              label: 'Preview',
              panel: h.div
                .class(
                  'flex min-w-0 justify-center',
                  variant !== 'split' && 'px-4 py-8 sm:px-8 sm:py-12',
                )
                .children(content),
            },
            {
              value: 'Code',
              label: 'Code',
              panel: CodeBlock(h, {
                id: `fluid-hover-${variant}-code`,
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
