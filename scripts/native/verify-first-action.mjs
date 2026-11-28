import { chromium, expect, webkit } from '@playwright/test'

const origin = process.argv[2] ?? 'http://127.0.0.1:5399'

for (const [name, launch] of [
  ['Chromium', chromium],
  ['WebKit', webkit],
]) {
  const browser = await launch.launch()
  try {
    for (const activate of [(control) => control.click(), (control) => control.press('Space')]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
      const bundle = Promise.withResolvers()
      try {
        await page.route('**/assets/*.js', async (route) => {
          await bundle.promise
          await route.continue()
        })
        await page.goto(new URL('/components/calendar', origin).href, { waitUntil: 'commit' })
        const control = page.getByRole('switch', { name: 'Week numbers', exact: true })
        await expect(control).not.toBeChecked()
        await activate(control)
        await expect(page.locator('#app')).not.toHaveAttribute('data-adopted', '')
        bundle.resolve()
        await expect(control).toBeChecked()
        await activate(control)
        await expect(control).not.toBeChecked()
      } finally {
        bundle.resolve()
        await page.close()
      }
    }
    console.log(`${name}: mouse and keyboard activation before adoption`)
  } finally {
    await browser.close()
  }
}
