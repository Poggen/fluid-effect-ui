import { test } from '@e2e-dev/web'
import { expect } from 'e2e'

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous input and assertions.
test('gallery routes portal, navigates keyboard and thumbnails, restores focus', async ({
  app,
  screen,
  browser,
}) => {
  await app.open('/src/gallery/test/browser/')
  const trigger = screen.getByRole('button', 'Blue landscape')
  await trigger.tap()
  await expect(screen.getByRole('dialog', 'Photo gallery')).toBeVisible()
  await expect(screen.getByRole('tab', 'Blue landscape')).toHaveAttribute('aria-selected', 'true')
  expect(
    await browser.evaluate(
      () => document.querySelector('[data-ramka-portal]')?.closest('[data-ramka-root]')?.id ?? null,
    ),
  ).toBe('gallery-root')
  await browser.keyboard.press('ArrowRight')
  await expect(screen.getByRole('tab', 'Green landscape')).toHaveAttribute('aria-selected', 'true')
  await screen.getByRole('tab', 'Red landscape').tap()
  await expect(screen.getByRole('tab', 'Red landscape')).toHaveAttribute('aria-selected', 'true')
  await screen.getByRole('tab', 'Red landscape').focus()
  await browser.keyboard.press('End')
  await expect(screen.getByRole('tab', 'Green landscape')).toBeFocused()
  await browser.keyboard.press('Escape')
  await expect(screen.getByRole('button', 'Green landscape')).toBeFocused()
  expect(await browser.evaluate(() => document.querySelector('[data-ramka-portal]') === null)).toBe(
    true,
  )
})

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous input and assertions.
test('gallery zoom and route unmount release portal, guards and listeners', async ({
  app,
  screen,
  browser,
}) => {
  await app.open('/src/gallery/test/browser/')
  await screen.getByRole('button', 'Red landscape').tap()
  await screen.getByRole('button', 'Zoom in').tap()
  await expect(screen.getByRole('button', 'Zoom out')).toBeEnabled()
  expect(
    await browser.evaluate(
      () =>
        Number(
          JSON.parse(
            document.querySelector('[data-ramka-root]')?.getAttribute('data-ramka-model') ?? '{}',
          ).zoom,
        ) > 1,
    ),
  ).toBe(true)
  await screen.getByRole('button', 'Zoom out').tap()
  await expect(screen.getByRole('button', 'Zoom out')).toBeDisabled()
  await browser.evaluate(() => {
    document.querySelector<HTMLButtonElement>('main > button')?.click()
    return true
  })
  await expect(screen.getByText('Gallery route unmounted')).toBeVisible()
  expect(
    await browser.evaluate(() => ({
      portals: document.querySelectorAll('[data-ramka-portal]').length,
      locked: document.documentElement.style.overflow === 'hidden',
    })),
  ).toEqual({ portals: 0, locked: false })
  await screen.getByRole('button', 'Toggle gallery route').tap()
  await screen.getByRole('button', 'Green landscape').tap()
  await expect(screen.getByRole('tab', 'Green landscape')).toHaveAttribute('aria-selected', 'true')
  await screen.getByRole('button', 'Close').tap()
  await expect(screen.getByRole('button', 'Green landscape')).toBeFocused()
})

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous input and assertions.
test('controlled parent acceptance crosses the native mount props stream', async ({
  app,
  screen,
  browser,
}) => {
  await app.open('/src/gallery/test/browser/?controlled')
  await screen.getByRole('button', 'Blue landscape').tap()
  await expect(screen.getByRole('dialog', 'Photo gallery')).toBeVisible()
  await expect(screen.getByRole('tab', 'Blue landscape')).toHaveAttribute('aria-selected', 'true')
  await browser.keyboard.press('ArrowRight')
  await expect(screen.getByRole('tab', 'Green landscape')).toHaveAttribute('aria-selected', 'true')
  await browser.keyboard.press('Escape')
  await expect(screen.getByRole('button', 'Green landscape')).toBeFocused()
})
