import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'live-line-contract', ...args], { encoding: 'utf8' })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const result = {}
try {
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5421/live-line-browser.html')
  browser('wait', '[data-live-line-surface] svg[tabindex="0"]')
  result.hydration = evaluate(
    `(()=>{window.liveHost=document.querySelector('[data-effect-live-line]');window.liveSvg=liveHost.querySelector('svg[tabindex="0"]');window.livePath=liveSvg.querySelector('path[data-ts-key^="live:line:"]');const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return {surfaces:document.querySelectorAll('[data-live-line-surface]').length,width:liveSvg.getAttribute('viewBox'),paths:liveSvg.querySelectorAll('path').length,rows:liveHost.querySelectorAll('tbody tr').length,label:liveSvg.getAttribute('aria-label'),uniqueIds:new Set(ids).size===ids.length}})()`,
  )
  assert(
    result.hydration.surfaces === 1 &&
      result.hydration.rows === 35 &&
      result.hydration.label === 'Live sample values' &&
      result.hydration.uniqueIds &&
      result.hydration.width === '0 0 640 300',
    'Hydration or source geometry failed',
  )
  browser(
    'wait',
    '--fn',
    `document.querySelector('[data-bkm-chart="liveline"]').hasAttribute('data-bkm-rolling')`,
  )
  browser('eval', `document.querySelector('button').click()`)
  browser('wait', '--fn', `document.querySelectorAll('tbody tr').length===36`)
  result.update = evaluate(
    `({sameSvg:liveSvg===document.querySelector('svg[tabindex="0"]'),samePath:livePath===liveSvg.querySelector('path[data-ts-key^="live:line:"]'),rolling:document.querySelector('[data-bkm-chart="liveline"]').hasAttribute('data-bkm-rolling'),badCoordinates:/NaN|Infinity/.test(liveSvg.innerHTML)})`,
  )
  assert(
    result.update.sameSvg &&
      result.update.samePath &&
      result.update.rolling &&
      !result.update.badCoordinates,
    'Update lost chart/path identity or rolling',
  )
  browser('focus', 'svg[tabindex="0"]')
  browser('press', 'ArrowLeft')
  result.keyboard = evaluate(
    `({focused:document.activeElement===liveSvg,tooltip:document.querySelector('[data-live-line-tooltip]').hidden===false,content:document.querySelector('[data-live-line-tooltip]').textContent})`,
  )
  assert(
    result.keyboard.focused && result.keyboard.tooltip && result.keyboard.content.length > 3,
    'Keyboard tooltip failed',
  )
  browser('screenshot', new URL('./live-line-browser-receipt.png', import.meta.url).pathname)
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '--fn', `document.querySelector('[data-live-line-surface]')===null`)
  result.cleanup = evaluate(
    `({connected:liveSvg.isConnected,animations:liveHost.getAnimations({subtree:true}).length,surfaces:document.querySelectorAll('[data-live-line-surface]').length})`,
  )
  assert(
    !result.cleanup.connected && result.cleanup.animations === 0 && result.cleanup.surfaces === 0,
    'Unmount retained chart/animations',
  )
  browser('set', 'media', 'reduced-motion', 'reduce')
  browser('eval', `document.querySelectorAll('button')[1].click()`)
  browser('wait', '[data-live-line-surface] svg[tabindex="0"]')
  result.reduced = evaluate(
    `({rolling:document.querySelector('[data-bkm-chart="liveline"]').hasAttribute('data-bkm-rolling'),animations:document.getAnimations().filter(a=>a.playState==='running').length,paths:document.querySelectorAll('[data-live-line-surface] path').length})`,
  )
  assert(
    !result.reduced.rolling && result.reduced.animations === 0 && result.reduced.paths > 1,
    'Reduced motion retained stream animation',
  )
  result.errors = browser('errors').trim()
  result.console = browser('console').trim()
  assert(result.errors === '' && !result.console.includes('ERROR'), 'Runtime errors')
  writeFileSync(
    new URL('./live-line-browser-receipt.json', import.meta.url),
    JSON.stringify(result, null, 2) + '\n',
  )
  console.log(JSON.stringify(result, null, 2))
} finally {
  browser('close')
}
