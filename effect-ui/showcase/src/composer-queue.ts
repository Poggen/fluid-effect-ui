/* @license Showcase composition adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import type { Html } from 'effect/ui/html'
import { Component, Mount } from 'effect/ui'
import type { MessageFile, QueuedMessage } from '@effect-ui-visuals/fluid/input-message'
import { Effect, Queue, Schema, Stream } from 'effect'
import { nestedRadius, shapeMap } from '../../fluid/lib/shape'
import type { Appearance } from './preferences'
import portrait from './assets/micka.png'
import receiptPreview from './assets/input-message-receipt-preview.png?no-inline'

export const sampleFiles: readonly MessageFile[] = [
  {
    id: 'portrait',
    name: 'micka.png',
    type: 'image/png',
    size: 0,
    lastModified: 0,
    previewUrl: portrait,
  },
  {
    id: 'receipt',
    name: 'Receipt-2581-4039-8265.pdf',
    type: 'application/pdf',
    size: 0,
    lastModified: 0,
    previewUrl: receiptPreview,
  },
]
export const seedQueue: readonly QueuedMessage[] = [
  { id: 'mockups', text: 'Match these mockups', files: sampleFiles },
  { id: 'spacing', text: 'Tighten the spacing', files: [] },
  {
    id: 'colors',
    text: 'Audit the color contrast across the dashboard and suggest accessible token values',
    files: [],
  },
]

const peekDistance = 12
const maximumPeeks = 2

export const FocusQueuedDraft = Mount.make(
  'Showcase.QueueEditedFocus',
  { args: { revision: Schema.Natural } },
  (node: HTMLElement, _initial, changes) =>
    Stream.runForEach(changes, () =>
      Effect.sync(() => {
        const draft = node.querySelector<HTMLTextAreaElement>('#composer-queued textarea')
        draft?.focus({ preventScroll: true })
        draft?.setSelectionRange(draft.value.length, draft.value.length)
      }),
    ).pipe(Effect.as(Component.noop)),
)

const ObserveQueueHover = Mount.makeStream(
  'Showcase.ComposerQueueHover',
  { args: {} },
  (node: HTMLElement) =>
    Stream.callback<boolean>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const entered = (event: PointerEvent) => {
            if (event.pointerType === 'mouse') Queue.offerUnsafe(queue, true)
          }
          const left = (event: PointerEvent) => {
            if (event.pointerType === 'mouse') Queue.offerUnsafe(queue, false)
          }
          node.addEventListener('pointerenter', entered)
          node.addEventListener('pointerleave', left)
          return () => {
            node.removeEventListener('pointerenter', entered)
            node.removeEventListener('pointerleave', left)
          }
        }),
        (dispose) => Effect.sync(dispose),
      ),
    ),
)

export const queueCardHeight = (compact: boolean) => (compact ? 38 : 44)
export const collapsedQueueHeight = (count: number, compact: boolean) =>
  count > 0 ? queueCardHeight(compact) + Math.min(count - 1, maximumPeeks) * peekDistance : 0

const paths = {
  edit: 'm16 3 5 5-13 13H3v-5ZM14 5l5 5',
  remove: 'm6 6 12 12M6 18 18 6',
  older: 'm6 9 6 6 6-6',
  next: 'm6 15 6-6 6 6',
  queue: 'M5 4v7a4 4 0 0 0 4 4h10m-5-5 5 5-5 5',
} as const

export function floatingComposerQueue<Msg>(
  h: Html.H<Msg>,
  props: {
    readonly id: string
    readonly items: readonly QueuedMessage[]
    readonly appearance: typeof Appearance.Type
    readonly expanded: boolean
    readonly onToggle: NoInfer<Msg>
    readonly onHover: (hovered: boolean) => NoInfer<Msg>
    readonly onEdit: (id: string) => NoInfer<Msg>
    readonly onRemove: (id: string) => NoInfer<Msg>
    readonly onMove: (id: string, direction: -1 | 1) => NoInfer<Msg>
  },
) {
  if (props.items.length === 0) return null
  const compact = props.appearance.size === 'compact'
  const shape = shapeMap[props.appearance.shape]
  const cardHeight = queueCardHeight(compact)
  const attachmentSize = compact ? 24 : 28
  const cardClass =
    'bg-[color-mix(in_oklab,var(--accent),var(--background)_68%)] shadow-surface-3 ' + shape.bg
  const actionClass =
    'flex size-8 shrink-0 cursor-pointer items-center justify-center text-muted-foreground outline-none hover:bg-hover hover:text-foreground focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] disabled:opacity-30 ' +
    shape.button
  const icon = (type: keyof typeof paths) =>
    h.svg
      .attrs({
        width: '14',
        height: '14',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.75',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
      })
      .children(h.path.attr('d', paths[type]))

  return h.div
    .class('absolute inset-x-0 bottom-0 z-10')
    .attr('data-floating-queue', '')
    .onMount(ObserveQueueHover({}).pipe(Mount.map(props.onHover)))
    .children(
      !props.expanded &&
        Array.from({ length: Math.min(props.items.length - 1, maximumPeeks) }, (_, index) => {
          const peek = index + 1
          return h.div
            .key(String(peek))
            .attr('aria-hidden', 'true')
            .class('pointer-events-none absolute inset-x-10 bottom-0 origin-bottom ' + cardClass)
            .style({
              height: cardHeight + 'px',
              transform: `translateY(-${peek * peekDistance}px) scale(${1 - peek * 0.05})`,
              zIndex: String(-peek),
            })
        }),
      h.button
        .attrs({
          type: 'button',
          'aria-controls': props.id,
          'aria-expanded': props.expanded ? 'true' : 'false',
          'aria-label': props.expanded ? 'Collapse queued messages' : 'Expand queued messages',
        })
        .class(
          'absolute bottom-0 left-0 flex w-10 cursor-pointer items-center justify-end gap-1 pr-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] ' +
            shape.button,
        )
        .style({ height: cardHeight + 'px' })
        .on('click', props.onToggle)
        .children(
          props.items.length > maximumPeeks + 1 &&
            h.span.class('text-xs tabular-nums').children(String(props.items.length)),
          icon(props.expanded ? 'older' : 'queue'),
        ),
      h.ol
        .id(props.id)
        .attr('aria-label', 'Queued messages')
        .class(
          'relative mx-10 my-0 flex max-h-56 min-w-0 list-none flex-col-reverse gap-2 overflow-y-auto p-0 scrollbar-hide',
        )
        .children(
          props.items.map((item, index) => {
            const label =
              item.text || `${item.files.length} attachment${item.files.length === 1 ? '' : 's'}`
            return h.li
              .key(item.id)
              .attrs({
                'data-queued-id': item.id,
                hidden: !props.expanded && index > 0 ? '' : undefined,
              })
              .class(
                'group/card relative flex shrink-0 select-none items-center pr-1.5 text-muted-foreground [&[hidden]]:hidden ' +
                  (compact
                    ? 'gap-1.5 text-site-body '
                    : 'gap-2 text-[length:var(--fs-subtitle,14px)] ') +
                  (item.files.length > 0 ? 'pl-2 ' : 'pl-3.5 ') +
                  cardClass,
              )
              .style({ height: cardHeight + 'px' })
              .children(
                item.files.length > 0 &&
                  h.span.class('flex shrink-0 items-center gap-1').children(
                    item.files.slice(0, 3).map((file) =>
                      file.previewUrl === undefined
                        ? h.span
                            .key(file.id)
                            .class(
                              'flex shrink-0 items-center justify-center bg-background/40 text-[10px]',
                            )
                            .style({ width: attachmentSize + 'px', height: attachmentSize + 'px' })
                            .children(file.name.split('.').at(-1)?.toUpperCase() ?? 'FILE')
                        : h.img
                            .key(file.id)
                            .attrs({ src: file.previewUrl, alt: file.name })
                            .class('shrink-0 object-cover object-top')
                            .style({
                              width: attachmentSize + 'px',
                              height: attachmentSize + 'px',
                              borderRadius: nestedRadius(shape.bgRadius, compact ? 7 : 8) + 'px',
                            }),
                    ),
                  ),
                h.span.class('min-w-0 flex-1 truncate').children(label),
                h.div
                  .class(
                    'flex shrink-0 items-center pointer-fine:opacity-0 group-hover/card:opacity-100 focus-within:opacity-100',
                  )
                  .children(
                    props.expanded &&
                      h.button
                        .attrs({ type: 'button', 'aria-label': 'Move queued message up: ' + label })
                        .class(actionClass)
                        .disabled(index === 0)
                        .on('click', props.onMove(item.id, -1))
                        .children(icon('older')),
                    props.expanded &&
                      h.button
                        .attrs({
                          type: 'button',
                          'aria-label': 'Move queued message down: ' + label,
                        })
                        .class(actionClass)
                        .disabled(index === props.items.length - 1)
                        .on('click', props.onMove(item.id, 1))
                        .children(icon('next')),
                    h.button
                      .attrs({ type: 'button', 'aria-label': 'Edit queued message: ' + label })
                      .class(actionClass)
                      .on('click', props.onEdit(item.id))
                      .children(icon('edit')),
                    h.button
                      .attrs({ type: 'button', 'aria-label': 'Remove queued message: ' + label })
                      .class(actionClass)
                      .on('click', props.onRemove(item.id))
                      .children(icon('remove')),
                  ),
              )
          }),
        ),
    )
}
