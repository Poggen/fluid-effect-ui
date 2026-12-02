import { observePopupPageErrors } from '../../../scripts/native/popup-page-errors.mjs'
import { createRequire } from 'node:module'
const { test, expect } = createRequire(new URL('../../../package.json', import.meta.url))(
  '@playwright/test',
)
const headers = (page) =>
  page
    .locator('[data-slot=data-table] th[data-grid-column]')
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.gridColumn))
const rows = (page) =>
  page
    .locator('[data-slot=data-table] tbody > [data-grid-row]')
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.gridRow))
const column = (page, id) => page.locator(`[data-slot=data-table] th[data-grid-column="${id}"]`)
const row = (page, id) => page.locator(`[data-slot=data-table] tbody > [data-grid-row="${id}"]`)
const box = async (locator) => {
  const bounds = await locator.boundingBox()
  if (!bounds) throw new Error('Missing product geometry')
  return bounds
}
const dragStart = async (page, source, target, edge = 'after') => {
  const from = await box(source),
    to = await box(target)
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + (edge === 'after' ? to.height - 2 : 2), {
    steps: 8,
  })
}

const checkPage = new WeakMap()
test.beforeEach(async ({ page }) => checkPage.set(page, await observePopupPageErrors(page)))
test.afterEach(async ({ page }) => {
  const check = checkPage.get(page)
  if (!check) throw new Error('Page error observer was not installed')
  const nativeObserverNotices = await check()
  await test.info().attach('native-observer-notices', {
    contentType: 'application/json',
    body: JSON.stringify({ nativeObserverNotices }),
  })
})

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`live controlled resize flushes final width, clamps and retains keyed DOM with ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/?variant=columns')
    await page.locator('[data-ready]').waitFor()
    const handle = page.getByRole('separator', { name: 'Resize Name' })
    const original = await column(page, 'name').elementHandle()
    const firstRow = await row(page, '1').elementHandle()
    const initial = Number(await handle.getAttribute('aria-valuenow'))
    const start = await box(handle)
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
    await page.mouse.down()
    await page.mouse.move(start.x + start.width / 2 + 47, start.y + start.height / 2, { steps: 6 })
    await expect(handle).toHaveAttribute('aria-valuenow', String(initial + 47))
    // Width is already accepted while the pointer remains down; do not turn this into drop-only draft state.
    await expect(column(page, 'name')).toHaveJSProperty('offsetWidth', initial + 47)
    await page.mouse.up()
    await expect(handle).toHaveAttribute('aria-valuenow', String(initial + 47))
    expect(
      await original.evaluate(
        (node) => node === document.querySelector('th[data-grid-column=name]'),
      ),
    ).toBe(true)
    expect(
      await firstRow.evaluate((node) => node === document.querySelector('tr[data-grid-row="1"]')),
    ).toBe(true)
    await handle.focus()
    await page.keyboard.press('ArrowRight')
    await expect(handle).toHaveAttribute('aria-valuenow', String(initial + 63))
    const next = await box(handle)
    await page.mouse.move(next.x + next.width / 2, next.y + next.height / 2)
    await page.mouse.down()
    await page.mouse.move(2, next.y + next.height / 2, { steps: 8 })
    await page.mouse.up()
    await expect(handle).toHaveAttribute('aria-valuenow', '64')
    await expect(page.locator('[data-grid-drag-preview]')).toHaveCount(0)
  })
}

test('native column clicks, pointer reorder, pinned-group refusal and Alt keyboard moves retain their owners', async ({
  page,
}) => {
  await page.goto('/?variant=columns')
  await page.locator('[data-ready]').waitFor()
  const name = page.locator('[data-grid-column-drag=name]')
  const first = await name.elementHandle()
  await name.click()
  await expect(page.getByRole('menuitem', { name: 'Sort ascending', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  const from = await box(name),
    to = await box(column(page, 'email'))
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width - 10, from.y + from.height / 2, { steps: 10 })
  await expect(page.locator('[data-grid-drag-preview=column]')).toBeVisible()
  await expect(column(page, 'email')).toHaveAttribute('data-grid-drop', 'after')
  await expect.poll(() => headers(page)).toEqual(['name', 'status', 'email', 'role', 'lastActive'])
  await page.mouse.up()
  await expect.poll(() => headers(page)).toEqual(['status', 'email', 'name', 'role', 'lastActive'])
  // Stock UI Kit opens this header menu on mousedown, including the unchanged table baseline.
  await page.keyboard.press('Escape')
  expect(
    await first.evaluate((node) => node === document.querySelector('[data-grid-column-drag=name]')),
  ).toBe(true)
  await name.focus()
  await page.keyboard.press('Alt+ArrowLeft')
  await expect.poll(() => headers(page)).toEqual(['status', 'name', 'email', 'role', 'lastActive'])
  await expect(name).toBeFocused()
  await name.click()
  await page.getByRole('menuitem', { name: 'Freeze through here', exact: true }).click()
  const pinned = await column(page, 'name').evaluate((node) => getComputedStyle(node).position)
  expect(pinned).toBe('sticky')
  const pinnedFrom = await box(name),
    unpinnedTo = await box(column(page, 'email'))
  await page.mouse.move(pinnedFrom.x + pinnedFrom.width / 2, pinnedFrom.y + pinnedFrom.height / 2)
  await page.mouse.down()
  await page.mouse.move(unpinnedTo.x + unpinnedTo.width - 3, unpinnedTo.y + unpinnedTo.height / 2, {
    steps: 10,
  })
  await page.mouse.up()
  await expect.poll(() => headers(page)).toEqual(['status', 'name', 'email', 'role', 'lastActive'])
})

test('selected row drag uses source geometry, commits one group and cancels Escape/pointercancel without moving DOM identities', async ({
  page,
}) => {
  await page.goto('/?variant=reordering-rows')
  await page.locator('[data-ready]').waitFor()
  const third = await row(page, '3').elementHandle()
  const fourth = await row(page, '4').elementHandle()
  const sourceWidth = (await box(row(page, '3'))).width
  await dragStart(
    page,
    page.getByRole('button', { name: 'Move row 3', exact: true }),
    row(page, '6'),
  )
  const preview = page.locator('[data-grid-drag-preview=row]')
  await expect(preview).toBeVisible()
  expect((await box(preview)).width).toBeCloseTo(sourceWidth, 0)
  await expect(preview.locator('tr')).toHaveCount(2)
  await expect.poll(() => rows(page)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
  await page.mouse.up()
  await expect.poll(() => rows(page)).toEqual(['1', '2', '5', '6', '3', '4', '7'])
  expect(
    await third.evaluate((node) => node === document.querySelector('tr[data-grid-row="3"]')),
  ).toBe(true)
  expect(
    await fourth.evaluate((node) => node === document.querySelector('tr[data-grid-row="4"]')),
  ).toBe(true)
  await expect(row(page, '3')).toHaveAttribute('data-selected', '')
  await expect(row(page, '4')).toHaveAttribute('data-selected', '')
  const accepted = await rows(page)
  await dragStart(
    page,
    page.getByRole('button', { name: 'Move row 3', exact: true }),
    row(page, '1'),
    'before',
  )
  await expect(preview).toBeVisible()
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect.poll(() => rows(page)).toEqual(accepted)
  await expect(preview).toHaveCount(0)
  await expect(page.locator('[data-grid-drop],[data-grid-dragging]')).toHaveCount(0)
  await dragStart(
    page,
    page.getByRole('button', { name: 'Move row 3', exact: true }),
    row(page, '1'),
    'before',
  )
  await expect(preview).toBeVisible()
  await page.evaluate(() =>
    document.dispatchEvent(
      new PointerEvent('pointercancel', {
        pointerId: 1,
        bubbles: true,
        isPrimary: true,
        pointerType: 'mouse',
      }),
    ),
  )
  await page.mouse.up()
  await expect.poll(() => rows(page)).toEqual(accepted)
  await expect(preview).toHaveCount(0)
  await row(page, '3').focus()
  await page.keyboard.press('Alt+ArrowUp')
  await expect.poll(() => rows(page)).toEqual(['1', '2', '5', '3', '4', '6', '7'])
  await expect(row(page, '3')).toBeFocused()
})

for (const width of [390, 1280]) {
  test(`full compact rows keep controlled widths and unmount a live drag at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/?variant=gesture-lifetime')
    await page.locator('[data-ready]').waitFor()
    await expect(page.locator('[data-slot=data-table] tbody > [data-grid-row]')).toHaveCount(200)
    const resize = page.getByRole('separator', { name: 'Resize ID', exact: true })
    await page.getByRole('button', { name: 'Reject requests', exact: true }).click()
    const initial = Number(await resize.getAttribute('aria-valuenow'))
    const start = await box(resize)
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
    await page.mouse.down()
    await page.mouse.move(start.x + start.width / 2 + 35, start.y + start.height / 2, { steps: 6 })
    await page.mouse.up()
    await expect
      .poll(async () => JSON.parse(await page.locator('#requests').textContent()).columns)
      .toBeGreaterThan(0)
    await expect(resize).toHaveAttribute('aria-valuenow', String(initial))
    await page.getByRole('button', { name: 'Accept requests', exact: true }).click()
    await row(page, '1').focus()
    await page.keyboard.press('ArrowDown')
    await expect(row(page, '2')).toBeFocused()
    await dragStart(
      page,
      page.getByRole('button', { name: 'Move row 2', exact: true }),
      row(page, '4'),
    )
    await expect(page.locator('[data-grid-drag-preview=row]')).toBeVisible()
    // Unmount while the physical pointer is down; no synthetic pointer-up commits the gesture.
    const toggle = page.getByRole('button', { name: 'Toggle table', exact: true })
    await toggle.press('Enter')
    await expect(page.getByRole('table')).toHaveCount(0)
    await expect(page.locator('[data-grid-drag-preview]')).toHaveCount(0)
    await page.mouse.up()
    await expect
      .poll(async () => JSON.parse(await page.locator('#requests').textContent()).rows)
      .toBe(0)
    await toggle.press('Enter')
    await expect(page.locator('[data-slot=data-table] tbody > [data-grid-row]')).toHaveCount(200)
    expect((await rows(page)).slice(0, 4)).toEqual(['1', '2', '3', '4'])
    await row(page, '1').focus()
    await page.keyboard.press('ArrowDown')
    await expect(row(page, '2')).toBeFocused()
  })
}

for (const finalSample of ['repeated', 'new']) {
  test(`resize release and same-turn keyboard step preserve ${finalSample} final pointer sample`, async ({
    page,
  }) => {
    await page.goto('/?variant=columns')
    await page.locator('[data-ready]').waitFor()
    const handle = page.getByRole('separator', { name: 'Resize Name', exact: true })
    const initial = Number(await handle.getAttribute('aria-valuenow'))
    const start = await box(handle)
    const x = start.x + start.width / 2
    const y = start.y + start.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 47, y, { steps: 6 })
    await expect(handle).toHaveAttribute('aria-valuenow', String(initial + 47))
    await expect(handle).toBeFocused()
    try {
      if (finalSample === 'new') {
        await page.evaluate(() => {
          const request = window.requestAnimationFrame
          const cancel = window.cancelAnimationFrame
          const held = new Map()
          let id = -1
          window.requestAnimationFrame = (callback) => {
            const key = id--
            held.set(key, callback)
            return key
          }
          window.cancelAnimationFrame = (key) => {
            if (!held.delete(key)) cancel.call(window, key)
          }
          globalThis.releaseTableFrames = () => {
            window.requestAnimationFrame = request
            window.cancelAnimationFrame = cancel
            for (const callback of held.values()) request.call(window, callback)
            globalThis.releaseTableFrames = undefined
          }
        })
        // A trusted new coordinate remains pending until the SDK flushes it on pointer-up.
        await page.mouse.move(x + 64, y)
        expect(await handle.getAttribute('aria-valuenow')).toBe(String(initial + 47))
      }
      await page.evaluate(() => {
        globalThis.tableReleaseKey = null
        window.addEventListener(
          'pointerup',
          (event) => {
            const separator = document.querySelector('[data-grid-resize=name]')
            const key = new KeyboardEvent('keydown', {
              key: 'ArrowRight',
              bubbles: true,
              cancelable: true,
            })
            const focused = document.activeElement === separator
            separator.dispatchEvent(key)
            globalThis.tableReleaseKey = {
              trustedPointer: event.isTrusted,
              focused,
              handled: key.defaultPrevented,
              x: event.clientX,
            }
          },
          { once: true },
        )
      })
      await page.mouse.up()
    } finally {
      await page.evaluate(() => globalThis.releaseTableFrames?.())
    }
    const finalDelta = finalSample === 'new' ? 64 : 47
    const delivery = await page.evaluate(() => globalThis.tableReleaseKey)
    expect(delivery.trustedPointer).toBe(true)
    expect(delivery.focused).toBe(true)
    expect(delivery.handled).toBe(true)
    expect(delivery.x).toBeCloseTo(x + finalDelta, 3)
    await expect(handle).toHaveAttribute('aria-valuenow', String(initial + finalDelta + 16))
    await expect(handle).toBeFocused()
  })
}
