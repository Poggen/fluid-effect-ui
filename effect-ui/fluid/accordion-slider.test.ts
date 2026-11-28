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
test('accordion toggle propagates to caller while retained content remains', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Consumer, {})
      yield* play.click(Locator.attr('data-accordion-trigger', 'one'))
      yield* play
        .expect(Locator.attr('data-accordion-trigger', 'one'))
        .toHaveAttribute('aria-expanded', 'false')
      expect(play.root.get(Locator.attr('aria-label', 'Retained input'))).toBeDefined()
      yield* play.click(Locator.attr('data-accordion-trigger', 'one'))
      yield* play
        .expect(Locator.attr('data-accordion-trigger', 'one'))
        .toHaveAttribute('aria-expanded', 'true')
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())),
  ))
