import assert from 'node:assert/strict'
import { chromium, expect, webkit } from '@playwright/test'

const origin = process.argv[2] ?? 'http://127.0.0.1:5399'
const routes = [
  ['band', 8, '[data-effect-chart="band-fade"] mask'],
  ['weekends', 4, '[data-effect-chart="weekends-overview"] pattern'],
  ['deadline', 3, '[data-effect-chart="deadline-overview"] mask'],
  ['trend-line', 9, '[data-ts-key*="guide:trendLine"][stroke^="url("]'],
]

for (const [name, launch] of [
  ['Chromium', chromium],
  ['WebKit', webkit],
]) {
  const browser = await launch.launch()
  try {
    const prepaint = await browser.newPage({ javaScriptEnabled: false })
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const [kind, count, resource] of routes) {
      const url = new URL(`/charts/${kind}`, origin).href
      await prepaint.goto(url)
      await expect(prepaint.locator('[data-guide-demo]')).toHaveCount(count)
      assert.ok((await prepaint.locator(resource).count()) > 0, kind)
      await page.goto(url)
      await expect(page.locator('#app')).toHaveAttribute('data-adopted', '')
      await expect(page.locator('[data-guide-demo]')).toHaveCount(count)
      assert.ok((await page.locator(resource).count()) > 0, kind)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), kind)
    }
    const overview = page.locator('[data-effect-chart="trend-line-overview"]')
    const trend = page.getByRole('tablist', { name: 'Trend line stroke style' })
    await trend.getByRole('tab', { name: 'Gradient' }).click()
    await expect(
      overview.locator('[data-ts-key*="guide:trendLine"][stroke^="url("]').first(),
    ).toBeAttached()

    await page.goto(new URL('/charts/band', origin).href)
    await expect(page.locator('#app')).toHaveAttribute('data-adopted', '')
    const fill = page.getByRole('tablist', { name: 'Band fill type', exact: true })
    const chart = page.locator('[data-effect-chart="band-fill-types"]')
    const svg = chart.locator('[data-chart-surface] svg[aria-roledescription=chart]')
    const bandFill = svg.locator('[data-ts-key*="guide:band"][data-ts-key*="fill:"]').first()
    const paintType = () =>
      bandFill.evaluate((mark) => {
        const id = /^url\(#(.+)\)$/u.exec(mark.getAttribute('fill') ?? '')?.[1]
        return id === undefined ? null : mark.ownerDocument.getElementById(id)?.localName
      })
    const retained = await svg.elementHandle()
    assert.ok(retained)
    await fill.getByRole('tab', { name: 'Pattern' }).click()
    await expect.poll(paintType).toBe('pattern')
    assert.ok(await svg.evaluate((node, previous) => node === previous, retained))
    await fill.getByRole('tab', { name: 'Solid' }).click()
    await expect.poll(paintType).toBeNull()
    assert.ok(await svg.evaluate((node, previous) => node === previous, retained))
    assert.deepEqual(errors, [])
    console.log(`${name}: 24 guide examples before adoption, mobile, and live paint changes`)
  } finally {
    await browser.close()
  }
}
