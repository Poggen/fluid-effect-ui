/* @license Ramka example gallery chrome, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Effect, Schema } from 'effect'
import { Lightbox, LightboxEvent, LightboxItem, environmentLayer } from '../src/gallery/index.js'
import { lightboxChromeButton } from './chrome-classes.js'
import { photoViewer } from './photo-viewer.js'
import { findPhoto } from './shareable-albums-data.js'
import { chatGalleryForPhoto } from './shared-lightbox-data.js'
import { revealChatTrigger } from './shared-lightbox-window.js'

const albumsId = 'ramka-shareable-albums'
const chatId = 'ramka-shared-lightbox'

export function groupedTrigger(
  gallery: 'albums' | 'chat',
  id: string,
  index: number,
  overflowIds: readonly string[],
) {
  const triggerId = `${gallery === 'albums' ? albumsId : chatId}-trigger-${id}`
  return {
    id: triggerId,
    type: 'button',
    'aria-haspopup': 'dialog',
    'data-ramka-action': 'open',
    'data-ramka-trigger': '',
    'data-ramka-trigger-id': triggerId,
    'data-ramka-item-id': id,
    'data-ramka-index': String(index),
    'data-index': String(index),
    ...(overflowIds.length === 0
      ? {}
      : {
          'data-crossfade': 'both',
          'data-ramka-overflow-item-ids': overflowIds.map((id) => JSON.stringify(id)).join('\n'),
        }),
  } satisfies Html.Attributes
}

function albumGallery(id: string) {
  const linked = findPhoto(id)
  if (!linked) return undefined
  const { album } = linked
  return {
    items: album.photos,
    title: album.title,
    subtitle: album.author.name,
    avatar: album.author,
  }
}

export const galleryOptions = {
  morphTo: 'closest',
  scrollTriggerIntoView: [
    { type: 'onChange', behavior: 'instant' },
    { type: 'onOpenComplete', behavior: 'instant' },
    { type: 'onClose', behavior: 'instant' },
  ],
} satisfies typeof import('../src/gallery/index.js').LightboxOptions.Type

export const GroupedGalleryProps = Schema.Struct({
  gallery: Schema.Literals(['albums', 'chat']),
  items: Schema.Array(LightboxItem),
  open: Schema.optionalKey(Schema.Boolean),
  value: Schema.optionalKey(Schema.Natural),
})

const Message = UiSchema.TaggedEnum({
  Gallery: { event: LightboxEvent },
  Copy: {},
  CopyResult: { copied: Schema.Boolean, url: Schema.String },
  ClearCopied: {},
})

const CopyAlbumUrl = Command.make('Ramka/Examples/CopyAlbumUrl', { args: {} }, () =>
  Effect.tryPromise(() => navigator.clipboard.writeText(window.location.href)).pipe(
    Effect.match({
      onSuccess: () => Message.CopyResult({ copied: true, url: window.location.href }),
      onFailure: () => Message.CopyResult({ copied: false, url: window.location.href }),
    }),
  ),
)
const ClearCopyFeedback = Command.make('Ramka/Examples/ClearCopyFeedback', { args: {} }, () =>
  Effect.sleep('1600 millis').pipe(Effect.as(Message.ClearCopied())),
)

const copyIcon = <Msg>(h: Html.H<Msg>, copied: boolean) =>
  h.svg
    .attrs({
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.25',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('h-4 w-4')
    .children(
      h.path.attr(
        'd',
        copied
          ? 'm5 12 4 4L19 6'
          : 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7m2.3 5.9a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7',
      ),
    )

export const groupAvatar = <Msg>(
  h: Html.H<Msg>,
  person: { readonly initials: string; readonly colorClass: string },
  size: 'small' | 'medium',
) =>
  h.span
    .attr('aria-hidden', 'true')
    .class(
      'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
      size === 'small' ? 'size-6 text-[10px]' : 'size-9 text-xs',
      person.colorClass,
    )
    .children(person.initials)

const HostedGallery = Html.component({
  name: 'RamkaGroupedGallery',
  model: Schema.Struct({ copied: Schema.Boolean, fallbackUrl: Schema.String }),
  message: Message,
  props: GroupedGalleryProps,
  events: LightboxEvent,
  slots: ['feed'],
  restore: false,
}).make({
  init: () => ({ copied: false, fallbackUrl: '' }),
  update: {
    Gallery: ($, { event }) => {
      const changedPhoto =
        event._tag === 'Changed' ||
        event._tag === 'ValueChanged' ||
        (event._tag === 'OpenChanged' && !event.open)
      return changedPhoto ? $.evolve({ copied: false, fallbackUrl: '' }).emit(event) : $.emit(event)
    },
    Copy: ($) => $.run(CopyAlbumUrl.make({})),
    CopyResult: ($, { copied, url }) => {
      const next = $.evolve({ copied, fallbackUrl: copied ? '' : url })
      return copied ? next.run(ClearCopyFeedback.make({})) : next
    },
    ClearCopied: ($) => $.evolve({ copied: false }),
  },
  view: (h, model) => {
    const albums = h.props.gallery === 'albums'
    return Lightbox(h, {
      key: h.props.gallery,
      props: {
        id: albums ? albumsId : chatId,
        items: h.props.items,
        options: galleryOptions,
        label: albums ? 'Album photos' : 'Chat photos',
        carouselLabel: albums ? 'Album photos' : 'Chat photos',
        ...(h.props.open === undefined ? {} : { open: h.props.open }),
        ...(h.props.value === undefined ? {} : { value: h.props.value }),
      },
      onEmit: (event) => Message.Gallery({ event }),
      view: (g) => {
        const first = g.model.items[0]
        const group = first && (albums ? albumGallery(first.id) : chatGalleryForPhoto(first.id))
        const label = group
          ? albums
            ? `${group.title} by ${group.subtitle}`
            : `Photos from ${group.title}`
          : albums
            ? 'Album photos'
            : 'Chat photos'
        const overlay = group
          ? h.div
              .class(
                'lightbox-demo-chrome-top lightbox-demo-chrome-hide absolute start-3 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-30 flex max-w-[70vw] flex-wrap items-center gap-2.5',
              )
              .children(
                groupAvatar(h, group.avatar, 'medium'),
                h.div
                  .class('leading-tight')
                  .children(
                    h.div
                      .class(
                        'text-[13px] font-semibold text-neutral-900 ramka-dark:text-neutral-50',
                      )
                      .children(group.title),
                    h.div
                      .class('text-[11px] text-neutral-500 ramka-dark:text-neutral-400')
                      .children(group.subtitle),
                  ),
                albums
                  ? h.button
                      .attr('type', 'button')
                      .class(lightboxChromeButton)
                      .attr('aria-label', 'Copy link to photo')
                      .on('click', Message.Copy())
                      .children(copyIcon(h, model.copied))
                  : null,
                h.span
                  .attr('role', 'status')
                  .class('sr-only')
                  .children(model.copied ? 'Link copied' : ''),
                model.fallbackUrl
                  ? h.input
                      .attrs({
                        value: model.fallbackUrl,
                        readonly: '',
                        'aria-label': 'Link to photo',
                      })
                      .class('w-full rounded-md border bg-white px-2 py-1 text-xs text-neutral-900')
                  : null,
              )
          : null
        return g.root(h.div).children(
          h.slots.feed,
          photoViewer(h, g, group?.items ?? [], {
            label,
            overlay,
            backdrop: albums ? 'solid' : 'scrim',
          }),
        )
      },
    })
  },
})

export const GroupedGallery = Component.provide(
  HostedGallery,
  environmentLayer((id) =>
    id === albumsId
      ? { resolveTriggerItems: (itemId) => albumGallery(itemId)?.items }
      : id === chatId
        ? {
            resolveTriggerItems: (itemId) => chatGalleryForPhoto(itemId)?.items,
            revealTrigger: revealChatTrigger,
          }
        : {},
  ),
)
