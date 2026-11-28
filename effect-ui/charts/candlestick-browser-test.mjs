import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'candlestick-contract', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
const receipt =
  process.argv[3] ?? new URL('./candlestick-browser-receipt.json', import.meta.url).pathname
try {
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5413/candlestick-browser.html')
  browser('wait', '[data-candlestick-surface] svg')
  results.hydration = evaluate(`(()=>{
  window.candleHost=document.querySelector('[data-effect-candlestick]');
  window.candleSvg=candleHost.querySelector('[data-candlestick-surface] svg');
  const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);
  return {surfaces:document.querySelectorAll('[data-candlestick-surface]').length,candles:candleHost.querySelectorAll('[data-candlestick-surface] .bkm-candle').length,label:candleSvg.getAttribute('aria-label'),uniqueIds:new Set(ids).size===ids.length,tableRows:candleHost.querySelectorAll('tbody tr').length};
 })()`)
  assert(
    results.hydration.candles === 3 &&
      results.hydration.surfaces === 1 &&
      results.hydration.uniqueIds &&
      results.hydration.tableRows === 3 &&
      results.hydration.label === 'Daily prices',
    'Hydration lost candle geometry, accessibility or scoped ids',
  )
  browser('press', 'Tab')
  browser('press', 'Tab')
  browser('press', 'Tab')
  results.keyboard = evaluate(`({chartFocused:document.activeElement===candleSvg})`)
  assert(results.keyboard.chartFocused, 'Keyboard cannot reach live chart after hydration')
  // Finish the entrance before changing data: measured settled update identity.
  browser('wait', '2200')
  browser(
    'eval',
    `window.initialY=candleHost.querySelector('[data-candlestick-surface] rect[class$="-body"]').getBoundingClientRect().y`,
  )
  browser('eval', `document.querySelectorAll('button')[0].click()`)
  browser('wait', '100')
  results.update = evaluate(
    `({hostRetained:candleHost===document.querySelector('[data-effect-candlestick]'),svgRetained:candleSvg===candleHost.querySelector('[data-candlestick-surface] svg'),geometryChanged:Math.abs(candleHost.querySelector('[data-candlestick-surface] rect[class$="-body"]').getBoundingClientRect().y-initialY)>1,closeCell:candleHost.querySelector('tbody tr td:last-child')?.textContent,candles:candleHost.querySelectorAll('[data-candlestick-surface] .bkm-candle').length})`,
  )
  assert(
    results.update.hostRetained &&
      results.update.svgRetained &&
      results.update.geometryChanged &&
      results.update.closeCell === '18' &&
      results.update.candles === 3,
    'Data update replaced chart identity or failed to refresh accessible values: ' +
      JSON.stringify(results.update),
  )
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '50')
  results.cleanup = evaluate(
    `({surfaces:document.querySelectorAll('[data-candlestick-surface]').length,connected:candleSvg.isConnected,animations:candleHost.getAnimations({subtree:true}).length})`,
  )
  assert(
    results.cleanup.surfaces === 0 &&
      !results.cleanup.connected &&
      results.cleanup.animations === 0,
    'Unmount leaked chart or animations',
  )
  browser('set', 'media', 'light', 'reduced-motion')
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '[data-candlestick-surface] svg')
  results.reduced = evaluate(
    `({entering:document.querySelectorAll('[data-candlestick-surface] .bkm-candle-enter').length,candles:document.querySelectorAll('[data-candlestick-surface] .bkm-candle').length})`,
  )
  assert(
    results.reduced.entering === 0 && results.reduced.candles === 3,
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
