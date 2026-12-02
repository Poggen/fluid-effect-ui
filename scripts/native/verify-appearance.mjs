import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, expect } = require('@playwright/test')
const origin = process.argv[2] ?? 'http://127.0.0.1:5399'

for (const [name, launcher, options] of [
  ['Chromium', chromium, {}],
  ['WebKit', webkit, {}],
]) {
  const browser = await launcher.launch(options)
  try {
    const area = new URL('/charts/area', origin)
    const chartColors = (page, host = '[data-chart-surface]') =>
      page
        .locator(`main ${host} svg .ts-chart__grid line`)
        .first()
        .evaluate((grid) => {
          const label = grid.closest('svg')?.querySelector('.ts-chart__axes text')
          if (!label) throw new Error('Missing chart axis label')
          return [getComputedStyle(grid).stroke, getComputedStyle(label).fill]
        })
    const palettePage = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' })
    const overrides = new URL(area)
    overrides.searchParams.set('theme', 'dark')
    await palettePage.goto(overrides.href)
    await palettePage.locator('#app[data-adopted]').waitFor()
    await expect(palettePage.locator('#app > .dark')).toBeVisible()
    const darkPalette = await chartColors(palettePage)
    await palettePage.emulateMedia({ colorScheme: 'dark' })
    overrides.searchParams.set('theme', 'light')
    await palettePage.goto(overrides.href)
    await palettePage.locator('#app[data-adopted]').waitFor()
    await expect(palettePage.locator('#app > .light')).toBeVisible()
    await expect.poll(() => chartColors(palettePage)).not.toEqual(darkPalette)
    const lightPalette = await chartColors(palettePage)
    const firstPaint = await browser.newPage({ colorScheme: 'dark', javaScriptEnabled: false })
    for (const [page, host] of [
      [firstPaint, '[data-chart-fallback]'],
      [palettePage, '[data-chart-surface]'],
    ]) {
      await page.goto(area.href)
      if (page === palettePage) await page.locator('#app[data-adopted]').waitFor()
      await expect.poll(() => chartColors(page, host)).toEqual(darkPalette)
      await page.emulateMedia({ colorScheme: 'light' })
      await expect.poll(() => chartColors(page, host)).toEqual(lightPalette)
      await page.close()
    }

    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({
        reducedMotion,
        colorScheme: 'light',
        viewport: { width: 1440, height: 1000 },
      })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript(() => {
        const start = document.startViewTransition?.bind(document)
        window.themeTransitions = 0
        if (start) {
          document.startViewTransition = (options) => {
            const transition = start(options)
            if (options?.types?.includes('theme-change')) {
              window.themeTransitions += 1
              window.themeTransitionFinished = transition.finished
            }
            return transition
          }
        }
      })
      await page.goto(new URL('/components/input', origin).href)
      await page.locator('#app[data-adopted]').waitFor()
      const initial = await page.locator('#app > div').evaluate((element) => {
        const styles = getComputedStyle(element)
        return [styles.backgroundColor, styles.color]
      })
      assert.deepEqual(initial, ['rgb(250, 250, 250)', 'rgb(23, 23, 23)'])
      const input = page.getByRole('region', { name: 'Basic', exact: true }).getByRole('textbox')
      await input.fill('Keep this input')
      await input.evaluate((element) => {
        window.originalInput = element
      })

      const preference = (name) => page.getByRole('combobox', { name, exact: true })
      const choose = async (name, item, keyboard = false) => {
        const trigger = preference(name)
        if (keyboard) await trigger.press('Space')
        else await trigger.click()
        await page.getByRole('option', { name: item, exact: true }).click()
        await trigger.locator('span').filter({ hasText: item }).first().waitFor()
        if (name === 'Theme') await page.evaluate(() => window.themeTransitionFinished)
      }
      await choose('Theme', 'Dark')
      await page.waitForURL((url) => url.searchParams.get('theme') === 'dark')
      await page.waitForFunction(() => document.querySelector('#app > .dark') !== null)
      const dark = await page
        .locator('#app > .dark')
        .evaluate((element) => getComputedStyle(element).colorScheme)
      assert.equal(dark, 'dark')
      const colors = await page.locator('#app > .dark').evaluate((element) => {
        const styles = getComputedStyle(element)
        return [styles.backgroundColor, styles.color]
      })
      assert.deepEqual(colors, ['rgb(23, 23, 23)', 'rgb(245, 245, 245)'])
      await input.evaluate((element) => {
        window.radiusTransitions = 0
        element.addEventListener('transitionrun', (event) => {
          if (event.propertyName === 'border-top-left-radius') window.radiusTransitions += 1
        })
      })
      await choose('Radius', 'Rounded', true)
      await page.waitForURL((url) => url.searchParams.get('shape') === 'rounded')
      await page.waitForFunction(
        () => getComputedStyle(window.originalInput).borderTopLeftRadius === '8px',
      )
      const radiusTransitions = await page.evaluate(() => window.radiusTransitions)
      assert.equal(radiusTransitions, reducedMotion === 'no-preference' ? 1 : 0)
      await choose('Size', 'Compact')
      await page.waitForURL((url) => url.searchParams.get('size') === 'compact')
      const retained = await input.evaluate((element) => ({
        same: element === window.originalInput,
        value: element.value,
        radius: getComputedStyle(element).borderTopLeftRadius,
        height: getComputedStyle(element).height,
      }))
      assert.deepEqual(retained, {
        same: true,
        value: 'Keep this input',
        radius: '8px',
        height: '28px',
      })
      await page.getByRole('link', { name: 'Button', exact: true }).click()
      await page.getByRole('heading', { name: 'Button', exact: true }).waitFor()
      assert.equal(new URL(page.url()).searchParams.get('theme'), 'dark')
      assert.equal(new URL(page.url()).searchParams.get('shape'), 'rounded')
      assert.equal(new URL(page.url()).searchParams.get('size'), 'compact')
      await page.reload()
      await page.locator('#app[data-adopted]').waitFor()
      await page.waitForFunction(() => document.querySelector('#app > .dark') !== null)
      assert.equal(
        await page
          .getByRole('region', { name: 'Variants', exact: true })
          .getByRole('button', { name: 'Primary', exact: true })
          .first()
          .evaluate((element) => getComputedStyle(element).height),
        '28px',
      )
      await choose('Theme', 'Light')
      await page.waitForFunction(() => document.querySelector('#app > .light') !== null)
      const transition = await page.evaluate(() => ({
        supported: typeof document.startViewTransition === 'function',
        starts: window.themeTransitions,
      }))
      assert.equal(
        transition.starts,
        transition.supported && reducedMotion === 'no-preference' ? 1 : 0,
      )
      const accent = page.getByRole('button', { name: 'Accent', exact: true })
      await accent.click()
      await page
        .getByRole('group', { name: 'Accent presets' })
        .getByRole('button', { name: 'Green', exact: true })
        .click()
      await expect(page).toHaveURL(/[?&]accent=green(?:&|$)/u, { timeout: 30_000 })
      await page.waitForFunction(() =>
        getComputedStyle(document.querySelector('[data-showcase]'))
          .getPropertyValue('--fluid-accent')
          .includes('#00A63E'),
      )
      await page.keyboard.press('Escape')
      await expect(accent).toBeFocused()
      await choose('Heading font', 'Geist Serif')
      await page.waitForURL((url) => url.searchParams.get('font') === 'geist-serif')
      const heading = page.getByRole('heading', { name: 'Button', exact: true })
      await expect(heading).toHaveCSS('font-family', /Geist Serif/u)
      await page.getByRole('button', { name: 'Reset customization' }).click()
      await page.waitForFunction(
        () => document.querySelector('[data-showcase]')?.getAttribute('data-font') === 'inter',
      )
      await page.keyboard.press('r')
      await page.waitForURL((url) => url.searchParams.get('shape') === 'rounded')
      await page.keyboard.press('s')
      await page.waitForURL((url) => url.searchParams.get('size') === 'compact')
      await page.keyboard.press('f')
      await page.waitForURL((url) => url.searchParams.get('font') === 'geist-serif')
      await page.keyboard.press('a')
      await page.waitForURL((url) => url.searchParams.get('accent') === 'indigo')
      await page.keyboard.press('t')
      await page.waitForURL((url) => url.searchParams.get('theme') === 'light')
      const preview = page
        .getByRole('region', { name: 'Variants', exact: true })
        .getByRole('button', { name: 'Primary', exact: true })
        .first()
      await preview.press('r')
      assert.equal(new URL(page.url()).searchParams.get('shape'), 'rounded')
      assert.deepEqual(errors, [])
      console.log(
        JSON.stringify({ name, reducedMotion, retained, transition, radiusTransitions, errors }),
      )
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
