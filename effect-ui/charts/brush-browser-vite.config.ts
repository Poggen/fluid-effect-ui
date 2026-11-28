import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  build: {
    outDir: new URL('../../.audit/effect-ui-migration/brush-production', import.meta.url).pathname,
    emptyOutDir: true,
    rollupOptions: { input: new URL('./brush-browser.html', import.meta.url).pathname },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  server: { host: '127.0.0.1', port: 5422, strictPort: true, fs: { allow: ['../..'] } },
  preview: { host: '127.0.0.1', port: 5422, strictPort: true },
})
