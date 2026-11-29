/* @license Ramka Shared Lightbox example, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { triggerFocusClass } from './chrome-classes.js'
import { GroupedGallery, groupAvatar, groupedTrigger } from './grouped-gallery.js'
import {
  conversation,
  conversationPhotoCount,
  participantById,
  participants,
} from './shared-lightbox-data.js'
import { visibleRows } from './shared-lightbox-window.js'
import type { ChatImage, ChatMessage } from './shared-lightbox-data.js'

const viewport = Schema.Struct({
  width: Schema.Natural,
  height: Schema.Natural,
  offset: Schema.Number,
})
const Message = UiSchema.TaggedEnum({ Measured: { viewport } })

const ObserveViewport = Mount.makeStream(
  'Ramka/Examples/ChatViewport',
  { args: {} },
  (node: HTMLElement) =>
    Stream.callback<ReturnType<typeof Message.Measured>>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const window = node.ownerDocument.defaultView
          if (!window) return () => {}
          let frame = 0
          const measure = () => {
            if (frame !== 0) return
            frame = window.requestAnimationFrame(() => {
              frame = 0
              Queue.offerUnsafe(
                queue,
                Message.Measured({
                  viewport: {
                    width: node.clientWidth,
                    height: node.clientHeight,
                    offset: node.scrollTop,
                  },
                }),
              )
            })
          }
          const resize = new window.ResizeObserver(measure)
          resize.observe(node)
          node.addEventListener('scroll', measure, { passive: true })
          measure()
          return () => {
            resize.disconnect()
            node.removeEventListener('scroll', measure)
            window.cancelAnimationFrame(frame)
          }
        }),
        (release) => Effect.sync(release),
      ),
    ),
)

const visibleTiles = 4
const tileCorners = ['rounded-tl-2xl', 'rounded-tr-2xl', 'rounded-bl-2xl', 'rounded-br-2xl']
const tallTileCorners = ['rounded-l-2xl', 'rounded-tr-2xl', 'rounded-br-2xl']

function photoTrigger<Msg>(
  h: Html.H<Msg>,
  image: ChatImage,
  overflow: readonly ChatImage[],
  className: string,
  imageClassName: string,
  sizes: string,
) {
  return h.button
    .key(image.id)
    .attrs({
      ...groupedTrigger(
        'chat',
        image.id,
        image.indexInMessage,
        overflow.map(({ id }) => id),
      ),
      'aria-label': `Open ${image.alt}${overflow.length === 0 ? '' : `, ${overflow.length} more`}`,
    })
    .class(
      'scroll-mt-4 scroll-mb-12 cursor-pointer overflow-hidden border-none bg-neutral-200 p-0 ramka-dark:bg-neutral-800',
      triggerFocusClass,
      className,
    )
    .children(
      h.img
        .attrs({
          src: image.media.thumb,
          srcset: image.media.thumbSrcset,
          sizes,
          height: String(image.media.height),
          width: String(image.media.width),
          alt: '',
          loading: 'eager',
          draggable: 'false',
          'data-ramka-morph': '',
        })
        .class(imageClassName),
      overflow.length > 0
        ? h.span
            .class(
              'pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 text-2xl font-semibold text-white',
            )
            .children(`+${overflow.length}`)
        : null,
    )
}

function photoGrid<Msg>(h: Html.H<Msg>, images: readonly ChatImage[]) {
  const first = images[0]
  if (!first) return null
  if (images.length === 1)
    return photoTrigger(
      h,
      first,
      [],
      'block w-[240px] max-w-full rounded-2xl',
      'block h-auto w-full',
      '240px',
    )
  const pair = images.length === 2
  const corners = pair
    ? ['rounded-l-2xl', 'rounded-r-2xl']
    : images.length === 3
      ? tallTileCorners
      : tileCorners
  return h.div
    .class(
      'grid w-[260px] max-w-full grid-cols-2 gap-0.5 rounded-2xl',
      pair ? 'h-[150px] grid-rows-1' : 'h-[240px] grid-rows-2',
    )
    .children(
      images.slice(0, visibleTiles).map((image, index) => {
        const tall = images.length === 3 && index === 0
        const overflow = index === visibleTiles - 1 ? images.slice(visibleTiles) : []
        return photoTrigger(
          h,
          image,
          overflow,
          `relative block size-full ${corners[index] ?? ''}${tall ? ' row-span-2' : ''}`,
          'block size-full object-cover',
          tall ? '260px' : '130px',
        )
      }),
    )
}

function chatRow<Msg>(
  h: Html.H<Msg>,
  message: ChatMessage,
  index: number,
  offset: number,
  height: number,
) {
  const sender = participantById.get(message.author)
  const body = h.div.class('flex min-w-0 flex-col', sender ? 'items-start' : 'items-end').children(
    photoGrid(h, message.images),
    message.text
      ? h.div.class('flex h-11 max-w-[75%] items-center').children(
          h.div
            .class(
              'line-clamp-2 max-w-full rounded-[18px] px-3.5 py-1.5 text-sm leading-snug',
              sender
                ? 'rounded-bl-[4px] bg-neutral-200 text-neutral-900 ramka-dark:bg-neutral-800 ramka-dark:text-neutral-100'
                : 'rounded-br-[4px] bg-blue-500 text-white',
            )
            .attr('title', message.time)
            .children(message.text),
        )
      : null,
  )
  return h.div
    .key(message.id)
    .attrs({
      role: 'listitem',
      'aria-posinset': String(index + 1),
      'aria-setsize': String(conversation.length),
      'data-ramka-chat-row': message.id,
    })
    .style({ top: `${offset}px`, height: `${height}px` })
    .class('absolute inset-x-0 py-1')
    .children(
      sender
        ? h.div
            .class('flex items-end gap-2')
            .children(
              groupAvatar(h, sender, 'small'),
              h.div
                .class('min-w-0 flex-1')
                .children(
                  h.div
                    .class(
                      message.startsRun
                        ? 'h-[18px] px-3 text-[11px] text-neutral-500 ramka-dark:text-neutral-400'
                        : 'sr-only',
                    )
                    .children(sender.name),
                  body,
                ),
            )
        : body,
    )
}

const MessageList = Html.component({
  name: 'RamkaVirtualizedMessageList',
  model: viewport,
  message: Message,
  restore: false,
}).make({
  init: () => ({ width: 574, height: 650, offset: 0 }),
  update: {
    Measured: ($, { viewport }) =>
      viewport.width > 0 &&
      viewport.height > 0 &&
      (viewport.width !== $.model.width ||
        viewport.height !== $.model.height ||
        viewport.offset !== $.model.offset)
        ? $.set(viewport)
        : $.model,
  },
  view: (h, model) => {
    const { first, last, total, starts } = visibleRows(model.width, model.height, model.offset)
    return h.div.class('relative min-h-0 flex-1').children(
      h.div
        .attrs({
          role: 'region',
          'aria-label': 'Messages',
          tabindex: '0',
          'data-ramka-chat-viewport': '',
        })
        .class(
          'flex h-full flex-col-reverse overflow-y-auto overscroll-contain px-3 [overflow-anchor:none]',
        )
        .onMount(ObserveViewport({}))
        .children(
          h.div
            .attr('role', 'list')
            .style({ height: `${total}px` })
            .class('relative w-full shrink-0')
            .children(
              conversation.slice(first, last).map((message, relativeIndex) => {
                const index = first + relativeIndex
                const top = starts[index] ?? 0
                return chatRow(h, message, index, top, (starts[index + 1] ?? top) - top)
              }),
            ),
        ),
      h.div
        .class('pointer-events-none absolute inset-x-0 bottom-2 flex justify-center')
        .children(
          h.span
            .class(
              'rounded-full bg-neutral-900/70 px-2.5 py-1 font-mono text-[10px] text-white tabular-nums ramka-dark:bg-white/15',
            )
            .children(`${last - first} of ${conversation.length} rows mounted`),
        ),
    )
  },
})

export const SharedLightbox = Html.component({
  name: 'RamkaSharedLightbox',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.section
      .id('ramka-shared-lightbox-heading')
      .attr('aria-label', 'Shared lightbox')
      .children(
        h.h3.class('mb-3 text-2xl font-semibold tracking-tight').children('Shared lightbox'),
        h.p
          .class(
            'mb-6 max-w-3xl text-[13px] leading-6 text-neutral-500 ramka-dark:text-neutral-400',
          )
          .children(
            'A group chat with a thousand messages and one lightbox. Each thumbnail opens its message’s photo gallery. The feed only mounts nearby rows, and the viewer brings a scrolled-away thumbnail back before it closes.',
          ),
        GroupedGallery(h, {
          key: 'chat-viewer',
          props: { gallery: 'chat', items: [] },
          slots: {
            feed: h.div
              .class(
                'mx-auto flex h-[80vh] max-w-xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white ramka-dark:border-neutral-800 ramka-dark:bg-neutral-950',
              )
              .children(
                h.header
                  .class(
                    'flex items-center gap-3 border-b border-neutral-200 px-4 py-3 ramka-dark:border-neutral-800',
                  )
                  .children(
                    h.div
                      .attr('aria-hidden', 'true')
                      .class('flex -space-x-1')
                      .children(
                        participants.map((person) =>
                          groupAvatar(h, person, 'small').key(person.id),
                        ),
                      ),
                    h.div
                      .class('min-w-0')
                      .children(
                        h.div
                          .class(
                            'truncate text-sm font-semibold text-neutral-900 ramka-dark:text-neutral-50',
                          )
                          .children('Lisbon trip'),
                        h.div
                          .class('text-[11px] text-neutral-500 ramka-dark:text-neutral-400')
                          .children(
                            `${participants.length + 1} people · ${conversation.length.toLocaleString('en-US')} messages · ${conversationPhotoCount.toLocaleString('en-US')} photos`,
                          ),
                      ),
                  ),
                MessageList(h, { key: 'messages' }),
              ),
          },
        }),
      ),
})
