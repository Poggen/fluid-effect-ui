import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { BrushBrowserApp } from './brush-browser-app'
import './brush-browser-styles.css'
const target = document.querySelector('#app'),
  state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(BrushBrowserApp, {}, target, JSON.parse(state))
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
