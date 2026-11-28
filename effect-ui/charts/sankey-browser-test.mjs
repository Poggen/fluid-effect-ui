import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'sankey-native', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  if (process.argv[3] === 'reduced-motion') browser('set', 'media', 'light', 'reduced-motion')
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5420/sankey-browser.html')
  browser('wait', '[data-adopted]')
  results.motion = evaluate(`({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})`)
  browser('wait', '--fn', 'document.querySelectorAll("[data-sankey-surface] path").length === 2')
  results.hydrated = evaluate(
    `(()=>{window.chart=document.querySelector('[data-effect-sankey]');window.path=chart.querySelector('[data-sankey-surface] path');window.svg=chart.querySelector('[data-sankey-surface] svg[role=img]');return {paths:chart.querySelectorAll('[data-sankey-surface] path').length,label:svg.getAttribute('aria-label'),fallbackHidden:chart.querySelector('[data-sankey-fallback]').hidden,tooltip:!!document.querySelector('#flow-live-tooltip')}})()`,
  )
  assert(
    results.hydrated.paths === 2 &&
      results.hydrated.label === 'Journey users' &&
      results.hydrated.fallbackHidden &&
      results.hydrated.tooltip,
    'Hydration failed',
  )
  browser('click', '#update')
  results.identity = evaluate(
    `({host:chart===document.querySelector('[data-effect-sankey]'),path:path===chart.querySelector('[data-sankey-surface] path'),svg:svg===chart.querySelector('[data-sankey-surface] svg[role=img]')})`,
  )
  assert(Object.values(results.identity).every(Boolean), 'Update replaced live chart identity')
  browser('focus', '[data-sankey-surface] svg[role=img]')
  browser('press', 'ArrowRight')
  browser('wait', '--fn', 'document.querySelector("#observed").textContent !== "null"')
  results.keyboard = evaluate(
    `({observed:document.querySelector('#observed').textContent,tooltip:document.querySelector('#flow-live-tooltip').textContent,visible:!document.querySelector('#flow-live-tooltip').hidden})`,
  )
  assert(
    results.keyboard.visible && results.keyboard.tooltip.includes('users'),
    'Keyboard tooltip absent or wrong serialized label',
  )
  browser('wait', '700')
  browser(
    'screenshot',
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './sankey-production-reduced-receipt.png'
        : './sankey-production-receipt.png',
      import.meta.url,
    ).pathname,
  )
  browser('click', '#toggle')
  results.cleanup = evaluate(
    `({surfaces:document.querySelectorAll('[data-sankey-surface]').length,connected:path.isConnected,tooltip:!!document.querySelector('#flow-live-tooltip')})`,
  )
  assert(
    results.cleanup.surfaces === 0 && !results.cleanup.connected && !results.cleanup.tooltip,
    'Unmount leaked chart/tooltip',
  )
  browser('click', '#toggle')
  browser('wait', '--fn', 'document.querySelectorAll("[data-sankey-surface] path").length === 2')
  results.remounted = evaluate(`document.querySelectorAll('[data-sankey-surface]').length`)
  assert(results.remounted === 1, 'Remount duplicated chart')
  writeFileSync(
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './sankey-production-reduced-receipt.json'
        : './sankey-production-receipt.json',
      import.meta.url,
    ),
    JSON.stringify(results, null, 2),
  )
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
