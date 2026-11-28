import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'sunburst-native', ...args], { encoding: 'utf8' })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  if (process.argv[3] === 'reduced-motion') browser('set', 'media', 'light', 'reduced-motion')
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5426/sunburst-browser.html')
  browser('wait', '[data-adopted]')
  browser(
    'wait',
    '--fn',
    'document.querySelectorAll("[data-effect-sunburst=hierarchy] [data-sunburst-surface] path").length > 4',
  )
  results.motion = evaluate(`({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})`)
  results.hydrated = evaluate(
    `(()=>{window.chart=document.querySelector('[data-effect-sunburst=hierarchy]');window.live=chart.querySelector('[data-sunburst-surface]');window.svg=live.querySelector('div[role=img]');window.path=live.querySelector('path');return {paths:live.querySelectorAll('path').length,label:svg.getAttribute('aria-label'),fallbackHidden:chart.querySelector('[data-sunburst-fallback]').hidden,ssrPaths:chart.querySelectorAll('[data-sunburst-fallback] path').length}})()`,
  )
  assert(
    results.hydrated.paths > 4 &&
      results.hydrated.label === 'Revenue hierarchy' &&
      results.hydrated.fallbackHidden &&
      results.hydrated.ssrPaths === 4,
    'Hydration failed',
  )
  browser('wait', '2600')
  const initialGeometry = evaluate(
    `Array.from(live.querySelectorAll('path'), n => n.getAttribute('d'))`,
  )
  browser('click', '#update')
  results.identity = evaluate(
    `({host:chart===document.querySelector('[data-effect-sunburst=hierarchy]'),path:path===live.querySelector('path'),svg:svg===live.querySelector('div[role=img]')})`,
  )
  assert(Object.values(results.identity).every(Boolean), 'Update replaced chart identity')
  browser('wait', '1400')
  results.valueUpdated =
    JSON.stringify(initialGeometry) !==
    JSON.stringify(evaluate(`Array.from(live.querySelectorAll('path'), n => n.getAttribute('d'))`))
  assert(results.valueUpdated, 'Prop update did not change geometry')
  browser('wait', '2500')
  browser('focus', '[data-effect-sunburst=hierarchy] [data-sunburst-surface] div[role=img]')
  browser('press', 'Home')
  browser('wait', '--fn', 'document.querySelector("#observed").textContent !== "null"')
  results.keyboard = evaluate(
    `({index:document.querySelector('#observed').textContent,hint:chart.querySelector('.bk-sb-hint').textContent})`,
  )
  assert(results.keyboard.hint.includes('Alpha'), 'Keyboard hover absent')
  browser('press', 'Enter')
  browser('wait', '--fn', 'document.querySelector("#focused").textContent === "Root / Alpha"')
  browser('wait', '1000')
  results.zoom = evaluate(
    `({focus:document.querySelector('#focused').textContent,breadcrumb:chart.querySelector('nav').textContent,focused:document.activeElement?.getAttribute('aria-label')})`,
  )
  assert(results.zoom.breadcrumb.includes('Alpha'), 'Drill-down breadcrumb absent')
  browser('press', 'Escape')
  browser('wait', '--fn', 'document.querySelector("#focused").textContent === "Root"')
  results.escape = evaluate(`document.querySelector('#focused').textContent`)
  browser('wait', '1000')
  browser('press', 'Home')
  browser('press', 'Enter')
  browser('wait', '--fn', 'document.querySelector("#focused").textContent === "Root / Alpha"')
  browser('scrollintoview', '[data-effect-sunburst=hierarchy] nav button:first-child')
  browser('click', '[data-effect-sunburst=hierarchy] nav button:first-child')
  browser('wait', '--fn', 'document.querySelector("#focused").textContent === "Root"')
  results.breadcrumb = evaluate(`document.querySelector('#focused').textContent`)
  browser('scrollintoview', '#control')
  browser('click', '#control')
  browser('focus', '[data-effect-sunburst=hierarchy] [data-sunburst-surface] div[role=img]')
  browser('press', 'Home')
  browser('press', 'Enter')
  browser('wait', '--fn', 'document.querySelector("#focused").textContent === "Root / Alpha"')
  browser('wait', '1000')
  browser('press', 'Escape')
  browser('wait', '--fn', 'document.querySelector("#focused").textContent === "Root"')
  results.controlled = evaluate(
    `({focus:document.querySelector('#focused').textContent,breadcrumb:chart.querySelector('nav').textContent})`,
  )
  assert(results.controlled.breadcrumb === 'Root', 'Controlled event/prop roundtrip failed')
  browser(
    'screenshot',
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './sunburst-production-reduced-receipt.png'
        : './sunburst-production-receipt.png',
      import.meta.url,
    ).pathname,
  )
  browser('scrollintoview', '#toggle')
  browser('click', '#toggle')
  results.cleanup = evaluate(
    `({surfaces:document.querySelectorAll('[data-effect-sunburst=hierarchy] [data-sunburst-surface]').length,connected:path.isConnected})`,
  )
  assert(results.cleanup.surfaces === 0 && !results.cleanup.connected, 'Unmount leaked chart')
  browser('scrollintoview', '#toggle')
  browser('click', '#toggle')
  browser(
    'wait',
    '--fn',
    'document.querySelectorAll("[data-effect-sunburst=hierarchy] [data-sunburst-surface] path").length > 4',
  )
  results.remounted = evaluate(
    `document.querySelectorAll('[data-effect-sunburst=hierarchy] [data-sunburst-surface]').length`,
  )
  assert(results.remounted === 1, 'Remount duplicated chart')
  const errors = browser('errors').trim()
  assert(errors === '', `Browser errors: ${errors}`)
  writeFileSync(
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './sunburst-production-reduced-receipt.json'
        : './sunburst-production-receipt.json',
      import.meta.url,
    ),
    JSON.stringify(results, null, 2),
  )
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
