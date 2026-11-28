import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, expect } = require('@playwright/test')
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({
  viewport: { width: 1280, height: 1200 },
  reducedMotion: process.argv[3] === 'reduced-motion' ? 'reduce' : 'no-preference',
})
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const receipt = {
  input: 'Playwright Chromium native mouse/wheel',
  reducedMotion: process.argv[3] === 'reduced-motion',
}
try {
  await page.goto(process.argv[2] ?? 'http://127.0.0.1:5437/choropleth-browser.html')
  await expect(page.locator('[data-adopted]')).toBeAttached()
  const root = page.locator('[data-effect-choropleth=regions] [data-bkm-zoom-enabled]')
  await expect(root).toBeVisible()
  await page.evaluate(() => {
    window.originalSvg = document.querySelector(
      '[data-effect-choropleth=regions] [data-choropleth-surface] svg[role=img]',
    )
  })
  const box = await root.boundingBox()
  if (!box) throw new Error('Map bounds missing')
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.wheel(0, -100)
  await expect
    .poll(async () => Number(await page.locator('#observed-scale').textContent()))
    .toBeGreaterThan(1)
  receipt.wheel = Number(await page.locator('#observed-scale').textContent())
  const beforeX = Number(await page.locator('#observed-x').textContent())
  await page.mouse.down()
  await page.mouse.move(x + 10, y + 10)
  await page.mouse.move(x + 60, y + 30, { steps: 4 })
  await page.mouse.up()
  await expect
    .poll(async () => Number(await page.locator('#observed-x').textContent()))
    .not.toBe(beforeX)
  await expect(root).not.toHaveAttribute('data-bkm-drag')
  receipt.pan = {
    beforeX,
    afterX: Number(await page.locator('#observed-x').textContent()),
    afterY: Number(await page.locator('#observed-y').textContent()),
  }
  receipt.identity = await page.evaluate(
    () =>
      window.originalSvg ===
      document.querySelector(
        '[data-effect-choropleth=regions] [data-choropleth-surface] svg[role=img]',
      ),
  )
  expect(receipt.identity).toBe(true)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('#observed-scale')).toHaveText('1')
  await page.mouse.move(x, y)
  await page.mouse.wheel(0, -100)
  await expect
    .poll(async () => Number(await page.locator('#observed-scale').textContent()))
    .toBeGreaterThan(1)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('#observed-scale')).toHaveText('1')
  receipt.repeatedReset = true
  await page.getByRole('button', { name: 'Toggle', exact: true }).click()
  await expect(page.locator('#regions-live-tooltip')).toHaveCount(0)
  await expect(page.locator('[data-effect-choropleth=world]')).toBeVisible()
  receipt.independentOwnerPreserved = true
  expect(errors).toEqual([])
  writeFileSync(
    new URL(
      process.argv[3] === 'reduced-motion'
        ? './choropleth-pointer-reduced-receipt.json'
        : './choropleth-pointer-receipt.json',
      import.meta.url,
    ),
    JSON.stringify(receipt, null, 2),
  )
  console.log(JSON.stringify(receipt, null, 2))
} finally {
  await browser.close()
}
