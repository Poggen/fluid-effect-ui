import { describe, expect, test } from 'bun:test'
import { buildArcCoordinates, measureRoute, pointAtFraction, sliceAtFraction } from './geometry.js'
import type { LngLat } from '../runtime.js'

describe('route geometry', () => {
  test('anchors use distance, not the vertex index', () => {
    const line: ReadonlyArray<LngLat> = [
      [0, 0],
      [1, 0],
      [4, 0],
    ]
    const measure = measureRoute(line)
    expect(pointAtFraction(line, measure, 0.5)).toEqual([2, 0])
    expect(sliceAtFraction(line, measure, 0.5)).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
    ])
    expect(pointAtFraction(line, measure, -1)).toEqual([0, 0])
    expect(pointAtFraction(line, measure, 2)).toEqual([4, 0])
    expect(pointAtFraction(line, measure, Number.NaN)).toEqual([0, 0])
  })
  test('empty, singleton, repeated vertices and zero progress are safe', () => {
    expect(pointAtFraction([], measureRoute([]), 0.5)).toBeNull()
    const singleton: ReadonlyArray<LngLat> = [[12, 57]]
    expect(pointAtFraction(singleton, measureRoute(singleton), 0.5)).toEqual([12, 57])
    const repeated: ReadonlyArray<LngLat> = [
      [0, 0],
      [0, 0],
      [2, 0],
    ]
    expect(pointAtFraction(repeated, measureRoute(repeated), 0.5)).toEqual([1, 0])
    expect(sliceAtFraction(repeated, measureRoute(repeated), 0)).toEqual([])
    expect(sliceAtFraction(singleton, measureRoute(singleton), 1)).toEqual([])
  })
  test('longitude distance is latitude weighted', () => {
    const line: ReadonlyArray<LngLat> = [
      [0, 60],
      [2, 60],
      [2, 61],
    ]
    expect(measureRoute(line).total).toBeCloseTo(2, 10)
    expect(pointAtFraction(line, measureRoute(line), 0.5)?.[0]).toBeCloseTo(2, 10)
  })
})

describe('arc geometry', () => {
  test('preserves endpoints and bows in either direction', () => {
    const positive = buildArcCoordinates([0, 0], [10, 0], 0.2, 2)
    const negative = buildArcCoordinates([0, 0], [10, 0], -0.2, 2)
    expect(positive).toEqual([
      [0, 0],
      [5, 1],
      [10, 0],
    ])
    expect(negative).toEqual([
      [0, 0],
      [5, -1],
      [10, 0],
    ])
  })
  test('takes the short antimeridian path and handles straight and zero arcs', () => {
    const arc = buildArcCoordinates([170, 10], [-170, 10], 0.2, 4)
    expect(arc[0]).toEqual([170, 10])
    expect(arc.at(-1)).toEqual([190, 10])
    expect(buildArcCoordinates([170, 10], [-170, 10], 0)).toEqual([
      [170, 10],
      [190, 10],
    ])
    expect(buildArcCoordinates([1, 1], [1, 1])).toEqual([
      [1, 1],
      [1, 1],
    ])
    expect(buildArcCoordinates([0, 0], [1, 1], 0.2, Number.NaN)).toHaveLength(65)
  })
})
