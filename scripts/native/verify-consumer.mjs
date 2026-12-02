import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { verifyReportFilters } from './verify-report-filters.mjs'
import { verifyLiveMaximize } from './verify-live-maximize.mjs'
import { verifyFadedLines } from './verify-faded-lines.mjs'
import { verifyInlineFilters } from './verify-inline-filters.mjs'
import { verifyReportPeriod } from './verify-report-period.mjs'
import { verifyIconToolbar } from './verify-icon-toolbar.mjs'
import { verifyChartActions } from './verify-chart-actions.mjs'
import { verifyConsumerTabs } from './verify-tabs.mjs'
import { verifyDateEditor } from './verify-date-editor.mjs'
import { verifySwitchForm } from './verify-switch-form.mjs'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, expect } = require('@playwright/test')

const receiptPath = process.argv[2]
if (!receiptPath) throw new Error('Usage: node scripts/native/verify-consumer.mjs RECEIPT')
const { consumer } = JSON.parse(await readFile(receiptPath, 'utf8'))
const evidence = join(dirname(receiptPath), 'browser')
await mkdir(evidence, { recursive: true })

const contentTypes = new Map([
  ['html', 'text/html'],
  ['css', 'text/css'],
  ['js', 'text/javascript'],
])
const dist = resolve(consumer, 'dist')
const server = createServer(async (request, response) => {
  const target = new URL(request.url ?? '/', 'http://127.0.0.1')
  const page = target.pathname === '/consumer'
  const file = page
    ? target.searchParams.get('motion') === 'live'
      ? 'live.html'
      : 'index.html'
    : target.pathname.slice(1)
  if (!page && !/^assets\/[a-zA-Z0-9._-]+$/u.test(file)) {
    response.writeHead(404).end()
    return
  }
  try {
    const body = await readFile(join(dist, file))
    response.writeHead(200, {
      'content-type': contentTypes.get(file.split('.').at(-1)) ?? 'application/octet-stream',
    })
    response.end(body)
  } catch {
    response.writeHead(404).end()
  }
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')

const url = 'http://127.0.0.1:' + server.address().port + '/consumer'
const chart = '[data-effect-chart="traffic-series"]'
const number = 'fk-bklit-stat-value'
const results = []

const verifyReportViewport = async (browser, engine) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  try {
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const viewport = page.getByLabel('Scrollable report', { exact: true })
    await expect(viewport.getByRole('button', { name: 'Report action' })).toBeVisible()
    await viewport.hover()
    await page.mouse.wheel(0, 360)
    const scrollTop = () => viewport.evaluate((node) => node.scrollTop)
    await expect.poll(scrollTop).toBeGreaterThan(200)
    const wheelPosition = await scrollTop()
    const pagePosition = await page.evaluate(() => window.scrollY)
    await viewport.focus()
    await page.keyboard.press('PageDown')
    await expect.poll(scrollTop).toBeGreaterThan(wheelPosition)
    await expect(viewport).toBeFocused()
    assert.equal(await page.evaluate(() => window.scrollY), pagePosition)
    return { engine, reportViewportKeyboard: true }
  } finally {
    await page.close()
  }
}

const scenario = async (browser, engine, reducedMotion) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    window.__effectUiCheck = {
      transitionStarts: 0,
      captureLayouts: [],
      numberDurations: [],
      observeNumber: false,
      initialChart: null,
    }
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args)
      const root = this.getRootNode()
      if (
        window.__effectUiCheck.observeNumber &&
        root instanceof ShadowRoot &&
        root.host.localName === 'fk-bklit-stat-number'
      )
        window.__effectUiCheck.numberDurations.push(animation.effect?.getTiming().duration)
      return animation
    }
    const start = document.startViewTransition
    if (start) {
      document.startViewTransition = (update) => {
        const check = window.__effectUiCheck
        check.transitionStarts += 1
        const surface = () =>
          document.querySelector('[data-effect-chart="traffic-series"] [data-chart-surface]')
        if (typeof update !== 'function' || !surface()) return start.call(document, update)
        const from = surface().getBoundingClientRect().height
        return start.call(document, async () => {
          await update()
          check.captureLayouts.push([from, surface()?.getBoundingClientRect().height])
        })
      }
    }
    const initial = new MutationObserver(() => {
      const chart = document.querySelector('[data-effect-chart="traffic-series"]')
      if (!chart) return
      window.__effectUiCheck.initialChart = chart
      initial.disconnect()
    })
    initial.observe(document, { subtree: true, childList: true })
  })
  try {
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const surface = page.locator(chart + ' [data-chart-surface] svg[role=img]')
    await surface.waitFor()
    const handles = {
      chart: await page.locator(chart).elementHandle(),
      surface: await surface.elementHandle(),
      number: await page.locator(number).elementHandle(),
    }
    assert.equal(
      await page.evaluate((node) => node === window.__effectUiCheck.initialChart, handles.chart),
      true,
    )
    const update = page.getByRole('button', { name: 'Update data' })
    const shape = page.getByRole('switch', { name: 'Filled area' })
    await shape.focus()
    await page.keyboard.press('Space')
    await page.waitForFunction(
      (selector) => document.querySelector(selector)?.getAttribute('aria-checked') === 'true',
      '[role=switch]',
    )
    assert.equal(
      await page
        .locator(chart)
        .evaluate((node) => JSON.parse(node.dataset.chartConfiguration).kind),
      'area',
    )
    await page.evaluate(() => {
      window.__effectUiCheck.observeNumber = true
    })
    await update.click()
    await page.getByRole('img', { name: '57', exact: true }).waitFor()
    await page.waitForFunction(
      (selector) =>
        JSON.parse(document.querySelector(selector)?.dataset.chartConfiguration ?? '{}').data?.at(
          -1,
        )?.value === 57,
      chart,
    )
    const opener = page.getByRole('button', { name: 'Maximize Traffic chart' })
    const modal = page.getByRole('dialog', { name: 'Traffic chart' })
    const inline = page.getByRole('group', { name: 'Traffic chart' })
    const beforeOpen = await modal.count()
    await opener.focus()
    await page.keyboard.press('Enter')
    await modal.waitFor()
    await page.waitForURL((url) => url.searchParams.get('expanded') === 'traffic')
    await page.waitForFunction(
      (selector) =>
        document.querySelector(selector + ' [data-chart-surface]')?.getBoundingClientRect()
          .height === 430,
      chart,
    )
    await page.waitForFunction(() =>
      document.querySelector('#traffic-card-dialog')?.matches(':modal'),
    )
    assert.equal(await modal.getAttribute('aria-modal'), 'true')
    assert.equal(
      await modal
        .locator(chart + ' svg')
        .first()
        .count(),
      1,
    )
    await page.waitForFunction(
      () => document.activeElement?.getAttribute('aria-label') === 'Close Traffic chart',
    )
    for (const key of ['Shift+Tab', 'Tab', 'Tab']) {
      await page.keyboard.press(key)
      assert.equal(
        await modal.evaluate((dialog) => dialog.contains(document.activeElement)),
        true,
        `${engine} ${reducedMotion} ${key} left the maximized chart`,
      )
    }
    await page.screenshot({
      path: join(evidence, engine + '-' + reducedMotion + '-open.png'),
      animations: 'allow',
    })
    await page.keyboard.press('Escape')
    await page.waitForURL((url) => !url.searchParams.has('expanded'))
    await page.waitForFunction(
      () => document.querySelector('#traffic-card-dialog')?.matches(':modal') === false,
    )
    assert.equal(await modal.count(), 0, `${engine} exposes the closed card as a dialog`)
    assert.equal(beforeOpen, 0, `${engine} exposes the initial inline card as a dialog`)
    await inline.waitFor()
    await page.waitForFunction(
      () => document.activeElement?.getAttribute('aria-label') === 'Maximize Traffic chart',
    )
    const kept = await page.evaluate(
      ({ chart, surface, number }) => ({
        chart: document.querySelector('[data-effect-chart="traffic-series"]') === chart,
        surface: document.querySelector('[data-chart-surface] svg[role=img]') === surface,
        number: document.querySelector('fk-bklit-stat-value') === number,
      }),
      handles,
    )
    const observed = await page.evaluate(() => ({
      transitionStarts: window.__effectUiCheck.transitionStarts,
      numberDurations: [...new Set(window.__effectUiCheck.numberDurations)],
      captureLayouts: window.__effectUiCheck.captureLayouts.slice(),
      viewTransitionSupported: typeof document.startViewTransition === 'function',
    }))
    assert.deepEqual(kept, { chart: true, surface: true, number: true })
    if (reducedMotion === 'reduce') {
      assert.equal(observed.transitionStarts, 0)
      assert.deepEqual(observed.captureLayouts, [])
      assert.deepEqual(observed.numberDurations, [])
    } else {
      if (observed.viewTransitionSupported) {
        assert.equal(observed.transitionStarts, 2)
        assert.deepEqual(observed.captureLayouts, [
          [290, 430],
          [430, 290],
        ])
      }
      assert.ok(
        observed.numberDurations.some((duration) => typeof duration === 'number' && duration > 0),
      )
    }
    await page.screenshot({
      path: join(evidence, engine + '-' + reducedMotion + '-closed.png'),
      animations: 'allow',
    })
    const restored = async () => {
      await page.waitForURL((url) => !url.searchParams.has('expanded'))
      await modal.waitFor({ state: 'hidden' })
      await inline.waitFor()
      await page.waitForFunction(
        () => document.activeElement?.getAttribute('aria-label') === 'Maximize Traffic chart',
      )
      assert.equal(
        await surface.evaluate((node, expected) => node === expected, handles.surface),
        true,
      )
      assert.equal(
        await page.locator(number).evaluate((node, expected) => node === expected, handles.number),
        true,
      )
      assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '')
    }
    const focusedRestore = () =>
      page.waitForFunction(
        () => document.activeElement?.getAttribute('aria-label') === 'Close Traffic chart',
      )
    await opener.click()
    await focusedRestore()
    await page.mouse.click(2, 2)
    await restored()
    if (observed.viewTransitionSupported) {
      const transitionStarts = await page.evaluate(() => window.__effectUiCheck.transitionStarts)
      assert.equal(transitionStarts - observed.transitionStarts, reducedMotion === 'reduce' ? 0 : 2)
    }

    await opener.press('Enter')
    await focusedRestore()
    await modal.evaluate((node) => node.close())
    await restored()

    await opener.press('Enter')
    await modal.waitFor()
    await page.waitForURL((url) => url.searchParams.get('expanded') === 'traffic')
    await page.goBack()
    await page.waitForURL((url) => !url.searchParams.has('expanded'))
    await page.waitForFunction(
      () => document.querySelector('#traffic-card-dialog')?.matches(':modal') === false,
    )
    await page.goForward()
    await page.waitForURL((url) => url.searchParams.get('expanded') === 'traffic')
    await page.waitForFunction(() =>
      document.querySelector('#traffic-card-dialog')?.matches(':modal'),
    )
    assert.equal(
      await surface.evaluate((node, expected) => node === expected, handles.surface),
      true,
    )
    assert.equal(
      await page.locator(number).evaluate((node, expected) => node === expected, handles.number),
      true,
    )
    await page.keyboard.press('Escape')
    await page.waitForURL((url) => !url.searchParams.has('expanded'))
    await page.waitForFunction(
      () => document.querySelector('#traffic-card-dialog')?.matches(':modal') === false,
    )
    await page.getByRole('button', { name: 'Hide chart' }).click()
    await page.locator(chart).waitFor({ state: 'detached' })
    const disposed = await page.evaluate(
      ({ chart, number }) => ({
        chartSurfaceReleased: !chart.querySelector('[data-chart-surface]'),
        numberReleased: number.shadowRoot?.querySelector('fk-bklit-stat-number') === null,
        htmlScrollReleased: document.documentElement.style.overflow === '',
      }),
      handles,
    )
    assert.deepEqual(disposed, {
      chartSurfaceReleased: true,
      numberReleased: true,
      htmlScrollReleased: true,
    })
    assert.deepEqual(errors, [])
    const result = {
      engine,
      reducedMotion,
      tabWrap: true,
      closedRole: 'group',
      kept,
      disposed,
      controlledHistory: true,
      backdropDismissal: true,
      nativeClose: true,
      ...observed,
      errors,
    }
    results.push(result)
    console.log(JSON.stringify(result))
  } finally {
    await page.close()
  }
}

try {
  const ssr = await (await fetch(url)).text()
  assert.match(ssr, /Traffic overview/u)
  assert.match(ssr, /data-chart-fallback/u)
  assert.match(ssr, /aria-label="42"/u)
  for (const [engine, launcher, options] of [
    ['Chromium', chromium, {}],
    ['WebKit', webkit, {}],
  ]) {
    const browser = await launcher.launch(options)
    try {
      for (const reducedMotion of ['no-preference', 'reduce']) {
        const dateEditor = { engine, ...(await verifyDateEditor(browser, url, reducedMotion)) }
        results.push(dateEditor)
        console.log(JSON.stringify(dateEditor))
        console.log(
          JSON.stringify({
            engine,
            reducedMotion,
            ...(await verifySwitchForm(browser, url, reducedMotion)),
          }),
        )
      }
      const reportViewport = await verifyReportViewport(browser, engine)
      results.push(reportViewport)
      console.log(JSON.stringify(reportViewport))
      const tabs = await verifyConsumerTabs(browser, url, evidence)
      results.push(tabs)
      console.log(JSON.stringify(tabs))
      const period = await verifyReportPeriod(browser, engine, url)
      results.push(period)
      console.log(JSON.stringify(period))
      const inline = await verifyInlineFilters(browser, engine, url)
      results.push(inline)
      console.log(JSON.stringify(inline))
      const icons = await verifyIconToolbar(browser, engine, url)
      results.push(icons)
      console.log(JSON.stringify(icons))
      const fadedLines = await verifyFadedLines(browser, engine, url + '?motion=live')
      results.push(fadedLines)
      console.log(JSON.stringify(fadedLines))
      const staticPage = await browser.newPage({ javaScriptEnabled: false })
      try {
        await staticPage.goto(url)
        assert.equal(await staticPage.getByRole('dialog', { name: 'Traffic chart' }).count(), 0)
        await staticPage.getByRole('group', { name: 'Traffic chart' }).waitFor()
        const date = staticPage.getByLabel('Report start')
        assert.equal(await date.getAttribute('type'), 'date')
        assert.equal(await date.inputValue(), '2026-11-01')
        await date.fill('2026-11-03')
        assert.equal(await date.inputValue(), '2026-11-03')
        await staticPage.getByRole('link', { name: 'Open full report' }).press('Enter')
        await staticPage.waitForURL(url + '?expanded=traffic')
        const staticControls = {
          engine,
          preHydrationLink: true,
          preHydrationDate: true,
          preHydrationChartGroup: true,
        }
        results.push(staticControls)
        console.log(JSON.stringify(staticControls))
      } finally {
        await staticPage.close()
      }
      for (const preference of ['no-preference', 'reduce']) {
        const actions = await verifyChartActions(browser, engine, url + '?motion=live', preference)
        results.push(actions)
        console.log(JSON.stringify(actions))
        await scenario(browser, engine, preference)
        const live = await verifyLiveMaximize({
          browser,
          engine,
          url,
          evidence,
          reducedMotion: preference,
        })
        results.push(live)
        console.log(JSON.stringify(live))
        for (const opening of ['keyboard', 'mouse']) {
          for (const held of [false, true]) {
            const report = await verifyReportFilters({
              browser,
              engine,
              url,
              reducedMotion: preference,
              opening,
              held,
            })
            results.push(report)
            console.log(JSON.stringify(report))
          }
        }
      }
    } finally {
      await browser.close()
    }
  }
  await writeFile(join(evidence, 'results.json'), JSON.stringify(results, null, 2) + '\n')
} finally {
  server.close()
}
