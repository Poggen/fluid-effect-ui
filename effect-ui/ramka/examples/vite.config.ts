import tailwind from '@tailwindcss/postcss'
import { defineConfig } from 'vite'
export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  css: { postcss: { plugins: [tailwind()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
})
