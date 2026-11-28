import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  build: {
    outDir: 'legend-dist',
    rollupOptions: {
      input: [
        new URL('./legend-browser.html', import.meta.url).pathname,
        new URL('./legend-baseline.html', import.meta.url).pathname,
      ],
    },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  server: { host: '127.0.0.1', port: 5423, strictPort: true, fs: { allow: ['../..'] } },
  preview: { host: '127.0.0.1', port: 5423, strictPort: true },
})
