import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  build: {
    outDir: new URL('../../.audit/effect-ui-migration/radar-production', import.meta.url).pathname,
    emptyOutDir: true,
    rollupOptions: { input: new URL('./radar-browser.html', import.meta.url).pathname },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  server: { host: '127.0.0.1', port: 5417, strictPort: true, fs: { allow: ['../..'] } },
})
