import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'brush-contract-verified', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const result = {}
try {
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5422/brush-browser.html')
  browser('wait', '[data-brush-surface] [data-chart-brush-handle]')
  result.hydration = evaluate(
    `(()=>{window.brushSvg=document.querySelector('[data-brush-surface] svg');window.mainSvg=document.querySelector('[data-time-series-surface] svg')??document.querySelector('svg[tabindex="0"]');const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return {strips:document.querySelectorAll('[data-brush-surface]').length,paths:brushSvg.querySelectorAll('path').length,sliders:document.querySelectorAll('input[type=range]').length,handles:document.querySelectorAll('[data-brush-surface] [data-chart-brush-handle]').length,uniqueIds:new Set(ids).size===ids.length,viewBox:brushSvg.getAttribute('viewBox')}})()`,
  )
  assert(
    result.hydration.strips === 1 &&
      result.hydration.sliders === 2 &&
      result.hydration.handles === 2 &&
      result.hydration.uniqueIds &&
      result.hydration.viewBox === '0 0 640 90',
    'Brush hydration/source native control failed',
  )
  browser('focus', 'input[aria-label="Sample window start"]')
  browser('press', 'ArrowRight')
  browser('wait', '--fn', `document.querySelector('#selection').textContent!=='All'`)
  result.keyboard = evaluate(
    `({range:document.querySelector('#selection').textContent,sameMain:mainSvg===document.querySelector('svg[tabindex="0"]'),sameStrip:brushSvg===document.querySelector('[data-brush-surface] svg'),focused:document.activeElement.getAttribute('aria-label')})`,
  )
  assert(
    result.keyboard.sameMain &&
      result.keyboard.sameStrip &&
      result.keyboard.focused === 'Sample window start' &&
      Number(result.keyboard.range.split(',')[0]) > 1735689600000,
    'Keyboard selection/main chart identity failed',
  )
  const bounds = evaluate(
    `(()=>{const b=document.querySelector('[data-chart-brush-handle="start"]').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`,
  )
  browser('mouse', 'move', String(Math.round(bounds.x)), String(Math.round(bounds.y)))
  browser('mouse', 'down')
  browser('mouse', 'move', String(Math.round(bounds.x + 140)), String(Math.round(bounds.y)))
  browser('mouse', 'up')
  result.pointer = evaluate(
    `({range:document.querySelector('#selection').textContent,sameMain:mainSvg===document.querySelector('svg[tabindex="0"]'),sameStrip:brushSvg===document.querySelector('[data-brush-surface] svg')})`,
  )
  assert(
    result.pointer.range !== result.keyboard.range &&
      result.pointer.sameMain &&
      result.pointer.sameStrip,
    'Native brush drag failed or replaced chart identity',
  )
  browser('screenshot', new URL('./brush-browser-receipt.png', import.meta.url).pathname)
  browser('click', 'button')
  browser('wait', '--fn', `document.querySelector('[data-brush-surface]')===null`)
  result.cleanup = evaluate(
    `({stripConnected:brushSvg.isConnected,mainConnected:mainSvg.isConnected,surfaces:document.querySelectorAll('[data-brush-surface]').length})`,
  )
  assert(
    !result.cleanup.stripConnected &&
      !result.cleanup.mainConnected &&
      result.cleanup.surfaces === 0,
    'Scoped brush cleanup failed',
  )
  result.errors = browser('errors').trim()
  result.console = browser('console').trim()
  assert(!result.errors && !result.console.includes('ERROR'), 'Browser runtime errors')
  writeFileSync(
    new URL('./brush-browser-receipt.json', import.meta.url),
    JSON.stringify(result, null, 2) + '\n',
  )
  console.log(JSON.stringify(result, null, 2))
} finally {
  browser('close')
}
