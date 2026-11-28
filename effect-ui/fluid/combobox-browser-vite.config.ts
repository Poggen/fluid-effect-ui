import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  build: {
    outDir: '../../.audit/effect-ui-migration/combobox-dist',
    emptyOutDir: true,
    rollupOptions: { input: 'effect-ui/fluid/combobox-browser.html' },
  },
  preview: { host: '127.0.0.1', port: 5432, strictPort: true },
})
