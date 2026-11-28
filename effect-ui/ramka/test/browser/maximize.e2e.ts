import { test } from '@e2e-dev/web'
import { expect } from 'e2e'
import { Effect } from 'effect'

test('native Maximize preserves caller DOM and restores focus after Escape and close', ({
  app,
  screen,
  browser,
}) =>
  Effect.runPromise(
    Effect.gen(function* () {
      yield* Effect.promise(() => app.open('/test/browser/'))
      const trigger = screen.getByRole('button', 'Maximize Revenue chart')
      yield* Effect.promise(() => expect(trigger).toBeVisible())
      const evaluate = (operation: () => boolean) =>
        Effect.promise(() => browser.evaluate(operation))
      yield* evaluate(() => {
        Object.defineProperty(window, 'retainedRamkaChart', {
          value: document.querySelector('#stable-chart-content'),
        })
        return true
      })
      const hasRetainedChart = () =>
        Reflect.get(window, 'retainedRamkaChart') ===
        document.querySelector('#stable-chart-content')

      for (const close of ['Escape', 'button']) {
        yield* Effect.promise(() => trigger.tap())
        const closeButton = screen.getByRole('button', 'Close Revenue chart')
        yield* Effect.promise(() => expect(closeButton).toBeVisible())
        expect(
          yield* evaluate(() => document.querySelector('dialog')?.matches(':modal') ?? false),
        ).toBe(true)
        expect(yield* evaluate(hasRetainedChart)).toBe(true)
        if (close === 'Escape') yield* Effect.promise(() => browser.keyboard.press('Escape'))
        else yield* Effect.promise(() => closeButton.tap())
        yield* Effect.promise(() => expect(trigger).toBeFocused())
        expect(yield* evaluate(() => document.querySelector('dialog')?.open ?? false)).toBe(false)
        expect(yield* evaluate(hasRetainedChart)).toBe(true)
        yield* Effect.promise(() =>
          expect(screen.getByRole('textbox', 'Chart selection')).toBeVisible(),
        )
      }
    }),
  ))
