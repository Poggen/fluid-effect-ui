import { readFile, writeFile } from 'node:fs/promises'
import { Router } from '@effect/ui'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { App, Routes } from './src/app'

const template = await readFile('dist/index.html', 'utf8')
for (const [path, url] of [
  ['dist/index.html', '/consumer'],
  ['dist/live.html', '/consumer?motion=live'],
]) {
  const { html, state } = await Effect.runPromise(
    HtmlServer.renderToHtml(App, Router.props(Routes)).pipe(
      Effect.provide(Router.memory({ routes: Routes, url })),
    ),
  )
  await writeFile(
    path,
    template
      .replace('<!--app-html-->', () => html)
      .replace('<!--app-state-->', () => JSON.stringify(state).replaceAll('<', '\\u003c')),
  )
}
