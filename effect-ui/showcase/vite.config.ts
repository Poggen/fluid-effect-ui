import tailwind from '@tailwindcss/postcss'
import { defineConfig } from 'vite'

export default defineConfig({
  build: { manifest: true },
  css: { postcss: { plugins: [tailwind()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
})
