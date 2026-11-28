import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const run = (session, ...args) =>
  execFileSync('agent-browser', ['--session', session, ...args], { encoding: 'utf8' })
const read = (session, expression) =>
  JSON.parse(JSON.parse(run(session, 'eval', `JSON.stringify(${expression})`)))
const baseline = 'choropleth-baseline'
const native = 'choropleth-parity'
const original = '[data-bkm-chart=choropleth] svg[role=img]'
const migrated = '[data-effect-choropleth=world] [data-choropleth-surface] svg[role=img]'
const geometry = (selector) =>
  `(()=>{const root=document.querySelector('${selector}');return {width:root.getBoundingClientRect().width,height:root.getBoundingClientRect().height,viewBox:root.getAttribute('viewBox'),paths:[...root.querySelectorAll('path')].map(n=>({key:n.getAttribute('data-ts-key'),d:n.getAttribute('d'),transform:n.getAttribute('transform'),fill:n.getAttribute('fill'),stroke:n.getAttribute('stroke')}))}})()`
try {
  run(baseline, 'set', 'viewport', '1280', '1200')
  run(native, 'set', 'viewport', '1280', '1200')
  run(baseline, 'open', process.argv[2] ?? 'http://127.0.0.1:5396/charts/choropleth')
  run(native, 'open', process.argv[3] ?? 'http://127.0.0.1:5437/choropleth-browser.html')
  run(native, 'wait', '[data-adopted]')
  run(baseline, 'wait', '1500')
  const before = read(baseline, geometry(original))
  run(native, 'eval', `document.querySelector('#world-wrapper').style.width='${before.width}px'`)
  run(native, 'wait', '1500')
  const after = read(native, geometry(migrated))
  const receipt = {
    base: 'dbb577c',
    scenario:
      'Same checked world GeoJSON, Mercator scale50/center0,20, graticule, matching viewport',
    before,
    after,
    geometryEqual: JSON.stringify(before) === JSON.stringify(after),
  }
  if (!receipt.geometryEqual)
    throw new Error(
      `Geometry mismatch: ${JSON.stringify({ before: { ...before, paths: before.paths.slice(0, 1) }, after: { ...after, paths: after.paths.slice(0, 1) } })}`,
    )
  run(
    baseline,
    'screenshot',
    original,
    new URL('./choropleth-baseline-chart.png', import.meta.url).pathname,
  )
  run(
    native,
    'screenshot',
    migrated,
    new URL('./choropleth-native-chart.png', import.meta.url).pathname,
  )
  writeFileSync(
    new URL('./choropleth-parity-receipt.json', import.meta.url),
    JSON.stringify(receipt, null, 2),
  )
  console.log(
    JSON.stringify({
      geometryEqual: receipt.geometryEqual,
      paths: before.paths.length,
      width: before.width,
      height: before.height,
    }),
  )
} finally {
  run(baseline, 'close')
  run(native, 'close')
}
