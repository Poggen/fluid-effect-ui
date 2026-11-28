export const scopedGradientId: (prefix: string, id: string) => string = function scopedGradientId(
  prefix: string,
  id: string,
) {
  const safePrefix = prefix.replaceAll(/[^a-zA-Z0-9_-]/gu, '')

  return safePrefix === '' ? id : `${safePrefix}-${id}`
}
