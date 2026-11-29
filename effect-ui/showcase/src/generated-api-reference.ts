import { Schema } from 'effect'
import { Html } from '@effect/ui/html'
import catalog from 'virtual:showcase-api-reference'
import type { ApiSurface } from './api-reference-types'
import { apiReferenceSection, apiTable } from './component-api'

function surfaceDocs<Msg>(h: Html.H<Msg>, surface: ApiSurface, highlight?: string) {
  const feature = surface.rows.find(([name]) => name === highlight)
  const rows = feature
    ? [feature, ...surface.rows.filter(([name]) => name !== highlight)]
    : surface.rows
  return [
    h.a
      .attr('href', 'https://github.com/Poggen/fluid-effect-ui/blob/main/' + surface.source)
      .class('w-fit text-site-caption text-muted-foreground underline underline-offset-2')
      .children('Public source'),
    apiTable(h, rows),
  ]
}

export const GeneratedApiReference = Html.component({
  name: 'Showcase.GeneratedApiReference',
  props: Schema.Struct({ slug: Schema.String }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const { slug } = h.props
    const pages = catalog.pages[slug]
    if (!pages) throw new Error('Missing API reference for ' + slug)
    return apiReferenceSection(
      h,
      h.p
        .class('text-site-caption text-muted-foreground')
        .children(
          'Types come from the public API. A dash indicates no default is documented here.',
        ),
      ...pages.map(({ surface: id, highlight }, index) => {
        const surface = catalog.surfaces[id]
        if (!surface) throw new Error('Missing API reference surface: ' + id)
        return index === 0
          ? h.div
              .key(id)
              .class('flex min-w-0 flex-col gap-2')
              .children(
                h.h3.class('text-site-body font-semibold').children(surface.name + ' props'),
                surfaceDocs(h, surface, highlight),
              )
          : h.details
              .key(id)
              .class('min-w-0 rounded-md border border-border px-3 py-2')
              .children(
                h.summary
                  .class('cursor-pointer text-site-body font-semibold')
                  .children(surface.name),
                h.div
                  .class('flex min-w-0 flex-col gap-2 pt-3')
                  .children(surfaceDocs(h, surface, highlight)),
              )
      }),
    )
  },
})
