import tailwind from '@tailwindcss/postcss'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const apiReference = 'virtual:showcase-api-reference'
const resolvedApiReference = '\0' + apiReference

export default defineConfig({
  build: {
    manifest: true,
    outDir: process.env.SHOWCASE_OUT_DIR ?? 'dist',
    assetsInlineLimit: (path) =>
      path.includes('/examples/upstream/assets/photos/') ? false : undefined,
  },
  plugins: [
    {
      name: 'showcase-api-reference',
      resolveId(id) {
        if (id === apiReference) return resolvedApiReference
      },
      load(id) {
        if (id === resolvedApiReference)
          return (
            'export default ' +
            readFileSync(new URL('.verification/api-reference.json', import.meta.url), 'utf8')
          )
      },
    },
    {
      name: 'showcase-shareable-albums-preview',
      configurePreviewServer(server) {
        const { root, build } = server.config
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? '/', 'http://localhost')
          if (url.pathname !== '/ramka/lightbox') return next()
          request.url = '/ramka/lightbox-default.html'
          const [photo, repeated] = url.searchParams.getAll('photo')
          if (
            photo !== undefined &&
            repeated === undefined &&
            /^[a-z]+-[1-9]$/.test(photo) &&
            !url.searchParams.has('ramka-photo') &&
            !url.searchParams.has('ramka-route')
          ) {
            const candidate = `ramka/album-share/${photo}.html`
            if (existsSync(resolve(root, build.outDir, candidate))) request.url = '/' + candidate
          }
          next()
        })
      },
    },
  ],
  css: { postcss: { plugins: [tailwind()] } },
  resolve: { dedupe: ['effect', '@effect/ui'] },
})
