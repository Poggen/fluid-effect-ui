import { expect, test } from 'vitest'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { RoutingExamples } from './routing.js'

const render = (syncedId: string | null, interceptedId: string | null, sameDocument: boolean) =>
  Effect.runPromise(
    HtmlServer.renderToHtml(RoutingExamples, { syncedId, interceptedId, sameDocument }),
  )

test('direct intercepted URL renders its standalone image and a real gallery link', async () => {
  const { html } = await render(null, '3', false)
  expect(html).toContain('alt="Narrow sunlit alley"')
  expect(html).toContain('Warm alley</figcaption>')
  expect(html).toContain('href="/ramka/lightbox#ramka-intercepted-routes-heading"')
  expect(html).not.toContain('id="ramka-intercepted-routes-root"')
  expect(html).not.toContain('<dialog')
})

test('same-document intercepted URL renders the grid and selected modal with original URLs', async () => {
  const { html } = await render(null, '3', true)
  expect(html).toContain('id="ramka-intercepted-routes-root"')
  expect(html).toContain('href="/ramka/lightbox?ramka-route=3#ramka-intercepted-routes-heading"')
  expect(html).toMatch(/<dialog[^>]*data-open[^>]*aria-label="Gallery photos"/)
  expect(html).toContain('data-active-index="2"')
  expect(html).toContain('3 of 8')
  expect(html).not.toContain('Back to the gallery</a>')
})

test('direct synced URL includes the selected viewer in server output while unknown IDs stay closed', async () => {
  const { html } = await render('12', null, false)
  expect(html).toMatch(/<dialog[^>]*data-open[^>]*aria-label="Gallery photos"/)
  expect(html).toContain('data-active-index="11"')
  expect(html).toContain('12 of 12')
  const invalid = await render('invalid', 'invalid', false)
  expect(invalid.html).not.toContain('<dialog')
  expect(invalid.html).toContain('id="ramka-intercepted-routes-root"')
})
