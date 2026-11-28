import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit } = require('@playwright/test')
const origin = process.argv[2] ?? 'http://127.0.0.1:5399'
const href = new URL('/ramka/lightbox', origin).href

for (const [engine, launcher, options] of [
  ['Chromium', chromium, {}],
  ['WebKit', webkit, {}],
]) {
  const browser = await launcher.launch(options)
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(href)
    await page.locator('#app[data-adopted]').waitFor()
    const frozen = await page.evaluate(() => {
      window.__ramkaNavigation = 'same document'
      return window.__ramkaNavigation
    })
    const sync = page.getByRole('region', { name: 'URL-synced state', exact: true })
    const synced = sync.getByRole('button', { name: 'Foggy pine ridge at dawn', exact: true })
    const viewer = page.getByRole('dialog', { name: 'Gallery photos' })
    await synced.click()
    await page.waitForURL(/ramka-photo=1/u)
    await viewer.waitFor()
    await viewer.focus()
    await page.keyboard.press('Shift+Tab')
    assert.equal(await viewer.evaluate((dialog) => dialog.contains(document.activeElement)), true)
    await viewer.focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForURL(/ramka-photo=2/u)
    await page.goBack()
    await viewer.waitFor({ state: 'hidden' })
    await page.goForward()
    await viewer.locator('[data-ramka-caption]').getByText('Open road', { exact: true }).waitFor()
    await page.keyboard.press('Escape')
    await viewer.waitFor({ state: 'hidden' })

    const intercepted = page.getByRole('region', { name: 'Intercepted routes', exact: true })
    const picture = intercepted.getByRole('link', { name: 'Foggy pine ridge at dawn', exact: true })
    await picture.click()
    await page.waitForURL(/ramka-route=1/u)
    await viewer.waitFor()
    assert.equal(await page.evaluate(() => window.__ramkaNavigation), frozen)
    await page.keyboard.press('Escape')
    await viewer.waitFor({ state: 'hidden' })
    await page.waitForURL((url) => !url.searchParams.has('ramka-route'))
    await picture.click()
    await viewer.waitFor()
    await page.reload()
    await page.locator('#app[data-adopted]').waitFor()
    await intercepted.getByRole('figure').waitFor()
    await intercepted.getByRole('img', { name: 'Foggy pine ridge at dawn' }).waitFor()
    await viewer.waitFor({ state: 'hidden' })
    await intercepted.getByRole('link', { name: '← Back to the gallery' }).click()
    await picture.waitFor()
    await page.goto(href + '?ramka-photo=2')
    await page.locator('#app[data-adopted]').waitFor()
    await viewer.locator('[data-ramka-caption]').getByText('Open road', { exact: true }).waitFor()
    assert.deepEqual(errors, [])
    console.log(
      JSON.stringify({
        engine,
        synced: true,
        history: true,
        intercepted: true,
        hardReload: true,
        errors,
      }),
    )
  } finally {
    await browser.close()
  }
}
