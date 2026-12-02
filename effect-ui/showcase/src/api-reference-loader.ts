import { Component } from 'effect/ui'

export const ApiReference = Component.lazy('Showcase.ApiReference', () =>
  import('./generated-api-reference').then(({ GeneratedApiReference }) => GeneratedApiReference),
)

export const preloadApiReference = () => ApiReference.preload()
