import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  build: {
    rollupOptions: {
      input: new URL('./heatmap-browser.html', import.meta.url).pathname,
    },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  server: {
    host: '127.0.0.1',
    port: 5419,
    strictPort: true,
    fs: { allow: ['../..'] },
  },
})
