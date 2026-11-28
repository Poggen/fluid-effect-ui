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
    window.statHost=document.querySelector('fk-bklit-stat-value');
    window.statNumber=statHost.shadowRoot.querySelector('fk-bklit-stat-number');
    window.statStarts=0;statNumber.addEventListener('animationsstart',()=>statStarts++);
    window.zeroHost=document.querySelectorAll('fk-bklit-stat-value')[1];
    window.zeroNumber=zeroHost.shadowRoot.querySelector('fk-bklit-stat-number');
    return {surfaces:document.querySelectorAll('[data-gauge-surface]').length,uniqueIds:new Set(ids).size===ids.length,label:gaugeSvg.getAttribute('aria-label')}
  })()`)
  assert(
    results.hydrated.surfaces === 2 && results.hydrated.uniqueIds,
    'Hydration must mount both renderers without duplicate gradient ids',
  )
  browser('eval', 'window.statBaselineAnimations=statNumber.shadowRoot.getAnimations()')
  const startsBeforeRename = evaluate('statStarts')
  browser('find', 'role', 'button', 'click', '--name', 'Rename', '--exact')
  browser('wait', '--fn', 'document.querySelector(".bk-stat-label").textContent === "Rate"')
  results.labelOnly = evaluate(
    `({numberRetained:statNumber===statHost.shadowRoot.querySelector('fk-bklit-stat-number'),starts:statStarts,animationsRetained:statNumber.shadowRoot.getAnimations().every(animation=>statBaselineAnimations.includes(animation))})`,
  )
  assert(
    results.labelOnly.numberRetained &&
      results.labelOnly.starts === startsBeforeRename &&
      results.labelOnly.animationsRetained,
    'Label update restarted the rolling number',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Signed zero', '--exact')
  browser('wait', '--fn', 'zeroHost.getAttribute("aria-label") === "-0"')
  results.signedZero = evaluate(
    `({numberRetained:zeroNumber===zeroHost.shadowRoot.querySelector('fk-bklit-stat-number'),minus:zeroNumber.shadowRoot.querySelector('[part="left"]')?.textContent})`,
  )
  assert(
    results.signedZero.numberRetained && results.signedZero.minus === '-',
    'Signed-zero update did not reach native NumberFlow',
  )
  browser('eval', `document.querySelector('button').click()`)
  browser('wait', '[data-gauge-surface] svg[aria-label="Gauge: 75%"]')
  results.updated = evaluate(
    `({hostRetained:gaugeHost===document.querySelector('[data-effect-gauge=arc]'),svgRetained:gaugeSvg===gaugeHost.querySelector('[data-gauge-surface] svg[role=img]'),numberRetained:gaugeNumber===gaugeHost.querySelector('[data-gauge-surface] fk-bklit-number'),arcPaths:gaugeHost.querySelectorAll('[data-gauge-surface] path').length,linearPaths:document.querySelectorAll('[data-effect-gauge=linear] [data-gauge-surface] path').length,statRetained:statNumber===statHost.shadowRoot.querySelector('fk-bklit-stat-number'),statLabel:statHost.getAttribute('aria-label'),statDigits:[...statNumber.shadowRoot.querySelectorAll('.digit__num:not([inert])')].map(e=>e.textContent).join(''),rolling:statNumber.shadowRoot.getAnimations().length})`,
  )
  assert(
    results.updated.statRetained &&
      results.updated.statLabel === '+7.50/s' &&
      results.updated.statDigits === '750' &&
      results.updated.rolling > 0,
    'Typed value update lost formatting or native rolling motion',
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
    `({surfaces:document.querySelectorAll('[data-gauge-surface]').length,svgConnected:gaugeSvg.isConnected,numberConnected:gaugeNumber.isConnected,animations:gaugeHost.getAnimations({subtree:true}).length,statConnected:statNumber.isConnected,statAnimated:statNumber.animated,statSlot:!!statHost.shadowRoot.querySelector('slot')})`,
  )
  assert(
    !results.released.statConnected && !results.released.statAnimated && results.released.statSlot,
    'Unmount leaked the native StatFlow number',
  )
  browser('set', 'media', 'light', 'reduced-motion')
  browser('find', 'role', 'button', 'click', '--name', 'Toggle', '--exact')
  browser('wait', '[data-gauge-surface] svg')
  browser('find', 'role', 'button', 'click', '--name', 'Update', '--exact')
  browser(
    'wait',
    '--fn',
    'document.querySelector("fk-bklit-stat-value").getAttribute("aria-label") === "+5.00/s"',
  )
  results.reduced = evaluate(
    `(()=>{const host=document.querySelector('fk-bklit-stat-value'),number=host.shadowRoot.querySelector('fk-bklit-stat-number');return {digits:[...number.shadowRoot.querySelectorAll('.digit__num:not([inert])')].map(e=>e.textContent).join(''),animations:number.shadowRoot.getAnimations().length}})()`,
  )
  assert(
    results.reduced.digits === '500' && results.reduced.animations === 0,
    'Reduced-motion StatFlow did not settle without rolling',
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
