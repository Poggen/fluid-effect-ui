import assert from 'node:assert/strict'

const resizeObserverMessage = 'ResizeObserver loop completed with undelivered notifications.'

export async function observePopupPageErrors(page) {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript((message) => {
    window.popupPageDiagnostics = { resizeObserverWarnings: 0, unexpected: [] }
    window.addEventListener('error', (event) => {
      if (!(event instanceof ErrorEvent)) return
      if (event.isTrusted && event.error === null && event.message === message)
        window.popupPageDiagnostics.resizeObserverWarnings += 1
      else window.popupPageDiagnostics.unexpected.push(event.message)
    })
  }, resizeObserverMessage)
  return async () => {
    const { resizeObserverWarnings, unexpected } = await page.evaluate(
      () => window.popupPageDiagnostics,
    )
    assert.deepEqual(unexpected, [])
    assert.deepEqual(
      errors.filter((message) => message !== resizeObserverMessage),
      [],
    )
    assert.ok(errors.length <= resizeObserverWarnings)
    return resizeObserverWarnings
  }
}
