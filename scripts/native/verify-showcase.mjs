import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, expect } = require('@playwright/test')
const origin = process.argv[2] ?? 'http://127.0.0.1:5399'

for (const [name, launch, options] of [
  ['Chromium', chromium, {}],
  ['WebKit', webkit, {}],
]) {
  const browser = await launch.launch(options)
  try {
    const page = await browser.newPage({
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 1000 },
    })
    const errors = []
    page.on('pageerror', (error) => errors.push([page.url(), error.message]))
    page.on('console', (message) => {
      if (message.type() === 'error' && !message.text().includes('favicon'))
        errors.push([page.url(), message.text()])
    })
    await page.goto(new URL('/components/switch', origin).href)
    await page.locator('#app[data-adopted]').waitFor()
    const surfaces = await page
      .getByRole('complementary', { name: 'Documentation navigation' })
      .getByRole('navigation')
      .getByRole('link')
      .evaluateAll((links) =>
        links.map((link) => ({ href: link.getAttribute('href'), name: link.innerText })),
      )
    for (const { href, name } of surfaces) {
      const response = await fetch(new URL(href, origin))
      assert.equal(response.status, 200, href)
      assert.equal(
        (await response.text()).match(/<title[^>]*>([^<]*)<\/title>/u)?.[1],
        name + ' · Effect UI Visuals',
        href,
      )
    }

    const switchButton = page.getByRole('switch', { name: 'Notifications' })
    await expect(switchButton).not.toBeChecked()
    await switchButton.press('Space')
    await expect(switchButton).toBeChecked()

    const basic = page.getByRole('region', { name: 'Basic', exact: true })
    const inspect = basic.getByRole('switch', { name: 'Inspect' })
    await inspect.press('Space')
    const bounds = await switchButton.boundingBox()
    assert.ok(bounds)
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await expect(basic.locator('output[aria-label="Element measurements"]')).toHaveText(
      /\d+ × \d+ · padding/u,
    )
    await inspect.press('Space')
    await expect(basic.locator('output[aria-label="Element measurements"]')).toHaveCount(0)

    const tablist = basic.getByRole('tablist', { name: 'Preview mode' })
    const hasSelectionBackground = (tab) =>
      tab.evaluate((element) => {
        const indicator = element.parentElement?.querySelector('[data-tabs-selected-pill]')
        return (
          indicator instanceof HTMLElement &&
          (indicator.getBoundingClientRect().width > 0 ||
            getComputedStyle(element).backgroundColor ===
              getComputedStyle(indicator).backgroundColor)
        )
      })
    const previewTab = tablist.getByRole('tab', { name: 'Preview' })
    assert.equal(await hasSelectionBackground(previewTab), true)
    await previewTab.press('ArrowRight')
    await page.getByRole('tabpanel', { name: 'Code' }).waitFor()
    const codeTab = tablist.getByRole('tab', { name: 'Code' })
    await expect(codeTab).toHaveAttribute('aria-selected', 'true')
    assert.equal(await hasSelectionBackground(codeTab), true)
    await expect(
      page
        .getByRole('region', { name: 'Disabled', exact: true })
        .getByRole('tab', { name: 'Preview' }),
    ).toHaveAttribute('aria-selected', 'true')
    await tablist.getByRole('tab', { name: 'Preview' }).click()
    await switchButton.waitFor()
    await expect(switchButton).toBeChecked()

    await page.evaluate(() => {
      window.__showcaseRouterProbe = 'same root'
    })
    await page.getByRole('link', { name: 'Input', exact: true }).click()
    await page.getByRole('heading', { name: 'Input', exact: true }).waitFor()
    assert.equal(await page.evaluate(() => window.__showcaseRouterProbe), 'same root')
    const input = page.getByRole('region', { name: 'Basic', exact: true }).getByRole('textbox')
    await input.fill('A native controlled input')
    assert.equal(await input.inputValue(), 'A native controlled input')
    await page.goBack()
    await page.getByRole('heading', { name: 'Switch', exact: true }).waitFor()
    assert.equal(await page.evaluate(() => window.__showcaseRouterProbe), 'same root')

    await page.getByRole('link', { name: 'Dialog', exact: true }).click()
    const trigger = page.getByRole('button', { name: 'Open dialog', exact: true })
    await trigger.click()
    await page
      .getByRole('dialog', { name: 'Create teamspace' })
      .locator('[data-fluid-dialog-panel]')
      .waitFor()
    await page.keyboard.press('Escape')
    await page.locator('[data-fluid-dialog-panel]').waitFor({ state: 'hidden' })
    await expect(trigger).toBeFocused()
    const liveCharts = {
      '/charts/area': '[data-chart-surface] svg',
      '/charts/bar': '[data-cartesian-surface] svg',
      '/charts/candlestick': '[data-candlestick-surface] svg',
      '/charts/choropleth': '[data-choropleth-surface] svg[role=img]',
      '/charts/composed': '[data-cartesian-surface] svg',
      '/charts/funnel': '[data-funnel-surface] svg',
      '/charts/gauge': '[data-gauge-surface] svg',
      '/charts/heatmap': '[data-heatmap-surface] svg[role=img]',
      '/charts/line': '[data-chart-surface] svg',
      '/charts/pie': '[data-polar-surface] svg',
      '/charts/radar': '[data-radar-surface] svg[role=img]',
      '/charts/scatter': '[data-scatter-surface] svg[role=img]',
      '/charts/ring': '[data-polar-surface] svg',
      '/charts/sankey': '[data-sankey-surface] svg',
    }
    const hydrated = []
    const retained = []
    const apiReferences = []
    for (const { href, name } of surfaces) {
      const url = new URL(href, origin)
      await page.goto(url.href)
      await page.locator('#app[data-adopted]').waitFor()
      if (url.pathname.startsWith('/components/') || url.pathname.startsWith('/charts/')) {
        assert.equal(
          (await page.locator('main section[aria-labelledby^="specimen-"]').count()) > 0,
          true,
          url.pathname + ' keeps documentation visible through adoption',
        )
      }
      if (/^\/(components|charts|ramka)\//u.test(url.pathname)) {
        const reference = page.getByRole('region', { name: 'API Reference', exact: true })
        const table = reference.getByRole('table').first()
        await expect(table.getByRole('columnheader', { name: 'Type', exact: true })).toBeVisible()
        await expect(
          table.getByRole('columnheader', { name: 'Default', exact: true }),
        ).toBeVisible()
        await expect(table.getByRole('rowheader').first()).toBeVisible()
        apiReferences.push(url.pathname)
      }
      await page.waitForFunction((title) => document.title === title, name + ' · Effect UI Visuals')
      if (url.pathname !== '/') await page.locator('main h1').first().waitFor()
      hydrated.push(url.pathname)
      if (url.pathname === '/installation') {
        const command = await page.locator('#install-effect-ui code').textContent()
        const items = command.match(/https?:\/\/[^\s]+\.json/gu) ?? []
        assert.equal(items.length, 3, 'Installation exposes all three source registry items')
        for (const item of items) {
          const response = await fetch(item)
          assert.equal(response.status, 200, `Installation registry URL is unavailable: ${item}`)
          const registry = await response.json()
          assert.ok(registry.files.length > 0, `Installation registry item is empty: ${item}`)
          assert.equal(new URL(item).pathname.split('/').at(-2), registry.meta.cohort)
        }
      }
      if (url.pathname === '/') {
        const gallery = page.getByRole('region', { name: 'Interactive component gallery' })
        const notifications = gallery.getByRole('switch', { name: 'Notifications' })
        const componentPaths = surfaces
          .map(({ href }) => new URL(href, origin).pathname)
          .filter((path) => /^\/(components|charts|ramka)\//u.test(path))
          .sort()
        const galleryPaths = await gallery
          .getByRole('link', { name: /^View .* documentation$/u })
          .evaluateAll((links) => links.map((link) => link.pathname).sort())
        assert.deepEqual(galleryPaths, componentPaths)
        assert.equal(await notifications.getAttribute('aria-checked'), 'true')
        await notifications.press('Space')
        await gallery.locator('[role="switch"][aria-checked="false"]').first().waitFor()
        assert.equal(await notifications.getAttribute('aria-checked'), 'false')
        const line = gallery.locator('[data-component="charts/line"]')
        const linePreview = line.locator('[data-gallery-preview]')
        await expect(linePreview).toHaveCount(0)
        await line.scrollIntoViewIfNeeded()
        const lineChart = linePreview.getByRole('img', { name: 'Line chart' })
        await lineChart.focus()
        const lightbox = gallery.locator('[data-component="ramka/lightbox"]')
        await lightbox.scrollIntoViewIfNeeded()
        await expect(line).not.toBeInViewport()
        await expect(lineChart).toBeFocused()
        const lightboxDocs = lightbox.getByRole('link', { name: 'View Lightbox documentation' })
        await lightboxDocs.focus()
        await expect(lightboxDocs).toBeFocused()
        await expect(line).not.toBeInViewport()
        await linePreview.waitFor({ state: 'detached' })
        await line.scrollIntoViewIfNeeded()
        await linePreview.locator('[data-chart-surface] svg[role="img"]').waitFor()
        const input = gallery.locator('[data-component="fluid/input"]').getByRole('textbox')
        await gallery.locator('[data-component="fluid/input"]').scrollIntoViewIfNeeded()
        await input.fill('you@example.com')
        await expect(input).toHaveValue('you@example.com')
        await lightbox.scrollIntoViewIfNeeded()
        const photo = lightbox.getByRole('button', { name: 'Photo 1' })
        await photo.click()
        const viewer = page.getByRole('dialog', { name: 'Showcase photos' })
        await expect(viewer).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(viewer).toBeHidden()
        await expect(photo).toBeFocused()
      }
      if (url.pathname === '/surfaces') {
        const specimen = page.locator('[data-surface-specimen="elevated"]')
        const outer = specimen.locator('[data-slot="elevated"].bg-surface-3')
        const inner = outer.locator('[data-slot="elevated"].bg-surface-5')
        assert.match(await outer.getAttribute('class'), /bg-surface-3 shadow-surface-3/)
        assert.match(await inner.getAttribute('class'), /bg-surface-5 shadow-surface-5/)
        for (const layer of [outer, inner]) {
          const paint = await layer.evaluate((node) => {
            const style = getComputedStyle(node)
            return [style.backgroundColor, style.boxShadow]
          })
          assert.notEqual(paint[0], 'rgba(0, 0, 0, 0)')
          assert.notEqual(paint[1], 'none')
        }
      }
      const selector = liveCharts[url.pathname]
      if (!selector) continue
      const surface = page.locator(selector).first()
      await surface.waitFor()
      const before = await surface.elementHandle()
      if (url.pathname === '/charts/choropleth') {
        await surface.hover()
        await page.mouse.wheel(0, -180)
        await page.waitForFunction(() => {
          const zoom = Array.from(document.querySelectorAll('output')).find((el) =>
            el.textContent?.startsWith('Map zoom'),
          )
          return zoom && zoom.textContent !== 'Map zoom 100%'
        })
        await page.getByRole('button', { name: 'Reset zoom', exact: true }).click()
        await page.getByText('Map zoom 100%', { exact: true }).waitFor()
      } else {
        const action = url.pathname === '/charts/gauge' ? 'Update gauge' : 'Update data'
        await page.getByRole('button', { name: action, exact: true }).click()
      }
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      assert.equal(
        await surface.evaluate((node, expected) => node === expected, before),
        true,
        url.pathname,
      )
      await before.dispose()
      retained.push(url.pathname)
    }
    assert.deepEqual(errors, [])
    console.log(
      JSON.stringify({
        browser: name,
        prerenderedRoutes: surfaces.length,
        hydratedRoutes: hydrated.length,
        apiReferences: apiReferences.length,
        retainedChartRoutes: retained,
        navigation: true,
        previewTabs: true,
        controlledInput: true,
        switch: true,
        nativeDialog: true,
        errors,
      }),
    )
  } finally {
    await browser.close()
  }
}
