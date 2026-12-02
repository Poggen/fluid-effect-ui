import { expect } from '@playwright/test'

export async function verifyIconToolbar(browser, engine, url) {
  const page = await browser.newPage({
    viewport: { width: 1150, height: 860 },
    reducedMotion: 'no-preference',
  })
  try {
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const toolbar = page.getByRole('region', { name: 'Icon report toolbar' })
    const calendar = toolbar.getByRole('button', { name: 'Report period in UTC', exact: true })
    const bucket = toolbar.getByRole('combobox', { name: 'Bucket', exact: true })
    const add = toolbar.getByRole('combobox', { name: 'Add a filter' })
    for (const trigger of [calendar, bucket, add]) {
      await expect(trigger).toHaveText('')
      await expect(trigger.locator('svg')).toBeVisible()
    }
    const calendarTip = page
      .locator('[data-slot=tooltip]')
      .filter({ hasText: 'Choose a date range' })
    await calendar.hover()
    await expect(calendarTip).toBeVisible()
    await expect(toolbar.getByRole('textbox', { name: 'Report period in UTC' })).toBeHidden()
    await calendar.press('Enter')
    const picker = page.getByRole('dialog', { name: 'Report period in UTC', exact: true })
    const range = picker.getByRole('textbox', { name: 'Report period in UTC', exact: true })
    await expect(calendarTip).toBeHidden()
    await expect(range).toBeFocused()
    await range.fill('2026-10-05 → 2026-10-31')
    await range.press('Enter')
    const accepted = toolbar.getByRole('status', { name: 'Icon range start' })
    await expect(accepted).toHaveText('2026-10-05')
    await expect(picker).toBeHidden()
    await expect(calendar).toBeFocused()
    await calendar.click()
    await expect(range).toHaveValue('Oct 5 → Oct 31')
    await expect(picker).toHaveCSS('opacity', '1')
    const calendarPortal = await range.evaluate(
      (input) => input.closest('dialog, [role=dialog]')?.id,
    )
    if (!calendarPortal) throw new Error('Missing calendar popup host')
    const popupHost = page.locator(`[id="${calendarPortal}"]`)
    const popupSlot = page.locator('[data-slot=date-picker-popup]')
    const popup = popupHost.and(popupSlot).or(popupHost.locator('[data-slot=date-picker-popup]'))
    await popup.evaluate(async (element) => {
      const exit = element.animate([{ opacity: 1 }, { opacity: 0 }], {
        id: 'held-calendar-exit',
        duration: 1000,
      })
      exit.pause()
      exit.currentTime = 0
      await exit.ready
    })
    await range.fill('2026-10-07 → 2026-10-31')
    await range.press('Escape')
    await expect(calendar).toBeFocused()
    await expect(popupHost).toHaveAttribute('inert', '')
    const openHost = popupHost.and(page.locator(':popover-open'))
    expect(await openHost.count()).toBe(1)

    await page.keyboard.press(engine === 'WebKit' ? 'Alt+Tab' : 'Tab')
    await expect(bucket).toBeFocused()
    await popup.evaluate((element) => {
      element
        .getAnimations()
        .find(({ id }) => id === 'held-calendar-exit')
        ?.finish()
    })
    await expect(openHost).toHaveCount(0)
    await expect(accepted).toHaveText('2026-10-05')
    await expect(picker).toBeHidden()
    const bucketTip = page.locator('[data-slot=tooltip]').filter({ hasText: 'Bucket: day' })
    await expect(bucketTip).toBeVisible()
    await bucket.press('Escape')
    await expect(bucketTip).toBeHidden()
    await expect(bucket).toBeFocused()
    await bucket.press('ArrowDown')
    await page.getByRole('option', { name: 'Week', exact: true }).waitFor()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await expect(bucket).toHaveAccessibleDescription('Bucket: week')
    await expect(bucket).toBeFocused()
    await bucket.click()
    await page.getByRole('option', { name: 'Day', exact: true }).click()
    await expect(bucket).toHaveAccessibleDescription('Bucket: day')
    await expect(bucket).toBeFocused()

    await add.press('Enter')
    await page.getByRole('option', { name: 'Owner', exact: true }).click()
    const active = toolbar.getByRole('group', { name: 'Active filters' })
    const toggle = toolbar.getByRole('button', { name: 'Filters (1)', exact: true })
    const owner = active.getByRole('textbox', { name: 'Owner contains' })
    const triggerRow = toolbar.locator('[data-slot=filter-toolbar]')
    await expect(active).toHaveCSS('grid-column', '1 / -1')
    await expect(triggerRow).toHaveCSS('grid-column-start', '2')
    await expect(triggerRow).toHaveCSS('grid-row-start', '1')
    await owner.fill('Ada')
    await toggle.press('Space')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(owner).toBeHidden()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(owner).toHaveValue('Ada')
    await expect(active).toHaveCSS('grid-column', '1 / -1')
    return { engine, iconToolbar: true, typedPopupDates: true, controlledFilters: true }
  } finally {
    await page.close()
  }
}
