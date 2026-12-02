import { Window } from 'happy-dom'
import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Locator, TestHost } from '@effect/ui/testing'
import { HtmlPlay } from '@effect/ui/html/testing'
import { Effect } from 'effect'
import { Consumer } from './accordion-slider-browser-app.js'
test('SSR provides labelled native range and checkbox, linked accordion region', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Consumer, {})
      expect(html).toContain('type="range"')
      expect(html).toContain('aria-label="Volume"')
      expect(html).toContain('value="40"')
      expect(html).toContain('aria-expanded="true"')
      expect(html).toContain('role="region"')
      expect(html).toContain('aria-labelledby=')
      expect(html).toContain('aria-label="Alpha"')
    }),
  ))
const range = Locator.inside(Locator.attr('data-slider-thumb', '0'), Locator.tag('input'))
test('slider accepts keyboard changes and retains accepted state across presentation changes', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Consumer, {})
      yield* play.keydown(range, 'ArrowRight')
      expect(play.root.get(range).props?.value).toBe('41')
      yield* play.click(Locator.attr('id', 'presentation'))
      expect(play.root.get(range).props?.value).toBe('41')
      yield* play.keydown(range, 'End')
      expect(play.root.get(range).props?.value).toBe('100')
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())),
  ))
// DOM-bound SDK activation is covered by the disclosure browser flow.
test('accordion server links its retained panel to a deterministic trigger', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const first = yield* HtmlServer.renderToHtml(Consumer, {})
      const second = yield* HtmlServer.renderToHtml(Consumer, {})
      const window = new Window()
      const document = window.document
      document.body.innerHTML = first.html
      const trigger = document.querySelector('[data-accordion-trigger="one"]')
      const panel = document.getElementById(trigger?.getAttribute('aria-controls') ?? '')
      expect(panel?.getAttribute('role')).toBe('region')
      expect(panel?.getAttribute('aria-labelledby')).toBe(trigger?.id)
      expect(panel?.querySelector('[aria-label="Retained input"]')).not.toBeNull()
      expect(second.html).toBe(first.html)
    }),
  ))
