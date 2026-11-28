import { test } from '@e2e-dev/web'
import { expect } from 'e2e'

for (const rtl of [false, true]) {
  // @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous input and assertions.
  test(`48-photo library ${rtl ? 'RTL' : 'LTR'} keeps density, native modal, navigation and focus`, async ({
    app,
    screen,
    browser,
  }) => {
    await app.open('/')
    const name = rtl ? 'photos-app-rtl' : 'photos-app'
    const root = `#upstream-${name}-root`
    const region = `#ramka-${name}`
    await expect(browser.locator(`${root} [data-ramka-trigger]`)).toHaveCount(48)
    const density = browser.locator(`${region} [aria-label="Smaller photos"]`)
    await density.tap()
    await expect(browser.locator(`${root} .grid`)).toHaveAttribute(
      'style',
      'grid-template-columns:repeat(6, minmax(0, 1fr));',
    )
    const trigger = browser.locator(`${root} [data-ramka-trigger][data-index="1"]`)
    await trigger.tap()
    await expect(screen.getByRole('dialog', 'Library photos')).toBeVisible()
    expect(await browser.evaluate(() => document.querySelector('dialog:modal') !== null)).toBe(true)
    await expect(browser.locator(`${root} [data-ramka-slides]`)).toHaveAttribute(
      'data-active-index',
      '1',
    )
    await browser.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight')
    await expect(browser.locator(`${root} [data-ramka-slides]`)).toHaveAttribute(
      'data-active-index',
      '2',
    )
    await screen.getByRole('tab', 'Photo 5', { exact: true }).tap()
    await expect(browser.locator(`${root} [data-ramka-slides]`)).toHaveAttribute(
      'data-active-index',
      '4',
    )
    await browser.keyboard.press('Escape')
    await expect(browser.locator(`${root} [data-ramka-trigger][data-index="4"]`)).toBeFocused()
    expect(await browser.evaluate(() => document.querySelector('dialog:modal') === null)).toBe(true)
  })
}
