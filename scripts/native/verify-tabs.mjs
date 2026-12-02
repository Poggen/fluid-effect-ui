import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium, expect, webkit } from '@playwright/test'
import { observePopupPageErrors } from './popup-page-errors.mjs'

const tab = (root, name) => root.getByRole('tab', { name, exact: true })
const region = (page, name) => page.getByRole('region', { name, exact: true })

async function linkedPanel(page, selected, text) {
  await expect(selected).toHaveAttribute('aria-selected', 'true')
  const id = await selected.getAttribute('aria-controls')
  assert.ok(id, 'A selected tab controls a panel')
  const panel = page.locator(`[id=${JSON.stringify(id)}]`)
  await expect(panel).toBeVisible()
  await expect(panel).toHaveAttribute('aria-labelledby', await selected.getAttribute('id'))
  if (text) await expect(panel).toContainText(text)
}

async function alignedIndicator(list) {
  const pill = list.locator('[data-tabs-selected-pill]')
  await expect(pill).toBeVisible()
  await expect
    .poll(() =>
      list.evaluate((node) => {
        const selected = node.querySelector('[aria-selected=true]')?.getBoundingClientRect()
        const indicator = node.querySelector('[data-tabs-selected-pill]')?.getBoundingClientRect()
        if (!selected || !indicator) return Infinity
        return Math.max(
          ...['x', 'y', 'width', 'height'].map((key) => Math.abs(selected[key] - indicator[key])),
        )
      }),
    )
    .toBeLessThan(1)
  return pill.boundingBox()
}

async function capture(page, evidence, name) {
  if (!evidence) return
  await mkdir(evidence, { recursive: true })
  await page.screenshot({ path: resolve(evidence, `${name}.png`), fullPage: true })
}

async function observeIndicatorChange(list) {
  await list.evaluate((node) => {
    const indicator = node.querySelector('[data-tabs-selected-pill]')
    const from = indicator.getBoundingClientRect().x
    const initial = indicator.style.getPropertyValue('--active-tab-left')
    node.tabsMotionProof = new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        if (indicator.style.getPropertyValue('--active-tab-left') === initial) return
        observer.disconnect()
        clearTimeout(deadline)
        const current = indicator.getBoundingClientRect().x
        const transition = indicator
          .getAnimations()
          .find((animation) => animation.transitionProperty === 'left')
        if (transition) {
          transition.pause()
          transition.currentTime = transition.effect.getTiming().duration / 2
        }
        const middle = transition ? indicator.getBoundingClientRect().x : current
        transition?.finish()
        resolve({ from, middle, animated: transition !== undefined })
      })
      const deadline = setTimeout(() => {
        observer.disconnect()
        resolve(null)
      }, 5000)
      observer.observe(indicator, { attributes: true, attributeFilter: ['style'] })
    })
  })
}

async function verifyPreviewLabel(browser, origin) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 3,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  try {
    await page.goto(new URL('/components/badge?accent=lime&shape=pill&size=compact', origin).href)
    await page.locator('#app[data-adopted]').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const preview = tab(region(page, 'Dot'), 'Preview')
    const clip = await preview.evaluate((element) => {
      element.scrollIntoView({ block: 'center' })
      const { x, y, width, height } = element.getBoundingClientRect()
      return { x, y, width, height }
    })
    const screenshot = () => page.screenshot({ clip, animations: 'disabled' })
    const rendered = await screenshot()
    const style = await page.addStyleTag({
      content: '[role=tab] * { overflow: visible !important; }',
    })
    try {
      const unclipped = await screenshot()
      assert.ok(rendered.equals(unclipped), 'The Preview label paints its full glyphs')
    } finally {
      await style.evaluate((node) => node.remove())
    }
  } finally {
    await page.close()
  }
}

export async function verifyShowcaseTabs(browser, origin, evidence) {
  await verifyPreviewLabel(browser, origin)
  const results = []
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion })
    const checkErrors = await observePopupPageErrors(page)
    try {
      await page.goto(new URL('/components/tabs', origin).href)
      await page.locator('#app[data-adopted]').waitFor()
      const geometry = []
      for (const name of ['Basic', 'With Icons', 'Active Label']) {
        const example = region(page, name)
        const list = example.getByRole('tablist', { name: 'Workspace', exact: true })
        const first = tab(list, 'Teamspaces')
        const next = tab(list, 'Recents')
        const last = tab(list, 'Shared')
        await linkedPanel(page, first, 'Teamspaces content goes here.')
        const identity = await first.elementHandle()
        const pillIdentity = await list.locator('[data-tabs-selected-pill]').elementHandle()
        await first.press('ArrowRight')
        await expect(next).toBeFocused()
        await expect(first).toHaveAttribute('aria-selected', 'true')
        await next.press('End')
        await expect(last).toBeFocused()
        await last.press('ArrowRight')
        await expect(first).toBeFocused()
        await first.press('Home')
        await expect(first).toBeFocused()
        await alignedIndicator(list)
        if (name === 'Basic') await observeIndicatorChange(list)
        await next.press('Enter')
        await linkedPanel(page, next, 'Recents content goes here.')
        const indicator = await alignedIndicator(list)
        if (name === 'Basic') {
          const motion = await list.evaluate((node) => node.tabsMotionProof)
          assert.ok(motion && indicator, 'Selection moves the live indicator')
          const { from, middle, animated } = motion
          assert.ok(Math.abs(indicator.x - from) > 10)
          assert.equal(animated, reducedMotion === 'no-preference', JSON.stringify(motion))
          if (animated) {
            assert.ok(middle > Math.min(from, indicator.x), JSON.stringify(motion))
            assert.ok(middle < Math.max(from, indicator.x), JSON.stringify(motion))
          } else {
            assert.ok(Math.abs(middle - indicator.x) < 1, JSON.stringify(motion))
          }
          geometry.push({ indicatorMotion: motion })
        }
        geometry.push({ example: name, indicator })
        assert.ok(
          await list
            .locator('[data-tabs-selected-pill]')
            .evaluate((node, before) => node === before, pillIdentity),
        )
        const duration = await list
          .locator('[data-tabs-selected-pill]')
          .evaluate((node) => getComputedStyle(node).transitionDuration)
        assert.equal(
          duration.split(',').every((part) => parseFloat(part) === 0),
          reducedMotion === 'reduce',
        )
        await example.getByRole('tab', { name: 'Code', exact: true }).click()
        await expect(example.getByRole('tabpanel', { name: 'Code', exact: true })).toBeVisible()
        await example.getByRole('tab', { name: 'Preview', exact: true }).click()
        await linkedPanel(page, next, 'Recents content goes here.')
        assert.ok(
          await first.evaluate((node, before) => node === before, identity),
          'Code/Preview retains the actual tab node and owner state',
        )
        await tab(list, 'Favorites').click()
        await linkedPanel(page, tab(list, 'Favorites'), 'Favorites content goes here.')
        await alignedIndicator(list)
      }
      await page.setViewportSize({ width: 390, height: 844 })
      await alignedIndicator(
        region(page, 'Active Label').getByRole('tablist', { name: 'Workspace', exact: true }),
      )
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      )
      await capture(page, evidence, `showcase-${reducedMotion}`)
      results.push({
        reducedMotion,
        variants: geometry,
        narrow: true,
        resizeAlignment: true,
        resizeObserverWarnings: await checkErrors(),
      })
    } finally {
      await page.close()
    }
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const bundle = Promise.withResolvers()
  try {
    await page.route('**/assets/*.js', async (route) => {
      await bundle.promise
      await route.continue()
    })
    await page.goto(new URL('/components/tabs', origin).href, { waitUntil: 'commit' })
    const selected = tab(
      region(page, 'Basic').getByRole('tablist', { name: 'Workspace', exact: true }),
      'Teamspaces',
    )
    await linkedPanel(page, selected, 'Teamspaces content goes here.')
    const identity = await selected.elementHandle()
    assert.equal(await page.locator('#app').getAttribute('data-adopted'), null)
    bundle.resolve()
    await page.locator('#app[data-adopted]').waitFor()
    assert.ok(
      await selected.evaluate((node, before) => node === before, identity),
      'Hydration adopts the SSR tab node',
    )
    await alignedIndicator(
      region(page, 'Basic').getByRole('tablist', { name: 'Workspace', exact: true }),
    )
    results.push({ ssrLinkage: true, hydrationIdentity: true })
  } finally {
    bundle.resolve()
    await page.close()
  }
  return results
}

export async function verifyConsumerTabs(browser, url, evidence) {
  const results = []
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion })
    const checkErrors = await observePopupPageErrors(page)
    try {
      await page.goto(url)
      const fixture = region(page, 'Controlled Tabs')
      const list = fixture.getByRole('tablist')
      const general = tab(list, 'General')
      const billing = tab(list, 'Billing')
      const unavailable = tab(list, 'Unavailable')
      await expect(list).toHaveAttribute('aria-orientation', 'vertical')
      await linkedPanel(page, general)
      const draft = fixture.getByRole('textbox', { name: 'Draft', exact: true })
      await draft.fill('Retain this draft')
      const identity = await draft.elementHandle()
      await general.press('ArrowDown')
      await expect(billing).toBeFocused()
      await expect(general).toHaveAttribute('aria-selected', 'true')
      await billing.press('ArrowDown')
      await expect(unavailable).toBeFocused()
      await unavailable.press('Enter')
      await expect(fixture.locator('output')).toHaveText('')
      await unavailable.press('ArrowDown')
      await expect(general).toBeFocused()
      await general.press('End')
      await expect(unavailable).toBeFocused()
      await unavailable.click({ force: true })
      await expect(unavailable).toBeFocused()
      await expect(fixture.locator('output')).toHaveText('')
      await unavailable.press('Home')
      await expect(general).toBeFocused()
      await expect(fixture.locator('output')).toHaveText('')
      await billing.press('Enter')
      await expect(fixture.locator('output')).toHaveText('billing')
      await expect(general).toHaveAttribute('aria-selected', 'true')
      await fixture.getByRole('button', { name: 'Accept requested tab', exact: true }).click()
      await linkedPanel(page, billing)
      await alignedIndicator(list)
      await expect(unavailable).toHaveAttribute('aria-disabled', 'true')
      await unavailable.click({ force: true })
      await expect(fixture.locator('output')).toHaveText('billing')
      await expect(billing).toHaveAttribute('aria-selected', 'true')
      await general.click()
      await expect(fixture.locator('output')).toHaveText('general')
      await expect(billing).toHaveAttribute('aria-selected', 'true')
      await fixture.getByRole('button', { name: 'Accept requested tab', exact: true }).click()
      await linkedPanel(page, general)
      await expect(draft).toHaveValue('Retain this draft')
      assert.ok(
        await draft.evaluate((node, before) => node === before, identity),
        'Kept panel retains its editable DOM node',
      )
      await alignedIndicator(list)
      await capture(page, evidence, `consumer-${reducedMotion}`)
      results.push({
        reducedMotion,
        controlledRefusalAndAcceptance: true,
        disabled: true,
        verticalManualKeyboard: true,
        keptPanelIdentity: true,
        resizeObserverWarnings: await checkErrors(),
      })
    } finally {
      await page.close()
    }
  }
  return results
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const origin = process.argv[2] ?? 'http://127.0.0.1:5399'
  const evidence = process.argv[3]
  const results = []
  const failures = []
  for (const [engine, launcher] of [
    ['chromium', chromium],
    ['webkit', webkit],
  ]) {
    const browser = await launcher.launch()
    try {
      const scenarios = await verifyShowcaseTabs(
        browser,
        origin,
        evidence && resolve(evidence, engine),
      )
      results.push({ engine, scenarios })
      console.log(
        `${engine}: Fluid Tabs showcase, keyboard, retention, SSR/adoption and geometry passed`,
      )
    } catch (error) {
      failures.push({ engine, error: error.stack })
      console.error(`${engine}: ${error.stack}`)
    } finally {
      await browser.close()
    }
  }
  if (evidence) {
    await mkdir(evidence, { recursive: true })
    await writeFile(
      resolve(evidence, 'results.json'),
      JSON.stringify({ origin, results, failures }, null, 2) + '\n',
    )
  }
  assert.deepEqual(failures, [])
}
