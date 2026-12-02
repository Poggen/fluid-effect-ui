import { extname, resolve, sep } from 'node:path'

export const serveMapcn = (directory: string) => {
  const root = resolve(directory)
  return Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const path = new URL(request.url).pathname.replace(/\/$/u, '')
      const file = resolve(root, '.' + path)
      if (!file.startsWith(root + sep)) return new Response('Not found', { status: 404 })
      const candidate = extname(file) ? file : file + '.html'
      const asset = Bun.file(candidate)
      return (await asset.exists())
        ? new Response(asset)
        : new Response('Not found', { status: 404 })
    },
  })
}

if (import.meta.main) {
  const input = process.argv[2]
  if (input === undefined) throw new Error('Usage: mapcn-host.ts DIRECTORY')
  console.log(serveMapcn(input).url.origin)
}
