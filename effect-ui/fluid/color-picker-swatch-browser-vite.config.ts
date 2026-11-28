import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: new URL('../../', import.meta.url).pathname,
  build: {
    outDir: '.audit/parity16/color/dist',
    rollupOptions: {
      input: {
        swatches: new URL('../../.audit/parity16/color/index.html', import.meta.url).pathname,
        drag: new URL('../../.audit/parity16/color/drag.html', import.meta.url).pathname,
      },
    },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui', '@effect/ui-kit'] },
  preview: { host: '127.0.0.1', port: 5486, strictPort: true },
})
