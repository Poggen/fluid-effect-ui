import { Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Schema } from 'effect'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { mapcnEntries } from '../../mapcn/catalog'
import { loadMapcnDemo, mapcnExampleCode } from '../../mapcn/demo/examples'
import { ApiReference } from './api-reference-loader'
import {
  componentDocArticle,
  componentDocFrame,
  componentDocHeader,
  componentDocInstall,
  componentDocTabs,
} from './component-docs'
import { CodeBlock } from './highlighted-code'
import { Appearance } from './preferences'
import { MapcnItem, Routes } from './routes'
import './mapcn-preview.css'

const previews = new Map(
  mapcnEntries.map(({ id }) => [id, Component.lazy('Showcase.Mapcn.' + id, loadMapcnDemo[id])]),
)

export const preloadMapcnExample = (slug: string) =>
  Schema.is(MapcnItem)(slug)
    ? Promise.all([previews.get(slug)?.preload(), ApiReference.preload()])
    : undefined

const Tab = Schema.Literals(['Preview', 'Code'])
const Message = UiSchema.TaggedEnum({ Selected: { tab: Tab } })

export const MapcnDocumentation = Html.component({
  name: 'Showcase.MapcnDocumentation',
  props: Schema.Struct({ id: MapcnItem, appearance: Appearance }),
  model: Schema.Struct({ tab: Tab }),
  message: Message,
}).make({
  init: () => ({ tab: 'Preview' }),
  update: { Selected: ($, { tab }) => $.evolve({ tab }) },
  view: (h, { tab }) => {
    const { id, appearance } = h.props
    const entry = mapcnEntries.find((item) => item.id === id)
    const Preview = previews.get(id)
    if (!entry || !Preview) throw new Error('Missing Mapcn example ' + id)
    const headingId = 'specimen-mapcn-' + id + '-basic'
    const theme = appearance.theme === 'system' ? undefined : appearance.theme
    return h.article.class(componentDocArticle).children(
      componentDocHeader(h, entry.title, id, appearance, 'mapcn', entry.description),
      componentDocInstall(h, entry.title, appearance, { mapcnItem: id }),
      h.section
        .attr('aria-labelledby', headingId)
        .class('mt-6 flex min-w-0 flex-col gap-4')
        .children(
          h.h2
            .id(headingId)
            .class('-mb-2 text-site-title font-semibold leading-none text-foreground')
            .children('Basic'),
          h.div.class(componentDocFrame(appearance.shape)).children(
            componentDocTabs(h, {
              key: 'preview-' + id,
              active: tab,
              appearance,
              onSelected: (tab) => Message.Selected({ tab }),
              preview: h.div
                .attr('data-keyboard-scope', '')
                .class('relative min-w-0')
                .children(
                  Preview(h, {
                    key: id,
                    props: { workerUrl, ...(theme === undefined ? {} : { theme }) },
                  }),
                ),
              code: h.div.class('min-w-0').children(
                tab === 'Code' &&
                  CodeBlock(h, {
                    id: 'mapcn-' + id + '-example-source',
                    label: 'Example source',
                    language: 'typescript',
                    code: mapcnExampleCode(id),
                    hideHeader: true,
                    shape: appearance.shape,
                    size: appearance.size,
                  }),
              ),
            }),
          ),
        ),
      ApiReference(h, { key: 'mapcn/' + id, props: { slug: 'mapcn/' + id } }),
    )
  },
})

export const MapcnOverview = Html.component({
  name: 'Showcase.MapcnOverview',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const { appearance } = h.props
    return h.article.class(componentDocArticle).children(
      componentDocHeader(
        h,
        'Mapcn',
        '',
        appearance,
        'mapcn',
        'MapLibre components styled with Fluid Functionalism.',
      ),
      componentDocInstall(h, 'Mapcn', appearance, { mapcnItem: 'map' }),
      h.ul.class('grid gap-3 sm:grid-cols-2').children(
        mapcnEntries.map(({ id, title, description }) =>
          h.li.key(id).children(
            h.a
              .attr(
                'href',
                Routes.print(Routes.MapcnExample({ params: { id }, search: appearance })),
              )
              .class(
                componentDocFrame(appearance.shape) +
                  ' flex h-full flex-col gap-2 p-4 hover:bg-hover',
              )
              .children(
                h.span.class('text-site-body font-semibold').children(title),
                h.span.class('text-site-caption text-muted-foreground').children(description),
              ),
          ),
        ),
      ),
    )
  },
})
