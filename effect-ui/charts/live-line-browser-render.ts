import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { LiveLineBrowserApp } from './live-line-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(LiveLineBrowserApp, {}))
await Bun.write(
  new URL('./live-line-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/live-line-browser-entry.ts"></script></body></html>`,
)
