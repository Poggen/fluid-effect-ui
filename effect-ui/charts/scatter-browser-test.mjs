import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'scatter-contract', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
const receipt =
  process.argv[3] ?? new URL('./scatter-browser-receipt.json', import.meta.url).pathname
try {
  browser('open', 'about:blank')
  browser('set', 'media', 'light')
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5415/scatter-browser.html')
  browser('wait', '[data-scatter-surface] svg')
  results.hydration = evaluate(`(()=>{
  window.scatterHost=document.querySelector('[data-effect-scatter]');
  window.scatterSvg=scatterHost.querySelector('[data-scatter-surface] [role=img][tabindex="0"]');
  const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);
  return {height:scatterHost.querySelector('[data-scatter-surface]').getBoundingClientRect().height,gradients:scatterHost.querySelectorAll('[data-scatter-surface] linearGradient').length,resourceStyle:!!scatterHost.querySelector('[data-scatter-surface] style'),surfaces:document.querySelectorAll('[data-scatter-surface]').length,scatters:scatterHost.querySelectorAll('[data-scatter-surface] circle').length,label:scatterSvg.getAttribute('aria-label'),uniqueIds:new Set(ids).size===ids.length,tableRows:scatterHost.querySelectorAll('tbody tr').length};
 })()`)
  assert(
    results.hydration.height === 300 &&
      results.hydration.gradients >= 3 &&
      results.hydration.resourceStyle &&
      results.hydration.scatters === 15 &&
      results.hydration.surfaces === 1 &&
      results.hydration.uniqueIds &&
      results.hydration.tableRows === 3 &&
      results.hydration.label === 'Daily samples',
    'Hydration lost scatter geometry, accessibility or scoped ids',
  )
  browser('press', 'Tab')
  browser('press', 'Tab')
  browser('press', 'Tab')
  results.keyboard = evaluate(`({chartFocused:document.activeElement===scatterSvg})`)
  assert(results.keyboard.chartFocused, 'Keyboard cannot reach live chart after hydration')
  // Finish the entrance before changing data: measured settled update identity.
  browser('wait', '2200')
  browser(
    'eval',
    `window.initialY=scatterHost.querySelector('[data-scatter-surface] circle').getBoundingClientRect().y`,
  )
  browser('eval', `document.querySelectorAll('button')[0].click()`)
  browser('wait', '100')
  results.update = evaluate(
    `({hostRetained:scatterHost===document.querySelector('[data-effect-scatter]'),svgRetained:scatterSvg===scatterHost.querySelector('[data-scatter-surface] [role=img][tabindex="0"]'),geometryChanged:Math.abs(scatterHost.querySelector('[data-scatter-surface] circle').getBoundingClientRect().y-initialY)>1,closeCell:scatterHost.querySelector('tbody tr td')?.textContent,scatters:scatterHost.querySelectorAll('[data-scatter-surface] circle').length})`,
  )
  assert(
    results.update.hostRetained &&
      results.update.svgRetained &&
      results.update.geometryChanged &&
      results.update.closeCell === '18' &&
      results.update.scatters === 15,
    'Data update replaced chart identity or failed to refresh accessible values: ' +
      JSON.stringify(results.update),
  )
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '50')
  results.cleanup = evaluate(
    `({surfaces:document.querySelectorAll('[data-scatter-surface]').length,connected:scatterSvg.isConnected,animations:scatterHost.getAnimations({subtree:true}).length})`,
  )
  assert(
    results.cleanup.surfaces === 0 &&
      !results.cleanup.connected &&
      results.cleanup.animations === 0,
    'Unmount leaked chart or animations',
  )
  browser('set', 'media', 'light', 'reduced-motion')
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '[data-scatter-surface] svg')
  results.reduced = evaluate(
    `({entering:document.querySelectorAll('[data-scatter-surface] .bkm-scatter-enter').length,scatters:document.querySelectorAll('[data-scatter-surface] circle').length})`,
  )
  assert(
    results.reduced.entering === 0 && results.reduced.scatters === 15,
    'Reduced motion retained entrance animation',
  )
  results.errors = browser('errors').trim()
  results.console = browser('console').trim()
  assert(results.errors === '' && !results.console.includes('ERROR'), 'Browser runtime errors')
  browser('screenshot', receipt.replace(/\.json$/, '.png'))
  writeFileSync(receipt, JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
