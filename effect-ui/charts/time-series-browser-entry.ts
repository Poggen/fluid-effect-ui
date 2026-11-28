import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { TimeSeriesBrowserApp } from './time-series-browser-app'
import './time-series-browser-styles.css'
declare global {
  interface Window {
    timeSeriesEntrance: Array<{ at: number; width: number; phase: string }>
    timeSeriesEntranceComplete: boolean
  }
}
window.timeSeriesEntrance = []
window.timeSeriesEntranceComplete = false
const began = performance.now()
const sample = () => {
  const rect = document.querySelector('#report-live-series-reveal rect')
  const root = document.querySelector<HTMLElement>('[data-effect-chart=report]')
  if (rect !== null)
    window.timeSeriesEntrance.push({
      at: performance.now() - began,
      width: parseFloat(rect.getAttribute('width') ?? '0'),
      phase: root?.dataset.chartPhase ?? '',
    })
  if (performance.now() - began < 900) requestAnimationFrame(sample)
  else window.timeSeriesEntranceComplete = true
}
requestAnimationFrame(sample)
const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(TimeSeriesBrowserApp, {}, target, JSON.parse(state))
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
