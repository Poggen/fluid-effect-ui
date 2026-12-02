/* @license Derived from mapcn fd8ce8f. MIT. See ../../LICENSE. */
import type { LngLat } from '../../src/runtime.js'

export const deliveryMeals = [
  { name: 'Spicy Tofu Grain Bowl', price: '$44.00', quantity: 1 },
  { name: 'Herb Chicken Rice Box', price: '$58.00', quantity: 2 },
  { name: 'Roasted Veggie Wrap', price: '$29.00', quantity: 1 },
]
export const pickup = { lng: -73.9445, lat: 40.6885 }
export const dropoff = { lng: -73.959, lat: 40.685 }
export const progressFraction = 0.45

/**
 * Fixed OSRM road fixture, captured 2026-12-02 from the upstream demo's Brooklyn
 * pickup/dropoff. The example never calls a routing service at runtime.
 * https://router.project-osrm.org/route/v1/driving/-73.9445,40.6885;-73.959,40.685?overview=full&geometries=geojson
 * Snapped road endpoints: Lexington Avenue → Classon Avenue; distance 1591.2m.
 */
export const deliveryRoute: {
  readonly coordinates: ReadonlyArray<LngLat>
  readonly distance: number
  readonly duration: number
} = {
  distance: 1591.2,
  duration: 201.5,
  coordinates: [
    [-73.944484, 40.688419],
    [-73.944828, 40.68838],
    [-73.944911, 40.68837],
    [-73.945007, 40.688359],
    [-73.947662, 40.688054],
    [-73.947748, 40.688044],
    [-73.947844, 40.688033],
    [-73.9489, 40.687911],
    [-73.949063, 40.687893],
    [-73.94959, 40.687838],
    [-73.950932, 40.687679],
    [-73.951028, 40.687667],
    [-73.951136, 40.687655],
    [-73.954583, 40.687256],
    [-73.954684, 40.687245],
    [-73.954796, 40.687232],
    [-73.956748, 40.687007],
    [-73.956841, 40.686996],
    [-73.956828, 40.686931],
    [-73.956714, 40.686342],
    [-73.956699, 40.686263],
    [-73.956686, 40.686199],
    [-73.956566, 40.685608],
    [-73.95655, 40.68553],
    [-73.956538, 40.685468],
    [-73.956418, 40.684872],
    [-73.956403, 40.684801],
    [-73.956507, 40.684789],
    [-73.959046, 40.684497],
    [-73.959132, 40.684487],
    [-73.959228, 40.684974],
  ],
}

export const remainingDuration = `${Math.round((deliveryRoute.duration * (1 - progressFraction)) / 60)} min`
export const remainingDistance = `${Math.round(deliveryRoute.distance * (1 - progressFraction))} m`
