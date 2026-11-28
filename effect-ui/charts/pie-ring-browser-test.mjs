import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const url = process.argv[2]
const receipt = process.argv[3]
if (!url || !receipt) throw new Error('Usage: node pie-ring-browser-test.mjs URL RECEIPT.json')
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'polar-native-contract', ...args], {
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
  browser(
    'wait',
    '--fn',
    'document.querySelectorAll("[data-effect-ring] [data-polar-surface] path").length === 4',
  )
  results.hydrated = evaluate(`(()=>{
    window.pie=document.querySelector('[data-effect-pie]'); window.ring=document.querySelector('[data-effect-ring]');
    window.piePath=pie.querySelector('[data-polar-surface] path'); window.ringPath=ring.querySelector('[data-polar-surface] path');
    window.pieNumber=pie.querySelector('fk-polar-number'); window.ringNumber=ring.querySelector('fk-polar-number');
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
    return {surfaces:document.querySelectorAll('[data-polar-surface]').length,uniqueIds:new Set(ids).size===ids.length,piePaths:pie.querySelectorAll('[data-polar-surface] path').length,ringPaths:ring.querySelectorAll('[data-polar-surface] path').length,scopedGradient:!!document.querySelector('#pie-live-gradient'),hiddenFallbacks:[...document.querySelectorAll('[data-polar-fallback]')].every(e=>e.hidden)}
  })()`)
  assert(
    results.hydrated.surfaces === 2 &&
      results.hydrated.uniqueIds &&
      results.hydrated.scopedGradient &&
      results.hydrated.hiddenFallbacks,
    'Native hydration/paint scoping failed',
  )
  browser('click', '#update')
  results.updated = evaluate(
    `({pieHost:pie===document.querySelector('[data-effect-pie]'),ringHost:ring===document.querySelector('[data-effect-ring]'),piePath:piePath===pie.querySelector('[data-polar-surface] path'),ringPath:ringPath===ring.querySelector('[data-polar-surface] path'),pieNumber:pieNumber===pie.querySelector('fk-polar-number'),ringNumber:ringNumber===ring.querySelector('fk-polar-number')})`,
  )
  assert(
    Object.values(results.updated).every(Boolean),
    'Data update replaced chart/path/rolling number identity',
  )
  browser('focus', '[data-effect-pie] [data-polar-surface] [role=img]')
  browser('press', 'ArrowRight')
  results.pieKeyboard = evaluate(
    `({index:document.querySelector('#observed').textContent,hover:pie.querySelector('[data-polar-surface] [data-bkm-chart]').dataset.hover})`,
  )
  assert(
    results.pieKeyboard.index !== 'null' && results.pieKeyboard.index === results.pieKeyboard.hover,
    'Pie keyboard event/center synchronization failed: ' + JSON.stringify(results.pieKeyboard),
  )
  browser('focus', '[data-effect-ring] [data-polar-surface] .ts-chart[role=img]')
  browser('press', 'ArrowRight')
  results.ringKeyboard = evaluate(
    `({index:document.querySelector('#observed').textContent,hover:ring.querySelector('[data-polar-surface] [data-bkm-chart]').dataset.hover})`,
  )
  assert(
    results.ringKeyboard.index !== 'null' &&
      results.ringKeyboard.index === results.ringKeyboard.hover,
    'Ring keyboard event/center synchronization failed',
  )
  browser('screenshot', receipt.replace(/\.json$/, '.png'))
  browser('click', '#toggle')
  results.released = evaluate(
    `({surfaces:document.querySelectorAll('[data-polar-surface]').length,pieConnected:piePath.isConnected,ringConnected:ringPath.isConnected,pieAnimations:pie.getAnimations({subtree:true}).length,ringAnimations:ring.getAnimations({subtree:true}).length})`,
  )
  assert(
    results.released.surfaces === 0 &&
      !results.released.pieConnected &&
      !results.released.ringConnected &&
      results.released.pieAnimations === 0 &&
      results.released.ringAnimations === 0,
    'Unmount leaked polar drawing resources',
  )
  for (let i = 0; i < 6; i++) browser('click', '#toggle')
  results.remount = evaluate(
    `({surfaces:document.querySelectorAll('[data-polar-surface]').length})`,
  )
  assert(results.remount.surfaces === 0, 'Repeated mount/unmount leaked surfaces')
  results.errors = browser('errors').trim()
  assert(results.errors === '', 'Browser errors: ' + results.errors)
  writeFileSync(receipt, JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
