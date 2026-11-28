import { fileURLToPath } from 'node:url'
import { test } from '@e2e-dev/web'
import { expect } from 'e2e'

// The existing regression clip exercises decoded, advancing video without an external CDN.
const playback = fileURLToPath(new URL('./upstream/ramka-playback.webm', import.meta.url))

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous input and assertions.
test('message attachments navigate then close into their original stack', async ({
  app,
  screen,
  browser,
}) => {
  await app.open('/editorial-test.html?example=text-message')
  const trigger = screen.getByRole('button', 'Open 3 attachments')
  await expect(browser.locator('#text-message-root [data-ramka-trigger] img')).toHaveCount(3)
  await trigger.tap()
  await expect(screen.getByRole('dialog', 'Message attachments')).toBeVisible()
  await screen.getByRole('button', 'Zoom in').tap()
  await expect
    .poll(() =>
      browser.evaluate(() => {
        const surface = document.querySelector('#text-message-root [data-lightbox-transform]')
        return (
          surface instanceof HTMLElement && new DOMMatrix(getComputedStyle(surface).transform).a > 1
        )
      }),
    )
    .toBe(true)
  await screen.getByRole('button', 'Zoom out').tap()
  await expect
    .poll(() =>
      browser.evaluate(() => {
        const surface = document.querySelector('#text-message-root [data-lightbox-transform]')
        return (
          surface instanceof HTMLElement &&
          Math.abs(new DOMMatrix(getComputedStyle(surface).transform).a - 1) < 0.001
        )
      }),
    )
    .toBe(true)
  await browser.evaluate(() => {
    document.querySelector<HTMLDialogElement>('dialog')?.focus()
    return null
  })
  await browser.keyboard.press('ArrowRight')
  await expect(browser.locator('#text-message-root [data-ramka-slides]')).toHaveAttribute(
    'data-active-index',
    '1',
  )
  await browser.keyboard.press('ArrowRight')
  await expect(browser.locator('#text-message-root [data-ramka-slides]')).toHaveAttribute(
    'data-active-index',
    '2',
  )
  await browser.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(browser.locator('#text-message-root dialog')).toHaveCount(0)
  await expect(browser.locator('#text-message-root [data-ramka-trigger] img')).toHaveCount(3)
})

// @effect-diagnostics-next-line asyncFunction:off -- Browser runner owns asynchronous input and assertions.
test('all four trailers autoplay real decoded video and close back to their original posters', async ({
  app,
  screen,
  browser,
}) => {
  await browser.route(/https:\/\/(download\.blender\.org|archive\.org)\/.*\.(m4v|mp4)$/, (route) =>
    route.fulfill({ path: playback, contentType: 'video/webm' }),
  )
  await app.open('/editorial-test.html?example=film-trailers')
  for (const id of ['bbb', 'ed', 'sintel', 'tos']) {
    const trigger = browser.locator(`#film-${id}-root [data-ramka-trigger]`)
    const poster = await browser
      .locator(`#film-${id}-root [data-ramka-trigger] img`)
      .getAttribute('src')
    await trigger.tap()
    await expect(screen.getByRole('dialog')).toBeVisible()
    await expect
      .poll(() =>
        browser.evaluate(() => {
          const video = document.querySelector('dialog video')
          return (
            video instanceof HTMLVideoElement &&
            !video.paused &&
            video.currentTime > 0 &&
            video.videoWidth > 0
          )
        }),
      )
      .toBe(true)
    await expect(browser.locator('dialog [data-ramka-media] > img')).toHaveCount(1)
    await expect(browser.locator('dialog [data-ramka-media-poster]')).toHaveCount(0)
    await expect(browser.locator('dialog video')).toHaveAttribute('poster', poster ?? '')
    await browser.evaluate(() => {
      const video = document.querySelector('dialog video')
      if (!(video instanceof HTMLVideoElement)) throw new Error('Missing playing video')
      video.addEventListener(
        'pause',
        () => {
          document.body.dataset.editorialVideoPaused = 'true'
        },
        { once: true },
      )
      delete document.body.dataset.editorialVideoPaused
      return null
    })
    await browser.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(browser.locator('dialog')).toHaveCount(0)
    await expect(browser.locator('body')).toHaveAttribute('data-editorial-video-paused', 'true')
    await expect(browser.locator(`#film-${id}-root [data-ramka-trigger] img`)).toHaveAttribute(
      'src',
      poster ?? '',
    )
  }
})
