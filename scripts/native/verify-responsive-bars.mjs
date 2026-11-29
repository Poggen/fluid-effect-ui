import assert from 'node:assert/strict'
import { chromium, expect, webkit } from '@playwright/test'

const origin = process.argv[2] ?? 'http://127.0.0.1:5399'
for (const launcher of [chromium, webkit]) {
  const browser = await launcher.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } })
    for (const [route, chart] of [
      ['bar', 'bar-overview'],
      ['trend-line', 'trend-line-horizontal-bar'],
    ]) {
      await page.setViewportSize({ width: 390, height: 900 })
      await page.goto(new URL(`/charts/${route}`, origin).href)
      if (route === 'trend-line') {
        await page
          .getByRole('heading', { name: 'Horizontal bar chart', exact: true })
          .scrollIntoViewIfNeeded()
      }
      const surface = page.locator(`[data-effect-bar-chart="${chart}"] [data-cartesian-surface]`)
      const svg = surface.locator('svg.ts-chart')
      await expect(surface).toHaveAttribute('data-bkm-ready', '')
      const original = await svg.elementHandle()
      const sample = () =>
        svg.evaluate((svg) => {
          const errors = [...svg.querySelectorAll('rect[class^="bkm-bar-front-"]')].map((rect) => {
            const style = getComputedStyle(rect)
            return Math.max(
              ...['x', 'y', 'width', 'height'].map((axis) =>
                Math.abs(
                  Number.parseFloat(style.getPropertyValue(axis)) - Number(rect.getAttribute(axis)),
                ),
              ),
            )
          })
          return {
            width: svg.viewBox.baseVal.width,
            bars: errors.length,
            error: Math.max(...errors),
          }
        })
      const before = await sample()
      assert.ok(before.bars > 0 && before.error < 0.05, JSON.stringify(before))
      for (const width of [1024, 390]) {
        await page.setViewportSize({ width, height: 900 })
        await expect.poll(async () => (await sample()).width > before.width + 20).toBe(width > 390)
        const next = await sample()
        assert.equal(await svg.evaluate((node, initial) => node === initial, original), true)
        assert.ok(
          next.bars === before.bars && next.error < 0.05,
          `${chart} at ${width}px: ${JSON.stringify(next)}`,
        )
      }
    }
    console.log(
      `${browser.browserType().name()}: responsive vertical and horizontal bars retain painted geometry`,
    )
  } finally {
    await browser.close()
  }
}
