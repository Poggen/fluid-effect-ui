/* @license Layout adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  BreadcrumbButton,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbMeasurement,
  BreadcrumbPage,
} from '@effect-ui-visuals/fluid/breadcrumb'
import { Dropdown } from '@effect-ui-visuals/fluid/dropdown'
import { Effect, Queue, Schema, Stream } from 'effect'
import { ObserveBreadcrumb } from '../../fluid/breadcrumb-observer'
import { Appearance } from './preferences'

const Kind = Schema.Literals(['gallery', 'overflow', 'collapsed', 'dropdown', 'click'])
export const isBreadcrumbMenuDemo = Schema.is(Kind)
const projects = ['Home', 'Projects', 'Website', 'Design']
const drafts = ['Drafts', 'Published', 'Archive']
const docsSections = ['Components', 'Systems', 'Blocks']
const hiddenDocs = ['Documentation', 'Building blocks', 'Navigation']
const examples = {
  gallery: { steps: projects, sections: drafts, current: 'Roadmap.md', measure: true },
  overflow: { steps: [...projects, 'Drafts'], sections: [], current: 'Roadmap.md', measure: true },
  collapsed: { steps: ['Home', 'Components'], sections: [], current: 'Breadcrumb', measure: false },
  dropdown: { steps: ['Home'], sections: docsSections, current: 'Breadcrumb', measure: false },
  click: { steps: ['Home'], sections: docsSections, current: 'Breadcrumb', measure: false },
}
const minWidth = 200
const maxWidth = 560
const clampWidth = (width: number) => Math.max(minWidth, Math.min(maxWidth, width))

const ObserveTrailResize = Mount.makeStream(
  'Showcase/Breadcrumb/Resize',
  { args: {} },
  (handle: HTMLElement) =>
    Stream.callback<number>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          let drag: { pointer: number; x: number; width: number } | undefined
          const width = () => (handle.ariaValueNow === null ? 340 : Number(handle.ariaValueNow))
          const start = (event: PointerEvent) => {
            if (event.button !== 0 || drag !== undefined) return
            handle.setPointerCapture(event.pointerId)
            drag = { pointer: event.pointerId, x: event.clientX, width: width() }
          }
          const end = (event: PointerEvent) => {
            if (event.pointerId === drag?.pointer) drag = undefined
          }
          const move = (event: PointerEvent) => {
            if (drag?.pointer !== event.pointerId) return
            Queue.offerUnsafe(queue, clampWidth(drag.width + (event.clientX - drag.x) * 2))
          }
          const keydown = (event: KeyboardEvent) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
            event.preventDefault()
            Queue.offerUnsafe(queue, clampWidth(width() + (event.key === 'ArrowLeft' ? -20 : 20)))
          }
          handle.addEventListener('pointerdown', start)
          handle.addEventListener('pointermove', move)
          handle.addEventListener('lostpointercapture', end)
          handle.addEventListener('keydown', keydown)
          return () => {
            handle.removeEventListener('pointerdown', start)
            handle.removeEventListener('pointermove', move)
            handle.removeEventListener('lostpointercapture', end)
            handle.removeEventListener('keydown', keydown)
            if (drag && handle.hasPointerCapture(drag.pointer))
              handle.releasePointerCapture(drag.pointer)
          }
        }),
        (release) => Effect.sync(release),
      ),
    ),
)
const Menu = Schema.Literals(['hidden', 'sections'])
const Message = UiSchema.TaggedEnum({
  Measured: { hiddenCount: Schema.Number, truncated: Schema.Array(Schema.String) },
  Opened: { menu: Menu, open: Schema.Boolean },
  Picked: { value: Schema.String },
  Resized: { width: Schema.Number },
})

export const BreadcrumbMenuDemo = Html.component({
  name: 'Showcase.BreadcrumbMenuDemo',
  props: Schema.Struct({ appearance: Appearance, kind: Kind }),
  model: Schema.Struct({
    hiddenCount: Schema.Number,
    width: Schema.Number,
    section: Schema.String,
    open: Schema.NullOr(Menu),
  }),
  message: Message,
}).make({
  init: ({ props: { kind } }) => ({
    hiddenCount: 0,
    width: 340,
    section: examples[kind].sections[0] ?? '',
    open: null,
  }),
  update: {
    Measured: ($, { hiddenCount }) => $.evolve({ hiddenCount }),
    Opened: ($, { menu, open }) =>
      $.evolve({ open: open ? menu : $.model.open === menu ? null : $.model.open }),
    Picked: ($, { value }) => $.evolve({ section: value, open: null }),
    Resized: ($, { width }) => $.evolve({ width }),
  },
  view: (h, { hiddenCount, open, section, width }) => {
    const { appearance, kind } = h.props
    const { steps, sections, current, measure } = examples[kind]
    const count = steps.length + (sections.length ? 2 : 1)
    const hidden =
      kind === 'collapsed' || kind === 'click' ? hiddenDocs : steps.slice(1, hiddenCount + 1)
    const ellipsisLabel = `Show ${hidden.length} hidden ${hidden.length === 1 ? 'step' : 'steps'}`
    const menu = (key: typeof Menu.Type, label: string, labels: ReadonlyArray<string>) =>
      Dropdown(h, {
        ...appearance,
        key,
        ariaLabel: label,
        trigger: label,
        contentClassName: 'w-max min-w-[max(8rem,var(--anchor-width,0px))]',
        renderTrigger: (parts) =>
          parts.trigger({
            element: BreadcrumbButton(h, {
              ...appearance,
              id: `breadcrumb-${kind}-${key}`,
              label,
              open: open === key,
              ...(key === 'hidden' ? { children: [BreadcrumbEllipsis(h)] } : {}),
            }),
          }),
        props: {
          open: open === key,
          openOnHover: kind !== 'click',
          modal: false,
          sideOffset: 4,
          items: labels.map((value) => ({
            value,
            label: value,
            ...(key === 'sections' ? { checked: value === section } : {}),
          })),
        },
        onEmit: {
          RequestedOpen: () => Message.Opened({ menu: key, open: true }),
          RequestedClose: () => Message.Opened({ menu: key, open: false }),
          Picked: ({ value }) =>
            key === 'sections'
              ? Message.Picked({ value })
              : Message.Opened({ menu: key, open: false }),
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined,
        },
      })
    const nav = h.nav
      .attrs({
        'aria-label': kind === 'gallery' ? 'Gallery component path' : `${kind} project path`,
        'data-slot': 'breadcrumb',
      })
      .class('relative min-w-0 w-full')
    const trail = (
      measure
        ? nav.onMount(ObserveBreadcrumb({ count, expanded: false, collapse: 'overflow' }))
        : nav
    ).children(
      measure &&
        h.div
          .attrs({ 'aria-hidden': 'true', inert: '' })
          .class('pointer-events-none invisible absolute inset-0 overflow-hidden')
          .children(
            BreadcrumbList(h, {
              ...appearance,
              className: 'w-max max-w-none',
              children: [
                ...[...steps, ...(sections.length ? [section] : []), current].map((label) =>
                  BreadcrumbItem(h, {
                    children: [
                      BreadcrumbMeasurement(h, {
                        ...appearance,
                        id: '',
                        label,
                        current: label === current,
                      }).attr('data-breadcrumb-measure-item', ''),
                    ],
                  }),
                ),
                BreadcrumbItem(h, {
                  children: [
                    BreadcrumbMeasurement(h, {
                      ...appearance,
                      id: '',
                      label: '',
                      children: [BreadcrumbEllipsis(h)],
                    }).attr('data-breadcrumb-measure-ellipsis', ''),
                  ],
                }),
              ],
            }).attr('data-breadcrumb-measure', ''),
          ),
      BreadcrumbList(h, {
        ...appearance,
        className: kind === 'gallery' ? 'justify-center' : '',
        children: [
          ...steps.flatMap((label, index) => {
            if (index > 0 && index <= hiddenCount) return []
            const item = BreadcrumbItem(h, {
              children: [
                BreadcrumbLink(h, {
                  ...appearance,
                  id: `breadcrumb-${kind}-${index}`,
                  label,
                  href: '#',
                }).on('click', () => undefined, { preventDefault: true }),
              ],
            })
            return index === 0 && hidden.length > 0
              ? [item, BreadcrumbItem(h, { children: [menu('hidden', ellipsisLabel, hidden)] })]
              : [item]
          }),
          sections.length > 0 &&
            BreadcrumbItem(h, { children: [menu('sections', section, sections)] }),
          BreadcrumbItem(h, {
            children: [
              BreadcrumbPage(h, {
                ...appearance,
                id: `breadcrumb-${kind}-current`,
                label: current,
              }),
            ],
          }),
        ],
      }),
    )
    return kind === 'overflow'
      ? h.div.class('flex w-full flex-col items-center gap-2').children(
          h.div
            .class('relative max-w-full rounded-lg border border-dashed border-border px-2 py-1')
            .style({ width: `${width}px` })
            .children(
              trail,
              h.div
                .attrs({
                  role: 'separator',
                  'aria-orientation': 'vertical',
                  'aria-label': 'Resize',
                  'aria-valuemin': String(minWidth),
                  'aria-valuemax': String(maxWidth),
                  'aria-valuenow': String(width),
                  tabindex: '0',
                })
                .class(
                  'absolute top-1/2 -right-1.5 flex h-8 w-3 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-full bg-background outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                )
                .onMount(
                  ObserveTrailResize({}).pipe(Mount.map((width) => Message.Resized({ width }))),
                )
                .children(h.span.class('h-5 w-1 rounded-full bg-muted-foreground')),
            ),
          h.p.class('text-[12px] text-muted-foreground').children('Drag the edge to resize'),
        )
      : trail
  },
})
