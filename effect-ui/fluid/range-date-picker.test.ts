import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { DateTime, Effect } from 'effect'
import { RangeDatePicker } from './range-date-picker.js'

const utc = (date: string) => DateTime.makeUnsafe(`${date}T00:00:00Z`)

test('the UTC range caption omits years only for dates in the supplied current year', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const today = utc('2026-11-27')
      for (const [start, end, caption] of [
        ['2026-10-09', '2026-11-09', 'Oct 9 → Nov 9'],
        ['2025-10-09', '2025-11-09', 'Oct 9, 2025 → Nov 9, 2025'],
        ['2025-12-31', '2026-01-01', 'Dec 31, 2025 → Jan 1, 2026'],
      ] as const) {
        const { html } = yield* HtmlServer.renderToHtml(RangeDatePicker, {
          value: { start: utc(start), end: utc(end) },
          open: false,
          today,
          label: 'Report period in UTC',
          locale: 'en-US',
        })
        expect(html).toContain(caption)
      }
    }),
  ))

test('the Period button renders the original decorative SVG at the shared icon sizes', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      for (const [compact, size] of [
        [false, 16],
        [true, 14],
      ] as const) {
        const { html } = yield* HtmlServer.renderToHtml(RangeDatePicker, {
          value: null,
          open: false,
          today: utc('2026-11-27'),
          label: 'Report period in UTC',
          compact,
        })
        const icon = html.match(/<svg[^>]*lucide-calendar[^>]*>[\s\S]*?<\/svg>/u)?.[0] ?? ''
        expect(icon).toContain(`width="${size}"`)
        expect(icon).toContain(`height="${size}"`)
        expect(icon).toContain('stroke-width="1.5"')
        expect(icon).toContain('aria-hidden="true"')
        expect(icon).toContain('M3 10h18')
      }
    }),
  ))

test('an editable range has a labeled SSR field and submits only its accepted UTC value', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(RangeDatePicker, {
        value: { start: utc('2026-11-01'), end: utc('2026-11-07') },
        open: false,
        typeable: true,
        today: utc('2026-11-27'),
        label: 'Period',
        name: 'period',
      })
      expect(html.match(/role="combobox"/gu)).toHaveLength(1)
      expect(html).toContain('aria-label="Period"')
      expect(html).toContain('value="Nov 1 → Nov 7"')
      expect(html).toMatch(
        /<input[^>]*type="hidden"[^>]*name="period"[^>]*value="2026-11-01\/2026-11-07"/u,
      )
    }),
  ))
