import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, expect } = require('@playwright/test')
const [url, output] = process.argv.slice(2)
if (!url || !output) throw new Error('Usage: node bar-composed-browser-test.mjs URL RECEIPT')
const bar = '[data-effect-bar-chart]'
const composed = '[data-effect-composed-chart]'
const surface = '[data-cartesian-surface] svg[role=img]'
const results = []

for (const [engine, launcher, options] of [
  ['Chromium', chromium, { channel: 'chrome' }],
  ['WebKit', webkit, {}],
]) {
  const browser = await launcher.launch(options)
  try {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({ reducedMotion, viewport: { width: 1440, height: 900 } })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.stack ?? error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      await page.goto(url)
      await page.locator('[data-adopted]').waitFor()
      const ready = async (phase) => {
        await expect(page.locator(bar)).toHaveAttribute('data-chart-phase', phase)
        await expect(page.locator(composed)).toHaveAttribute('data-chart-phase', phase)
      }
      await ready('ready')
      const barSvg = page.locator(bar + ' ' + surface)
      const composedSvg = page.locator(composed + ' ' + surface)
      const barTooltip = page.locator(bar + ' [data-cartesian-tooltip]')
      const composedTooltip = page.locator(composed + ' [data-cartesian-tooltip]')
      await expect(barSvg).toHaveAttribute('aria-label', 'Category revenue')
      await expect(composedSvg).toHaveAttribute('aria-label', 'Revenue and profit')
      await expect(page.locator(bar)).toContainText('Alpha')
      await expect(page.locator(bar)).toContainText('Beta')
      assert.equal(
        await page
          .locator('[id]')
          .evaluateAll((items) => new Set(items.map((item) => item.id)).size === items.length),
        true,
      )
      await page.evaluate(
        ({ bar, composed, surface }) => {
          window.cartesian = {
            bar: document.querySelector(bar + ' ' + surface),
            composed: document.querySelector(composed + ' ' + surface),
          }
        },
        { bar, composed, surface },
      )

      await barSvg.press('ArrowRight')
      await expect(page.locator('[data-consumer-focus]')).toHaveText('1')
      await expect(barSvg).toBeFocused()
      await expect(barTooltip).toBeVisible()
      for (const text of ['RevenueUnknown', 'Margin60%', 'Other costs excluded'])
        await expect(barTooltip).toContainText(text)

      await composedSvg.press('End')
      await expect(composedTooltip).toBeVisible()
      for (const text of ['Week two', 'Revenue$50.00', 'Margin15%', 'Preliminary'])
        await expect(composedTooltip).toContainText(text)
      await expect(composedTooltip).not.toContainText('missing')

      for (const svg of [barSvg, composedSvg]) {
        await expect(svg).toContainText('$')
        await expect(svg).toContainText('60%')
        await expect(svg.locator('[stroke="#16a34a"]').first()).toBeAttached()
      }

      await page.getByRole('button', { name: 'Update' }).click()
      await expect(page.locator(bar)).toHaveAttribute('data-cartesian-configuration', /"value":40/)
      await barSvg.press('Home')
      await expect(barTooltip).toContainText('Revenue$40.00')
      await page.getByRole('button', { name: 'Loading' }).click()
      await ready('loading')
      await page.getByRole('button', { name: 'Loading' }).click()
      await ready('ready')
      const retained = await page.evaluate(
        ({ bar, composed, surface }) =>
          window.cartesian.bar === document.querySelector(bar + ' ' + surface) &&
          window.cartesian.composed === document.querySelector(composed + ' ' + surface),
        { bar, composed, surface },
      )
      assert.equal(retained, true)
      if (reducedMotion === 'no-preference')
        await page.screenshot({
          path: output.replace(/\.json$/, '-' + engine.toLowerCase() + '.png'),
        })
      await page.getByRole('button', { name: 'Toggle' }).click()
      await expect(barSvg).toHaveCount(0)
      await expect(composedSvg).toHaveCount(0)
      const released = await page.evaluate(() =>
        Object.values(window.cartesian).every(
          (svg) => !svg.isConnected && svg.getAnimations({ subtree: true }).length === 0,
        ),
      )
      assert.equal(released, true)
      assert.deepEqual(errors, [])
      const result = {
        engine,
        reducedMotion,
        axesAndReferences: true,
        tooltipRows: true,
        retained,
        released,
        errors,
      }
      results.push(result)
      console.log(JSON.stringify(result))
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

await writeFile(output, JSON.stringify(results, null, 2) + '\n')
