import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, devices, expect } = require('@playwright/test')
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
    const basic = page.getByRole('region', { name: 'Basic', exact: true })
    await expect(page.getByRole('heading', { name: 'API Reference' })).toBeVisible()
    await basic.getByRole('tab', { name: 'Code', exact: true }).click()
    await expect(basic.getByRole('tabpanel', { name: 'Code' })).toContainText(
      'export function PhotoLightbox',
    )
    await basic.getByRole('tab', { name: 'Preview', exact: true }).click()
    await basic.getByRole('button', { name: 'Photo 1', exact: true }).click()
    const basicViewer = page.getByRole('dialog', { name: 'Photo lightbox' })
    await expect(basicViewer).toBeVisible()
    await basicViewer.getByRole('button', { name: 'Next', exact: true }).click()
    await expect(basicViewer.getByRole('group', { name: '2 / 3', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(basicViewer).toBeHidden()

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
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(href)
    await page.locator('#app[data-adopted]').waitFor()
    const curated = page.getByRole('region', { name: 'Curated grid' })
    const tour = page.getByRole('dialog', { name: 'Casa Alba photo tour' })
    const overflow = curated.getByRole('button', { name: 'Open Soaking tub' })
    await curated.getByRole('button', { name: 'Show all 21 photos' }).click()
    await expect(tour).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(tour.locator('[data-ramka-caption]')).toHaveText('Outdoors · Front elevation')
    await expect(overflow).toHaveAttribute('data-morph-target', '')
    await page.keyboard.press('Escape')
    await expect(overflow).toBeFocused()

    const chat = page.getByRole('region', { name: 'Shared lightbox', exact: true })
    const messages = chat.getByRole('region', { name: 'Messages' })
    await expect(messages.getByRole('listitem').last()).toHaveAttribute('aria-posinset', '1000')
    assert.ok((await messages.getByRole('listitem').count()) < 30)
    await messages.evaluate((viewport) => {
      viewport.scrollTop = -viewport.scrollHeight * 0.1
    })
    const overflowTile = chat.locator('[data-ramka-item-id="m893-p3"]')
    await overflowTile.click()
    const group = page.getByRole('dialog', { name: 'Photos from Ola Nowak' })
    const active = group.locator('[data-ramka-item][data-active] img')
    await expect(chat.locator('[data-ramka-root]')).toHaveAttribute(
      'data-ramka-model',
      /"phase":"Open"/u,
    )
    await expect(active).toHaveAttribute('alt', 'Photo 602')
    await page.keyboard.press('ArrowRight')
    await expect(active).toHaveAttribute('alt', 'Photo 603')
    await chat.locator('[data-ramka-chat-viewport]').evaluate((viewport) => {
      viewport.scrollTop = -viewport.scrollHeight
    })
    await expect(overflowTile).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(group).toHaveCount(0)
    await expect(overflowTile).toBeFocused()

    const photoPage = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    })
    const sharedHref = href + '?photo=forest-5'
    await photoPage.goto(sharedHref)
    await expect(photoPage).toHaveURL(sharedHref)
    await expect(photoPage).toHaveTitle(/Meadow crossing · Forest mornings/u)
    await expect(photoPage.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      'content',
      'Footpath through a meadow at sunset',
    )
    const shared = photoPage.getByRole('dialog', { name: 'Forest mornings by Theo Lindqvist' })
    await expect(shared).toBeVisible()
    await expect(shared.locator('[data-ramka-item][data-active] img')).toHaveAttribute(
      'alt',
      'Footpath through a meadow at sunset',
    )
    await photoPage.close()

    const phone = await browser.newPage({ ...devices['iPhone 15'], reducedMotion: 'reduce' })
    const maximize = phone.getByRole('button', { name: 'Maximize Traffic chart' })
    const chartModal = phone.getByRole('dialog', { name: 'Traffic chart' })
    const viewportWidth = phone.viewportSize().width
    for (const activate of ['click', 'tap']) {
      await phone.goto(new URL('/ramka/maximize', origin).href)
      await phone.locator('#app[data-adopted]').waitFor()
      const triggerBox = await maximize.boundingBox()
      assert.ok(triggerBox && triggerBox.x >= 0 && triggerBox.x + triggerBox.width <= viewportWidth)
      assert.ok(
        await phone.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      )
      await maximize[activate]()
      const plot = chartModal.getByRole('img', { name: 'Daily requests' })
      await expect(plot).toBeVisible()
      const box = await plot.boundingBox()
      assert.ok(box && box.x >= -1 && box.x + box.width <= viewportWidth + 1)
      await phone.keyboard.press('Escape')
      await expect(chartModal).toHaveCount(0)
      await expect(maximize).toBeFocused()
    }
    await expect(phone.getByRole('heading', { name: 'API Reference' })).toBeVisible()
    await phone.close()

    assert.deepEqual(errors, [])
    console.log(
      JSON.stringify({
        engine,
        synced: true,
        history: true,
        intercepted: true,
        hardReload: true,
        curatedMobileNavigation: true,
        sharedVirtualFocus: true,
        shareableAlbumServerDocument: true,
        mobileMaximize: true,
        errors,
      }),
    )
  } finally {
    await browser.close()
  }
}
