import { createRequire } from 'node:module'
const { test, expect } = createRequire(new URL('../../../package.json', import.meta.url))(
  '@playwright/test',
)

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) =>
    test.info().annotations.push({ type: 'pageerror', description: error.message }),
  )
})
test.afterEach(() => {
  expect(test.info().annotations.filter((entry) => entry.type === 'pageerror')).toEqual([])
})

const row = (page, id) => page.locator(`[data-grid-row="${id}"]`)
const box = (page, id) => page.getByRole('checkbox', { name: `Select row ${id}`, exact: true })
const selected = (page) =>
  page
    .locator('[data-grid-row][data-selected]')
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.gridRow))

test.beforeEach(async ({ page }) => {
  await page.goto('/?variant=selection')
  await page.locator('[data-ready]').waitFor()
})

test('Shift click extends or clears the last clicked row range and preserves unrelated selection', async ({
  page,
}) => {
  await row(page, '1').focus()
  await page.keyboard.press('Escape')
  await box(page, '6').click()
  await box(page, '2').click()
  await box(page, '4').click({ modifiers: ['Shift'] })
  await expect.poll(() => selected(page)).toEqual(['2', '3', '4', '6'])
  await box(page, '2').click({ modifiers: ['Shift'] })
  await expect.poll(() => selected(page)).toEqual(['6'])
})

test('Shift arrows grow and shrink only the anchored range, including from row checkboxes', async ({
  page,
}) => {
  await row(page, '1').focus()
  await page.keyboard.press('Escape')
  await box(page, '6').click()
  await row(page, '2').focus()
  await page.keyboard.press('x')
  await page.keyboard.press('Shift+ArrowDown')
  await expect(row(page, '3')).toBeFocused()
  await page.keyboard.press('Shift+ArrowDown')
  await expect.poll(() => selected(page)).toEqual(['2', '3', '4', '6'])
  await page.keyboard.press('Shift+ArrowUp')
  await expect.poll(() => selected(page)).toEqual(['2', '3', '6'])
  await box(page, '3').focus()
  await page.keyboard.press('Shift+ArrowDown')
  await expect(box(page, '4')).toBeFocused()
  await expect.poll(() => selected(page)).toEqual(['2', '3', '4', '6'])
})

test('row controls navigate in the same column and checkbox Enter/X preserve normal control actions', async ({
  page,
}) => {
  await box(page, '1').focus()
  await page.keyboard.press('ArrowDown')
  await expect(box(page, '2')).toBeFocused()
  await page.keyboard.press('End')
  await expect(box(page, '8')).toBeFocused()
  await page.keyboard.press('Home')
  await expect(box(page, '1')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(box(page, '1')).toBeChecked()
  await page.keyboard.press('x')
  await expect(box(page, '1')).not.toBeChecked()
})

test('saved views pointer reorder retains the active view and Escape cancels a drag', async ({
  page,
}) => {
  await page.goto('/?variant=saved-views')
  await page.locator('[data-ready]').waitFor()
  const list = page.getByRole('tablist', { name: 'Saved views' })
  const tabs = () =>
    list
      .getByRole('tab')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('aria-label')))
  const active = list.getByRole('tab', { name: 'Admins', exact: true })
  const pending = list.getByRole('tab', { name: 'Pending invites', exact: true })
  const from = await active.boundingBox()
  const to = await pending.boundingBox()
  if (!from || !to) throw new Error('Missing saved view tab geometry')
  const before = await page.locator('[data-grid-row]').allTextContents()
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + 4, to.y + to.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect.poll(tabs).toEqual(['Everyone', 'Admins', 'Pending invites', 'Recently active'])
  await expect(active).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('[data-grid-row]')).toHaveText(before)
  const moved = await active.boundingBox()
  const last = await list.getByRole('tab', { name: 'Recently active' }).boundingBox()
  if (!moved || !last) throw new Error('Missing reordered view geometry')
  await page.mouse.move(moved.x + moved.width / 2, moved.y + moved.height / 2)
  await page.mouse.down()
  await page.mouse.move(last.x + last.width - 3, last.y + last.height / 2, { steps: 8 })
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect.poll(tabs).toEqual(['Everyone', 'Admins', 'Pending invites', 'Recently active'])
  await expect(list.locator('[data-view-dragging]')).toHaveCount(0)
  await active.focus()
  await page.keyboard.press('Alt+ArrowRight')
  await expect.poll(tabs).toEqual(['Everyone', 'Pending invites', 'Admins', 'Recently active'])
  await expect(active).toBeFocused()
  await expect(active).toHaveAttribute('aria-selected', 'true')
})

test('body rows retain one tab stop at the last focused row across a table update', async ({
  page,
}) => {
  const stops = page.locator('tr[data-grid-row][tabindex="0"]')
  await expect(stops).toHaveCount(1)
  await expect(stops).toHaveAttribute('data-grid-row', '1')
  await row(page, '3').focus()
  await row(page, '2').hover()
  await expect(stops).toHaveCount(1)
  await expect(stops).toHaveAttribute('data-grid-row', '3')
})
