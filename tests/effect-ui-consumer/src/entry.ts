import { Router } from '@effect/ui'
import { BrowserRouter, HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { App, Routes } from './app'
import './styles.css'

const app = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!app || !state) throw new Error('SSR app and hydration state are required')

Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(App, Router.props(Routes), app, JSON.parse(state))
  yield* root.adopted
  app.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.provide(BrowserRouter.layer({ routes: Routes })), Effect.scoped, Effect.runFork)
