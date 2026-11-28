import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const run = (session, ...args) =>
  execFileSync('agent-browser', ['--session', session, ...args], { encoding: 'utf8' })
const read = (session, expression) =>
  JSON.parse(JSON.parse(run(session, 'eval', `JSON.stringify(${expression})`)))
const baseline = 'sunburst-baseline'
const native = 'sunburst-parity'
const selector = 'div[role=img][aria-label="Sunburst chart of Studio"]'
const geometry = `(()=>{const root=document.querySelector('${selector}');return {width:root.getBoundingClientRect().width,height:root.getBoundingClientRect().height,paths:[...root.querySelectorAll('path')].map(n=>({d:n.getAttribute('d'),transform:n.getAttribute('transform')})),labels:[...root.querySelectorAll('text')].map(n=>n.textContent)}})()`
try {
  run(baseline, 'set', 'viewport', '1280', '1200')
  run(native, 'set', 'viewport', '1280', '1200')
  run(baseline, 'open', process.argv[2] ?? 'http://127.0.0.1:5396/charts/sunburst')
  run(native, 'open', process.argv[3] ?? 'http://127.0.0.1:5426/sunburst-browser.html')
  run(native, 'wait', '[data-adopted]')
  run(baseline, 'wait', '3000')
  run(native, 'wait', '3000')
  const before = read(baseline, geometry)
  const after = read(native, geometry)
  const receipt = {
    base: 'dbb577c',
    scenario: 'Checked Studio hierarchy, size260, settled initial source renderer',
    before,
    after,
    geometryEqual: JSON.stringify(before) === JSON.stringify(after),
  }
  if (!receipt.geometryEqual)
    throw new Error(`Settled geometry differs: ${JSON.stringify(receipt)}`)
  run(
    baseline,
    'screenshot',
    selector,
    new URL('./sunburst-baseline-chart.png', import.meta.url).pathname,
  )
  run(
    native,
    'screenshot',
    selector,
    new URL('./sunburst-native-chart.png', import.meta.url).pathname,
  )
  writeFileSync(
    new URL('./sunburst-parity-receipt.json', import.meta.url),
    JSON.stringify(receipt, null, 2),
  )
  console.log(
    JSON.stringify({
      geometryEqual: receipt.geometryEqual,
      paths: before.paths.length,
      labels: before.labels.length,
      width: before.width,
    }),
  )
} finally {
  run(baseline, 'close')
  run(native, 'close')
}
