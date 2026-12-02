export const nativeSource = (file: string) => {
  if (
    !file.endsWith('.ts') ||
    !/\/effect-ui\/(?:fluid|charts|chart-core|ramka\/src|mapcn\/(?:src|blocks)|showcase\/src)\//u.test(
      file,
    ) ||
    /(?:\.(?:test|spec)\.ts$|\/test\/)/u.test(file)
  )
    return false
  // A production module may be named heading-font-browser; showcase has no fixture carveout.
  if (file.includes('/effect-ui/showcase/src/')) return true
  return !/(?:[^/]*-browser(?:\/|[-.]|$)|\/sidebar-shell-responsive-(?:entry|render)\.ts$)/u.test(
    file,
  )
}
