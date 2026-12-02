import { expect } from '@playwright/test'

export async function verifyChartActions(browser, engine, url, reducedMotion) {
  const page = await browser.newPage({
    viewport: { width: 1150, height: 860 },
    reducedMotion,
  })
  try {
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()

    const opener = page.getByRole('button', { name: 'Maximize example chart' })
    const restorer = page.getByRole('button', { name: 'Restore example chart' })
    const maximizeTip = page.locator('[data-slot=tooltip]').filter({ hasText: 'Maximize chart' })
    const restoreTip = page.locator('[data-slot=tooltip]').filter({ hasText: 'Restore chart' })
    const chartDialog = page.getByRole('dialog', { name: 'Chart with action tooltips' })

    await expect(restorer).toBeHidden()
    await opener.focus()
    await expect(maximizeTip).toBeVisible()
    await opener.press('Enter')
    await expect(chartDialog).toBeVisible()
    await expect(chartDialog.getByRole('button', { name: 'Restore example chart' })).toBeFocused()
    await expect(maximizeTip).toBeHidden()
    await page.waitForFunction(() =>
      document
        .querySelector('#chart-action-card-dialog')
        ?.getAnimations()
        .every(({ playState }) => playState === 'finished'),
    )

    const favourite = chartDialog.getByRole('button', { name: 'Favourite', exact: true })
    const favouriteTip = page
      .locator('[data-slot=tooltip]')
      .filter({ hasText: 'Add to favourites' })
    const plot = chartDialog.getByRole('img', { name: 'Example chart plot' })
    await page.keyboard.press('Shift+Tab')
    await expect(favourite).toBeFocused()
    await expect(favouriteTip).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(favouriteTip).toBeHidden()
    await expect(chartDialog).toBeVisible()
    await expect(favourite).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(restorer).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(plot).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(favourite).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(plot).toBeFocused()

    await restorer.hover()
    await expect(restoreTip).toBeVisible()
    await restorer.click()
    await expect(chartDialog).toBeHidden()
    await expect(opener).toBeFocused()
    await expect(restoreTip).toBeHidden()

    await opener.hover()
    await expect(maximizeTip).toBeVisible()
    await opener.click()
    await expect(chartDialog).toBeVisible()
    await restorer.press('Enter')
    await expect(chartDialog).toBeHidden()
    await expect(opener).toBeFocused()

    return { engine, reducedMotion, chartActionTooltips: true, tabOrder: true, focusRestored: true }
  } finally {
    await page.close()
  }
}
