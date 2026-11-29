import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { photoMedia } from '../../ramka/examples/photo-media'
import { photoViewer } from '../../ramka/examples/photo-viewer'
import { Lightbox } from '@effect-ui-visuals/ramka/gallery'

const items = photoMedia.slice(0, 3)
const label = 'Showcase photos'

export const GalleryLightbox = Html.component({
  name: 'Showcase.GalleryLightbox',
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    Lightbox(h, {
      key: 'showcase-photos',
      props: {
        id: 'showcase-photos',
        items,
        label,
        carouselLabel: 'Photos',
        options: { loop: true },
      },
      view: (parts) =>
        parts
          .root(h.div)
          .attr('data-gallery-preview', '')
          .children(
            h.div.class('grid grid-cols-3 gap-1').children(
              items.map((item, index) =>
                parts
                  .trigger(index)(h.button)
                  .key(item.id)
                  .class(
                    'aspect-square cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
                  )
                  .children(
                    h.img.attrs({ src: item.thumb, alt: item.alt }).class('size-full object-cover'),
                  ),
              ),
            ),
            photoViewer(h, parts, items, { label }),
          ),
    }),
})
