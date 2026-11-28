import { readFile, writeFile } from 'node:fs/promises'
import { Router } from '@effect/ui'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { App, Routes } from './src/app'

const { html, state } = await Effect.runPromise(
  HtmlServer.renderToHtml(App, Router.props(Routes)).pipe(
    Effect.provide(Router.memory({ routes: Routes, url: '/consumer' })),
  ),
)
const path = 'dist/index.html'
const template = await readFile(path, 'utf8')
await writeFile(
  path,
  template
    .replace('<!--app-html-->', () => html)
    .replace('<!--app-state-->', () => JSON.stringify(state).replaceAll('<', '\\u003c')),
)
