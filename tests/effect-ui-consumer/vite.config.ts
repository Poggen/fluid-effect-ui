import tailwindcss from '@tailwindcss/postcss'
import { defineConfig } from 'vite'

export default defineConfig({
  css: { postcss: { plugins: [tailwindcss()] } },
  plugins: [
    {
      name: 'effect-ui-consumer-boundary',
      moduleParsed({ id }) {
        if (/\/node_modules\/(?:\.bun\/[^/]+\/node_modules\/)?(?:foldkit|@foldkit\/)/u.test(id))
          throw new Error('Foldkit reached the installed Effect UI bundle: ' + id)
      },
    },
  ],
  resolve: { dedupe: ['effect', '@effect/ui'] },
})
