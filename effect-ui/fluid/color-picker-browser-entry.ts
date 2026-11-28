import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { ColorPickerBrowserApp } from './color-picker-browser-app'
import './color-picker-browser.css'
const target = document.querySelector('#app')
const state = document.querySelector('#ssr-state')?.textContent
if (!target || !state) throw new Error('SSR picker fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(
    ColorPickerBrowserApp,
    {},
    target,
    JSON.parse(state),
  )
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
