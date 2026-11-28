import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { BrushBrowserApp } from './brush-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(BrushBrowserApp, {}))
await Bun.write(
  new URL('./brush-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/brush-browser-entry.ts"></script></body></html>`,
)
