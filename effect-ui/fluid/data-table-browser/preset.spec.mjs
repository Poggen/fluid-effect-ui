import { writeFile } from 'node:fs/promises'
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

test('table rail configuration shares a validated URL and generates matching native source', async ({
  page,
}) => {
  await page.goto('/?variant=playground')
  await page.locator('[data-preset-ready]').waitFor()
  await page.getByRole('switch', { name: 'Resize columns', exact: true }).click()
  await page.getByRole('switch', { name: 'Edit cells', exact: true }).click()
  await page.getByRole('switch', { name: 'Reorder rows', exact: true }).click()
  const tools = page.locator('[data-playground-preset=data-table]')
  const share = tools.getByRole('link', { name: 'Share configuration' })
  await expect(share).toHaveAttribute('href', /preset=e1\./)
  const href = await share.getAttribute('href')
  if (!href) throw new Error('Missing configuration link')
  const preset = new URL(href, 'http://localhost').searchParams.get('preset')
  await tools.locator('summary').click()
  const source = await tools.locator('pre code').innerText()
  expect(source).toContain('"resizable": false')
  expect(source).toContain('"editable": true')
  expect(source).toContain('"reorderRows": true')
  expect(source).toContain("from '@effect-ui-visuals/fluid/data-table'")
  await test.info().attach('generated-source.ts', { body: source, contentType: 'text/plain' })
  await writeFile(test.info().outputPath('generated.ts'), source)
  await page.goto('/?variant=playground&preset=' + encodeURIComponent(preset ?? ''))
  await page.locator('[data-preset-ready]').waitFor()
  await expect(page.getByRole('switch', { name: 'Resize columns', exact: true })).not.toBeChecked()
  await expect(page.getByRole('switch', { name: 'Edit cells', exact: true })).toBeChecked()
  await expect(page.getByRole('switch', { name: 'Reorder rows', exact: true })).toBeChecked()
  await expect(page.locator('[data-grid-row-drag]').first()).toBeVisible()
  await expect(page.getByRole('separator', { name: 'Resize Component', exact: true })).toHaveCount(
    0,
  )
})
