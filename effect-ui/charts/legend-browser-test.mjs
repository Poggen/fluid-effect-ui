import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const url = process.argv[2],
  receipt = process.argv[3]
if (!url || !receipt) throw new Error('Usage: node legend-browser-test.mjs URL RECEIPT.json')
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'native-chart-atoms-contract', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const click = (label) => browser('find', 'role', 'button', 'click', '--name', label, '--exact')
const results = {}
const metrics = `(()=>{const selectors=['#basic button','#basic .bk-legend-row','#basic .bk-legend-marker','#progress .bk-legend-progress-track','#progress .bk-legend-indicator','#composable .bk-legend-item'];return Object.fromEntries(selectors.map(selector=>[selector,[...document.querySelectorAll(selector)].map(element=>{const r=element.getBoundingClientRect(),s=getComputedStyle(element);return {width:r.width,height:r.height,fontSize:s.fontSize,color:s.color,background:s.backgroundColor,borderRadius:s.borderRadius,padding:s.padding,gap:s.gap}})]))})()`
try {
  const baselineUrl = new URL('./legend-baseline.html', url).href
  browser('open', baselineUrl)
  browser('wait', '#basic-item-0')
  const baseline = evaluate(metrics)
  browser('screenshot', '--full', receipt.replace(/\.json$/, '-source-baseline.png'))
  browser('open', url)
  browser('wait', '[data-adopted]')
  const native = evaluate(metrics)
  results.sourceParity = {
    baseline,
    native,
    equal: JSON.stringify(baseline) === JSON.stringify(native),
  }
  assert(
    results.sourceParity.equal,
    'Checked Foldkit vs native computed geometry/styles differ: ' +
      JSON.stringify(results.sourceParity),
  )
  results.hydrated = evaluate(
    `(()=>{window.marker=document.querySelector('[data-bkm-series-point-enter]');window.tip=document.querySelector('#tooltip');window.markerAnimations=[];const animate=marker.animate.bind(marker);marker.animate=(...args)=>{const a=animate(...args);markerAnimations.push(a);return a};window.firstBars=[...document.querySelectorAll('#bars > g > rect')].map(e=>e.getAttribute('height'));return {tooltipParent:tip.parentElement.id,rings:marker.querySelectorAll('circle').length,bars:firstBars.length,measurement:document.querySelector('#measurement').textContent,bodyBackground:getComputedStyle(tip.querySelector('.ts-chart-tooltip__body')).backgroundColor}})()`,
  )
  assert(
    results.hydrated.tooltipParent === 'portal-a' &&
      results.hydrated.rings === 3 &&
      results.hydrated.bars === 12 &&
      Number(results.hydrated.measurement) > 0,
    'Hydration contract failed',
  )
  browser('hover', '#basic-item-1')
  browser('wait', '--fn', 'document.querySelector("#hover").textContent === "1"')
  results.hover = evaluate(
    `({parent:document.querySelector('#hover').textContent,active:document.querySelector('#basic-item-1').hasAttribute('data-hovered'),faded:document.querySelector('#basic-item-0').classList.contains('bk-faded')})`,
  )
  assert(results.hover.active && results.hover.faded, 'Controlled hover styles failed')
  browser('focus', '#basic-item-0')
  browser('wait', '--fn', 'document.querySelector("#hover").textContent === "0"')
  results.keyboard = evaluate(
    `({active:document.activeElement.id,hover:document.querySelector('#hover').textContent})`,
  )
  browser('press', 'Tab')
  browser('wait', '--fn', 'document.activeElement.id === "basic-item-1"')
  click('Focus costs')
  browser('wait', '--fn', 'document.activeElement.id === "basic-item-1"')
  results.requestFocus = evaluate(
    `({active:document.activeElement.id,hover:document.querySelector('#hover').textContent})`,
  )
  assert(
    results.requestFocus.hover === '1',
    'Programmatic focus must route source focus hover intent',
  )
  click('Update marker')
  results.positionOnly = evaluate(
    `({same:marker===document.querySelector('[data-bkm-series-point-enter]'),animations:markerAnimations.length,transform:marker.parentElement.getAttribute('transform')})`,
  )
  assert(
    results.positionOnly.same &&
      results.positionOnly.animations === 0 &&
      results.positionOnly.transform === 'translate(80, 24)',
    'Position-only update restarted marker entrance',
  )
  click('Advance epoch')
  results.signedZero = evaluate(
    `({animations:markerAnimations.length,duration:markerAnimations[0]?.effect.getTiming().duration,tokens:JSON.parse(marker.getAttribute('data-bkm-series-point-enter'))})`,
  )
  assert(
    results.signedZero.animations === 1 &&
      results.signedZero.duration === 400 &&
      results.signedZero.tokens[2] === '-0',
    'Signed zero must create a distinct physical entrance',
  )
  click('Advance epoch')
  click('Advance epoch')
  results.nan = evaluate(
    `({animations:markerAnimations.length,previousCancelled:markerAnimations[0].playState==='idle',epoch:JSON.parse(marker.getAttribute('data-bkm-series-point-enter'))[2]})`,
  )
  assert(
    results.nan.animations === 2 && results.nan.previousCancelled && results.nan.epoch === 'NaN',
    'Repeated NaN must not restart accepted entrance',
  )
  click('Move tooltip')
  browser('wait', '#portal-b #tooltip')
  browser('wait', '--fn', 'document.querySelector("#tooltip").dataset.placement === "left"')
  results.portal = evaluate(
    `({same:tip===document.querySelector('#tooltip'),parent:tip.parentElement.id,placement:tip.dataset.placement,left:parseFloat(tip.style.left),width:tip.offsetWidth})`,
  )
  assert(
    results.portal.same && results.portal.placement === 'left',
    'Tooltip move lost identity/flip',
  )
  click('Toggle tooltip')
  browser('wait', '--fn', 'document.querySelector("#tooltip").hidden')
  click('Toggle tooltip')
  browser('wait', '--fn', '!document.querySelector("#tooltip").hidden')
  browser(
    'eval',
    `window.beforeSweep=[...document.querySelectorAll('#bars > g > rect')].map(e=>e.getAttribute('height'))`,
  )
  browser(
    'wait',
    '--fn',
    `[...document.querySelectorAll('#bars > g > rect')].some((e,i)=>e.getAttribute('height')!==beforeSweep[i])`,
  )
  results.sweep = evaluate(
    `({changed:[...document.querySelectorAll('#bars > g > rect')].some((e,i)=>e.getAttribute('height')!==firstBars[i])})`,
  )
  assert(results.sweep.changed, 'Observed physical sweep did not advance source deterministic bars')
  click('Center baseline')
  results.center = evaluate(
    `({above:[...document.querySelectorAll('#bars > g > rect')].some(e=>Number(e.getAttribute('y'))<55),below:[...document.querySelectorAll('#bars > g > rect')].some(e=>Number(e.getAttribute('y'))===55)})`,
  )
  assert(
    results.center.above && results.center.below,
    'Center baseline did not preserve source signed geometry',
  )
  click('Zero width')
  assert(
    evaluate(`document.querySelector('#bars').querySelectorAll('rect').length`) === 0,
    'Zero-width skeleton must paint nothing',
  )
  click('Zero width')
  browser('set', 'media', 'light', 'reduced-motion')
  browser('wait', '--fn', 'document.querySelector("#bars mask") === null')
  results.reduced = evaluate(
    `({masks:document.querySelectorAll('#bars mask').length,bars:document.querySelectorAll('#bars > g > rect').length})`,
  )
  assert(results.reduced.bars === 12, 'Reduced motion must retain static source silhouette')
  browser('set', 'media', 'light')
  browser('wait', '--fn', 'document.querySelector("#bars mask") !== null')
  browser('screenshot', '--full', receipt.replace(/\.json$/, '.png'))
  click('Toggle primitives')
  results.released = evaluate(
    `({markerConnected:marker.isConnected,tooltipConnected:tip.isConnected,portals:document.querySelectorAll('.portal #tooltip').length,markerAnimations:markerAnimations.map(a=>a.playState),tooltipAnimations:tip.getAnimations({subtree:true}).length})`,
  )
  assert(
    !results.released.markerConnected &&
      !results.released.tooltipConnected &&
      results.released.portals === 0 &&
      results.released.markerAnimations.every((x) => x === 'idle') &&
      results.released.tooltipAnimations === 0,
    'Unmount leaked a portal or owned animation',
  )
  for (let i = 0; i < 6; i++) click('Toggle primitives')
  assert(
    evaluate(`document.querySelectorAll('#primitives,#tooltip').length`) === 0,
    'Repeated remount leaked primitives',
  )
  results.errors = browser('errors').trim()
  assert(results.errors === '', 'Browser errors: ' + results.errors)
  writeFileSync(receipt, JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
