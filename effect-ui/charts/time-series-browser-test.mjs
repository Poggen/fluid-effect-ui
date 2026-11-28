import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const url = process.argv[2]
const output = process.argv[3]
const reduced = process.argv[4] === 'reduced-motion'
if (!url || !output)
  throw new Error('Usage: node time-series-browser-test.mjs URL RECEIPT [reduced-motion]')
const browser = (...args) =>
  execFileSync('agent-browser', ['--session', 'time-series-contract', ...args], {
    encoding: 'utf8',
  })
const evaluate = (source) => JSON.parse(JSON.parse(browser('eval', `JSON.stringify(${source})`)))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const results = {}
try {
  if (reduced) browser('set', 'media', 'light', 'reduced-motion')
  browser('open', url)
  browser('wait', '[data-adopted]')
  browser('wait', '[data-effect-chart=report][data-chart-phase=ready]')
  browser('wait', '[data-effect-chart=custom][data-chart-phase=ready]')
  browser('wait', '[data-effect-chart=continuity][data-chart-phase=ready]')
  browser('wait', '--fn', 'window.timeSeriesEntranceComplete === true')
  results.mounted = evaluate(`(()=>{
    window.reportRoot=document.querySelector('[data-effect-chart=report]');window.reportSvg=reportRoot.querySelector('[data-chart-surface] svg[role=img]');
    window.customRoot=document.querySelector('[data-effect-chart=custom]');window.customSvg=customRoot.querySelector('[data-chart-surface] svg[role=img]');
    window.continuityRoot=document.querySelector('[data-effect-chart=continuity]');window.continuitySvg=continuityRoot.querySelector('[data-chart-surface] svg[role=img]');
    const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);
    return{surfaces:document.querySelectorAll('[data-chart-surface]').length,uniqueIds:new Set(ids).size===ids.length,gapSegments:new Set([...reportSvg.querySelectorAll('path[stroke="#123456"]')].map(p=>p.getAttribute('d'))).size,rightAxis:reportSvg.textContent.includes('100%'),leftAxis:reportSvg.textContent.includes('$1,000.00'),reference:reportSvg.querySelector('[stroke="#ff00ff"]')!==null,metadata:JSON.parse(reportRoot.getAttribute('data-chart-configuration')).data[1].detail}
  })()`)
  assert(
    results.mounted.surfaces === 3 &&
      results.mounted.uniqueIds &&
      results.mounted.gapSegments === 3 &&
      results.mounted.rightAxis &&
      results.mounted.leftAxis &&
      results.mounted.reference,
    'Report source geometry, axes, gaps or scoped IDs failed',
  )
  results.entrance = evaluate(
    `(()=>{const samples=window.timeSeriesEntrance;const partial=samples.filter(s=>s.width>0&&s.width<639.99);const settled=samples.find(s=>s.width>=639.99);return{requestedMs:280,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,samples,partialFrames:partial.length,partialSpanMs:partial.length?partial[partial.length-1].at-partial[0].at:0,settledAfterFirstPartialMs:partial.length&&settled?settled.at-partial[0].at:0}})()`,
  )
  if (reduced)
    assert(
      results.entrance.partialFrames === 0,
      'Reduced motion still animated the physical reveal',
    )
  else
    assert(
      results.entrance.partialFrames >= 3 &&
        results.entrance.settledAfterFirstPartialMs >= 150 &&
        results.entrance.settledAfterFirstPartialMs <= 500,
      '280ms source reveal was absent or outside bounded observed timing',
    )
  browser('eval', 'reportSvg.focus()')
  browser('press', 'Home')
  browser('press', 'ArrowRight')
  results.tooltip = evaluate(
    `({text:reportRoot.querySelector('[data-time-series-tooltip]').textContent,visible:!reportRoot.querySelector('[data-time-series-tooltip]').hidden,consumerFocus:document.querySelector('[data-consumer-focus]').textContent})`,
  )
  assert(
    results.tooltip.visible &&
      results.tooltip.text.includes(
        'Second daySpendUnknownParticipation25%Unavailable observation',
      ) &&
      results.tooltip.consumerFocus === '1',
    'Default tooltip lost gaps, labels, units, metadata or actual parent focus event',
  )
  browser('eval', 'customSvg.focus()')
  browser('press', 'Home')
  results.custom = evaluate(
    `({text:customRoot.querySelector('[data-time-series-tooltip]').textContent,visible:!customRoot.querySelector('[data-time-series-tooltip]').hidden})`,
  )
  assert(
    results.custom.visible &&
      results.custom.text.includes('First dayInvoice total$125.25Engagement12.5%Billable seats'),
    'Serialized custom detail rows lost source formatting',
  )
  browser(
    'eval',
    `(()=>{
    window.hoverSamples=[];window.hoverComplete=false;const started=performance.now();reportSvg.focus();reportSvg.dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));
    const sample=()=>{const panel=reportRoot.querySelector('[data-time-series-tooltip]');const body=panel.querySelector('.ts-chart-tooltip__body');const pill=reportRoot.querySelector('.bkm-hov-pill');const dot=reportRoot.querySelector('.bkm-hov-dot');hoverSamples.push({at:performance.now()-started,left:panel.style.left,top:panel.style.top,bodyTransform:getComputedStyle(body).transform,bodyOpacity:getComputedStyle(body).opacity,panelOpacity:getComputedStyle(panel).opacity,pill:pill?.style.left,dot:dot?.style.transform});if(performance.now()-started<350)requestAnimationFrame(sample);else window.hoverComplete=true};requestAnimationFrame(sample)
  })()`,
  )
  browser('wait', '--fn', 'window.hoverComplete === true')
  results.hover = evaluate(
    `({samples:hoverSamples,distinctPositions:new Set(hoverSamples.map(s=>JSON.stringify([s.left,s.top,s.pill,s.dot]))).size,plainBody:hoverSamples.every(s=>s.bodyTransform==='none'&&s.bodyOpacity==='1'&&s.panelOpacity==='1')})`,
  )
  if (reduced)
    assert(
      results.hover.plainBody && results.hover.distinctPositions <= 2,
      'Reduced motion still animated tooltip body or hover followers',
    )
  browser(
    'eval',
    `(()=>{
    window.domainSamples=[];window.domainComplete=false;window.beforeDomain=continuitySvg.querySelector('path[stroke="#007777"]').getAttribute('d');const started=performance.now();
    const sample=()=>{domainSamples.push({at:performance.now()-started,path:continuitySvg.querySelector('path[stroke="#007777"]').getAttribute('d')});if(performance.now()-started<650)requestAnimationFrame(sample);else window.domainComplete=true};
    [...document.querySelectorAll('button')].find(b=>b.textContent==='Update domains').click();requestAnimationFrame(sample)
  })()`,
  )
  browser('wait', '--fn', 'window.domainComplete === true')
  results.domains = evaluate(
    `({requestedMs:280,samples:domainSamples,distinctPaths:new Set(domainSamples.map(s=>s.path)).size,lastChangeAtMs:domainSamples.reduce((last,s,index)=>index===0||s.path===domainSamples[index-1].path?last:s.at,0),finalChanged:domainSamples[domainSamples.length-1].path!==beforeDomain,retained:continuitySvg===continuityRoot.querySelector('[data-chart-surface] svg[role=img]')})`,
  )
  assert(
    results.domains.retained && results.domains.finalChanged,
    'Domain update replaced the chart or failed to update geometry',
  )
  assert(
    reduced
      ? results.domains.distinctPaths <= 2
      : results.domains.distinctPaths >= 3 &&
          results.domains.lastChangeAtMs >= 150 &&
          results.domains.lastChangeAtMs <= 500,
    'Physical y-domain frame did not respect normal/reduced motion',
  )
  browser(
    'eval',
    `window.beforeResizeWidth=continuitySvg.viewBox.baseVal.width;continuityRoot.parentElement.style.width='480px'`,
  )
  browser('wait', '--fn', 'continuitySvg.viewBox.baseVal.width < 600')
  results.resized = evaluate(
    `({before:beforeResizeWidth,after:continuitySvg.viewBox.baseVal.width,retained:continuitySvg===continuityRoot.querySelector('[data-chart-surface] svg[role=img]')})`,
  )
  assert(
    results.resized.retained && results.resized.after === 480 && results.resized.before > 600,
    'Responsive resize did not reproject the same source chart',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Loading')
  browser('wait', '[data-effect-chart=report][data-chart-phase=loading]')
  browser('wait', '[data-effect-chart=custom][data-chart-phase=loading]')
  results.loadingLabel = evaluate(`reportSvg.getAttribute('aria-label')`)
  assert(results.loadingLabel === 'Loading chart', 'Source loading announcement was lost')
  browser('find', 'role', 'button', 'click', '--name', 'Loading')
  browser('wait', '[data-effect-chart=report][data-chart-phase=ready]')
  browser('wait', '[data-effect-chart=custom][data-chart-phase=ready]')
  results.status = evaluate(
    `({reportRetained:reportSvg===reportRoot.querySelector('[data-chart-surface] svg[role=img]'),customRetained:customSvg===customRoot.querySelector('[data-chart-surface] svg[role=img]')})`,
  )
  assert(
    results.status.reportRetained && results.status.customRetained,
    'Status transitions remounted chart identity',
  )
  browser('screenshot', output.replace(/\.json$/, '.png'), '--full')
  browser('find', 'role', 'button', 'click', '--name', 'Toggle')
  results.released = evaluate(
    `({surfaces:document.querySelectorAll('[data-chart-surface]').length,connected:reportSvg.isConnected||customSvg.isConnected||continuitySvg.isConnected,animations:reportRoot.getAnimations({subtree:true}).length+customRoot.getAnimations({subtree:true}).length+continuityRoot.getAnimations({subtree:true}).length})`,
  )
  assert(
    results.released.surfaces === 0 &&
      !results.released.connected &&
      results.released.animations === 0,
    'Unmount leaked source renderers or animation resources',
  )
  results.errors = browser('errors').trim()
  assert(results.errors === '', 'Browser errors: ' + results.errors)
  writeFileSync(output, JSON.stringify(results, null, 2) + '\n')
  console.log(
    JSON.stringify(
      {
        ...results,
        entrance: { ...results.entrance, samples: `${results.entrance.samples.length} frames` },
        domains: { ...results.domains, samples: `${results.domains.samples.length} frames` },
        hover: { ...results.hover, samples: `${results.hover.samples.length} frames` },
      },
      null,
      2,
    ),
  )
} finally {
  browser('close')
}
