/* @license Mapcn Effect UI port. MIT. See ../../LICENSE. */
import { Component, Mount } from '@effect/ui'
import { Effect, Schema, Stream } from 'effect'

/** Selection owns only DOM presentation; the parent owns the selected store. */
export const RevealSelectedStore = Mount.make(
  'MapcnStoreLocator/RevealSelection',
  { args: { selectedId: Schema.NullOr(Schema.String) } },
  (list: HTMLElement, initial, changes) =>
    Effect.gen(function* () {
      const view = list.ownerDocument.defaultView
      if (!view) return Component.noop
      let selectedId = initial.selectedId
      let frame: number | undefined
      const reveal = () => {
        frame = undefined
        const target = Array.from(list.querySelectorAll<HTMLElement>('[data-store-id]')).find(
          (node) => node.dataset.storeId === selectedId,
        )
        target?.scrollIntoView({
          block: 'nearest',
          behavior: view.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        })
      }
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          if (frame !== undefined) view.cancelAnimationFrame(frame)
        }),
      )
      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          if (next.selectedId === selectedId) return
          selectedId = next.selectedId
          if (frame !== undefined) view.cancelAnimationFrame(frame)
          frame = view.requestAnimationFrame(reveal)
        }),
      ).pipe(Effect.forkScoped)
      return Component.noop
    }),
)
