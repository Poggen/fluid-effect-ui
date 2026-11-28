import { HtmlHydrate } from '@effect/ui/html'
import { Effect } from 'effect'
import { FunnelBrowserApp } from './funnel-browser-app'
import './funnel-browser-styles.css'
const target = document.querySelector('#app')
const state = document.querySelector('#state')?.textContent
if (!target || !state) throw new Error('SSR fixture missing')
Effect.gen(function* () {
  const root = yield* HtmlHydrate.hydrateEffect(FunnelBrowserApp, {}, target, JSON.parse(state))
  yield* root.adopted
  target.setAttribute('data-adopted', '')
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)

const { FunnelHost } = await import('../chart-core/funnel/host')
const baseline = document.createElement('section')
baseline.id = 'checked-baseline'
baseline.style.width = '640px'
document.body.append(baseline)
let checked: InstanceType<typeof FunnelHost> | undefined
checked = new FunnelHost(
  baseline,
  {
    data: [
      {
        label: 'Visited',
        value: 100,
        displayValue: '100 users',
        gradient: [
          { offset: 0, color: '#60a5fa' },
          { offset: 1, color: '#a78bfa' },
        ],
      },
      { label: 'Signed in', value: 60, color: '#60a5fa' },
      { label: 'Contributed', value: 30, color: '#818cf8' },
    ],
    ariaLabel: 'User conversion',
    ariaDescription: 'Visited, signed in and contributed',
    enterTransition: { type: 'tween', duration: 0.28 },
    staggerDelay: 0.04,
  },
  'checked-funnel',
  [
    {
      label: 'Visited',
      value: 100,
      displayValue: '100 users',
      gradient: [
        { offset: 0, color: '#60a5fa' },
        { offset: 1, color: '#a78bfa' },
      ],
    },
    { label: 'Signed in', value: 60, color: '#60a5fa' },
    { label: 'Contributed', value: 30, color: '#818cf8' },
  ],
  null,
  () => {},
  () => performance.now(),
  (size) => checked?.acceptLayout(size, true),
)
