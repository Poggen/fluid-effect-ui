import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, expect } = require('@playwright/test')
const home = process.argv[2] ?? 'http://127.0.0.1:5399'
const openHome = async (page) => {
  await page.goto(home)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Fluid Functionalism', exact: true }),
  ).toBeInViewport()
}

for (const [engine, launcher] of Object.entries({ chromium, webkit })) {
  const browser = await launcher.launch()
  try {
    for (const width of [390, 1180]) {
      const page = await browser.newPage({
        reducedMotion: 'reduce',
        viewport: { width, height: 844 },
      })
      await openHome(page)
      await page.locator('#app[data-adopted]').waitFor()
      const heading = page.getByRole('heading', {
        level: 1,
        name: 'Fluid Functionalism',
        exact: true,
      })
      const main = page.getByRole('main')
      const box = await main.boundingBox()
      assert.ok(box && box.width >= width - 20, 'Narrow viewport leaves the full track for content')
      await expect(heading).toBeInViewport()
      await expect(page.getByRole('link', { name: 'DataTable', exact: true })).toHaveCount(0)

      const trigger = page.getByRole('button', { name: 'Toggle sidebar' })
      const drawer = page.getByRole('dialog', { name: 'Pages and customization' })
      const panel = drawer.and(page.locator('[data-sidebar-mobile-panel]'))
      if (width === 390) await trigger.press('Enter')
      else await trigger.click()
      await expect(panel).toBeVisible()
      const radius = drawer.getByRole('combobox', { name: 'Radius' })
      await radius.click()
      await page.getByRole('option', { name: 'Rounded', exact: true }).click()
      await expect(page).toHaveURL(/shape=rounded/u)
      await expect(panel).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
      await expect(trigger).toBeFocused()

      await trigger.click()
      await drawer.getByRole('link', { name: 'DataTable', exact: true }).press('Enter')
      await expect(page).toHaveURL(/\/components\/data-table\?shape=rounded/u)
      await expect(panel).toBeHidden()
      await expect(page.getByRole('heading', { name: 'DataTable', exact: true })).toBeInViewport()
      await page.close()
    }

    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } })
    await openHome(page)
    const navigation = page.getByRole('complementary', { name: 'Documentation navigation' })
    const customization = page.getByRole('complementary', { name: 'Customization' })
    const columns = await Promise.all(
      [navigation, page.getByRole('main'), customization].map((node) => node.boundingBox()),
    )
    assert.ok(columns.every(Boolean))
    const [left, middle, right] = columns
    assert.ok(left.x + left.width <= middle.x && middle.x + middle.width <= right.x)
    const last = navigation.getByRole('link', { name: 'Maximize', exact: true })
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport()
    assert.equal(await page.evaluate(() => window.scrollY), 0)
    await page.close()
    console.log(JSON.stringify({ engine, phoneAndTabletDrawer: true, desktopRails: true }))
  } finally {
    await browser.close()
  }
}
