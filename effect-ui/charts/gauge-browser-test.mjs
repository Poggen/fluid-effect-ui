import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const url = process.argv[2]
const receipt = process.argv[3]
if (!url || !receipt) throw new Error('Usage: node gauge-browser-test.mjs URL RECEIPT.json')
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'gauge-native-contract', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  browser('open', url)
  browser('wait', '[data-adopted]')
  results.hydrated = evaluate(`(()=>{
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
    window.gaugeHost=document.querySelector('[data-effect-gauge=arc]');
    window.gaugeSvg=gaugeHost.querySelector('[data-gauge-surface] svg[role=img]');
    window.gaugeNumber=gaugeHost.querySelector('[data-gauge-surface] fk-bklit-number');
    return {surfaces:document.querySelectorAll('[data-gauge-surface]').length,uniqueIds:new Set(ids).size===ids.length,label:gaugeSvg.getAttribute('aria-label')}
  })()`)
  assert(
    results.hydrated.surfaces === 2 && results.hydrated.uniqueIds,
    'Hydration must mount both renderers without duplicate gradient ids',
  )
  browser('eval', `document.querySelector('button').click()`)
  browser('wait', '[data-gauge-surface] svg[aria-label="Gauge: 75%"]')
  results.updated = evaluate(
    `({hostRetained:gaugeHost===document.querySelector('[data-effect-gauge=arc]'),svgRetained:gaugeSvg===gaugeHost.querySelector('[data-gauge-surface] svg[role=img]'),numberRetained:gaugeNumber===gaugeHost.querySelector('[data-gauge-surface] fk-bklit-number'),arcPaths:gaugeHost.querySelectorAll('[data-gauge-surface] path').length,linearPaths:document.querySelectorAll('[data-effect-gauge=linear] [data-gauge-surface] path').length})`,
  )
  assert(
    results.updated.hostRetained && results.updated.svgRetained && results.updated.numberRetained,
    'Value update replaced chart or rolling number identity',
  )
  assert(
    results.updated.arcPaths === 70 && results.updated.linearPaths === 35,
    'Value update did not paint source notch counts',
  )
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  results.released = evaluate(
    `({surfaces:document.querySelectorAll('[data-gauge-surface]').length,svgConnected:gaugeSvg.isConnected,numberConnected:gaugeNumber.isConnected,animations:gaugeHost.getAnimations({subtree:true}).length})`,
  )
  assert(
    results.released.surfaces === 0 &&
      !results.released.svgConnected &&
      !results.released.numberConnected &&
      results.released.animations === 0,
    'Unmount leaked renderer resources',
  )
  results.errors = browser('errors').trim()
  assert(results.errors === '', 'Browser errors: ' + results.errors)
  writeFileSync(receipt, JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
