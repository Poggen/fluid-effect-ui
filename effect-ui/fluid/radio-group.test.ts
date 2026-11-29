import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Locator, Scene } from '@effect/ui/testing'
import { Effect } from 'effect'
import { RadioGroup, RadioGroupEvents } from './radio-group.js'
import { RadioGroupReset } from './checkbox-native-reset.js'
import { ObserveFluidHover } from './fluid-hover-motion.js'
import { ObserveRadioGroupMotion } from './radio-group-motion.js'

const props = {
  id: 'storage',
  name: 'storage',
  label: 'Storage',
  value: 'ssd',
  items: [
    { value: 'ssd', label: 'SSD' },
    { value: 'hdd', label: 'HDD' },
    { value: 'tape', label: 'Tape', disabled: true },
  ],
}

test('native selection emits a typed value and waits for parent acceptance', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(RadioGroup, props)
        scene
          .expectMount(RadioGroupReset({ value: 'ssd' }))
          .expectMount(ObserveFluidHover({ reducedMotion: 'user', nearest: 'y' }))
          .expectMount(ObserveRadioGroupMotion({ reducedMotion: 'user' }))
          .fire(Locator.attr('value', 'hdd'), 'change', { value: 'hdd', checked: true, files: [] })
          .emitted(RadioGroupEvents.ChangeRequested({ value: 'hdd' }))
        scene.fire(Locator.attr('value', 'tape'), 'change', {
          value: 'tape',
          checked: true,
          files: [],
        })
        expect(scene.current.emitted).toEqual([])
      }),
    ),
  ))

for (const guard of [{ disabled: true }, { readOnly: true }]) {
  test(`radio group ignores changes when ${Object.keys(guard)[0]}`, () =>
    Effect.runSync(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* Scene.make(RadioGroup, { ...props, ...guard })
          scene
            .expectMount(RadioGroupReset({ value: 'ssd' }))
            .expectMount(ObserveFluidHover({ reducedMotion: 'user', nearest: 'y' }))
            .expectMount(ObserveRadioGroupMotion({ reducedMotion: 'user' }))
            .fire(Locator.attr('value', 'hdd'), 'change', {
              value: 'hdd',
              checked: true,
              files: [],
            })
          expect(scene.current.emitted).toEqual([])
        }),
      ),
    ))
}

test('SSR retains native required radio names, group label and disabled items', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(RadioGroup, { ...props, required: true })
      expect(html).toContain('role="radiogroup" aria-label="Storage"')
      expect(html.match(/type="radio" name="storage"/g)).toHaveLength(3)
      expect(html).toMatch(/value="tape"[^>]*disabled/)
      expect(html).toContain('required')
    }),
  ))
