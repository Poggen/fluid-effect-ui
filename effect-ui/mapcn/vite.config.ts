import tailwind from '@tailwindcss/postcss'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/mapcn/',
  css: { postcss: { plugins: [tailwind()] } },
  build: {
    outDir: process.env.MAPCN_OUT_DIR ?? 'dist',
    manifest: true,
    emptyOutDir: true,
  },
  resolve: { dedupe: ['effect', '@effect/ui'] },
})
