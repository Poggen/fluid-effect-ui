import { Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { Doc } from './example-catalog'
import { Appearance } from './preferences'

const Example = Component.lazy('Showcase.GalleryExample', () =>
  import('./examples').then(({ GalleryExample }) => GalleryExample),
)
const LightboxExample = Component.lazy('Showcase.GalleryLightbox', () =>
  import('./gallery-lightbox').then(({ GalleryLightbox }) => GalleryLightbox),
)

const Message = UiSchema.TaggedEnum({ Entered: {}, Left: { height: Schema.Finite } })
export const GalleryDoc = Schema.Union([Doc, Schema.Literal('lightbox')])

const ObservePreview = Mount.makeStream(
  'Showcase.Gallery/Viewport',
  { args: {} },
  (node: HTMLElement) => {
    const window = node.ownerDocument.defaultView
    if (!window?.IntersectionObserver) return Stream.succeed(Message.Entered())
    return Stream.callback<typeof Message.Type>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new window.IntersectionObserver(
            ([entry]) => {
              if (entry?.isIntersecting) Queue.offerUnsafe(queue, Message.Entered())
            },
            { rootMargin: '120px 0px' },
          )
          observer.observe(node)
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect()),
      ),
    ).pipe(Stream.take(1))
  },
)

const chartViewportMargin = 280
const ObserveChart = Mount.makeStream(
  'Showcase.Gallery/ChartViewport',
  { args: {} },
  (node: HTMLElement) => {
    const document = node.ownerDocument
    const window = document.defaultView
    if (!window?.IntersectionObserver) return Stream.succeed(Message.Entered())
    return Stream.callback<typeof Message.Type>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          let near = false
          let mounted = false
          let timer = 0
          const reconcile = () => {
            window.clearTimeout(timer)
            if (near === mounted) return
            timer = window.setTimeout(
              () => {
                if (near) {
                  mounted = true
                  document.addEventListener('focusin', reconcileFocus, true)
                  Queue.offerUnsafe(queue, Message.Entered())
                } else if (!node.contains(document.activeElement)) {
                  mounted = false
                  document.removeEventListener('focusin', reconcileFocus, true)
                  Queue.offerUnsafe(
                    queue,
                    Message.Left({ height: node.getBoundingClientRect().height }),
                  )
                }
              },
              near ? 48 : 350,
            )
          }
          const reconcileFocus = () => {
            const { top, bottom } = node.getBoundingClientRect()
            if (bottom < -chartViewportMargin || top > window.innerHeight + chartViewportMargin) {
              near = false
              reconcile()
            }
          }
          const observer = new window.IntersectionObserver(
            ([entry]) => {
              near = entry?.isIntersecting ?? false
              reconcile()
            },
            { rootMargin: `${chartViewportMargin}px 0px` },
          )
          observer.observe(node)
          node.addEventListener('blur', reconcileFocus, true)
          return () => {
            observer.disconnect()
            window.clearTimeout(timer)
            node.removeEventListener('blur', reconcileFocus, true)
            document.removeEventListener('focusin', reconcileFocus, true)
          }
        }),
        (release) => Effect.sync(release),
      ),
    )
  },
)

export const GalleryPreview = Html.component({
  name: 'Showcase.GalleryPreview',
  props: Schema.Struct({
    doc: GalleryDoc,
    appearance: Appearance,
    recycle: Schema.Boolean,
  }),
  model: Schema.Struct({ entered: Schema.Boolean, height: Schema.Finite }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ entered: false, height: 0 }),
  update: {
    Entered: ($) => $.evolve({ entered: true }),
    Left: ($, { height }) => $.set({ entered: false, height }),
  },
  view: (h, { entered, height }) => {
    const { doc, appearance, recycle } = h.props
    return h.div
      .class('flex min-h-48 w-full flex-col justify-center')
      .style({ minHeight: !entered && height > 0 ? `${height}px` : undefined })
      .onMount(recycle ? ObserveChart({}) : ObservePreview({}))
      .children(
        entered &&
          (doc === 'lightbox'
            ? LightboxExample(h, {})
            : Example(h, { props: { doc, appearance } })),
      )
  },
})
