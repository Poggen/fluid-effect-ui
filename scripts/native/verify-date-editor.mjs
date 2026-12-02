import { expect } from '@playwright/test'
import { observePopupPageErrors } from './popup-page-errors.mjs'

export async function verifyDateEditor(browser, url, reducedMotion) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion })
  const checkErrors = await observePopupPageErrors(page)
  try {
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const root = page.getByRole('region', { name: 'Clock-backed date editor' })
    const row = (id) => root.locator(`[data-grid-row="${id}"]`)
    const opener = (id) =>
      row(id).getByRole('button', { name: `Edit Due for row ${id}`, exact: true })
    const input = (id) => row(id).getByRole('textbox', { name: `Due for row ${id}`, exact: true })
    const accepted = root.locator('[data-date-accepted]')
    const admitted = async (id) => {
      await expect(input(id)).toBeVisible()
      const dialog = page
        .getByRole('dialog')
        .filter({ has: page.locator('[data-calendar-button]') })
      await expect(dialog).toBeVisible()
      await expect
        .poll(
          async () =>
            (await dialog.evaluate((node) => node.contains(document.activeElement))) ||
            (await input(id).evaluate((node) => node === document.activeElement)),
        )
        .toBe(true)
      return dialog
    }
    for (const opening of ['mouse', 'keyboard']) {
      for (const id of ['empty', 'selected']) {
        if (opening === 'mouse') await opener(id).click()
        else {
          await opener(id).focus()
          await opener(id).press('F2')
        }
        const dialog = await admitted(id)
        if (id === 'selected') {
          await expect(input(id)).toHaveValue('02/11/2027')
          await expect(dialog.locator('[data-calendar-button][data-selected]')).toHaveAttribute(
            'data-date',
            '2027-02-11',
          )
        } else {
          await expect(input(id)).toHaveValue('')
          await expect(dialog.locator('[data-calendar-button][data-today]')).toHaveCount(1)
        }
        await page.keyboard.press('Escape')
        await expect(dialog).toBeHidden()
        await expect(opener(id)).toBeFocused()
        await expect(accepted).toHaveText('{"empty":null,"selected":"2027-02-11"}')
      }
    }
    await opener('selected').click()
    const picking = await admitted('selected')
    await picking.locator('[data-calendar-button][data-date="2027-02-12"]').click()
    await expect(opener('selected')).toBeFocused()
    await expect(accepted).toHaveText('{"empty":null,"selected":"2027-02-12"}')
    await opener('selected').press('F2')
    const reopened = await admitted('selected')
    await expect(reopened.locator('[data-calendar-button][data-selected]')).toHaveAttribute(
      'data-date',
      '2027-02-12',
    )
    await page.keyboard.press('Escape')
    await expect(opener('selected')).toBeFocused()
    return {
      dateEditor: true,
      reducedMotion,
      openingModes: 2,
      emptyAndSelected: true,
      acceptedDate: true,
      focusRestored: true,
      resizeObserverWarnings: await checkErrors(),
    }
  } finally {
    await page.close()
  }
}
