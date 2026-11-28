import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { ResponsiveSidebarFixture } from './sidebar-shell-responsive.fixture.js'

const { html, state } = await Effect.runPromise(
  HtmlServer.renderToHtml(ResponsiveSidebarFixture, {}),
)
await Bun.write(
  new URL('./sidebar-shell-responsive.html', import.meta.url),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Sidebar first paint</title></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="./sidebar-shell-responsive-entry.ts"></script></body></html>`,
)
