import tailwind from '@tailwindcss/postcss'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  css: { postcss: { plugins: [tailwind()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  build: {
    outDir: 'input-message-browser-dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: fileURLToPath(new URL('./input-message-browser.html', import.meta.url)),
    },
  },
})
