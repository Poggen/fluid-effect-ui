import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { expect } = require('@playwright/test')
const resizeObserverMessage = 'ResizeObserver loop completed with undelivered notifications.'

function holdOpeningFrames() {
  const request = window.requestAnimationFrame.bind(window)
  const cancel = window.cancelAnimationFrame.bind(window)
  const pending = new Map()
  let next = 2_000_000_000
  let held = false

  window.holdFilterFrames = () => {
    held = true
  }
  window.releaseFilterFrames = () => {
    held = false
    for (const callback of pending.values()) request(callback)
    pending.clear()
  }
  window.requestAnimationFrame = (callback) => {
    if (!held) return request(callback)
    const ticket = next++
    pending.set(ticket, callback)
    return ticket
  }
  window.cancelAnimationFrame = (id) => {
    if (!pending.delete(id)) cancel(id)
  }
}

function comboPanel(page, label) {
  return page.locator('[data-fluid-combobox-panel]').filter({
    has: page.locator('[role="listbox"]').and(page.locator('[aria-label="' + label + '"]')),
  })
}

export async function verifyReportFilters({ browser, engine, url, reducedMotion, opening, held }) {
  const page = await browser.newPage({ reducedMotion, viewport: { width: 1280, height: 900 } })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await page.addInitScript((message) => {
      window.filterPageDiagnostics = { resizeObserverWarnings: 0, unexpected: [] }
      window.addEventListener('error', (event) => {
        if (!(event instanceof ErrorEvent)) return
        if (event.isTrusted && event.error === null && event.message === message)
          window.filterPageDiagnostics.resizeObserverWarnings += 1
        else window.filterPageDiagnostics.unexpected.push(event.message)
      })
    }, resizeObserverMessage)
    await page.addInitScript(holdOpeningFrames)
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const opener = page.getByRole('button', { name: 'Filter reports', exact: true })
    const outer = page.getByRole('dialog', { name: 'Report filters', exact: true })
    const panel = outer.locator('[data-fluid-dialog-panel]')
    const initial = outer.getByRole('button', { name: 'Apply filters', exact: true })
    const result = page.locator('[data-report-filter-result]')
    const bucket = outer.getByRole('combobox', { name: 'Bucket', exact: true })
    const teams = outer.getByRole('combobox', { name: 'Teams', exact: true })
    const alpha = page.getByRole('option', { name: 'Alpha', exact: true })
    const open = async (hold) => {
      await opener.scrollIntoViewIfNeeded()
      const bounds = await opener.boundingBox()
      assert.ok(bounds)
      if (hold) await page.evaluate(() => window.holdFilterFrames())
      if (opening === 'mouse') {
        await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
      } else {
        await opener.press('Enter')
      }
      await panel.waitFor()
    }
    const release = async () => {
      if (!held) return
      await page.evaluate(() => {
        window.releaseFilterFrames()
        return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      })
    }
    const expectClosed = async () => {
      await panel.waitFor({ state: 'hidden' })
      await expect(opener).toBeFocused()
    }

    await open(false)
    await expect(result).toHaveAttribute('data-dialog-settled', 'true')
    await expect(initial).toBeFocused()
    await page.keyboard.press('Escape')
    await expectClosed()

    await open(held)
    await bucket.press('Enter')
    await expect(page.getByRole('option', { name: 'Week', exact: true })).toBeFocused()
    await page.keyboard.press('Home')
    const day = page.getByRole('option', { name: 'Day', exact: true })
    await expect(day).toBeFocused()
    await release()
    await expect(day).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(result).toHaveText('{"bucket":"day","teams":[]}')
    await expect(bucket).toBeFocused()
    await outer.getByRole('button', { name: 'Close', exact: true }).click()
    await expectClosed()

    await open(held)
    await teams.press('ArrowDown')
    await expect(alpha).toBeVisible()
    await teams.press('Home')
    await release()
    await expect(teams).toBeFocused()
    await expect(teams).toHaveAttribute('aria-activedescendant', await alpha.getAttribute('id'))
    await page.keyboard.press('Enter')
    await expect(alpha).toHaveAttribute('aria-selected', 'true')
    await expect(teams).toHaveAttribute('aria-expanded', 'true')
    const selection = '{"bucket":"day","teams":["alpha"]}'
    await expect(result).toHaveText(selection)
    await page.keyboard.press('Escape')
    await comboPanel(page, 'Teams').waitFor({ state: 'hidden' })
    await expect(teams).toBeFocused()
    await expect(outer.getByRole('button', { name: 'Remove Alpha', exact: true })).toBeVisible()
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expectClosed()
    await expect(result).toHaveText(selection)

    const standalone = page.getByRole('combobox', { name: 'Standalone teams', exact: true })
    await standalone.press('ArrowDown')
    await expect(alpha).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(alpha).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await comboPanel(page, 'Standalone teams').waitFor({ state: 'hidden' })
    const chip = page.getByRole('button', { name: 'Remove Alpha', exact: true })
    await expect(chip).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(chip).toHaveCount(0)
    await expect(standalone).toBeFocused()
    const { resizeObserverWarnings, unexpected } = await page.evaluate(
      () => window.filterPageDiagnostics,
    )
    assert.deepEqual(unexpected, [])
    assert.deepEqual(
      errors.filter((message) => message !== resizeObserverMessage || resizeObserverWarnings === 0),
      [],
    )
    return {
      engine,
      reducedMotion,
      opening,
      held,
      bucket: 'day',
      teams: ['alpha'],
      nestedEscape: true,
      standaloneDefault: true,
      resizeObserverWarnings,
    }
  } finally {
    await page.close()
  }
}
