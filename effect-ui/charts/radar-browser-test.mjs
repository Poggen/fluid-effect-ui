import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'radar-contract', ...args], { encoding: 'utf8' })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  browser('open', 'about:blank')
  browser('set', 'media', 'light')
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5417/radar-browser.html')
  browser('wait', '[data-radar-surface] svg')
  browser('wait', '2200')
  results.hydration = evaluate(`(()=>{
  window.radarHost=document.querySelector('[data-effect-radar]');
  window.radarChart=radarHost.querySelector('[data-radar-surface] [role=img][tabindex="0"]');
  window.radarPath=radarHost.querySelector('[data-radar-surface] path[data-complete]');
  window.initialPath=radarPath.getAttribute('d');
  const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);
  return {surfaces:document.querySelectorAll('[data-radar-surface]').length,polygons:radarHost.querySelectorAll('[data-radar-surface] path[data-complete]').length,points:radarHost.querySelectorAll('[data-radar-surface] circle').length,label:radarChart.getAttribute('aria-label'),uniqueIds:new Set(ids).size===ids.length,tableRows:radarHost.querySelectorAll('tbody tr').length,width:radarChart.getBoundingClientRect().width};
 })()`)
  assert(
    results.hydration.polygons === 2 &&
      results.hydration.points === 8 &&
      results.hydration.surfaces === 1 &&
      results.hydration.uniqueIds &&
      results.hydration.tableRows === 4 &&
      results.hydration.label === 'Team skills' &&
      results.hydration.width === 400,
    'Hydration lost source Radar geometry, size or accessibility',
  )
  for (let i = 0; i < 6; i++) browser('press', 'Tab')
  results.keyboardFocus = evaluate(`document.activeElement===radarChart`)
  assert(results.keyboardFocus, 'Keyboard cannot reach source Radar chart')
  browser('press', 'ArrowRight')
  browser('wait', '100')
  results.keyboardHover = evaluate(
    `({event:document.querySelector('output').textContent,paint:radarHost.querySelector('[data-bkm-radar]').getAttribute('data-hover')})`,
  )
  assert(
    results.keyboardHover.event === '1' && results.keyboardHover.paint === '1',
    'Source keyboard focus did not emit native HoverChanged or update source hover',
  )
  browser('press', 'Escape')
  browser('eval', `document.querySelectorAll('button')[0].click()`)
  browser('wait', '100')
  results.update = evaluate(
    `({hostRetained:radarHost===document.querySelector('[data-effect-radar]'),chartRetained:radarChart===radarHost.querySelector('[data-radar-surface] [role=img][tabindex="0"]'),pathRetained:radarPath===radarHost.querySelector('[data-radar-surface] path[data-complete]'),pathChanged:initialPath!==radarPath.getAttribute('d'),value:radarHost.querySelector('tbody tr td').textContent})`,
  )
  assert(
    results.update.hostRetained &&
      results.update.chartRetained &&
      results.update.pathRetained &&
      results.update.pathChanged &&
      results.update.value === '90',
    'Value update replaced stable source surfaces or failed to update geometry/table',
  )
  browser('eval', `document.querySelectorAll('button')[2].click()`)
  browser('wait', '100')
  results.controlled = evaluate(
    `({event:document.querySelector('output').textContent,paint:radarHost.querySelector('[data-bkm-radar]').getAttribute('data-hover')})`,
  )
  assert(
    results.controlled.event === '1' && results.controlled.paint === '1',
    'Controlled focus did not update native source hover',
  )
  browser('eval', `document.querySelectorAll('button')[3].click()`)
  browser('wait', '100')
  results.fixedResize = evaluate(
    `({width:radarChart.getBoundingClientRect().width,height:radarChart.getBoundingClientRect().height,retained:radarChart===radarHost.querySelector('[data-radar-surface] [role=img][tabindex="0"]')})`,
  )
  assert(
    results.fixedResize.width === 320 &&
      results.fixedResize.height === 320 &&
      results.fixedResize.retained,
    'Fixed resize lost source geometry or identity',
  )
  browser('eval', `document.querySelectorAll('button')[4].click()`)
  browser('wait', '200')
  results.fluidResize = evaluate(
    `({width:radarChart.getBoundingClientRect().width,height:radarChart.getBoundingClientRect().height})`,
  )
  assert(
    results.fluidResize.width === 600 && results.fluidResize.height === 600,
    'Responsive source Radar did not fill square parent',
  )
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '50')
  results.cleanup = evaluate(
    `({surfaces:document.querySelectorAll('[data-radar-surface]').length,connected:radarChart.isConnected,animations:radarHost.getAnimations({subtree:true}).length})`,
  )
  assert(
    results.cleanup.surfaces === 0 &&
      !results.cleanup.connected &&
      results.cleanup.animations === 0,
    'Unmount leaked source Radar or animations',
  )
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '[data-radar-surface] svg')
  browser('wait', '100')
  results.entrance = evaluate(
    `(()=>{window.enteringRadar=document.querySelector('[data-radar-surface]');return {incomplete:enteringRadar.querySelectorAll('path[style*="--bkm-radar-area-color"]:not([data-complete])').length,entering:enteringRadar.querySelectorAll('[data-bkm-enter]').length,animations:enteringRadar.getAnimations({subtree:true}).length}})()`,
  )
  assert(
    results.entrance.entering === 1 && results.entrance.incomplete > 0,
    'Entrance cancellation test did not begin during source animation: ' +
      JSON.stringify(results.entrance),
  )
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '50')
  results.cancelledEntrance = evaluate(
    `({connected:enteringRadar.isConnected,animations:enteringRadar.getAnimations({subtree:true}).length})`,
  )
  assert(
    !results.cancelledEntrance.connected && results.cancelledEntrance.animations === 0,
    'Unmount during entrance leaked source animation',
  )
  browser('set', 'media', 'light', 'reduced-motion')
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '[data-radar-surface] svg')
  results.reduced = evaluate(
    `({entering:document.querySelectorAll('[data-radar-surface] [data-bkm-enter]').length,points:document.querySelectorAll('[data-radar-surface] circle').length})`,
  )
  assert(
    results.reduced.entering === 0 && results.reduced.points === 8,
    'Reduced motion did not draw immediate complete Radar',
  )
  results.errors = browser('errors').trim()
  results.console = browser('console').trim()
  assert(results.errors === '' && !results.console.includes('ERROR'), 'Browser runtime errors')
  browser('screenshot', new URL('./radar-browser-receipt.png', import.meta.url).pathname)
  writeFileSync(
    new URL('./radar-browser-receipt.json', import.meta.url),
    JSON.stringify(results, null, 2) + '\n',
  )
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
