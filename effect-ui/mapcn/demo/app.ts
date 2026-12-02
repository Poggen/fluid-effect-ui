import { Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { LinkButton } from '@effect-ui-visuals/fluid/button'
import { InputCopy } from '@effect-ui-visuals/fluid/input-copy'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Schema, Stream } from 'effect'
import { Example, mapcnEntries, mapcnNamespace, mapcnRegistryPath, mapcnUpstream } from '../catalog'
import { MapTheme, type MapPresentation } from '../src/map-options'

type Demo = Component.Mountable<typeof MapPresentation.Type, never, never>
const loadDemo = {
  map: () => import('./map-example').then(({ MapExample }) => MapExample),
  'analytics-card': () =>
    import('../blocks/analytics-card').then(({ AnalyticsCard }) => AnalyticsCard),
  'analytics-map': () => import('../blocks/analytics-map').then(({ AnalyticsMap }) => AnalyticsMap),
  choropleth: () => import('../blocks/choropleth').then(({ Choropleth }) => Choropleth),
  'community-globe': () =>
    import('../blocks/community-globe').then(({ CommunityGlobe }) => CommunityGlobe),
  'delivery-tracker': () =>
    import('../blocks/delivery-tracker').then(({ DeliveryTracker }) => DeliveryTracker),
  heatmap: () => import('../blocks/heatmap').then(({ Heatmap }) => Heatmap),
  'logistics-network': () =>
    import('../blocks/logistics-network').then(({ LogisticsNetwork }) => LogisticsNetwork),
  'store-locator': () => import('../blocks/store-locator').then(({ StoreLocator }) => StoreLocator),
  'uptime-monitor': () =>
    import('../blocks/uptime-monitor').then(({ UptimeMonitor }) => UptimeMonitor),
} satisfies Record<Exclude<Example, 'home'>, () => Promise<Demo>>

const symbols = {
  'analytics-card': 'AnalyticsCard',
  'analytics-map': 'AnalyticsMap',
  choropleth: 'Choropleth',
  'community-globe': 'CommunityGlobe',
  'delivery-tracker': 'DeliveryTracker',
  heatmap: 'Heatmap',
  'logistics-network': 'LogisticsNetwork',
  'store-locator': 'StoreLocator',
  'uptime-monitor': 'UptimeMonitor',
}
const mapSource = 'https://github.com/Poggen/fluid-effect-ui/tree/main/effect-ui/mapcn'
const upstream = 'https://github.com/AnmolSaini16/mapcn/tree/' + mapcnUpstream
const registry = 'https://fluid-effect-ui.vercel.app' + mapcnRegistryPath
const componentsConfiguration = JSON.stringify(
  { registries: { [mapcnNamespace]: registry + '/{name}.json' } },
  null,
  2,
)
const install = (name: Exclude<Example, 'home'>) =>
  'bunx shadcn@4.23.0 add ' + mapcnNamespace + '/' + name
const installation = 'https://fluid-effect-ui.vercel.app/installation'

export const DemoProps = Schema.Struct({ example: Example, workerUrl: Schema.String })
const Mode = Schema.Literals(['preview', 'code'])
const Model = Schema.Struct({ mode: Mode, theme: MapTheme })
const Message = UiSchema.TaggedEnum({ Selected: { mode: Mode }, ChangedTheme: { theme: MapTheme } })
type Message = typeof Message.Type

const SetTheme = Mount.make(
  'Mapcn/SetTheme',
  { args: { theme: MapTheme } },
  (node: HTMLElement, initial, changes) => {
    const root = node.ownerDocument.documentElement
    const apply = ({ theme }: typeof initial) =>
      Effect.sync(() => {
        root.classList.toggle('light', theme === 'light')
        root.classList.toggle('dark', theme === 'dark')
      })
    return Effect.andThen(apply(initial), Stream.runForEach(changes, apply)).pipe(
      Effect.as(Component.noop),
    )
  },
)

const codeBox = (h: Html.H<Message>, code: string, label: string) =>
  h.div.class('relative rounded-md border border-border bg-muted').children(
    h.pre
      .class('overflow-x-auto px-4 py-4 pr-12 text-xs leading-6 text-foreground')
      .children(h.code.children(code)),
    h.div.class('absolute right-2 top-2').children(
      InputCopy(h, {
        key: label,
        props: {
          id: label.toLowerCase().replaceAll(' ', '-'),
          value: code,
          accessibleLabel: label,
          variant: 'icon',
          size: 'compact',
        },
      }),
    ),
  )

const Usage = (h: Html.H<Message>, name: Exclude<Example, 'home'>) => {
  const source =
    name === 'map'
      ? `import { Html } from '@effect/ui/html'\nimport { Schema } from 'effect'\nimport workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'\nimport { Map, MapControls, provideMap } from './vendor/effect-ui/mapcn/src'\n\nexport const OverviewMap = provideMap(Html.component({\n  name: 'OverviewMap', model: Schema.Void, message: Schema.Never,\n}).make({\n  init: () => undefined,\n  update: ($) => $.model,\n  view: (h) => Map(h, {\n    key: 'city', ariaLabel: 'Stockholm', center: [18.0686, 59.3293],\n    zoom: 12, workerUrl, className: 'h-96',\n    children: [MapControls(h, { key: 'controls' })],\n  }),\n}))`
      : `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'\nimport { ${symbols[name]} } from './vendor/effect-ui/mapcn/blocks/${name}'\n\n${symbols[name]}(h, { key: '${name}', props: { workerUrl } })`
  return h.div.class('flex flex-col gap-3 p-4 sm:p-6').children(
    codeBox(h, source, 'Copy example code'),
    h.a
      .attrs({
        href: mapSource + (name === 'map' ? '/demo/map-example.ts' : '/blocks/' + name + '.ts'),
      })
      .class(
        'self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground',
      )
      .children('View source'),
  )
}

const examples = (h: Html.H<Message>) =>
  h.ul.class('grid grid-cols-1 gap-2 sm:grid-cols-2').children(
    mapcnEntries.map(({ id, title, description }) =>
      h.li.key(id).children(
        h.a
          .attrs({ href: '/mapcn/' + id })
          .class(
            'group flex min-h-24 flex-col justify-center gap-1 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
          )
          .children(
            h.span.class('text-sm font-medium text-foreground').children(title),
            h.span.class('text-sm leading-relaxed text-muted-foreground').children(description),
          ),
      ),
    ),
  )

const installSection = (h: Html.H<Message>, name: Exclude<Example, 'home'> = 'map') =>
  h.section
    .attr('id', 'installation')
    .class('flex flex-col gap-3')
    .children(
      h.h2.class('text-lg font-medium').children('Installation'),
      h.p
        .class('max-w-2xl text-sm leading-6 text-muted-foreground')
        .children(
          'Set up the pinned Effect UI and SDK dependencies, then add this namespace to your ',
          h.code.children('components.json'),
          '.',
        ),
      h.a
        .attr('href', installation)
        .class('w-fit text-sm underline underline-offset-4')
        .children('Effect UI setup'),
      codeBox(h, componentsConfiguration, 'Copy registry configuration'),
      codeBox(h, install(name), 'Copy install command'),
      h.p
        .class('max-w-2xl text-sm leading-6 text-muted-foreground')
        .children(
          'Import the installed Fluid and map styles after Tailwind. In Vite, pass the bundled MapLibre worker URL as shown in the example.',
        ),
    )

const makeApp = (demo: Demo | undefined) =>
  Html.component({
    name: 'Mapcn.Showcase',
    props: DemoProps,
    model: Model,
    message: Message,
  }).make({
    init: () => ({ mode: 'preview', theme: 'light' }),
    update: ($, message) =>
      message._tag === 'Selected'
        ? $.evolve({ mode: message.mode })
        : $.evolve({ theme: message.theme }),
    view: (h, model) => {
      const example = h.props.example
      const entry = mapcnEntries.find(({ id }) => id === example)
      const args = { theme: model.theme, workerUrl: h.props.workerUrl }
      const preview = demo?.(h, { key: example, props: args })
      return h.div
        .onMount(SetTheme({ theme: model.theme }))
        .class('min-h-screen bg-background text-foreground')
        .children(
          h.header.class('border-b border-border').children(
            h.div
              .class('mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-8')
              .children(
                h.div
                  .class('flex items-center gap-4')
                  .children(
                    h.a
                      .attr('href', '/mapcn')
                      .class('font-medium tracking-tight')
                      .children('Mapcn'),
                    h.a
                      .attr('href', '/')
                      .class('text-sm text-muted-foreground hover:text-foreground')
                      .children('Fluid Effect UI'),
                  ),
                Switch(h, {
                  key: 'dark-mode',
                  props: {
                    id: 'mapcn-dark-mode',
                    label: 'Dark mode',
                    size: 'compact',
                    checked: model.theme === 'dark',
                  },
                  onEmit: {
                    ChangeRequested: ({ checked }) =>
                      Message.ChangedTheme({ theme: checked ? 'dark' : 'light' }),
                  },
                }),
              ),
          ),
          h.div.class('mx-auto max-w-7xl md:grid md:grid-cols-[13rem_minmax(0,1fr)]').children(
            h.aside.class('hidden border-r border-border p-5 md:block').children(
              h.nav
                .attr('aria-label', 'Map examples')
                .class('sticky top-6 flex flex-col gap-1 text-sm')
                .children(
                  h.a
                    .attrs({
                      href: '/mapcn',
                      'aria-current': example === 'home' ? 'page' : undefined,
                    })
                    .class(
                      'rounded-md px-2.5 py-2 text-muted-foreground hover:bg-hover hover:text-foreground aria-[current=page]:bg-active aria-[current=page]:text-foreground',
                    )
                    .children('Introduction'),
                  mapcnEntries.map(({ id, title }) =>
                    h.a
                      .key(id)
                      .attrs({
                        href: '/mapcn/' + id,
                        'aria-current': example === id ? 'page' : undefined,
                      })
                      .class(
                        'rounded-md px-2.5 py-2 text-muted-foreground hover:bg-hover hover:text-foreground aria-[current=page]:bg-active aria-[current=page]:text-foreground',
                      )
                      .children(title),
                  ),
                ),
            ),
            h.main
              .class('flex min-w-0 flex-col gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:px-11')
              .children(
                h.div
                  .class('flex flex-col gap-2')
                  .children(
                    example !== 'home' &&
                      h.a
                        .attr('href', '/mapcn')
                        .class(
                          'mb-1 w-fit text-sm text-muted-foreground hover:text-foreground md:hidden',
                        )
                        .children('All maps'),
                    h.h1
                      .class('font-serif text-3xl tracking-tight sm:text-4xl')
                      .children(entry?.title ?? 'Maps for Effect UI'),
                    h.p
                      .class('max-w-2xl text-sm leading-6 text-muted-foreground')
                      .children(
                        entry?.description ??
                          'MapLibre components and nine ready-to-use map compositions, styled with Fluid Functionalism.',
                      ),
                  ),
                example === 'home'
                  ? h.div.class('flex flex-col gap-8').children(
                      h.div.class('flex').children(
                        LinkButton(h, {
                          href: '/mapcn/map',
                          variant: 'primary',
                          children: ['Open map example'],
                        }),
                      ),
                      examples(h),
                      installSection(h),
                    )
                  : h.div.class('flex min-w-0 flex-col gap-8').children(
                      h.section
                        .attr('aria-label', (entry?.title ?? 'Map') + ' example')
                        .class('min-w-0 overflow-hidden rounded-md border border-border')
                        .children(
                          h.div.class('px-3 py-3').children(
                            Tabs(h, {
                              key: 'example-mode',
                              ariaLabel: 'Example view',
                              value: model.mode,
                              onSelected: (mode) =>
                                Message.Selected({ mode: mode === 'code' ? 'code' : 'preview' }),
                              items: [
                                {
                                  value: 'preview',
                                  label: 'Preview',
                                  panel: h.div
                                    .class('mt-3 border-t border-border')
                                    .children(preview),
                                  keepMounted: true,
                                },
                                { value: 'code', label: 'Code', panel: Usage(h, example) },
                              ],
                            }),
                          ),
                        ),
                      installSection(h, example),
                    ),
                h.footer
                  .class(
                    'flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-5 text-xs text-muted-foreground',
                  )
                  .children(
                    h.a
                      .attr('href', upstream)
                      .class('underline underline-offset-4')
                      .children('Based on mapcn by Anmoldeep Singh'),
                    h.a
                      .attr('href', registry + '/registry.json')
                      .class('underline underline-offset-4')
                      .children('Registry index'),
                  ),
              ),
          ),
        )
    },
  })

export const prepareApp = (example: Example) =>
  Effect.map(
    example === 'home' ? Effect.succeed(undefined) : Effect.promise(loadDemo[example]),
    makeApp,
  )
