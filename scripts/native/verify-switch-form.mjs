import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { expect } = createRequire(new URL('../../package.json', import.meta.url))('@playwright/test')

export async function verifySwitchForm(browser, url, reducedMotion) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const form = page.getByRole('form', { name: 'Switch form' })
    const control = form.getByRole('switch', { name: 'Accept change' })
    const requests = form.getByLabel('Switch requests')
    const submissions = form.getByLabel('Form submissions')
    await expect(control).not.toBeChecked()
    assert.equal(await control.getAttribute('aria-pressed'), null)
    await control.press('Enter')
    await expect(control).toBeChecked()
    await expect(requests).toHaveText('1')
    await control.press('Space')
    await expect(control).not.toBeChecked()
    await expect(requests).toHaveText('2')
    const refused = form.getByRole('switch', { name: 'Keep current value' })
    await refused.click()
    await expect(requests).toHaveText('3')
    await expect(refused).not.toBeChecked()
    await control.scrollIntoViewIfNeeded()
    const box = await control.boundingBox()
    assert.ok(box)
    const width = () =>
      control
        .locator('[data-slot=switch-thumb]')
        .evaluate((node) => node.getBoundingClientRect().width)
    async function gesture(dx, dy) {
      await page.mouse.move(box.x + 5, box.y + box.height / 2)
      await page.mouse.down()
      await expect.poll(width).toBeGreaterThan(19)
      await page.mouse.move(box.x + 5 + dx, box.y + box.height / 2 + dy)
      await page.mouse.up()
    }
    await gesture(2.5, 0)
    await expect(requests).toHaveText('3')
    await expect(control).not.toBeChecked()
    await gesture(0, 5)
    await expect(requests).toHaveText('4')
    await expect(control).toBeChecked()
    await control.press('Enter')
    await expect(requests).toHaveText('5')
    await expect(control).not.toBeChecked()
    await gesture(26, 0)
    await expect(requests).toHaveText('6')
    await expect(control).toBeChecked()
    await expect(submissions).toHaveText('0')
    await form.getByRole('button', { name: 'Submit switch form' }).click()
    await expect(submissions).toHaveText('1')
    assert.deepEqual(errors, [])
    return { switchForm: true, dragThreshold: true, controlledRejection: true }
  } finally {
    await page.close()
  }
}
