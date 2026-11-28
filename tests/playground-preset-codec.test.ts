import { describe, expect, it } from 'bun:test'
import { Schema } from 'effect'
import {
  decodePlaygroundPreset,
  encodePlaygroundPreset,
} from '../effect-ui/showcase/src/playground-preset-codec'

const Config = Schema.Struct({
  mode: Schema.Literals(['single', 'multiple']),
  label: Schema.String,
})
const envelope = (value: unknown) =>
  'e1.' + Buffer.from(JSON.stringify(value)).toString('base64url')

describe('shared playground links', () => {
  it('restores Unicode configuration across an independent URL envelope', () => {
    const code = envelope({
      version: 1,
      family: 'combobox',
      config: { mode: 'multiple', label: 'Sök ✓ 日本語' },
    })
    expect(decodePlaygroundPreset(code, 'combobox', Config)).toEqual({
      mode: 'multiple',
      label: 'Sök ✓ 日本語',
    })
    expect(
      new URL(
        'https://example.test/?preset=' +
          encodePlaygroundPreset('combobox', { mode: 'single', label: '<svg onload="no">' }),
      ).searchParams.get('preset'),
    ).toMatch(/^e1\.[\w-]+$/)
  })
  it('encodes the same configuration canonically regardless of nested field order', () => {
    expect(
      encodePlaygroundPreset('command-menu', {
        shortcut: 'mod+k',
        controls: { tabs: true, footer: false },
      }),
    ).toBe(
      encodePlaygroundPreset('command-menu', {
        controls: { footer: false, tabs: true },
        shortcut: 'mod+k',
      }),
    )
  })
  it('declines oversized encoded links before converting an unbounded byte array', () => {
    expect(encodePlaygroundPreset('button', { label: '✓'.repeat(100000) })).toBeUndefined()
    expect(encodePlaygroundPreset('button', { label: 'x'.repeat(6100) })).toBeUndefined()
  })
  it('ignores unknown state rather than restoring transient popup/focus properties', () => {
    const code = envelope({
      version: 1,
      family: 'combobox',
      config: {
        mode: 'single',
        label: 'Choose',
        open: true,
        focus: 'outside',
        created: ['private'],
      },
    })
    expect(decodePlaygroundPreset(code, 'combobox', Config)).toEqual({
      mode: 'single',
      label: 'Choose',
    })
  })
  it('rejects malformed, future, wrong-family and invalid configuration links', () => {
    for (const code of [
      null,
      'ba3Xk9Q',
      'e1.%%%%',
      'e1.' + 'A'.repeat(16001),
      envelope({ version: 2, family: 'combobox', config: { mode: 'single', label: '' } }),
      envelope({ version: 1, family: 'card', config: { mode: 'single', label: '' } }),
      envelope({ version: 1, family: 'combobox', config: { mode: 'arbitrary', label: '' } }),
      envelope({ version: 1, family: 'combobox', config: { mode: 'single', label: 22 } }),
    ]) {
      expect(decodePlaygroundPreset(code, 'combobox', Config)).toBeUndefined()
    }
  })
})
