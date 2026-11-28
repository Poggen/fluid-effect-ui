import { test } from '@e2e-dev/web'
import { expect } from 'e2e'

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous interaction and assertions.
test('feed appends a page from scroll and keeps keyboard navigation across the loaded boundary', async ({
  app,
  screen,
  browser,
}) => {
  await app.open('/feed.html')
  const root = '#upstream-infinite-scroll-root'
  await expect(browser.locator(`${root} [data-ramka-trigger]`)).toHaveCount(12)
  await browser.evaluate(() => {
    const region = document.querySelector('#ramka-infinite-scroll > div')
    if (!(region instanceof HTMLElement)) throw new Error('Missing scroll region')
    region.scrollTop = region.scrollHeight
    return null
  })
  await expect(browser.locator(`${root} [data-ramka-trigger]`)).toHaveCount(24)
  await screen.getByRole('button', 'Feed photo 23').tap()
  await expect(screen.getByRole('dialog', 'Feed photos')).toBeVisible()
  await expect(browser.locator(`${root} [data-ramka-trigger]`)).toHaveCount(36)
  await browser.keyboard.press('ArrowRight')
  await expect(browser.locator(`${root} [data-ramka-slides]`)).toHaveAttribute(
    'data-active-index',
    '23',
  )
  await browser.keyboard.press('ArrowRight')
  await expect(browser.locator(`${root} [data-ramka-slides]`)).toHaveAttribute(
    'data-active-index',
    '24',
  )
  await expect(browser.locator(`${root} [data-ramka-counter]`)).toHaveText('25 of 36')
  await browser.keyboard.press('Escape')
  await expect(screen.getByRole('button', 'Feed photo 25')).toBeFocused()
  await expect(browser.locator('dialog')).toHaveCount(0)
})
