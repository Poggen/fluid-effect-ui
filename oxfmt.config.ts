import { defineConfig } from 'oxfmt'
export default defineConfig({
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  ignorePatterns: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.verification/**',
    '**/.e2e/**',
    '**/*-engine.js',
    '**/engine.js',
    '**/*-browser.html',
    '**/*-baseline.html',
    'effect-ui/chart-core/styles/**',
    'effect-ui/chart-core/provenance/**',
    'effect-ui/charts/renderer-upstream-*.css',
    'effect-ui/fluid/styles/thinking-indicator.css',
    'effect-ui/fluid/styles/transitions.css',
    'effect-ui/ramka/examples/skin/**',
    'effect-ui/showcase/src/upstream-type-scale.css',
  ],
})
