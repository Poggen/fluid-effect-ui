import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit } = require('@playwright/test')
const url = process.argv[2]
if (!url) throw new Error('Pass the production Sidebar fixture URL')

for (const [name, launch, options] of [
  ['Chromium', chromium, { channel: 'chrome' }],
  ['WebKit', webkit, {}],
]) {
  const browser = await launch.launch(options)
  try {
    for (const [side, reducedMotion] of [
      ['left', 'no-preference'],
      ['right', 'no-preference'],
      ['left', 'reduce'],
    ]) {
      const page = await browser.newPage({ reducedMotion, viewport: { width: 390, height: 844 } })
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript(() => {
        window.sheetTransitions = []
        document.addEventListener('transitionrun', (event) => {
          const target = event.target
          const panel = target.matches('[data-sidebar-mobile-panel]')
          const backdrop = target.matches('[data-dialog-backdrop]')
          if (
            !(
              (panel && event.propertyName === 'transform') ||
              (backdrop && event.propertyName === 'opacity')
            )
          )
            return
          window.sheetTransitions.push({
            part: panel ? 'panel' : 'backdrop',
            closed: target.hasAttribute('data-closed'),
            x: target.getBoundingClientRect().x,
            duration: getComputedStyle(target).transitionDuration,
          })
        })
      })
      await page.goto(url + '?side=' + side)
      const trigger = page.getByRole('button', { name: 'Toggle sidebar' })
      await page.locator('[data-slot="sidebar"]').waitFor({ state: 'detached' })
      const popup = page.locator('[data-sidebar-mobile-panel]')
      const account = page.getByRole('button', { name: 'Account menu' })
      const first = page.getByRole('link', { name: 'Overview', exact: true })
      assert.equal(await trigger.count(), 1)
      assert.equal(await trigger.getAttribute('data-sidebar'), 'trigger')
      await trigger.focus()
      assert.equal(await trigger.evaluate((button) => document.activeElement === button), true)
      const tooltip = page.getByRole('tooltip')
      await tooltip.waitFor()
      assert.equal(await tooltip.textContent(), 'Open sidebar')
      assert.equal(await trigger.getAttribute('aria-describedby'), await tooltip.getAttribute('id'))
      await trigger.press('Enter')
      await popup.waitFor()
      const landed = side === 'left' ? 0 : 102
      await page.waitForFunction((x) => {
        const panel = document.querySelector('[data-sidebar-mobile-panel]')
        return panel && Math.abs(panel.getBoundingClientRect().x - x) < 0.5
      }, landed)
      await account.focus()
      assert.equal(await account.evaluate((element) => element === document.activeElement), true)
      await page.keyboard.press('Tab')
      const focused = await first.evaluate((element) => ({
        isFirst: element === document.activeElement,
        label:
          document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent,
      }))
      assert.equal(focused.isFirst, true, name + ' focused ' + focused.label)
      await page.keyboard.press('Escape')
      await popup.waitFor({ state: 'detached' })
      await page.waitForFunction(() => document.activeElement?.matches('[data-sidebar="trigger"]'))
      const transitions = await page.evaluate(() => window.sheetTransitions)
      if (reducedMotion === 'reduce') {
        assert.deepEqual(transitions, [])
      } else {
        const active = transitions.filter((event) => event.part === 'panel')
        assert.deepEqual(
          active.map((event) => [event.closed, event.duration]),
          [
            [false, '0.16s'],
            [true, '0.12s'],
          ],
        )
        assert.ok(side === 'left' ? active[0].x < -1 : active[0].x > landed + 1)
        assert.deepEqual(
          transitions
            .filter((event) => event.part === 'backdrop')
            .map((event) => [event.closed, event.duration]),
          [
            [false, '0.16s'],
            [true, '0.12s'],
          ],
        )
      }
      await trigger.click()
      await page.getByRole('link', { name: 'People', exact: true }).click()
      await popup.waitFor({ state: 'detached' })
      assert.equal(new URL(page.url()).hash, '#people')
      assert.deepEqual(errors, [])
      console.log(
        JSON.stringify({ engine: name, side, reducedMotion, tooltip: true, transitions, errors }),
      )
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
