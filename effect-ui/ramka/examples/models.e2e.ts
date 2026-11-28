import { test } from '@e2e-dev/web'
import { expect } from 'e2e'

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns input and asynchronous assertions.
test('3D models load real assets and release the viewer canvas after keyboard dismissal', async ({
  app,
  screen,
  browser,
}) => {
  await app.open('/models.html')
  await expect(browser.locator('[data-ramka-trigger]')).toHaveCount(4)
  const trigger = screen.getByRole('button', 'Open Materials Variants Shoe')
  await expect(browser.locator('#model-shoe-root [data-model-ready="true"]')).toHaveCount(1)
  for (let cycle = 0; cycle < 2; cycle += 1) {
    await trigger.tap()
    await expect(screen.getByRole('dialog', 'Materials Variants Shoe')).toBeVisible()
    await expect(
      browser.locator('dialog [data-model-ready="true"][data-interactive="true"]'),
    ).toHaveCount(1)
    expect(await browser.evaluate(() => document.querySelector('dialog:modal') !== null)).toBe(true)
    await expect(browser.locator('#model-shoe-root [data-spinning="false"]')).toHaveCount(1)
    await expect(browser.locator('#model-shoe-root canvas')).toHaveCount(2)
    await browser.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(browser.locator('dialog')).toHaveCount(0)
    await expect(browser.locator('#model-shoe-root canvas')).toHaveCount(1)
    await expect(browser.locator('[data-model-error]')).toHaveCount(0)
  }
})
