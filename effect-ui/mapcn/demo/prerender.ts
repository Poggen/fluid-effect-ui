import { HtmlServer } from '@effect/ui/html'
import { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Effect } from 'effect'
import { mapcnEntries } from '../catalog'
import { prepareApp } from './app'

const directory = process.env.MAPCN_OUT_DIR ?? 'dist'
const template = await Bun.file(directory + '/index.html').text()
const workers = Array.from(
  new Bun.Glob('maplibre-gl-worker-*.{js,mjs}').scanSync(directory + '/assets'),
)
const [worker] = workers
if (workers.length !== 1 || worker === undefined)
  throw new Error('Missing unique MapLibre worker output')
const workerUrl = '/mapcn/assets/' + worker
const clipboard = InputCopyWrite.toLayer(() => Effect.die('Clipboard commands require a browser'))
for (const { id, title } of [{ id: 'home', title: 'Maps' } as const, ...mapcnEntries]) {
  const { html, state } = await Effect.runPromise(
    prepareApp(id).pipe(
      Effect.flatMap((App) =>
        HtmlServer.renderToHtml(App, { example: id, workerUrl }, { static: true }),
      ),
      Effect.provide(clipboard),
    ),
  )
  await Bun.write(
    directory + '/' + (id === 'home' ? 'index' : id) + '.html',
    template
      .replace('<!--page-title-->', () => title + ' · Mapcn for Effect UI')
      .replace('<!--page-example-->', () => id)
      .replace('<!--app-html-->', () => html)
      .replace('<!--app-state-->', () => JSON.stringify(state).replaceAll('<', '\\u003c')),
  )
}
