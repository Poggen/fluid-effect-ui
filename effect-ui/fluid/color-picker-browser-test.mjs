import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const url = process.argv[2],
  output = process.argv[3],
  reduced = process.argv[4] === 'reduced-motion'
if (!url || !output)
  throw new Error('Usage: node color-picker-browser-test.mjs URL RECEIPT [reduced-motion]')
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'color-picker-contract', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message + ' ' + JSON.stringify(results))
}
const rect = (selector) =>
  evaluate(
    `(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()`,
  )
const mouse = (x, y) => browser('mouse', 'move', String(x), String(y))
const state = () => evaluate('JSON.parse(document.querySelector("#state").textContent)')
const results = {}
try {
  if (reduced) browser('set', 'media', 'light', 'reduced-motion')
  browser('open', url)
  browser('wait', '[data-adopted]')
  results.mounted = evaluate(
    `(()=>{window.picker=document.querySelector('#picker');window.square=picker.querySelector('[data-color-square]');window.knob=picker.querySelector('[data-color-square-thumb]');window.hue=picker.querySelector('[data-color-rail-input=hue]');window.alpha=picker.querySelector('[data-color-rail-input=alpha]');const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return{pickers:document.querySelectorAll('[data-slot=color-picker]').length,nativeSelects:picker.querySelectorAll('select').length,uniqueIds:new Set(ids).size===ids.length,width:picker.getBoundingClientRect().width,squareHeight:square.getBoundingClientRect().height}})()`,
  )
  assert(
    results.mounted.pickers === 2 &&
      results.mounted.nativeSelects === 0 &&
      results.mounted.uniqueIds &&
      results.mounted.width === 280 &&
      results.mounted.squareHeight === 156,
    'Hydration lost source layout, Fluid selector or scoped ids',
  )
  const squareRect = rect('#picker [data-color-square]')
  browser(
    'eval',
    `window.beforeDown=JSON.parse(document.querySelector('#state').textContent).changes;square.addEventListener('pointerdown',e=>{window.activePointer=e.pointerId},{once:true})`,
  )
  mouse(squareRect.x + squareRect.width / 2, squareRect.y + squareRect.height / 2)
  browser('mouse', 'down')
  browser(
    'wait',
    '--fn',
    'JSON.parse(document.querySelector("#state").textContent).changes > window.beforeDown',
  )
  browser(
    'eval',
    `(()=>{
    const old=JSON.parse(document.querySelector('#state').textContent);window.burst={raw:0,beforeChanges:old.changes,beforeRenders:window.colorPickerRenders,beforeValue:old.value};window.burstComplete=false;const rect=square.getBoundingClientRect();const started=performance.now();
    const observer=new MutationObserver(()=>{if(burst.ackAt===undefined&&Math.abs(parseFloat(knob.style.left)-87.5)<.01&&Math.abs(parseFloat(knob.style.top)-25)<.01)burst.ackAt=performance.now()});observer.observe(knob,{attributes:true,attributeFilter:['style']});
    for(let i=0;i<600;i++){const point={pointerId:activePointer,pointerType:'mouse',buttons:1,clientX:rect.left+rect.width*(i===599?.2:i/700),clientY:rect.top+rect.height*.25};const event=new PointerEvent('pointermove',point);if(i===599)Object.defineProperty(event,'getCoalescedEvents',{value:()=>[new PointerEvent('pointermove',{...point,clientX:rect.left+rect.width*.875})]});document.dispatchEvent(event);burst.raw++}
    burst.dispatchMs=performance.now()-started;burst.dispatchedAt=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>{const now=JSON.parse(document.querySelector('#state').textContent);burst.changeRequests=now.changes-burst.beforeChanges;burst.parentRenders=window.colorPickerRenders-burst.beforeRenders;burst.ackAfterDispatchMs=burst.ackAt===undefined?null:burst.ackAt-burst.dispatchedAt;burst.finalValue=now.value;burst.left=parseFloat(knob.style.left);burst.top=parseFloat(knob.style.top);observer.disconnect();window.burstComplete=true}))
  })()`,
  )
  browser('wait', '--fn', 'window.burstComplete === true')
  results.burst = evaluate('burst')
  assert(
    results.burst.raw === 600 &&
      results.burst.changeRequests === 1 &&
      results.burst.parentRenders <= 2 &&
      results.burst.ackAfterDispatchMs !== null &&
      Math.abs(results.burst.left - 87.5) < 0.01 &&
      Math.abs(results.burst.top - 25) < 0.01 &&
      results.burst.beforeValue !== results.burst.finalValue,
    'Raw pointer burst was not coalesced to one accepted frame or latest coalesced sample lost',
  )
  mouse(squareRect.x + squareRect.width * 0.875, squareRect.y + squareRect.height * 0.25)
  browser('mouse', 'up')
  browser('eval', 'square.focus()')
  browser('press', 'ArrowLeft')
  browser('press', 'Shift+ArrowUp')
  results.squareKeyboard = evaluate(
    `({left:parseFloat(knob.style.left),top:parseFloat(knob.style.top),focused:document.activeElement===square})`,
  )
  assert(
    results.squareKeyboard.focused &&
      Math.abs(results.squareKeyboard.left - 86.5) < 0.01 &&
      Math.abs(results.squareKeyboard.top - 15) < 0.01,
    'Source square keyboard steps were lost',
  )
  const hueRect = rect('#picker [data-color-control=hue]')
  mouse(hueRect.x + 10 + (hueRect.width - 20) / 2, hueRect.y + hueRect.height / 2)
  browser('mouse', 'down')
  browser('mouse', 'up')
  browser(
    'wait',
    '--fn',
    'Number(document.querySelector("#picker [data-color-rail-input=hue]").getAttribute("aria-valuenow")) === 180',
  )
  browser('eval', 'hue.focus()')
  browser('press', 'ArrowRight')
  const alphaRect = rect('#picker [data-color-control=alpha]')
  mouse(alphaRect.x + 10 + (alphaRect.width - 20) / 2, alphaRect.y + alphaRect.height / 2)
  browser('mouse', 'down')
  browser('mouse', 'up')
  browser(
    'wait',
    '--fn',
    'document.querySelector("#picker [data-color-input=alphaPercent]").value === "50%"',
  )
  browser('eval', 'alpha.focus()')
  browser('press', 'ArrowDown')
  results.rails = evaluate(
    `({hue:Number(hue.getAttribute('aria-valuenow')),alpha:Number(alpha.getAttribute('aria-valuenow')),alphaText:picker.querySelector('[data-color-input=alphaPercent]').value})`,
  )
  assert(
    results.rails.hue === 181 && results.rails.alpha === 49 && results.rails.alphaText === '49%',
    'Hue/alpha pointer and keyboard controls diverged',
  )
  browser('eval', 'alpha.focus()')
  browser('press', 'ArrowUp')
  browser('click', '#picker [data-fluid-select-trigger]')
  browser('wait', '#picker [data-fluid-select-trigger][aria-expanded=true]')
  browser('find', 'role', 'option', 'click', '--name', 'RGB')
  browser('wait', '#picker [data-color-input=r]')
  results.formatMouse = { format: state().format, value: state().value }
  assert(
    results.formatMouse.format === 'rgb' && results.formatMouse.value.endsWith(', 0.5)'),
    'Fluid Select mouse pick or exact source alpha conversion failed',
  )
  browser('fill', '#picker [data-color-input=r]', '42')
  browser('press', 'Enter')
  browser('wait', '--fn', 'document.querySelector("#picker [data-color-input=r]").value === "42"')
  browser('fill', '#picker [data-color-input=alphaPercent]', '٢٥٪')
  browser('press', 'Enter')
  browser(
    'wait',
    '--fn',
    'document.querySelector("#picker [data-color-input=alphaPercent]").value === "25%"',
  )
  results.fields = {
    value: state().value,
    red: evaluate(`picker.querySelector('[data-color-input=r]').value`),
    alpha: evaluate(`picker.querySelector('[data-color-input=alphaPercent]').value`),
  }
  browser('eval', `picker.querySelector('[data-fluid-select-trigger]').focus()`)
  browser('press', 'Enter')
  browser('press', 'Home')
  browser('press', 'Enter')
  browser('wait', '#picker [data-color-input=hex]')
  results.formatKeyboard = {
    format: state().format,
    expanded: evaluate(
      `picker.querySelector('[data-fluid-select-trigger]').getAttribute('aria-expanded')`,
    ),
  }
  assert(
    results.formatKeyboard.format === 'hex' && results.formatKeyboard.expanded === 'false',
    'Fluid Select keyboard pick or single open owner failed',
  )
  browser('fill', '#picker [data-color-input=hex]', '00ff00')
  browser('press', 'Enter')
  browser(
    'wait',
    '--fn',
    'JSON.parse(document.querySelector("#state").textContent).value === "#00ff00"',
  )
  browser('fill', '#picker [data-color-input=hex]', 'not-a-color')
  browser('press', 'Escape')
  assert(
    evaluate(`picker.querySelector('[data-color-input=hex]').value`) === '00FF00',
    'Escape did not restore authoritative hex',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Accepting')
  const rejectedBefore = state().value
  browser('eval', 'square.focus()')
  browser('press', 'ArrowDown')
  results.rejected = {
    before: rejectedBefore,
    after: state().value,
    top: evaluate('parseFloat(knob.style.top)'),
  }
  assert(
    results.rejected.before === results.rejected.after && results.rejected.top === 0,
    'Rejected controlled color request changed the surface',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Enabled')
  const disabledBefore = state().changes
  browser(
    'eval',
    `square.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))`,
  )
  results.disabled = { before: disabledBefore, after: state().changes }
  assert(results.disabled.before === results.disabled.after, 'Disabled picker emitted a change')
  browser('find', 'role', 'button', 'click', '--name', 'Disabled')
  browser('find', 'role', 'button', 'click', '--name', 'Rejecting')
  results.reduced = evaluate(
    `({preference:matchMedia('(prefers-reduced-motion: reduce)').matches,fieldDuration:getComputedStyle(picker.querySelector('[data-color-channel]')).transitionDuration,animations:picker.getAnimations({subtree:true}).length})`,
  )
  if (reduced)
    assert(
      results.reduced.fieldDuration === '0s' && results.reduced.animations === 0,
      'Reduced policy retained control motion',
    )
  browser('screenshot', output.replace(/\.json$/, '.png'))
  browser(
    'eval',
    `window.savedSquare=square;window.beforeReleaseChanges=JSON.parse(document.querySelector('#state').textContent).changes;square.addEventListener('pointerdown',e=>{window.cleanupPointer=e.pointerId},{once:true})`,
  )
  mouse(squareRect.x + 50, squareRect.y + 50)
  browser('mouse', 'down')
  browser(
    'eval',
    `[...document.querySelectorAll('button')].find(button=>button.textContent==='Toggle').click()`,
  )
  browser('wait', '--fn', 'document.querySelectorAll("[data-slot=color-picker]").length === 0')
  browser('mouse', 'up')
  browser(
    'eval',
    `window.afterReleaseChanges=JSON.parse(document.querySelector('#state').textContent).changes;window.releaseComplete=false;savedSquare.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));document.dispatchEvent(new PointerEvent('pointermove',{pointerId:cleanupPointer,buttons:1,clientX:200,clientY:200}));requestAnimationFrame(()=>requestAnimationFrame(()=>window.releaseComplete=true))`,
  )
  browser('wait', '--fn', 'window.releaseComplete === true')
  results.released = evaluate(
    `({roots:document.querySelectorAll('[data-slot=color-picker]').length,capture:savedSquare.hasPointerCapture(cleanupPointer),connected:savedSquare.isConnected,lateChanges:JSON.parse(document.querySelector('#state').textContent).changes-afterReleaseChanges})`,
  )
  assert(
    results.released.roots === 0 &&
      !results.released.capture &&
      !results.released.connected &&
      results.released.lateChanges === 0,
    'Unmount leaked capture or listeners',
  )
  results.errors = browser('errors').trim()
  assert(results.errors === '', 'Browser errors: ' + results.errors)
  writeFileSync(output, JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
