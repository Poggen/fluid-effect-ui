import type { Html } from '@effect/ui/html'
import { Lightbox, type LightboxItem } from '@effect-ui-visuals/ramka/gallery'
import '@effect-ui-visuals/ramka/gallery.css'

type Photo = LightboxItem & {
  readonly src: string
  readonly thumb?: string
  readonly alt: string
}

export function PhotoLightbox<Msg>(h: Html.H<Msg>, id: string, photos: readonly Photo[]) {
  const action = 'cursor-pointer rounded-md bg-white/15 px-3 py-2 disabled:opacity-50'
  return Lightbox(h, {
    key: id,
    props: { id, items: photos, label: 'Photo lightbox', carouselLabel: 'Photos' },
    view: (g) =>
      g.root(h.div).children(
        h.div.class('mx-auto grid w-full max-w-sm grid-cols-3 gap-2').children(
          photos.map((photo, index) =>
            g
              .trigger(index)(h.button)
              .key(photo.id)
              .class('aspect-square cursor-pointer overflow-hidden rounded-md')
              .children(
                h.img
                  .attrs({ src: photo.thumb ?? photo.src, alt: photo.alt })
                  .class('size-full object-cover'),
              ),
          ),
        ),
        g.present &&
          g.portal(h.div).children(
            g
              .content(h.dialog)
              .class('flex flex-col bg-black text-white')
              .children(
                h.div
                  .class('absolute inset-x-0 top-0 z-10 flex justify-end gap-2 p-4')
                  .children(
                    g.previous(h.button).class(action).children('Previous'),
                    g.next(h.button).class(action).children('Next'),
                    g.close(h.button).class(action).children('Close'),
                  ),
                g.stage(h.div).children(
                  g.slides(h.div).children(
                    photos.map((photo, index) =>
                      g
                        .slide(index)(h.div)
                        .key(photo.id)
                        .children(
                          g.itemVisible(index) &&
                            g
                              .item(index)(h.div)
                              .children(
                                g
                                  .zoom(index)(h.div)
                                  .children(
                                    g
                                      .transform(index)(h.div)
                                      .children(
                                        g
                                          .media(index)(h.div)
                                          .children(
                                            h.img
                                              .attrs({ src: photo.src, alt: photo.alt })
                                              .class('object-contain'),
                                          ),
                                      ),
                                  ),
                              ),
                        ),
                    ),
                  ),
                ),
              ),
          ),
      ),
  })
}
