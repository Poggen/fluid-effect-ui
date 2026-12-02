import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, expect, webkit } from '@playwright/test'

const [origin, output, ...selected] = process.argv.slice(2)
if (!origin || !output) throw new Error('Usage: verify-mapcn.mjs ORIGIN RECEIPT_DIRECTORY')
await mkdir(output, { recursive: true })
const entries = [
  ['map', 'Map'],
  ['analytics-map', 'Analytics Map'],
  ['choropleth', 'Choropleth'],
  ['analytics-card', 'Analytics Card'],
  ['delivery-tracker', 'Delivery Tracker'],
  ['uptime-monitor', 'Uptime Monitor'],
  ['heatmap', 'Heatmap'],
  ['community-globe', 'Community Globe'],
  ['logistics-network', 'Logistics Network'],
  ['store-locator', 'Store Locator'],
]
const cases = selected.length === 0 ? entries : entries.filter(([id]) => selected.includes(id))
assert.ok(cases.length > 0)
const records = []
const observeErrors = (page) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}
const testBasemap = (dark) => ({
  version: 8,
  sources: {
    land: {
      type: 'image',
      url: dark
        ? 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGNwD/bBihiGlgQAdtI5gYujeswAAAAASUVORK5CYII='
        : 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGN4+vIuVsQwtCQAuaaqwaHva7gAAAAASUVORK5CYII=',
      coordinates: [
        [17.8, 59.55],
        [18.064, 59.55],
        [18.064, 59.1],
        [17.8, 59.1],
      ],
    },
  },
  layers: [
    {
      id: 'water',
      type: 'background',
      paint: { 'background-color': dark ? '#293746' : '#a9c5d9' },
    },
    { id: 'land', type: 'raster', source: 'land', paint: { 'raster-fade-duration': 0 } },
  ],
})
const installBasemapFixture = (context) =>
  context.addInitScript(
    (styles) => {
      const fixtureUrls = new Map(
        Object.entries(styles).map(([url, style]) => [
          url,
          URL.createObjectURL(new Blob([JSON.stringify(style)], { type: 'application/json' })),
        ]),
      )
      window.mapcnFixtureRequests = []
      const trackRequest = (url) => {
        const fixture = fixtureUrls.get(url)
        if (!fixture) return
        const request = { url, status: 'pending' }
        window.mapcnFixtureRequests.push(request)
        return { fixture, request }
      }
      window.mapcnContextLosses = 0
      document.addEventListener('webglcontextlost', () => window.mapcnContextLosses++, true)
      const fetch = window.fetch.bind(window)
      window.fetch = async (input, options) => {
        const tracked = trackRequest(input instanceof Request ? input.url : String(input))
        if (!tracked) return fetch(input, options)
        const { fixture, request } = tracked
        const response = await fetch(
          input instanceof Request ? new Request(fixture, input) : fixture,
          options,
        )
        request.status = response.status
        return response
      }
      const open = XMLHttpRequest.prototype.open
      XMLHttpRequest.prototype.open = function (method, url, ...options) {
        const tracked = trackRequest(String(url))
        open.call(this, method, tracked?.fixture ?? url, ...options)
        if (tracked)
          this.addEventListener('loadend', () => (tracked.request.status = this.status), {
            once: true,
          })
      }
    },
    {
      'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json': testBasemap(false),
      'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json': testBasemap(true),
    },
  )

const mapStartup = (page) => {
  const consoleErrors = []
  const failedRequests = []
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('requestfailed', (request) => {
    failedRequests.push({ url: request.url(), error: request.failure()?.errorText })
  })
  return async () => ({
    consoleErrors,
    failedRequests,
    ...(await page.evaluate(() => ({
      visibility: document.visibilityState,
      fixtureRequests: window.mapcnFixtureRequests,
      contextLosses: window.mapcnContextLosses,
      canvas: document.querySelectorAll('canvas.maplibregl-canvas').length,
    }))),
  })
}

const assertMapReady = async (page) => {
  const map = page.locator('[data-mapcn-root]')
  await expect(map).toHaveAttribute('data-mapcn-state', 'ready', { timeout: 20_000 })
  const canvas = map.locator('canvas.maplibregl-canvas')
  await expect(canvas).toBeVisible()
  const rect = await canvas.boundingBox()
  const renderer = await map.locator('[data-mapcn-renderer]').boundingBox()
  assert.ok(
    rect && renderer && rect.width > 200 && rect.height > 150,
    JSON.stringify({ rect, renderer }),
  )
  assert.ok(
    Math.abs(rect.width - renderer.width) <= 1 && Math.abs(rect.height - renderer.height) <= 1,
    JSON.stringify({ rect, renderer }),
  )
  return canvas
}

const painted = async (page, canvas) => {
  const base64 = (await canvas.screenshot({ scale: 'css' })).toString('base64')
  return page.evaluate(async (encoded) => {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0))
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const sample = document.createElement('canvas')
    sample.width = sample.height = 64
    const context = sample.getContext('2d')
    if (!context) throw new Error('Cannot read painted map pixels')
    context.drawImage(image, 0, 0, 64, 64)
    image.close()
    const colors = new Map()
    const { data } = context.getImageData(0, 0, 64, 64)
    for (let i = 0; i < data.length; i += 4) {
      const color = data
        .slice(i, i + 3)
        .map((channel) => Math.floor(channel / 8))
        .join(',')
      colors.set(color, (colors.get(color) ?? 0) + 1)
    }
    return [...colors.entries()].filter(([, count]) => count >= 100)
  }, base64)
}

const assertPainted = async (page, canvas, mapDiagnostics) => {
  let colors
  try {
    await expect
      .poll(
        async () => {
          colors = await painted(page, canvas)
          return colors.length
        },
        { timeout: 15_000 },
      )
      .toBeGreaterThan(1)
  } catch (error) {
    console.error(JSON.stringify({ colors, ...(await mapDiagnostics()) }))
    throw error
  }
}

const captureServerMarker = async (page, url) => {
  await page.addInitScript(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState !== 'interactive' || document.querySelector('#app[data-adopted]'))
        return
      window.mapcnServerMarker = document.querySelector('button[aria-label="Stockholm City Hall"]')
    })
  })
  await page.goto(url)
  await page.locator('#app[data-adopted]').waitFor()
}

for (const [engine, launcher, options] of [
  ['Chromium', chromium, { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }],
  ['WebKit', webkit, {}],
]) {
  const browser = await launcher.launch(options)
  try {
    const blocked = await browser.newContext({ javaScriptEnabled: false })
    const ssr = await blocked.newPage()
    await ssr.goto(new URL('/mapcn/map', origin).href)
    await expect(ssr.getByRole('heading', { name: 'Map', exact: true })).toBeVisible()
    await expect(ssr.getByText('Loading map', { exact: true })).toBeVisible()
    await expect(ssr.locator('canvas')).toHaveCount(0)
    await blocked.close()
    for (const [width, height] of [
      [1440, 980],
      [390, 844],
    ]) {
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: width === 390 ? 'reduce' : 'no-preference',
      })
      try {
        await installBasemapFixture(context)
        const overview = await context.newPage()
        const overviewErrors = observeErrors(overview)
        await overview.goto(new URL('/mapcn', origin).href)
        await overview.locator('#app[data-adopted]').waitFor()
        await expect(overview.getByRole('heading', { name: 'Maps for Effect UI' })).toBeVisible()
        await expect(overview.locator('canvas')).toHaveCount(0)
        assert.deepEqual(overviewErrors, [], `${engine} overview ${width}px`)
        await overview.close()
        for (const [id, title] of cases) {
          // A new document prevents WebKit from attributing departing glyph requests to this case.
          const page = await context.newPage()
          const errors = observeErrors(page)
          const mapDiagnostics = mapStartup(page)
          const url = new URL('/mapcn/' + id, origin).href
          if (id === 'map') await captureServerMarker(page, url)
          else await page.goto(url)
          await page.locator('#app[data-adopted]').waitFor()
          await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
          const canvas = await assertMapReady(page).catch(async (error) => {
            console.error(
              JSON.stringify({ engine, width, id, errors, ...(await mapDiagnostics()) }),
            )
            throw error
          })
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          )
          assert.ok(overflow <= 1, `${engine} ${id} at ${width}px overflows by ${overflow}px`)
          if (id === 'map') {
            await assertPainted(page, canvas, mapDiagnostics)
            await canvas.evaluate((node) => node.setAttribute('data-same-canvas', ''))
            const marker = page.getByRole('button', { name: 'Stockholm City Hall', exact: true })
            assert.ok(await marker.evaluate((node) => node === window.mapcnServerMarker))
            await page.keyboard.press('Tab')
            await marker.focus()
            await expect(marker).toBeFocused()
            const tooltip = page.getByRole('tooltip')
            await expect(tooltip).toContainText('Stockholm City Hall')
            await marker.press('Enter')
            const popup = page.getByText('Start the walk on the waterfront at Kungsholmen.', {
              exact: true,
            })
            await expect(popup).toBeVisible()
            await page.keyboard.press('Escape')
            await expect(popup).toBeHidden()
            await expect(marker).toBeFocused()
            if (width === 1440) {
              await marker.hover()
              await expect(tooltip).toBeVisible()
              await marker.click()
              await expect(popup).toBeVisible()
              await page.keyboard.press('Escape')
              await expect(popup).toBeHidden()
              if (await page.evaluate(() => document.fullscreenEnabled)) {
                const fullscreen = page.getByRole('button', { name: 'Toggle fullscreen' })
                await fullscreen.click()
                await expect
                  .poll(() =>
                    page.evaluate(() =>
                      document.fullscreenElement?.hasAttribute('data-mapcn-root'),
                    ),
                  )
                  .toBe(true)
                await fullscreen.click()
                await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull()
              }
            }
            const dark = page.getByRole('switch', { name: 'Dark mode' })
            await dark.press('Space')
            await expect(page.locator('html')).toHaveClass('dark')
            await expect(page.locator('canvas[data-same-canvas]')).toBeVisible()
            await page.getByRole('tab', { name: 'Preview', exact: true }).press('ArrowRight')
            await page.getByRole('tab', { name: 'Code', exact: true }).press('Space')
            await expect(page.getByRole('tabpanel', { name: 'Code', exact: true })).toBeVisible()
            await expect(page.getByText('View source', { exact: true })).toBeVisible()
            await page.getByRole('tab', { name: 'Preview', exact: true }).click()
            await expect(page.locator('canvas[data-same-canvas]')).toBeVisible()
            await assertPainted(page, canvas, mapDiagnostics)
            await page.screenshot({ path: join(output, `${engine}-${width}-Map.png`) })
          }
          if (id === 'store-locator') {
            const search = page.getByRole('searchbox', { name: 'Search stores' })
            await search.fill('definitely no such store')
            await expect(page.getByText('No stores match your search.')).toBeVisible()
            await search.fill('')
            const result = page.getByRole('button', { name: /^Select .* store$/u }).first()
            await result.press('Enter')
            await expect(result).toHaveAttribute('aria-pressed', 'true')
          }
          if (id === 'community-globe') {
            const tabs = page.getByRole('tablist', { name: 'Community members' })
            await tabs.getByRole('tab', { name: 'Awake' }).click()
            await expect(tabs.getByRole('tab', { name: 'Awake' })).toHaveAttribute(
              'aria-selected',
              'true',
            )
          }
          if (id === 'delivery-tracker') {
            const timeline = page.getByRole('button', { name: 'View timeline' })
            await timeline.press('Space')
            await expect(page.getByText('1:35 PM · Order prepared', { exact: true })).toBeVisible()
          }
          assert.deepEqual(errors, [], `${engine} ${id} ${width}px`)
          records.push({ engine, width, id, canvas: true, adopted: true })
          console.log(JSON.stringify(records.at(-1)))
          await page.close()
        }
      } finally {
        await context.close()
      }
    }
  } finally {
    await browser.close()
  }
}
await writeFile(join(output, 'browser.json'), JSON.stringify(records, null, 2) + '\n')
