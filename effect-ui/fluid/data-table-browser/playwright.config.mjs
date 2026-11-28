import { createRequire } from 'node:module'
const { defineConfig } = createRequire(new URL('../../../package.json', import.meta.url))(
  '@playwright/test',
)
export default defineConfig({
  testDir: '.',
  testMatch: 'parity.spec.mjs',
  workers: 1,
  outputDir: '../../../.audit/effect-ui-migration/data-table/playwright',
  use: { baseURL: 'http://127.0.0.1:4189', headless: true, viewport: { width: 1280, height: 900 } },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
