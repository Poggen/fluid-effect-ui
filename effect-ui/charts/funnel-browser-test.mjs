import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const url = process.argv[2]
const receipt = process.argv[3]
if (!url || !receipt) throw new Error('Usage: node funnel-browser-test.mjs URL RECEIPT.json')
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'funnel-native-contract', ...args], {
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
    'document.querySelectorAll("#checked-baseline path").length===9 && document.querySelectorAll("[data-funnel-surface] path").length===13',
  )
  results.baseline = evaluate(`(()=>{
    window.funnel=document.querySelector('[data-effect-funnel=funnel]');
    window.path=funnel.querySelector('[data-funnel-surface] path');
    window.svg=funnel.querySelector('[data-funnel-surface] svg[role=img]');
    window.nativeHost=funnel.querySelector('[data-funnel-surface] [data-bkm-chart]');
    const reference=document.querySelector('#checked-baseline');
    const nativePaths=[...funnel.querySelectorAll('[data-funnel-surface] path')].map(e=>e.getAttribute('d'));
    const checkedPaths=[...reference.querySelectorAll('path')].map(e=>e.getAttribute('d'));
    const nativeLabels=[...funnel.querySelectorAll('[data-funnel-surface] text')].map(e=>[e.textContent,e.getAttribute('x'),e.getAttribute('y')]);
    const checkedLabels=[...reference.querySelectorAll('text')].map(e=>[e.textContent,e.getAttribute('x'),e.getAttribute('y')]);
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
    return {nativePaths:nativePaths.length,checkedPaths:checkedPaths.length,exactPaths:JSON.stringify(nativePaths)===JSON.stringify(checkedPaths),exactLabels:JSON.stringify(nativeLabels)===JSON.stringify(checkedLabels),uniqueIds:ids.length===new Set(ids).size,hiddenFallbacks:[...document.querySelectorAll('[data-funnel-fallback]')].every(e=>e.hidden),label:svg.getAttribute('aria-label'),description:svg.querySelector('desc')?.textContent};
  })()`)
  assert(
    results.baseline.exactPaths && results.baseline.exactLabels,
    'Native drawing differs from checked source baseline: ' + JSON.stringify(results.baseline),
  )
  assert(
    results.baseline.uniqueIds && results.baseline.hiddenFallbacks,
    'SSR/hydration scoping failure',
  )
  assert(
    results.baseline.label === 'User conversion' &&
      results.baseline.description === 'Visited, signed in and contributed',
    'Accessible chart contract lost',
  )
  browser('click', '#update')
  results.updated = evaluate(
    `({host:funnel===document.querySelector('[data-effect-funnel=funnel]'),path:path===funnel.querySelector('[data-funnel-surface] path'),svg:svg===funnel.querySelector('[data-funnel-surface] svg[role=img]'),display:funnel.querySelector('[data-funnel-surface]').textContent.includes('180 users')})`,
  )
  assert(
    Object.values(results.updated).every(Boolean),
    'Update lost chart identity or displayValue',
  )
  browser('focus', '[data-effect-funnel=funnel] [data-funnel-surface] svg[role=img]')
  browser('press', 'ArrowRight')
  results.keyboard = evaluate(
    `({index:document.querySelector('#observed').textContent,hover:nativeHost.dataset.hover})`,
  )
  assert(
    results.keyboard.index === '1' && results.keyboard.hover === '1',
    'Keyboard native event/paint mismatch',
  )
  browser('press', 'ArrowRight')
  results.keyboardNext = evaluate(
    `({index:document.querySelector('#observed').textContent,hover:nativeHost.dataset.hover})`,
  )
  assert(
    results.keyboardNext.index === '2' && results.keyboardNext.hover === '2',
    'Keyboard traversal failed',
  )
  browser('click', '#control')
  results.controlled = evaluate(
    `({index:document.querySelector('#observed').textContent,hover:nativeHost.dataset.hover,path:path===funnel.querySelector('[data-funnel-surface] path')})`,
  )
  assert(
    results.controlled.index === '1' && results.controlled.hover === '1' && results.controlled.path,
    'Controlled focus replaced chart or failed',
  )
  browser('screenshot', receipt.replace(/\.json$/, '.png'))
  browser('click', '#toggle')
  results.released = evaluate(
    `({surfaces:document.querySelectorAll('[data-funnel-surface]').length,pathConnected:path.isConnected,animations:nativeHost.getAnimations({subtree:true}).filter(a=>a.playState==='running').length})`,
  )
  assert(
    results.released.surfaces === 0 &&
      !results.released.pathConnected &&
      results.released.animations === 0,
    'Unmount leaked Funnel resources',
  )
  for (let i = 0; i < 6; i++) browser('click', '#toggle')
  results.remount = evaluate(`document.querySelectorAll('[data-funnel-surface]').length`)
  assert(results.remount === 0, 'Repeated mount/unmount leaked surfaces')
  browser('click', '#toggle')
  browser('set', 'media', 'light', 'reduced-motion')
  results.liveReduced = evaluate(
    `(()=>{const host=document.querySelector('[data-effect-funnel=funnel] [data-funnel-surface] [data-bkm-chart]');return {activeAnimations:host.getAnimations({subtree:true}).filter(a=>a.playState==='running').length,scales:[...host.querySelectorAll('.bkm-fr')].map(e=>getComputedStyle(e).scale)};})()`,
  )
  assert(
    results.liveReduced.activeAnimations === 0 &&
      results.liveReduced.scales.every((v) => v === 'none'),
    'Live reduced-motion preference failed',
  )
  browser('reload')
  browser('wait', '[data-adopted]')
  browser('wait', '--fn', 'document.querySelectorAll("[data-funnel-surface] path").length===13')
  browser('focus', '[data-effect-funnel=funnel] [data-funnel-surface] svg[role=img]')
  browser('press', 'ArrowRight')
  results.reduced = evaluate(
    `(()=>{ const host=document.querySelector('[data-effect-funnel=funnel] [data-funnel-surface] [data-bkm-chart]'); return {media:matchMedia('(prefers-reduced-motion: reduce)').matches,activeAnimations:host.getAnimations({subtree:true}).filter(a=>a.playState==='running').length,scales:[...host.querySelectorAll('.bkm-fr')].map(e=>getComputedStyle(e).scale),index:document.querySelector('#observed').textContent};})()`,
  )
  assert(
    results.reduced.media &&
      results.reduced.activeAnimations === 0 &&
      results.reduced.scales.every((v) => v === 'none') &&
      results.reduced.index === '1',
    'Reduced motion/focus regression: ' + JSON.stringify(results.reduced),
  )
  results.errors = browser('errors').trim()
  assert(results.errors === '', 'Browser errors: ' + results.errors)
  writeFileSync(receipt, JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
