import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { expect } = require('@playwright/test')

export async function verifyReportPeriod(browser, engine, url) {
  const page = await browser.newPage({ viewport: { width: 1150, height: 860 } })
  try {
    await page.clock.install()
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const period = page.getByRole('combobox', { name: 'Report period', exact: true })
    const apply = page.getByRole('button', { name: 'Apply period', exact: true })
    const applied = page.getByRole('status', { name: 'Applied period', exact: true })
    const commits = page.getByRole('status', { name: 'Period commits', exact: true })
    await expect(period).toHaveValue('Oct 1 → Oct 31')
    await period.fill('2026-10-02 → 2026-10-31')
    await expect(commits).toHaveText('0')
    await apply.click()
    await expect(applied).toHaveText('2026-10-02')
    await expect(period).toHaveValue('Oct 2 → Oct 31')
    await expect(commits).toHaveText('1')

    await period.fill('2026-10-03 → 2026-10-31')
    await apply.evaluate((button) => {
      button.focus()
      button.click()
    })
    await expect(applied).toHaveText('2026-10-03')
    await expect(commits).toHaveText('2')

    await period.fill('2026-10-04 → 2026-10-31')
    await period.press('Escape')
    await expect(period).toHaveValue('Oct 3 → Oct 31')
    await expect(commits).toHaveText('2')

    await period.fill('2026-10-05 → 2026-10-31')
    await period.press('Enter')
    await expect(period).toHaveValue('Oct 5 → Oct 31')
    await expect(commits).toHaveText('3')
    await apply.press('Enter')
    await expect(applied).toHaveText('2026-10-05')

    await period.fill('2025-12-31 → 2026-01-04')
    await apply.click()
    await expect(applied).toHaveText('2025-12-31')
    await expect(period).toHaveValue('Dec 31, 2025 → Jan 4, 2026')
    await expect(commits).toHaveText('4')

    await page.reload()
    await page.locator('#app[data-adopted]').waitFor()
    await period.fill('2026-10-06 → 2026-10-31')
    const calendar = page.getByRole('dialog', { name: 'Report period', exact: true })
    const next = calendar.getByRole('button', { name: 'Next month' })
    await expect(next).toBeVisible()
    const popupSlot = page.locator('[data-slot=date-picker-popup]')
    const popup = calendar.and(popupSlot).or(calendar.locator('[data-slot=date-picker-popup]'))
    await expect(popup).toBeVisible()
    await expect(popup).not.toHaveAttribute('data-starting-style', '')
    await next.focus()
    await expect(next).toBeFocused()
    await expect(next).toBeVisible()
    await expect(commits).toHaveText('0')
    await next.press('Escape')
    await expect(next).toBeHidden()
    await expect(period).toHaveValue('Oct 1 → Oct 31')
    await expect(commits).toHaveText('0')

    await period.fill('2026-10-08 → 2026-10-31')
    await calendar.getByRole('button', { name: /October 14, 2026/u }).click()
    await apply.click()
    await expect(applied).toHaveText('2026-10-01')
    await expect(commits).toHaveText('0')

    const early = await browser.newPage()
    const bundle = Promise.withResolvers()
    try {
      await early.route('**/assets/*.js', async (route) => {
        await bundle.promise
        await route.continue()
      })
      await early.goto(url, { waitUntil: 'commit' })
      const input = early.getByRole('combobox', { name: 'Report period', exact: true })
      await expect(input).toHaveValue('Oct 1 → Oct 31')
      await input.fill('2026-10-07 → 2026-10-31')
      await expect(early.locator('#app')).not.toHaveAttribute('data-adopted', '')
      bundle.resolve()
      await early.locator('#app[data-adopted]').waitFor()
      await expect(input).toHaveValue('2026-10-07 → 2026-10-31')
      await early.getByRole('button', { name: 'Apply period', exact: true }).click()
      await expect(early.getByRole('status', { name: 'Applied period', exact: true })).toHaveText(
        '2026-10-07',
      )
    } finally {
      bundle.resolve()
      await early.close()
    }
    return {
      engine,
      periodBeforeApply: true,
      oneCommitPerEdit: true,
      calendarFocus: true,
      crossYearApply: true,
      preAdoptionTyping: true,
    }
  } finally {
    await page.close()
  }
}
