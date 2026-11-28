import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { ResponsiveSidebarFixture } from './sidebar-shell-responsive.fixture.js'
import './native-menu-browser.css'

const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('Sidebar SSR fixture is missing')

Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(
    ResponsiveSidebarFixture,
    {},
    target,
    JSON.parse(state),
  )
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
