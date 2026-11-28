import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  build: {
    rollupOptions: { input: new URL('./color-picker-browser.html', import.meta.url).pathname },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui', '@effect/ui-kit'] },
  server: { host: '127.0.0.1', port: 5447, strictPort: true, fs: { allow: ['../..'] } },
})
