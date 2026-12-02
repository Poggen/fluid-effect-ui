import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit } = require('@playwright/test')
const [url, axePath] = process.argv.slice(2)
if (!url) throw new Error('Pass the production Dialog fixture URL')

const focused = (locator) =>
  locator.evaluate((element) => element === element.ownerDocument.activeElement)
const inert = (locator) => locator.evaluate((element) => Boolean(element.closest('[inert]')))

for (const [name, type, options] of [
  ['Chromium', chromium, { channel: 'chrome' }],
  ['WebKit', webkit, {}],
]) {
  const browser = await type.launch(options)
  try {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion })
      page.setDefaultTimeout(7000)
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(url)
      await page.locator('#app[data-adopted]').waitFor()
      const ambient = page.locator('#ambient-report')
      const launcher = page.getByRole('button', { name: 'Filter reports' })
      const modal = page.getByRole('dialog', { name: 'Report filters' })
      const panel = modal.and(page.locator('[data-fluid-dialog-panel]'))
      const inner = page.getByRole('dialog', { name: 'Details' })
      const innerPanel = inner.and(page.locator('[data-fluid-dialog-panel]'))
      const nestedLauncher = modal.getByRole('button', { name: 'Open details' })
      const trigger = modal.getByRole('combobox', { name: 'Bucket' })
      const spacing = await launcher.evaluate((button) => {
        const icon = button.querySelector('svg').getBoundingClientRect()
        const label = button.querySelector('[data-fixture-trigger-label]').getBoundingClientRect()
        return {
          actual: label.left - icon.right,
          expected: parseFloat(getComputedStyle(button).columnGap),
        }
      })
      assert.ok(
        spacing.expected > 0 && Math.abs(spacing.actual - spacing.expected) < 0.5,
        JSON.stringify(spacing),
      )
      const chooseDay = async () => {
        await modal.locator('[data-filter-settled="true"]').waitFor()
        await trigger.press('Enter')
        await page.getByRole('option', { name: 'Week' }).waitFor()
        await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Week')
        await page.keyboard.press('Home')
        await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Day')
        await page.keyboard.press('Enter')
        await page.waitForFunction(
          () =>
            document.activeElement?.textContent?.trim() === 'Day' &&
            document.activeElement?.getAttribute('role') === 'combobox',
        )
        assert.equal(await trigger.textContent(), 'Day')
      }

      await launcher.press('Enter')
      await panel.waitFor()
      await ambient.and(page.locator('[inert]')).waitFor({ state: 'attached' })
      await page.waitForFunction(() => document.activeElement?.id === 'outer-focus')
      await page.locator('#background-control').evaluate((button) => button.focus())
      assert.equal(await focused(page.locator('#outer-focus')), true)
      assert.equal(await inert(page.locator('#notice')), false)
      await chooseDay()

      let axe = []
      if (axePath) {
        await page.addScriptTag({ path: axePath })
        const violations = await page.evaluate(async () => (await window.axe.run()).violations)
        axe = violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))
        assert.ok(
          !violations.some(
            ({ id, nodes }) =>
              id === 'color-contrast' &&
              nodes.some(({ html }) => html.includes('Observed showback')),
          ),
          JSON.stringify(axe),
        )
      }

      await nestedLauncher.press('Enter')
      await innerPanel.waitFor()
      await page.waitForFunction(() => document.activeElement?.textContent === 'Save details')
      assert.equal(await inert(page.locator('#outer-focus')), true)
      assert.equal(await inert(ambient), true)
      assert.equal(await inert(page.locator('#notice')), false)
      await page.keyboard.press('Escape')
      await innerPanel.waitFor({ state: 'detached' })
      await page.waitForFunction(() => document.activeElement?.textContent === 'Open details')
      assert.equal(await inert(ambient), true)
      assert.equal(await inert(page.locator('#outer-focus')), false)

      await modal.getByRole('button', { name: 'Replace filter context' }).press('Enter')
      await panel.waitFor({ state: 'detached' })
      assert.equal(await inert(ambient), false)
      assert.equal(await inert(page.locator('#already-inert')), true)
      await launcher.press('Enter')
      await panel.waitFor()
      await chooseDay()
      await page.keyboard.press('Escape')
      await panel.waitFor({ state: 'detached' })
      await page.waitForFunction(() => document.activeElement?.textContent === 'Filter reports')
      assert.equal(await inert(ambient), false)
      assert.deepEqual(errors, [])
      console.log(
        JSON.stringify({
          browser: name,
          reducedMotion,
          triggerGap: spacing.actual,
          inert: true,
          nestedDialog: true,
          selectAfterReplacement: true,
          axe,
          errors,
        }),
      )
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
