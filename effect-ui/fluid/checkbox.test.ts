import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Locator, Scene } from '@effect/ui/testing'
import { Effect } from 'effect'
import { Checkbox, CheckboxEvents } from './checkbox.js'
import { CheckboxReset } from './checkbox-native-reset.js'

const props = { id: 'terms', label: 'Accept terms', checked: false, indeterminate: true }

test('mixed toggle requests a clear mixed state, leaving the parent authoritative', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(Checkbox, props)
        scene
          .expectMount(CheckboxReset({ checked: false, indeterminate: true }))
          .fire(Locator.tag('input'), 'change', { value: 'on', checked: true, files: [] })
          .emitted(CheckboxEvents.ChangeRequested({ checked: true, indeterminate: false }))
          .expect(Locator.tag('input'))
          .toHaveAttribute('aria-checked', 'mixed')
          .props({ ...props, checked: true, indeterminate: false })
          .expectMount(CheckboxReset({ checked: true, indeterminate: false }))
          .expect(Locator.tag('input'))
          .toHaveAttribute('aria-checked', 'true')
      }),
    ),
  ))

for (const guard of [{ disabled: true }, { readOnly: true }]) {
  test(`checkbox ignores native changes when ${Object.keys(guard)[0]}`, () =>
    Effect.runSync(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* Scene.make(Checkbox, { ...props, ...guard })
          scene
            .expectMount(CheckboxReset({ checked: false, indeterminate: true }))
            .fire(Locator.tag('input'), 'change', { value: 'on', checked: true, files: [] })
          expect(scene.current.emitted).toEqual([])
        }),
      ),
    ))
}

test('SSR uses a named required native checkbox with its native form owner', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Checkbox, {
        ...props,
        checked: true,
        name: 'consent',
        value: 'yes',
        required: true,
        form: 'signup',
      })
      expect(html).toMatch(
        /<input[^>]*type="checkbox"[^>]*name="consent"[^>]*value="yes"[^>]*form="signup"[^>]*required/,
      )
      expect(html).toContain('checked')
      expect(html).toContain('aria-checked="mixed"')
      expect(html).toContain('for="terms"')
      expect(html).toContain('aria-hidden="true"')
    }),
  ))
