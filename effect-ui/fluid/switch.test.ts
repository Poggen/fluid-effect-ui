import { describe, expect, test } from 'bun:test'
import { Locator, Scene } from '@effect/ui/testing'
import { Effect } from 'effect'
import { Switch, SwitchEvents } from './switch.js'
import { AnimateThumb } from './switch-motion.js'

const props = { id: 'notify', label: 'Notifications', checked: false }
const root = Locator.tag('button')
const pointer = {
  pointerId: 1,
  x: 0,
  y: 0,
  button: 0,
  pointerType: 'mouse',
  shift: false,
  ctrl: false,
  alt: false,
  meta: false,
}
const mount = (x = 2, width = 16, height = 16, y = 2, dragging = false) =>
  AnimateThumb({ x, y, width, height, dragging, reducedMotion: 'user' })

describe('Fluid controlled Switch', () => {
  test('requests a change but waits for the parent to accept checked', () =>
    Effect.runSync(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* Scene.make(Switch, props)
          scene
            .expectMount(mount())
            .click(root)
            .emitted(SwitchEvents.ChangeRequested({ checked: true }))
            .expect(root)
            .toHaveAttribute('aria-checked', 'false')
            .props({ ...props, checked: true })
            .expectMount(mount(16))
            .expect(root)
            .toHaveAttribute('aria-checked', 'true')
        }),
      ),
    ))

  test('drag commits once, suppresses the pointer click, and accepts a later keyboard click', () =>
    Effect.runSync(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* Scene.make(Switch, props)
          scene
            .expectMount(mount())
            .fire(root, 'pointerdown', pointer)
            .expectMount(mount(2, 20, 12, 4))
            .fire(root, 'pointermove', { ...pointer, x: 30 })
            .expectMount(mount(12, 20, 12, 4, true))
            .fire(root, 'pointerup', { ...pointer, x: 30 })
            .expectMount(mount())
            .emitted(SwitchEvents.ChangeRequested({ checked: true }))
            .fire(root, 'click', pointer)
          expect(scene.current.emitted).toEqual([])
          scene
            .fire(root, 'click', { ...pointer, pointerType: '', pointerId: -1 })
            .emitted(SwitchEvents.ChangeRequested({ checked: true }))
        }),
      ),
    ))

  test('cancelling a drag or disabling during it never requests a change', () =>
    Effect.runSync(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* Scene.make(Switch, props)
          scene
            .expectMount(mount())
            .fire(root, 'pointerdown', pointer)
            .expectMount(mount(2, 20, 12, 4))
            .fire(root, 'pointermove', { ...pointer, x: 30 })
            .expectMount(mount(12, 20, 12, 4, true))
            .fire(root, 'pointercancel', pointer)
            .expectMount(mount())
          expect(scene.current.emitted).toEqual([])
          scene
            .fire(root, 'pointerdown', pointer)
            .expectMount(mount(2, 20, 12, 4))
            .props({ ...props, disabled: true })
            .expectMount(mount())
            .fire(root, 'pointerup', pointer)
          expect(scene.current.emitted).toEqual([])
        }),
      ),
    ))
})
