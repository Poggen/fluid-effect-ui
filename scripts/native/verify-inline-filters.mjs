import { expect } from '@playwright/test'
import { observePopupPageErrors } from './popup-page-errors.mjs'

export async function verifyInlineFilters(browser, engine, url) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 850 },
    reducedMotion: 'reduce',
  })
  try {
    const checkErrors = await observePopupPageErrors(page)
    await page.goto(url)
    await page.locator('#app[data-adopted]').waitFor()
    const region = page.getByRole('region', { name: 'Inline report filters' })
    const add = region.getByRole('combobox', { name: 'Add a filter' })
    const addByKeyboard = async (key, option) => {
      await add.press('Enter')
      await expect(page.getByRole('option', { name: option, exact: true })).toBeVisible()
      await page.keyboard.press(key)
      await page.keyboard.press('Enter')
    }
    await addByKeyboard('Home', 'Teams')
    const teams = region.getByRole('button', { name: 'Teams values' })
    await expect(teams).toBeVisible()
    await teams.press('Enter')
    const search = page.getByRole('searchbox', { name: 'Search Teams values' })
    await expect(search).toBeFocused()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await search.fill('Plat')
    const platform = page.getByRole('menuitemcheckbox', { name: 'Platform', exact: true })
    const alpha = page.getByRole('menuitemcheckbox', { name: 'Alpha', exact: true })
    await expect(platform).toBeVisible()
    await expect(alpha).toBeHidden()
    await expect(search).toHaveAttribute(
      'aria-activedescendant',
      await platform.evaluate((row) => row.id),
    )
    await search.press('Enter')
    await expect(platform).toHaveAttribute('aria-checked', 'true')
    await expect(search).toHaveValue('Plat')
    await search.clear()
    await alpha.click()
    await expect(alpha).toHaveAttribute('aria-checked', 'true')
    await search.press('Escape')
    await expect(search).toBeHidden()
    await expect(teams).toBeFocused()
    await expect(teams).toHaveText('2 items')

    await add.click()
    await page.getByRole('option', { name: 'Bucket', exact: true }).click()
    const bucket = region.getByRole('button', { name: 'Bucket values' })
    await bucket.click()
    await page.getByRole('menuitemradio', { name: 'Day', exact: true }).click()
    await expect(bucket).toHaveText('Day')
    await expect(page.getByRole('menu', { name: 'Bucket values' })).toBeHidden()

    await addByKeyboard('Home', 'Owner')
    const owner = region.getByRole('textbox', { name: 'Owner contains' })
    await owner.fill('Ada')
    await expect(owner).toHaveValue('Ada')
    const applied = region.getByLabel('Applied inline filters')
    await expect(applied).toHaveText('[]')
    await region.getByRole('button', { name: 'Apply inline filters' }).click()
    await expect
      .poll(async () => JSON.parse(await applied.innerText()))
      .toEqual([
        {
          id: 'teams',
          value: { kind: 'options', values: ['team-platform', 'team-alpha'], op: 'is' },
        },
        { id: 'bucket', value: { kind: 'options', values: ['day'], op: 'is' } },
        { id: 'owner', value: { kind: 'text', query: 'Ada', op: 'contains' } },
      ])

    const hold = region.getByRole('button', { name: 'Hold filter edits' })
    const remove = region.getByRole('button', { name: 'Remove Teams filter' })
    await hold.click()
    await remove.click()
    await expect(teams).toHaveText('2 items')
    await hold.click()
    await remove.press('Enter')
    await expect(teams).toBeHidden()
    const resizeObserverWarnings = await checkErrors()
    return {
      engine,
      inlineFilters: true,
      search: true,
      draftAndApply: true,
      parentRejection: true,
      resizeObserverWarnings,
    }
  } finally {
    await page.close()
  }
}
