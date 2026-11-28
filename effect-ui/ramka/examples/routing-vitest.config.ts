import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: { include: ['effect-ui/ramka/examples/routing.test.ts'], maxWorkers: 1 },
})
