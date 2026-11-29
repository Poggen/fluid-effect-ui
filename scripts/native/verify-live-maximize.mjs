import assert from 'node:assert/strict'
import { join } from 'node:path'

const dialogSelector = '#traffic-card-dialog'
const chartSelector = '[data-effect-chart="traffic-series"]'
const svgSelector = chartSelector + ' [data-chart-surface] svg[role=img]'
const markerSelector = svgSelector + ' circle[fill="orange"]'

export async function verifyLiveMaximize({ browser, engine, url, evidence, reducedMotion }) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    window.__liveCheck = { snapshots: 0, motions: [], backdrop: null, hold: true }
    const start = document.startViewTransition
    if (start) {
      document.startViewTransition = (...args) => {
        window.__liveCheck.snapshots += 1
        return start.apply(document, args)
      }
    }
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = animate.call(this, frames, options)
      if (this.id === 'traffic-card-dialog') {
        const check = window.__liveCheck
        if (options?.pseudoElement === '::backdrop') check.backdrop = animation
        else if (frames[0]?.clipPath) check.motions.push(animation)
        else return animation
        if (check.hold) {
          animation.pause()
          animation.currentTime = 0
        }
      }
      return animation
    }
  })
  try {
    await page.goto(url + '?motion=live')
    await page.locator('#app[data-adopted]').waitFor()
    const chart = page.locator(chartSelector)
    await page.locator(chartSelector + '[data-chart-phase="ready"]').waitFor()
    const svg = page.locator(svgSelector)
    const original = await svg.elementHandle()
    const marker = page.locator(markerSelector)
    const opener = page.getByRole('button', { name: 'Maximize Traffic chart' })
    const dialog = page.getByRole('dialog', { name: 'Traffic chart' })
    const inline = page.getByRole('group', { name: 'Traffic chart' })
    const close = page.getByRole('button', { name: 'Close Traffic chart' })
    const waitForViewport = () =>
      page.waitForFunction((selector) => {
        const svg = document.querySelector(selector)
        const viewport = svg?.closest('[data-chart-surface]')
        if (!viewport) return false
        const plotWidth = svg.viewBox.baseVal.width || Number(svg.getAttribute('width'))
        return Math.abs(plotWidth - viewport.getBoundingClientRect().width) < 1
      }, svgSelector)
    const sample = () =>
      marker.evaluate((node, selector) => {
        const svg = node.ownerSVGElement
        const { x, y, width, height } = node.getBoundingClientRect()
        const matrix = node.getScreenCTM()
        return {
          marker: { x, y, width, height },
          scale: [Math.hypot(matrix.a, matrix.b), Math.hypot(matrix.c, matrix.d)],
          svgWidth: svg.getBoundingClientRect().width,
          plotWidth: svg.viewBox.baseVal.width || Number(svg.getAttribute('width')),
          svgCount: document.querySelectorAll(selector).length,
        }
      }, svgSelector)
    const at = async (count, fraction) => {
      await page.waitForFunction((count) => window.__liveCheck.motions.length === count, count)
      const beforeResizeDelivery = await page.evaluate(
        async ({ fraction, markerSelector }) => {
          const { motions, backdrop } = window.__liveCheck
          for (const animation of [motions.at(-1), backdrop]) {
            if (!animation) continue
            await animation.ready
            animation.currentTime = fraction * animation.effect.getTiming().duration
          }
          const marker = document.querySelector(markerSelector)
          const { width, height } = marker.getBoundingClientRect()
          const matrix = marker.getScreenCTM()
          return {
            width,
            height,
            scale: [Math.hypot(matrix.a, matrix.b), Math.hypot(matrix.c, matrix.d)],
          }
        },
        { fraction, markerSelector },
      )
      assert.ok(
        beforeResizeDelivery.scale.every((scale) => Math.abs(scale - 1) < 0.015),
        `The last rendered chart frame stretched before resize delivery: ${JSON.stringify(beforeResizeDelivery)}`,
      )
      await waitForViewport()
      const rendered = await sample()
      assert.equal(rendered.svgCount, 1)
      assert.ok(
        rendered.scale.every((scale) => Math.abs(scale - 1) < 0.015),
        JSON.stringify(rendered),
      )
      assert.ok(Math.abs(rendered.marker.width - 12) < 0.2, JSON.stringify(rendered))
      assert.ok(Math.abs(rendered.marker.height - 12) < 0.2, JSON.stringify(rendered))
      assert.equal(await svg.evaluate((node, initial) => node === initial, original), true)
      return rendered
    }
    const finish = () => page.evaluate(() => window.__liveCheck.motions.at(-1).finish())
    const bounds = await page.locator('#traffic-card').boundingBox()
    const start = await sample()
    await opener.press('Enter')
    await dialog.waitFor()
    await close
      .evaluate((node) => node.ownerDocument.activeElement === node)
      .then((focused) => assert.equal(focused, true))
    assert.deepEqual(await page.locator('#traffic-card').boundingBox(), bounds)
    const frames = []
    if (reducedMotion !== 'reduce') {
      const first = await at(1, 0)
      assert.ok(Math.abs(first.svgWidth - start.svgWidth) < 1, JSON.stringify({ first, start }))
      for (const axis of ['x', 'y'])
        assert.ok(
          Math.abs(first.marker[axis] - start.marker[axis]) < 1,
          JSON.stringify({ first, start }),
        )
      const early = await at(1, 0.25)
      const late = await at(1, 0.6)
      assert.ok(early.svgWidth > start.svgWidth && late.svgWidth > early.svgWidth)
      frames.push(first, early, late)
      await at(1, 0.25)
      await page.screenshot({ path: join(evidence, engine + '-live-opening.png') })
      await finish()
    }
    await page.waitForFunction(
      (selector) =>
        document
          .querySelector(selector)
          ?.getAnimations()
          .every((animation) => animation.playState === 'finished'),
      dialogSelector,
    )
    await waitForViewport()
    const expanded = await sample()
    assert.ok(expanded.svgWidth > start.svgWidth + 100)
    await page.keyboard.press('Escape')
    if (reducedMotion !== 'reduce') {
      const first = await at(2, 0)
      assert.ok(Math.abs(first.svgWidth - expanded.svgWidth) < 1)
      const middle = await at(2, 0.38)
      const last = await at(2, 1)
      assert.ok(first.svgWidth > middle.svgWidth && middle.svgWidth > last.svgWidth)
      assert.ok(Math.abs(last.svgWidth - start.svgWidth) < 1)
      for (const axis of ['x', 'y'])
        assert.ok(
          Math.abs(last.marker[axis] - start.marker[axis]) < 1,
          JSON.stringify({ last, start }),
        )
      frames.push(first, middle, last)
      await at(2, 0.38)
      await page.screenshot({ path: join(evidence, engine + '-live-closing.png') })
      await finish()
    }
    await dialog.waitFor({ state: 'hidden' })
    await inline.waitFor()
    await page.waitForFunction(
      () => document.activeElement?.getAttribute('aria-label') === 'Maximize Traffic chart',
    )
    assert.equal(await svg.evaluate((node, initial) => node === initial, original), true)
    assert.equal(await chart.count(), 1)
    assert.equal(
      await page.locator('#traffic-card').evaluate((node) => node.style.minBlockSize),
      '',
    )
    assert.deepEqual(await page.locator('#traffic-card').boundingBox(), bounds)
    assert.deepEqual(
      await page.evaluate(() => ({
        snapshots: window.__liveCheck.snapshots,
        motions: window.__liveCheck.motions.length,
        overflow: document.documentElement.style.overflow,
      })),
      { snapshots: 0, motions: reducedMotion === 'reduce' ? 0 : 2, overflow: '' },
    )
    if (reducedMotion !== 'reduce') {
      await opener.press('Enter')
      const beforeDismissal = await at(3, 0.25)
      await page.keyboard.press('Escape')
      const reversed = await at(4, 0)
      for (const axis of ['x', 'y'])
        assert.ok(Math.abs(reversed.marker[axis] - beforeDismissal.marker[axis]) < 1)
      await finish()
      await dialog.waitFor({ state: 'hidden' })
      await page.waitForFunction(
        () => document.activeElement?.getAttribute('aria-label') === 'Maximize Traffic chart',
      )
      await page.evaluate(() => {
        window.__liveCheck.hold = false
      })
      await opener.click()
      await dialog.waitFor()
      await page.waitForFunction(() => window.__liveCheck.motions.at(-1)?.playState === 'idle')
      await page.mouse.click(2, 2)
      await dialog.waitFor({ state: 'hidden' })
      await page.waitForFunction(
        () => document.activeElement?.getAttribute('aria-label') === 'Maximize Traffic chart',
      )
      assert.equal(await svg.evaluate((node, initial) => node === initial, original), true)
    }
    assert.deepEqual(errors, [])
    return {
      engine,
      reducedMotion,
      liveMaximize: true,
      width: [start.svgWidth, expanded.svgWidth],
      frames,
    }
  } finally {
    await page.close()
  }
}
