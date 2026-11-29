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
    const viewport = { width: 390, height: 844 }
    const prepaint = await browser.newPage({ javaScriptEnabled: false, viewport })
    const page = await browser.newPage({
      viewport,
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

    const radial = new URL('/charts/radial-chart', origin).href
    for (const target of [prepaint, page]) {
      await target.goto(radial)
      if (target === page) await expect(page.locator('#app')).toHaveAttribute('data-adopted', '')
      for (const variant of ['overview', 'angular-rings']) {
        const chart = target.locator(`[data-effect-radial="radial-${variant}"]`)
        await expect(chart).toBeVisible()
        await expect
          .poll(() =>
            chart.evaluate((node) => {
              const artwork = node.querySelector('svg[data-radial-svg]')
              const label = node.querySelector('[data-radial-center]')
              const matrix = artwork?.getScreenCTM()
              if (!label || !matrix) throw new Error('Missing radial artwork or label')
              const bounds = label.getBoundingClientRect()
              return Math.abs(bounds.left + bounds.width / 2 - matrix.e)
            }),
          )
          .toBeLessThan(1)
      }
    }
    await page.goto(new URL('/charts/stat-flow', origin).href)
    await expect(page.locator('#app')).toHaveAttribute('data-adopted', '')
    const stat = page.locator('[data-effect-stat-flow]').first()
    const requests = stat.getByText('Requests', { exact: true })
    const number = stat.getByRole('img', { name: '42', exact: true })
    await expect(number).toBeVisible()
    const numberBox = await number.boundingBox()
    const labelBox = await requests.boundingBox()
    assert.ok(numberBox && labelBox && labelBox.y >= numberBox.y + numberBox.height)

    const profitLoss = new URL('/charts/profit-loss-line', origin).href
    for (const target of [prepaint, page]) {
      await target.goto(profitLoss)
      const plot = target.locator(
        target === page ? '[data-chart-surface] svg' : '[data-chart-fallback] svg',
      )
      const line = plot.locator('path[stroke*="-pl-"]').first()
      await expect(line).toBeVisible()
      const paint = await line.evaluate((path) => {
        const resource = (paint) => {
          const id = /#([^")]+)/u.exec(paint ?? '')?.[1]
          return id ? document.getElementById(id) : null
        }
        const mask = resource(getComputedStyle(path.parentElement).maskImage)
        const horizontal = resource(mask?.querySelector('rect')?.getAttribute('fill'))
        const vertical = resource(path.getAttribute('stroke'))
        return {
          coordinates: ['x1', 'x2', 'y1', 'y2'].map((name) => horizontal?.getAttribute(name)),
          opacity: [...(horizontal?.querySelectorAll('stop') ?? [])].map((stop) =>
            stop.getAttribute('stop-opacity'),
          ),
          sign: [...(vertical?.querySelectorAll('stop') ?? [])].map((stop) =>
            stop.getAttribute('stop-color'),
          ),
        }
      })
      assert.equal(paint.coordinates[0], '40')
      assert.ok(Number(paint.coordinates[1]) > 40)
      assert.deepEqual(paint.coordinates.slice(2), ['0', '0'])
      assert.deepEqual(paint.opacity, ['0', '1', '1', '0'])
      assert.ok(paint.sign.some((color) => color?.includes('emerald')))
      assert.ok(paint.sign.some((color) => color?.includes('red')))
    }
    const profitSvg = page.locator('[data-chart-surface] svg[role=img]')
    const signedLine = profitSvg.locator('path[stroke*="-pl-"]').first()
    const retainedLine = await signedLine.elementHandle()
    await page.getByText('Loss', { exact: true }).hover()
    await expect(page.locator('[data-bkm-pl]')).toHaveAttribute('data-bkm-pl', '1')
    await profitSvg.press('Home')
    await expect(page.locator('[data-time-series-tooltip]')).toContainText('Profit/Loss')
    assert.ok(await signedLine.evaluate((line, previous) => line === previous, retainedLine))

    await page.addInitScript(() => {
      window.firstPolarPaths = new Promise((resolve) => {
        const observer = new MutationObserver(() => {
          const chart = document.querySelector('[data-polar-surface] .ts-chart[role=img]')
          if (!chart) return
          observer.disconnect()
          resolve([...chart.querySelectorAll('path')].map((path) => path.getAttribute('d')))
        })
        observer.observe(document, { childList: true, subtree: true })
      })
    })
    for (const [kind, count] of [
      ['pie', 5],
      ['ring', 12],
    ]) {
      await page.goto(new URL('/charts/' + kind, origin).href)
      const root = page.locator('[data-polar-surface] [data-bkm-chart]')
      const chart = root.getByRole('img').first()
      await expect(chart).toBeVisible()
      const firstPaths = await page.evaluate(() => window.firstPolarPaths)
      assert.equal(firstPaths.length, count, kind + ' paints every path immediately')
      assert.ok(firstPaths.every(Boolean), kind + ' paints complete paths under reduced motion')
      await chart.press('ArrowRight')
      await expect(root).toHaveAttribute('data-hover', /\d+/u)
      assert.deepEqual(
        await chart
          .locator('path')
          .evaluateAll((paths) => paths.map((path) => path.getAttribute('d'))),
        firstPaths,
        kind + ' preserves geometry under keyboard focus with reduced motion',
      )
    }
    assert.deepEqual(errors, [])
    console.log(
      `${name}: 24 guide examples, live paint changes, chart labels, and polar reduced motion`,
    )
  } finally {
    await browser.close()
  }
}
