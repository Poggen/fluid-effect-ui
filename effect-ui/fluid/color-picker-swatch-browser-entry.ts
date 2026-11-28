import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { ColorSwatchBrowserApp } from './color-picker-swatch-browser-app.js'
import './color-picker-browser.css'
const target = document.querySelector('#app')
const state = document.querySelector('#ssr-state')?.textContent
if (!target || !state) throw new Error('Swatch SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(
    ColorSwatchBrowserApp,
    {},
    target,
    JSON.parse(state),
  )
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
