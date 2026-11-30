import { createRequire } from 'node:module'
const { test, expect } = createRequire(new URL('../../../package.json', import.meta.url))(
  '@playwright/test',
)

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) =>
    test.info().annotations.push({ type: 'pageerror', description: error.message }),
  )
  await page.goto('/')
})
test.afterEach(() => {
  expect(test.info().annotations.filter((entry) => entry.type === 'pageerror')).toEqual([])
})

test('Add filter dismisses outside and Escape restores focus; typed filters combine and restore rows', async ({
  page,
}) => {
  const add = page.getByRole('combobox', { name: 'Add a filter' })
  await add.click()
  await expect(page.getByRole('option', { name: 'Amount', exact: true })).toHaveCount(0)
  await page.locator('h1').click()
  await expect(page.getByRole('listbox')).toBeHidden()
  await add.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(add).toBeFocused()
  await page.getByRole('spinbutton', { name: 'Amount min' }).fill('999999')
  await expect(page.getByText('No results', { exact: true })).toBeVisible()
  await page.getByRole('spinbutton', { name: 'Amount min' }).fill('')
  await expect(page.locator('tbody tr[data-grid-row]')).toHaveCount(2)
  await add.click()
  await page.getByRole('option', { name: 'Due', exact: true }).click()
  await page.getByRole('combobox', { name: 'Due operator' }).click()
  await page.getByRole('option', { name: 'after', exact: true }).click()
  await page.getByLabel('Due from', { exact: true }).fill('2099-01-01')
  await expect(page.getByText('No results', { exact: true })).toBeVisible()
  await page.getByLabel('Due from', { exact: true }).fill('2026-12-11')
  await expect(page.locator('tbody [data-grid-column=id]')).toHaveText(['INV-003'])
  await page.getByRole('button', { name: 'Remove Due filter' }).click()
  await add.click()
  await page.getByRole('option', { name: 'Invoice', exact: true }).click()
  await page.getByRole('combobox', { name: 'Invoice operator' }).click()
  await page.getByRole('option', { name: 'is', exact: true }).click()
  await page.getByRole('textbox', { name: 'Invoice is', exact: true }).fill('INV-002')
  await expect(page.locator('tbody [data-grid-column=id]')).toHaveText(['INV-002'])
  await page.getByRole('button', { name: 'Remove Invoice filter' }).click()
  await add.click()
  await page.getByRole('option', { name: 'Status', exact: true }).click()
  await page.getByRole('button', { name: 'Status values' }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Paid', exact: true }).click()
  await expect(page.locator('tbody [data-grid-column=status]')).toHaveText(['Paid'])
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Remove Status filter' }).click()
  await expect(page.locator('tbody tr[data-grid-row]')).toHaveCount(2)
})

test('row context supports mouse, outside dismiss, keyboard focus return, and correct action owner', async ({
  page,
}) => {
  const cell = page.locator('#invoices-context-inv-1-id')
  await cell.click({ button: 'right' })
  await expect(page.getByRole('menuitem', { name: 'Open invoice' })).toBeVisible()
  const heading = await page.locator('h1').boundingBox()
  if (!heading) throw new Error('Missing visible outside heading')
  await page.mouse.click(heading.x + heading.width / 2, heading.y + heading.height / 2)
  await expect(page.getByRole('menuitem', { name: 'Open invoice' })).toBeHidden()
  await cell.focus()
  await page.keyboard.press('Shift+F10')
  await expect(page.getByRole('menuitem', { name: 'Open invoice' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(cell).toBeFocused()
  await page.getByRole('button', { name: 'Actions for row inv-2' }).click()
  await page.getByRole('menuitem', { name: 'Open invoice' }).click()
  await expect(page.locator('#result')).toContainText('inv-2:open')
})

for (const width of [390, 1280]) {
  test(`compact read-only rows keep intrinsic height and cell context menus at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/?variant=read-only')
    const table = page.getByRole('table')
    const row = table.getByRole('row').filter({ hasText: 'INV-001' })
    const invoice = row.getByRole('cell', { name: 'INV-001' })
    const cell = invoice.locator('#invoices-context-inv-1-id')
    await expect(table.getByRole('checkbox')).toHaveCount(0)
    await expect(invoice).toBeVisible()
    const geometry = await invoice.evaluate((element) => {
      const css = getComputedStyle(element)
      const line = parseFloat(css.lineHeight)
      return {
        height: element.getBoundingClientRect().height,
        minimum: line + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom),
      }
    })
    await test.info().attach('row-geometry', {
      contentType: 'application/json',
      body: JSON.stringify(geometry),
    })
    expect(geometry.height).toBeGreaterThanOrEqual(geometry.minimum - 0.5)

    await invoice.click({ button: 'right', position: { x: 3, y: 3 } })
    const action = page.getByRole('menuitem', { name: 'Open invoice' })
    await expect(action).toBeVisible()
    await page.keyboard.press('Escape')
    await cell.focus()
    await page.keyboard.press('Shift+F10')
    await expect(action).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(cell).toBeFocused()
    await cell.click({ button: 'right' })
    await action.click()
    await expect(page.locator('#result')).toContainText('inv-1:open')
  })

  test(`compact sortable read-only headers use plain native triggers at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/?variant=read-only')
    const header = page.getByRole('columnheader', { name: 'Invoice' })
    const sort = header.getByRole('button', { name: 'Invoice' })
    await expect(sort).toBeVisible()
    const paintsBackground = await sort.evaluate((element) =>
      [element, ...element.querySelectorAll('*')].some((child) => {
        const { backgroundColor, backgroundImage, opacity } = getComputedStyle(child)
        return (
          Number(opacity) > 0 &&
          (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(backgroundColor) ||
            backgroundImage !== 'none')
        )
      }),
    )
    expect(paintsBackground).toBe(false)
    const alignment = await sort.evaluate((element) => {
      const label = document.createRange()
      label.selectNodeContents(element)
      const head = element.closest('th')
      const css = getComputedStyle(head)
      return Math.abs(
        label.getBoundingClientRect().left -
          head.getBoundingClientRect().left -
          parseFloat(css.paddingLeft) -
          parseFloat(css.borderLeftWidth),
      )
    })
    expect(alignment).toBeLessThan(1)

    await sort.press('Enter')
    const descending = page.getByRole('menuitem', { name: 'Sort descending' })
    await expect(descending).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(sort).toBeFocused()
    await sort.click()
    await descending.click()
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    await expect(sort).toContainText('↓')
    await expect(page.locator('tbody [data-grid-column=id]')).toHaveText(['INV-003', 'INV-002'])
  })
}

test('pinned and scrolling cells cover the same hovered row after horizontal scrolling', async ({
  page,
}) => {
  const scroll = page.locator('.fluid-data-table-scroll')
  const row = page.locator('[data-grid-row=inv-1]')
  await scroll.evaluate((element) => {
    element.scrollLeft = 240
  })
  await row.locator('[data-grid-column=amount]').hover()
  await expect(row).toHaveClass(/is-active/)
  await expect
    .poll(() =>
      row.evaluate((element) => {
        const rowBox = element.getBoundingClientRect()
        return Array.from(element.querySelectorAll('.fluid-data-table-hover')).every((layer) => {
          const box = layer.getBoundingClientRect()
          return (
            Number(getComputedStyle(layer).opacity) > 0.95 &&
            Math.abs(box.top - rowBox.top) < 1 &&
            Math.abs(box.height - rowBox.height) < 1
          )
        })
      }),
    )
    .toBe(true)
  await expect(row.locator('[data-grid-pin-hover]')).toHaveCount(4)
  await test.info().attach('row-layer-geometry', {
    contentType: 'application/json',
    body: JSON.stringify(
      await row.evaluate((element) => ({
        row: element.getBoundingClientRect().toJSON(),
        layers: Array.from(element.querySelectorAll('.fluid-data-table-hover')).map((layer) => ({
          pinned: layer.hasAttribute('data-grid-pin-hover'),
          rect: layer.getBoundingClientRect().toJSON(),
          opacity: getComputedStyle(layer).opacity,
        })),
      })),
    ),
  })
  await page.screenshot({ path: test.info().outputPath('native-pinned-hover.png') })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect
    .poll(() =>
      row
        .locator('.fluid-data-table-hover')
        .first()
        .evaluate((element) => getComputedStyle(element).transitionDuration),
    )
    .toBe('0s')
})

test('selection, sort menu, search and pagination are controlled; rejected requests preserve data', async ({
  page,
}) => {
  await page.getByRole('checkbox', { name: 'Select row inv-1', exact: true }).check()
  await expect(
    page.getByRole('checkbox', { name: 'Select all rows on this page' }),
  ).toHaveAttribute('aria-checked', 'mixed')
  await page.getByRole('checkbox', { name: 'Select all rows on this page' }).check()
  await expect(page.locator('#result')).toContainText('"selectedIds":["inv-1","inv-2"]')
  await page.getByRole('button', { name: 'Status', exact: true }).click()
  await page.locator('h1').click()
  await expect(page.getByRole('menuitem', { name: 'Sort ascending' })).toBeHidden()
  await page.getByRole('button', { name: 'Status', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Sort descending' }).click()
  await expect(page.locator('th[data-grid-column=status]')).toHaveAttribute(
    'aria-sort',
    'descending',
  )
  await expect(page.locator('tbody [data-grid-column=status]')).toHaveText(['Paid', 'Open'])
  await page.getByRole('searchbox', { name: 'Search Invoices' }).fill('Grace')
  await expect(page.locator('tbody [data-grid-column=id]')).toHaveText(['INV-002'])
  await page.getByRole('searchbox', { name: 'Search Invoices' }).fill('')
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.locator('tbody tr[data-grid-row]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Previous page' }).click()
  await page.getByRole('button', { name: 'Reject requests' }).click()
  await page.getByRole('checkbox', { name: 'Select row inv-1', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: 'Select row inv-1', exact: true })).toBeChecked()
})

test('loading, empty, disabled and unmounting open menus leave no interactive residue', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'loading', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Invoices' })).toHaveAttribute('aria-busy', 'true')
  await expect(page.locator('tbody tr[data-grid-row]')).toHaveCount(0)
  await page.getByRole('button', { name: 'empty', exact: true }).click()
  await expect(page.getByText('No data', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'disabled', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Add a filter' })).toBeDisabled()
  await expect(page.getByRole('checkbox', { name: 'Select row inv-1', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'default', exact: true }).click()
  await page.getByRole('combobox', { name: 'Add a filter' }).click()
  await page.locator('#mount-toggle').evaluate((element) => element.click())
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await page.getByRole('button', { name: 'Toggle table' }).click()
  await expect(page.getByRole('combobox', { name: 'Add a filter' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
})
