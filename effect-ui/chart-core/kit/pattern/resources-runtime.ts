import type { PatternResource } from './types'

/** Gradient resources stay engine-owned; only the explicit pattern ids use this sibling defs host. */
export const scopePatternPaint: (
  paint: string,
  prefix: string,
  resources: ReadonlyArray<PatternResource>,
) => string = function scopePatternPaint(
  paint: string,
  prefix: string,
  resources: ReadonlyArray<PatternResource>,
) {
  const ids = new Set(resources.map((resource) => resource.id))

  return paint.replaceAll(/url\(#(?<id>[^)]+)\)/gu, (match: string, id: string) =>
    ids.has(id) ? `url(#${scopedPatternId(prefix, id)})` : match,
  )
}

export const patternResourceEntries: (
  resources: ReadonlyArray<PatternResource>,
) => ReadonlyArray<readonly [string, PatternResource]> = function patternResourceEntries(
  resources: ReadonlyArray<PatternResource>,
) {
  const occurrences = new Map<string, number>()

  return resources.map((resource) => {
    const occurrence = occurrences.get(resource.id) ?? 0
    occurrences.set(resource.id, occurrence + 1)

    return [JSON.stringify([resource.id, occurrence]), resource]
  })
}

export const scopedPatternId: (prefix: string, id: string) => string = (
  prefix: string,
  id: string,
) => (id.startsWith(`${prefix}-`) ? id : `${prefix}-${id}`)
