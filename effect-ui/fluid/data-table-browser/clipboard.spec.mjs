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

for (const reducedMotion of ['reduce', 'no-preference']) {
  test(`native text ranges copy and paste across editors with ${reducedMotion} motion`, async ({
    page,
  }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.emulateMedia({ reducedMotion })
    await page.goto('/?variant=editable')
    await page.locator('[data-ready]').waitFor()
    await page.getByRole('button', { name: 'Edit Task for row t1', exact: true }).click()
    const first = page.getByRole('textbox', { name: 'Task for row t1', exact: true })
    await first.fill('native clipboard seed')
    await first.press('ControlOrMeta+A')
    await first.press('ArrowLeft')
    for (let i = 0; i < 6; i++) await first.press('Shift+ArrowRight')
    await expect
      .poll(() => first.evaluate((element) => [element.selectionStart, element.selectionEnd]))
      .toEqual([0, 6])
    await first.press('ControlOrMeta+C')
    await first.press('Enter')
    await expect(
      page.getByRole('button', { name: 'Edit Task for row t1', exact: true }),
    ).toContainText('native clipboard seed')
    await page.getByRole('button', { name: 'Edit Task for row t2', exact: true }).click()
    const second = page.getByRole('textbox', { name: 'Task for row t2', exact: true })
    await second.press('ControlOrMeta+A')
    await second.press('ControlOrMeta+V')
    await expect(second).toHaveValue('native')
    await second.press('Enter')
    const trigger = page.getByRole('button', { name: 'Edit Task for row t2', exact: true })
    await expect(trigger).toContainText('native')
    await expect(trigger).toBeFocused()
    await trigger.press('ControlOrMeta+Z')
    await expect(trigger).not.toHaveText('native')
    await trigger.press('ControlOrMeta+Shift+Z')
    await expect(trigger).toContainText('native')
    expect(errors).toEqual([])
  })
}

test('frozen row copy action writes its actual clipboard value for native paste', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?variant=frozen')
  await page.locator('[data-ready]').waitFor()
  await page.getByRole('button', { name: 'Actions for row a1', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Copy email', exact: true }).click()
  await expect(page.getByText('Copied to clipboard', { exact: true })).toBeVisible()
  await page.goto('/?variant=editable')
  await page.locator('[data-ready]').waitFor()
  await page.getByRole('button', { name: 'Edit Task for row t1', exact: true }).click()
  const input = page.getByRole('textbox', { name: 'Task for row t1', exact: true })
  await input.press('ControlOrMeta+A')
  await input.press('ControlOrMeta+V')
  await expect(input).toHaveValue('ada@northwind.io')
})
