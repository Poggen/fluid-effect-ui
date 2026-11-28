import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Consumer } from './accordion-slider-browser-app.js'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(Consumer, {}))
await Bun.write(
  new URL('./accordion-slider-browser.html', import.meta.url),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Native Fluid controls</title></head><body><main id="app">${html}</main><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/accordion-slider-browser-entry.ts"></script></body></html>`,
)
