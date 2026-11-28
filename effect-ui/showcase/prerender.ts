import { Router } from '@effect/ui'
import { HtmlServer } from '@effect/ui/html'
import { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Layer, Schema } from 'effect'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { App } from './src/app'
import { pages, Routes } from './src/routes'

const manifest = Schema.decodeUnknownSync(
  Schema.Record(
    Schema.String,
    Schema.Struct({
      css: Schema.optionalKey(Schema.Array(Schema.String)),
      imports: Schema.optionalKey(Schema.Array(Schema.String)),
    }),
  ),
)(JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8')))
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
const timeSeriesStyles = styleMarkup('src/chart-demos.ts')
const specialtyStyles = styleMarkup('src/specialty-demos.ts')
const tableStyles = styleMarkup('src/table-demos.ts')
const playgroundStyles = styleMarkup('src/chart-playgrounds.ts')
const atomStyles = styleMarkup('src/chart-atom-demos.ts')
const mapStyles = styleMarkup('src/choropleth-demo.ts')
const template = await readFile('dist/index.html', 'utf8')
await mkdir('dist/install/patches', { recursive: true })
await Promise.all([
  copyFile('../../tests/effect-ui-consumer/package.json', 'dist/install/package.json'),
  copyFile(
    '../sdk/ui-kit-22128c6-dialog-keyboard.patch',
    'dist/install/patches/ui-kit-22128c6-dialog-keyboard.patch',
  ),
])
for (const { route } of [...pages, { route: Routes.NotFound({ params: { '*': '404' } }) }]) {
  const url = Routes.print(route)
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
  const path = join('dist', url === '/' ? 'index.html' : url + '.html')
  const payload = JSON.stringify(rendered.state).replaceAll('<', '\\u003c')
  await mkdir(dirname(path), { recursive: true })
  await writeFile(
    path,
    template
      .replace('<!--title-->', () => rendered.head)
      .replace('<!--route-css-->', () =>
        route._tag === 'Pie' || route._tag === 'Ring'
          ? polarStyles
          : ['Bar', 'Composed', 'Candlestick', 'Scatter'].includes(route._tag)
            ? cartesianStyles
            : ['Funnel', 'Heatmap', 'Sankey', 'Radar'].includes(route._tag)
              ? specialtyStyles
              : ['Home', 'Gauge', 'Line', 'Area', 'StatFlow', 'Maximize'].includes(route._tag)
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
                        : '',
      )
      .replace('<!--app-html-->', () => rendered.html)
      .replace('<!--app-state-->', () => payload),
  )
}
