import { Context, Deferred, Effect, Layer, Ref, Schema, type SubscriptionRef } from 'effect'
import type * as MapLibre from 'maplibre-gl'

export const LngLat = Schema.Tuple([Schema.Finite, Schema.Finite])
export type LngLat = typeof LngLat.Type

export interface MountedMap {
  readonly map: MapLibre.Map
  readonly libre: typeof MapLibre
  readonly theme: SubscriptionRef.SubscriptionRef<'light' | 'dark'>
}

export class MapSession extends Context.Service<MapSession>()('Mapcn/Session', {
  make: Effect.gen(function* () {
    const renderer = yield* Deferred.make<MountedMap>()
    const current = yield* Ref.make(renderer)
    return {
      ready: Ref.get(current).pipe(Effect.flatMap(Deferred.await)),
      attach: (mounted: MountedMap) =>
        Effect.gen(function* () {
          const slot = yield* Ref.get(current)
          const acquired = yield* Deferred.succeed(slot, mounted)
          if (!acquired) return undefined
          return {
            release: Deferred.make<MountedMap>().pipe(
              Effect.flatMap((next) => Ref.set(current, next)),
            ),
          }
        }),
    }
  }),
}) {}

export const mapSessionLayer = Layer.effect(MapSession, MapSession.make)

export const useMap = Effect.flatMap(MapSession, (session) => session.ready)
