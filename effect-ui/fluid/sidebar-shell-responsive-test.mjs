import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit } = require('@playwright/test')
const url = process.argv[2]
if (!url) throw new Error('Pass the production Sidebar SSR fixture URL')

const measure = (page, id) =>
  page.locator(`[data-slot="sidebar-wrapper"][data-sidebar-owner="${id}"]`).evaluate((shell) => {
    const inset = shell.querySelector(':scope > [data-slot="sidebar-inset"]')
    const desktop = shell.querySelector(':scope > [data-slot="sidebar"]')
    const { x, width } = inset.getBoundingClientRect()
    return {
      x,
      width,
      desktopWidth: desktop?.getBoundingClientRect().width ?? 0,
      documentWidth: document.documentElement.scrollWidth,
    }
  })

for (const [name, type, options] of [
  ['Chromium', chromium, { channel: 'chrome' }],
  ['WebKit', webkit, {}],
]) {
  const browser = await type.launch(options)
  try {
    for (const width of [390, 639, 640, 650, 767, 768, 1024]) {
      const viewport = { width, height: 844 }
      const firstPaint = await browser.newPage({ viewport, javaScriptEnabled: false })
      await firstPaint.goto(url)
      const defaultDesktop = width >= 768
      const customDesktop = width >= 640
      const expectedDefault = {
        x: defaultDesktop ? 256 : 8,
        width: width - (defaultDesktop ? 264 : 16),
        desktopWidth: defaultDesktop ? 256 : 0,
        documentWidth: width,
      }
      const expectedCustom = {
        x: 8,
        width: width - (customDesktop ? 264 : 16),
        desktopWidth: customDesktop ? 256 : 0,
        documentWidth: width,
      }
      const defaultBefore = await measure(firstPaint, 'default')
      const customBefore = await measure(firstPaint, 'custom')
      assert.deepEqual(defaultBefore, expectedDefault, `${name} default SSR at ${width}px`)
      assert.deepEqual(customBefore, expectedCustom, `${name} custom SSR at ${width}px`)
      assert.equal(
        await firstPaint.getByRole('link', { name: 'default report' }).count(),
        Number(defaultDesktop),
      )
      assert.equal(
        await firstPaint.getByRole('link', { name: 'custom report' }).count(),
        Number(customDesktop),
      )
      await firstPaint.close()

      const hydrated = await browser.newPage({ viewport, reducedMotion: 'reduce' })
      const errors = []
      hydrated.on('pageerror', (error) => errors.push(error.message))
      hydrated.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      await hydrated.goto(url)
      await hydrated.locator('#app[data-adopted]').waitFor()
      const defaultAfter = await measure(hydrated, 'default')
      const customAfter = await measure(hydrated, 'custom')
      assert.deepEqual(defaultAfter, expectedDefault, `${name} default hydration at ${width}px`)
      assert.deepEqual(customAfter, expectedCustom, `${name} custom hydration at ${width}px`)
      if (width === 390) {
        const defaultShell = hydrated.locator(
          '[data-slot="sidebar-wrapper"][data-sidebar-owner="default"]',
        )
        await defaultShell.locator(':scope > [data-slot="sidebar"]').waitFor({ state: 'detached' })
        await hydrated.evaluate(() => window.scrollTo(0, 900))
        assert.equal(await hydrated.evaluate(() => window.scrollY), 900)
        await hydrated.evaluate(() => window.scrollTo(0, 0))
        const trigger = defaultShell.getByRole('button', { name: 'Toggle sidebar' })
        const sheet = defaultShell
          .getByRole('dialog', { name: 'default navigation' })
          .and(page.locator('[data-sidebar-mobile-panel]'))
        await trigger.press('Enter')
        await sheet.waitFor()
        await hydrated.keyboard.press('Escape')
        await sheet.waitFor({ state: 'detached' })
        await hydrated.waitForFunction(() =>
          document.activeElement?.matches('[data-sidebar="trigger"][data-sidebar-owner="default"]'),
        )
      }
      if (width === 650) {
        const customShell = hydrated.locator(
          '[data-slot="sidebar-wrapper"][data-sidebar-owner="custom"]',
        )
        const rail = customShell.locator(':scope > [data-slot="sidebar"]')
        const toggleBreakpoint = hydrated.getByRole('button', { name: 'Change custom breakpoint' })
        await toggleBreakpoint.click()
        await rail.waitFor({ state: 'detached' })
        assert.deepEqual(await measure(hydrated, 'custom'), expectedDefault)
        await toggleBreakpoint.click()
        await rail.waitFor({ state: 'visible' })
        assert.deepEqual(await measure(hydrated, 'custom'), expectedCustom)
      }
      assert.deepEqual(errors, [])
      console.log(
        JSON.stringify({
          browser: name,
          width,
          defaultBefore,
          defaultAfter,
          customBefore,
          customAfter,
          errors,
        }),
      )
      await hydrated.close()
    }
  } finally {
    await browser.close()
  }
}
