import { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

export function allowDialogEscape<Msg>(input: Html.H<Msg>['input']): Html.H<Msg>['input'] {
  const part = input.owned.at(-1)
  if (part === undefined) return input
  const keydown = part.handlers.keydown
  if (typeof keydown !== 'function') return input
  // A handled key cancels the event before it can reach the enclosing dialog.
  return View.withFields(input, {
    owned: [
      ...input.owned.slice(0, -1),
      {
        ...part,
        handlers: {
          ...part.handlers,
          keydown: (payload: Html.KeyPayload): unknown =>
            payload.key === 'Escape' ? undefined : keydown(payload),
        },
      },
    ],
  })
}
