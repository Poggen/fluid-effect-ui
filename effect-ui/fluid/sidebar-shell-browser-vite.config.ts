import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/postcss'
export default defineConfig({
  root: import.meta.dirname,
  css: { postcss: { plugins: [tailwindcss()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
  build: {
    outDir: 'sidebar-shell-browser-dist',
    rollupOptions: {
      input: ['sidebar-shell-browser.html', 'sidebar-shell-responsive.html'].map(
        (file) => new URL(file, import.meta.url).pathname,
      ),
    },
  },
  preview: { host: '127.0.0.1', port: 5427, strictPort: true },
})
