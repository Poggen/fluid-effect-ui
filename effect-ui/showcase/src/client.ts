import { Router } from '@effect/ui'
import { BrowserRouter, HtmlHydrate } from '@effect/ui/html'
import { createInputCopyLayer } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Layer } from 'effect'
import { App, preloadDocumentation } from './app'
import { Routes } from './routes'
import './styles.css'

const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('Showcase SSR markup required')

Effect.gen(function* () {
  yield* Effect.promise(() => Promise.resolve(preloadDocumentation(window.location.pathname)))
  const root = yield* HtmlHydrate.hydrateEffect(
    App,
    Router.props(Routes),
    target,
    JSON.parse(state),
  )
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  document.dispatchEvent(new Event('showcase:adopted'))
  return yield* Effect.never
}).pipe(
  Effect.provide(
    Layer.merge(BrowserRouter.layer({ routes: Routes }), createInputCopyLayer(document, navigator)),
  ),
  Effect.scoped,
  Effect.runFork,
)
