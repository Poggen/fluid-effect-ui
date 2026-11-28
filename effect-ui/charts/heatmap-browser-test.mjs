import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'heatmap-native', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  if (process.argv[3] === 'reduced-motion') browser('set', 'media', 'light', 'reduced-motion')
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5419/heatmap-browser.html')
  browser('wait', '[data-adopted]')
  results.motion = evaluate(`({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})`)
  browser('wait', '--fn', 'document.querySelectorAll("[data-heatmap-surface] rect").length > 40')
  results.hydrated = evaluate(
    `(()=>{window.chart=document.querySelector('[data-effect-heatmap]');window.rect=chart.querySelector('[data-heatmap-surface] rect');window.svg=chart.querySelector('[data-heatmap-surface] svg[role=img]');return {cells:chart.querySelectorAll('[data-heatmap-surface] rect').length,label:svg.getAttribute('aria-label'),description:svg.querySelector('desc')?.textContent,fallbackHidden:chart.querySelector('[data-heatmap-fallback]').hidden}})()`,
  )
  assert(
    results.hydrated.cells > 40 &&
      results.hydrated.label === 'Observed activity' &&
      results.hydrated.description === 'Blank dates are unobserved' &&
      results.hydrated.fallbackHidden,
    'Hydration failed',
  )
  browser('click', '#update')
  results.identity = evaluate(
    `({host:chart===document.querySelector('[data-effect-heatmap]'),rect:rect===chart.querySelector('[data-heatmap-surface] rect'),svg:svg===chart.querySelector('[data-heatmap-surface] svg[role=img]')})`,
  )
  assert(results.identity.host && results.identity.svg, 'Update replaced live chart identity')
  browser('focus', '[data-heatmap-surface] svg[role=img]')
  browser('press', 'ArrowRight')
  browser('wait', '--fn', 'document.querySelector("#observed").textContent !== "null"')
  results.keyboard = evaluate(
    `({observed:document.querySelector('#observed').textContent,tooltip:document.querySelector('[data-heatmap-surface] [role=status]').textContent,visible:!document.querySelector('[data-heatmap-surface] [role=status]').hidden})`,
  )
  assert(
    results.keyboard.visible && results.keyboard.tooltip.includes('68 requests'),
    'Keyboard tooltip absent or wrong serialized label',
  )
  browser(
    'screenshot',
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './heatmap-production-reduced-receipt.png'
        : './heatmap-production-receipt.png',
      import.meta.url,
    ).pathname,
  )
  browser('click', '#toggle')
  results.cleanup = evaluate(
    `({surfaces:document.querySelectorAll('[data-heatmap-surface]').length,connected:rect.isConnected})`,
  )
  assert(results.cleanup.surfaces === 0 && !results.cleanup.connected, 'Unmount leaked chart')
  browser('click', '#toggle')
  browser('wait', '--fn', 'document.querySelectorAll("[data-heatmap-surface] rect").length > 40')
  results.remounted = evaluate(`document.querySelectorAll('[data-heatmap-surface]').length`)
  assert(results.remounted === 1, 'Remount duplicated chart')
  writeFileSync(
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './heatmap-production-reduced-receipt.json'
        : './heatmap-production-receipt.json',
      import.meta.url,
    ),
    JSON.stringify(results, null, 2),
  )
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
