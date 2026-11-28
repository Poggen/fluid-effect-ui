import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  build: {
    outDir: 'scroll-area-browser-dist',
    rollupOptions: { input: new URL('./scroll-area-browser.html', import.meta.url).pathname },
  },
  preview: { host: '127.0.0.1', port: 5426, strictPort: true },
})
