import { HtmlHydrate } from '@effect/ui/html'
import { createInputCopyLayer } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Schema } from 'effect'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { Example } from '../catalog'
import { prepareApp } from './app'
import './styles.css'

const host = document.querySelector<HTMLElement>('#app')
const state = document.querySelector('#state')?.textContent
if (!host || !state) throw new Error('Mapcn requires prerendered markup')
const example = Schema.decodeUnknownSync(Example)(host.dataset.example)

Effect.gen(function* () {
  const App = yield* prepareApp(example)
  const root = yield* HtmlHydrate.hydrateEffect(
    App,
    { example, workerUrl },
    host,
    JSON.parse(state),
  )
  yield* root.adopted
  host.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.provide(createInputCopyLayer(document, navigator)), Effect.scoped, Effect.runFork)
