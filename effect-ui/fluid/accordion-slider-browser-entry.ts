import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { Consumer } from './accordion-slider-browser-app.js'
import './accordion-slider-browser.css'
const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(Consumer, {}, target, JSON.parse(state))
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
