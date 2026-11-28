import type { E2EConfig } from 'e2e'
import { web } from '@e2e-dev/web'
export default {
  tests: 'editorial.e2e.ts',
  targets: [
    {
      name: 'motion',
      engine: web({ reducedMotion: 'no-preference' }),
      app: { url: 'http://127.0.0.1:4201' },
    },
    {
      name: 'reduced-motion',
      engine: web({ reducedMotion: 'reduce' }),
      app: { url: 'http://127.0.0.1:4201' },
    },
  ],
  workers: 1,
  retries: 0,
  timeout: 60000,
  assertionTimeout: 10000,
  trace: 'on',
  video: 'on',
} satisfies E2EConfig
