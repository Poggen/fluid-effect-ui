import { expect, test } from 'bun:test'
import { DateTime } from 'effect'
import { parsePickerDay, parsePickerRange } from './date-picker-parse.js'
const today = DateTime.makeUnsafe('2026-12-31T23:59:59Z')

test('typed dates use the supplied UTC year and locale instead of host date parsing', () => {
  for (const [input, locale, expected] of [
    ['tomorrow', 'en-US', '2027-01-01'],
    ['yesterday', 'en-US', '2026-12-30'],
    ['4/11/26', 'en-US', '2026-04-11'],
    ['4/11/26', 'en-GB', '2026-11-04'],
    ['4 décembre 2027', 'fr-FR', '2027-12-04'],
    ['Wed Nov 4th', 'en-US', '2026-11-04'],
    ['2028-02-29', 'en-US', '2028-02-29'],
  ] as const) {
    const date = parsePickerDay(input, locale, today)
    expect(date === null ? null : DateTime.formatIso(date)).toBe(expected + 'T00:00:00.000Z')
  }
  for (const input of ['2026-02-29', '2026-04-31', '13/31/26', 'November', ''])
    expect(parsePickerDay(input, 'en-US', today)).toBeNull()
})

test('typed ranges accept upstream separators and normalize reversed endpoints', () => {
  for (const separator of ['→', '->', '–', '—', 'to', ' - ']) {
    const range = parsePickerRange(`Jan 9 2027 ${separator} Jan 2 2027`, 'en-US', today)
    expect(
      range === null
        ? null
        : [DateTime.formatIsoDate(range.start), DateTime.formatIsoDate(range.end)],
    ).toEqual(['2027-01-02', '2027-01-09'])
  }
  expect(parsePickerRange('Jan 2 to Jan 3 to Jan 4', 'en-US', today)).toBeNull()
})
