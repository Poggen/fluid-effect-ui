import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { CandlestickBrowserApp } from './candlestick-browser-app'
import './candlestick-browser-styles.css'
const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(
    CandlestickBrowserApp,
    {},
    target,
    JSON.parse(state),
  )
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
