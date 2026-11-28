import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  build: {
    outDir: 'funnel-dist',
    rollupOptions: { input: new URL('./funnel-browser.html', import.meta.url).pathname },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  preview: { host: '127.0.0.1', port: 5437, strictPort: true },
  server: { host: '127.0.0.1', port: 5437, strictPort: true, fs: { allow: ['../..'] } },
})
