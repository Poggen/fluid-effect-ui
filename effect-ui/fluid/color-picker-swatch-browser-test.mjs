import { chromium, webkit, expect } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
const dir = new URL('../../.audit/parity16/color/', import.meta.url)
await mkdir(dir, { recursive: true })
const receipts = {}
for (const [name, engine] of Object.entries({ chromium, webkit })) {
  const browser = await engine.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(String(error)))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto('http://127.0.0.1:5486/.audit/parity16/color/index.html')
    await page.locator('#app[data-adopted]').waitFor()
    const state = () => page.locator('#state').textContent().then(JSON.parse)
    const cell = (format, index) => page.locator(`#picker-${format} [data-color-swatch="${index}"]`)
    const selected = async (format, index) => {
      await expect(cell(format, index)).toHaveAttribute('aria-pressed', 'true')
      await expect(
        page.locator(`#picker-${format} [data-color-swatch][aria-pressed=true]`),
      ).toHaveCount(1)
    }
    await selected('hex', 2)
    await expect(cell('hex', 6)).toHaveAttribute('aria-pressed', 'false')
    const initial = await state()
    await cell('rgb', 3).click()
    await expect.poll(async () => (await state()).value).toBe('rgb(102, 51, 153)')
    await selected('rgb', 3)
    await expect.poll(async () => (await state()).commits).toBe(initial.commits + 1)
    await page.getByRole('button', { name: 'External white', exact: true }).click()
    await selected('hex', 0)
    await expect(cell('hex', 1)).toHaveAttribute('aria-pressed', 'false')
    await cell('hex', 2).focus()
    await page.keyboard.press('Enter')
    await selected('hex', 2)
    await expect.poll(async () => (await state()).value).toBe('#ff6347')
    const namedPaint = await cell('hex', 2)
      .locator('span span')
      .evaluate((node) => getComputedStyle(node).backgroundColor)
    expect(namedPaint).toBe('rgb(255, 99, 71)')
    await cell('rgb', 4).focus()
    await page.keyboard.press('Space')
    await expect.poll(async () => (await state()).value).toBe('rgba(12, 34, 56, 0.25)')
    await selected('rgb', 4)
    const alphaPaint = await cell('rgb', 4)
      .locator('span span')
      .evaluate((node) => getComputedStyle(node).backgroundColor)
    expect(alphaPaint).toBe('rgba(12, 34, 56, 0.25)')
    const formats = {}
    for (const format of ['hex', 'rgb', 'hsl', 'oklch']) {
      await cell(format, 4).click()
      await expect
        .poll(async () => (await state()).value)
        .toMatch(
          format === 'hex'
            ? /^#0c223840$/
            : format === 'rgb'
              ? /^rgba\(12, 34, 56, 0.25\)$/
              : format === 'hsl'
                ? /^hsla\(210, 65%, 13%, 0.25\)$/
                : /^oklch\(.+ \/ 0.25\)$/,
        )
      formats[format] = (await state()).value
      await selected(format, 4)
    }
    const invalidBefore = await state()
    await cell('hex', 5).click()
    expect(await state()).toEqual(invalidBefore)
    await page.getByRole('button', { name: 'Reject', exact: true }).click()
    const rejectedBefore = await state()
    await cell('hex', 2).click()
    await expect.poll(async () => (await state()).commits).toBe(rejectedBefore.commits + 1)
    expect((await state()).value).toBe(rejectedBefore.value)
    await selected('hex', 4)
    await page.getByRole('button', { name: 'Reject', exact: true }).click()
    await page.getByRole('button', { name: 'Disable', exact: true }).click()
    await expect(cell('hex', 2)).toBeDisabled()
    const disabled = await state()
    await cell('hex', 2).evaluate((node) => node.click())
    expect(await state()).toEqual(disabled)
    await page.getByRole('button', { name: 'Disable', exact: true }).click()
    await page.getByRole('button', { name: 'Swatch popup', exact: true }).click()
    const popup = page.locator('#swatch-popover [data-color-swatch="2"]')
    await popup.waitFor()
    await popup.click()
    await expect.poll(async () => (await state()).value).toBe('rgb(255, 99, 71)')
    await expect(popup).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Swatch popup', exact: true })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await cell('hex', 7).click()
    await expect.poll(async () => (await state()).value).toBe('#00000000')
    await selected('hex', 7)
    await cell('hex', 2).hover()
    await expect(page.locator('#picker-hex [data-slot=tooltip-label]:visible')).toHaveText([
      'Warm tomato',
    ])
    await page.mouse.move(1200, 20)
    await cell('hex', 3).focus()
    await page.keyboard.press(name === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(cell('hex', 4)).toBeFocused()
    await expect(page.locator('#picker-hex [data-slot=tooltip-label]:visible')).toHaveText([
      'Quarter ink',
    ])
    await page.screenshot({ path: new URL(`${name}.png`, dir).pathname, fullPage: true })
    expect(errors).toEqual([])
    console.log(`${name} passed`)
    receipts[name] = {
      passed: true,
      initial,
      namedPaint,
      alphaPaint,
      formats,
      final: await state(),
      errors,
    }
  } finally {
    await browser.close()
  }
}
await writeFile(new URL('receipt.json', dir), JSON.stringify(receipts, null, 2))
console.log(JSON.stringify(receipts, null, 2))
