import { Router } from 'effect/ui'
import { HtmlServer } from 'effect/ui/html'
import { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Layer, Schema } from 'effect'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { albums } from '../ramka/examples/shareable-albums-data'
import { App, preloadDocumentation } from './src/app'
import { pages, Routes } from './src/routes'

const outDir = process.env.SHOWCASE_OUT_DIR ?? 'dist'
const manifest = Schema.decodeUnknownSync(
  Schema.Record(
    Schema.String,
    Schema.Struct({
      file: Schema.optionalKey(Schema.String),
      css: Schema.optionalKey(Schema.Array(Schema.String)),
      imports: Schema.optionalKey(Schema.Array(Schema.String)),
    }),
  ),
)(JSON.parse(await readFile(join(outDir, '.vite/manifest.json'), 'utf8')))
const styleMarkup = (module: string) => {
  const visited = new Set(['index.html'])
  const styles = new Set<string>()
  const visit = (key: string) => {
    if (visited.has(key)) return
    visited.add(key)
    for (const css of manifest[key]?.css ?? []) styles.add(css)
    for (const dependency of manifest[key]?.imports ?? []) visit(dependency)
  }
  visit(module)
  return [...styles].map((asset) => '<link rel="stylesheet" href="/' + asset + '">').join('')
}
const polarStyles = styleMarkup('src/polar-demo.ts')
const cartesianStyles = styleMarkup('src/cartesian-demo.ts')
const lineStyles = styleMarkup('src/line-demo.ts')
const timeSeriesStyles = styleMarkup('src/chart-demos.ts')
const specialtyStyles = styleMarkup('src/specialty-demos.ts')
const tableStyles = styleMarkup('src/table-demos.ts')
const playgroundStyles = styleMarkup('src/chart-playgrounds.ts')
const atomStyles = styleMarkup('src/chart-atom-demos.ts')
const mapStyles = styleMarkup('src/choropleth-demo.ts')
const mapcnStyles = styleMarkup('src/mapcn-documentation.ts')
const utilityStyles = styleMarkup('src/chart-utilities-demo.ts')
const chartDeltaStyles = styleMarkup('src/chart-delta-demo.ts')
const particleLineStyles = styleMarkup('src/particle-line-demo.ts')
const radialStyles = styleMarkup('src/radial-demo.ts')
const guideStyles = styleMarkup('src/chart-guides-demo.ts')
const guideRoutes = new Set(['Band', 'Weekends', 'Deadline', 'TrendLine'])
const entryModules: Partial<Record<(typeof Routes.Type)['_tag'], readonly string[]>> = {
  Home: ['landing-gallery'],
  Gallery: ['ramka-demos'],
  Mapcn: ['mapcn-documentation'],
  MapcnExample: ['mapcn-documentation'],
  Button: ['button-demos'],
  Breadcrumb: ['breadcrumb-playground'],
  Calendar: ['calendar-playground', 'date-demos'],
  DatePicker: ['date-picker-playground', 'date-demos'],
  Dropdown: ['dropdown-playground'],
  Combobox: ['combobox-playground', 'combobox-demos'],
  Accordion: ['accordion-playground'],
  Banner: ['banner-playground'],
  Card: ['card-playground'],
  CommandMenu: ['command-specimens'],
  FluidHover: ['system-docs'],
  Motion: ['system-docs'],
  Reveal: ['system-docs'],
  Scrollbars: ['system-docs'],
  Sizes: ['system-docs'],
  Skill: ['system-docs'],
  Surfaces: ['system-docs'],
  Typography: ['system-docs'],
}
const preloadMarkup = (route: typeof Routes.Type) => {
  const path = Routes.printPath(route)
  const modules = entryModules[route._tag] ?? []
  const docs = /^\/(components|charts|mapcn)\//u.test(path)
    ? [...modules, 'generated-api-reference']
    : modules
  const files = docs.flatMap((module) => {
    const file = manifest[`src/${module}.ts`]?.file
    return file?.endsWith('.js') ? [file] : []
  })
  return [...new Set(files)]
    .map((asset) => '<link rel="modulepreload" crossorigin href="/' + asset + '">')
    .join('')
}
const utilityRoutes = [
  'PatternArea',
  'BarDepth',
  'BarSquares',
  'ReferenceArea',
  'Projection',
  'Segment',
  'Markers',
  'ChartComposition',
]
const template = await readFile(join(outDir, 'index.html'), 'utf8')
const regularDocuments = [...pages, { route: Routes.NotFound({ params: { '*': '404' } }) }]
const photoDocuments = albums.flatMap(({ photos }) =>
  photos.map(({ id }) => ({
    route: Routes.Gallery({ search: { photo: id } }),
    file: `/ramka/album-share/${id}.html`,
  })),
)
const documents = [
  ...regularDocuments.map(({ route }) => {
    const url = Routes.print(route)
    const file = route._tag === 'Gallery' ? '/ramka/lightbox-default.html' : url + '.html'
    return { route, file: url === '/' ? 'index.html' : file }
  }),
  ...photoDocuments,
]
for (const { route, file } of documents) {
  const url = Routes.print(route)
  await preloadDocumentation(Routes.printPath(route))
  const rendered = await Effect.runPromise(
    HtmlServer.renderToHtml(App, Router.props(Routes), { static: true }).pipe(
      Effect.provide(
        Layer.merge(
          Router.memory({ routes: Routes, url }),
          InputCopyWrite.toLayer(() => Effect.die('Clipboard commands require the browser host')),
        ),
      ),
    ),
  )
  const path = join(outDir, file)
  const payload = JSON.stringify(rendered.state).replaceAll('<', '\\u003c')
  await mkdir(dirname(path), { recursive: true })
  await writeFile(
    path,
    template
      .replace('<!--title-->', () => rendered.head)
      .replace('<!--route-preload-->', () => preloadMarkup(route))
      .replace('<!--route-css-->', () =>
        route._tag === 'Mapcn' || route._tag === 'MapcnExample'
          ? mapcnStyles
          : route._tag === 'Pie' || route._tag === 'Ring'
            ? polarStyles
            : route._tag === 'Line'
              ? lineStyles
              : ['Bar', 'Composed', 'Candlestick', 'Scatter'].includes(route._tag)
                ? cartesianStyles
                : ['Funnel', 'Heatmap', 'Sankey', 'Radar'].includes(route._tag)
                  ? specialtyStyles
                  : ['Home', 'Gauge', 'Area', 'StatFlow', 'Maximize'].includes(route._tag)
                    ? timeSeriesStyles
                    : route._tag === 'DataTable'
                      ? tableStyles
                      : ['LiveLine', 'Brush', 'Sunburst'].includes(route._tag)
                        ? playgroundStyles
                        : ['Legend', 'TooltipBox', 'SeriesPointMarker', 'BarSkeleton'].includes(
                              route._tag,
                            )
                          ? atomStyles
                          : route._tag === 'Choropleth'
                            ? mapStyles
                            : utilityRoutes.includes(route._tag)
                              ? utilityStyles
                              : route._tag === 'ProfitLossLine' || route._tag === 'Sparkline'
                                ? chartDeltaStyles
                                : route._tag === 'ParticleLine'
                                  ? particleLineStyles
                                  : route._tag === 'RadialChart'
                                    ? radialStyles
                                    : guideRoutes.has(route._tag)
                                      ? guideStyles
                                      : '',
      )
      .replace('<!--app-html-->', () => rendered.html)
      .replace('<!--app-state-->', () => payload),
  )
}
