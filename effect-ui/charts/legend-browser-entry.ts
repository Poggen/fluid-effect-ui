import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { LegendBrowserApp } from './legend-browser-app'
import './legend-browser-styles.css'
declare global {
  interface Window {
    markerEntrances: Animation[]
  }
}
window.markerEntrances = []
const animate = Element.prototype.animate
Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
  const animation = animate.apply(this, args)
  if (this.hasAttribute('data-bkm-series-point-enter')) window.markerEntrances.push(animation)
  return animation
}
const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(LegendBrowserApp, {}, target, JSON.parse(state))
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
