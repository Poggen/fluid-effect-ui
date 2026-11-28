import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  build: {
    outDir: '../../.audit/effect-ui-migration/command-menu-dist',
    emptyOutDir: true,
    rollupOptions: { input: 'effect-ui/fluid/command-menu-browser.html' },
  },
  preview: { host: '127.0.0.1', port: 5472, strictPort: true },
})
