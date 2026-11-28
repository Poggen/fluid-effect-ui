import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'choropleth-native', ...args], { encoding: 'utf8' })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  browser('set', 'viewport', '1280', '1200')
  if (process.argv[3] === 'reduced-motion') browser('set', 'media', 'light', 'reduced-motion')
  browser('open', process.argv[2] ?? 'http://127.0.0.1:5437/choropleth-browser.html')
  browser('wait', '[data-adopted]')
  browser(
    'wait',
    '--fn',
    'document.querySelectorAll("[data-effect-choropleth=regions] [data-choropleth-surface] path").length >= 4',
  )
  results.motion = evaluate(`({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})`)
  results.hydrated = evaluate(
    `(()=>{window.chart=document.querySelector('[data-effect-choropleth=regions]');window.live=chart.querySelector('[data-choropleth-surface]');window.svg=live.querySelector('svg[role=img]');window.path=live.querySelector('path');window.other=document.querySelector('[data-effect-choropleth=world]');return {paths:live.querySelectorAll('path').length,label:svg.getAttribute('aria-label'),description:svg.querySelector('desc')?.textContent,fallbackHidden:chart.querySelector('[data-choropleth-fallback]').hidden,ssrPaths:chart.querySelectorAll('[data-choropleth-fallback] path').length}})()`,
  )
  assert(
    results.hydrated.label === 'Regional demand' &&
      results.hydrated.fallbackHidden &&
      results.hydrated.ssrPaths >= 4,
    'Hydration failed',
  )
  browser('wait', '1000')
  const geometry = evaluate(`Array.from(live.querySelectorAll('path'),n=>n.getAttribute('d'))`)
  browser('click', '#update')
  browser('wait', '600')
  results.update = evaluate(
    `({host:chart===document.querySelector('[data-effect-choropleth=regions]'),path:path===live.querySelector('path'),svg:svg===live.querySelector('svg[role=img]'),geometry:Array.from(live.querySelectorAll('path'),n=>n.getAttribute('d'))})`,
  )
  assert(
    results.update.host &&
      results.update.path &&
      results.update.svg &&
      JSON.stringify(results.update.geometry) !== JSON.stringify(geometry),
    'Update replaced identity or retained stale projection',
  )
  delete results.update.geometry
  browser('focus', '[data-effect-choropleth=regions] [data-choropleth-surface] svg[role=img]')
  browser('press', 'Home')
  browser(
    'wait',
    '--fn',
    'document.querySelector("#regions-live-tooltip").textContent.includes("75 users")',
  )
  results.keyboard = evaluate(
    `({index:document.querySelector('#observed').textContent,tooltip:document.querySelector('#regions-live-tooltip').textContent,visible:!document.querySelector('#regions-live-tooltip').hidden})`,
  )
  assert(
    results.keyboard.visible && results.keyboard.tooltip.includes('West'),
    'Keyboard tooltip absent',
  )
  browser('press', 'ArrowRight')
  browser('wait', '--fn', 'document.querySelector("#observed").textContent !== "0"')
  results.arrow = evaluate(`document.querySelector('#observed').textContent`)
  browser('click', '#hover')
  browser('wait', '--fn', 'document.querySelector("#observed").textContent === "1"')
  results.requestedHover = evaluate(`document.querySelector('#regions-live-tooltip').textContent`)
  assert(results.requestedHover.includes('East'), 'Requested hover not applied')
  browser('click', '#zoom')
  browser('wait', '--fn', 'document.querySelector("#observed-scale").textContent === "1.5"')
  results.programmaticZoom = evaluate(
    `({scale:document.querySelector('#observed-scale').textContent,x:document.querySelector('#observed-x').textContent})`,
  )
  browser('click', '#reset')
  browser('wait', '--fn', 'document.querySelector("#observed-scale").textContent === "1"')
  const center = evaluate(
    `(()=>{const b=svg.getBoundingClientRect();return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}})()`,
  )
  // agent-browser0.41.2 sends wheel/down at0,0; target the actual source DOM handlers explicitly.
  browser(
    'eval',
    `live.querySelector('svg[role=img]').dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-100,clientX:${center.x},clientY:${center.y}}))`,
  )
  browser('wait', '--fn', 'Number(document.querySelector("#observed-scale").textContent)>1')
  results.wheel = evaluate(`Number(document.querySelector('#observed-scale').textContent)`)
  const beforeDrag = evaluate(`Number(document.querySelector('#observed-x').textContent)`)
  browser(
    'eval',
    `(()=>{const node=live.querySelector('[data-bkm-zoom-enabled]');const event=(type,x,y)=>new MouseEvent(type,{bubbles:true,cancelable:true,view:window,clientX:x,clientY:y});node.dispatchEvent(event('mousedown',${center.x},${center.y}));window.dispatchEvent(event('mousemove',${center.x + 10},${center.y + 10}));window.dispatchEvent(event('mousemove',${center.x + 60},${center.y + 30}));window.dispatchEvent(event('mouseup',${center.x + 60},${center.y + 30}));})()`,
  )
  results.drag = evaluate(
    `({x:Number(document.querySelector('#observed-x').textContent),dragging:!!live.querySelector('[data-bkm-drag]')})`,
  )
  assert(results.drag.x !== beforeDrag && !results.drag.dragging, 'Pan or drag release failed')
  browser('click', '#reset')
  browser(
    'wait',
    '--fn',
    'document.querySelector("#observed-scale").textContent === "1" && document.querySelector("#observed-x").textContent === "0"',
  )
  results.repeatedReset = true
  browser(
    'screenshot',
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './choropleth-production-reduced-receipt.png'
        : './choropleth-production-receipt.png',
      import.meta.url,
    ).pathname,
  )
  browser('click', '#toggle')
  results.cleanup = evaluate(
    `({surface:document.querySelectorAll('[data-effect-choropleth=regions] [data-choropleth-surface]').length,connected:path.isConnected,tooltip:!!document.querySelector('#regions-live-tooltip'),independent:other.isConnected})`,
  )
  assert(
    results.cleanup.surface === 0 &&
      !results.cleanup.connected &&
      !results.cleanup.tooltip &&
      results.cleanup.independent,
    'Scoped cleanup failed',
  )
  browser('click', '#toggle')
  browser(
    'wait',
    '--fn',
    'document.querySelectorAll("[data-effect-choropleth=regions] [data-choropleth-surface] path").length >= 4',
  )
  results.remounted = evaluate(
    `document.querySelectorAll('[data-effect-choropleth=regions] [data-choropleth-surface]').length`,
  )
  assert(results.remounted === 1, 'Duplicate remount')
  const errors = browser('errors').trim()
  assert(errors === '', `Browser errors: ${errors}`)
  writeFileSync(
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './choropleth-production-reduced-receipt.json'
        : './choropleth-production-receipt.json',
      import.meta.url,
    ),
    JSON.stringify(results, null, 2),
  )
  console.log(JSON.stringify(results, null, 2))
} finally {
  browser('close')
}
