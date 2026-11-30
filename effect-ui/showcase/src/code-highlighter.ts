import { createBundledHighlighter, createSingletonShorthands } from 'shiki/core'
import { createOnigurumaEngine } from 'shiki/engine/oniguruma'

const createHighlighter = createBundledHighlighter({
  langs: {
    tsx: () => import('shiki/langs/tsx.mjs'),
    typescript: () => import('shiki/langs/typescript.mjs'),
    javascript: () => import('shiki/langs/javascript.mjs'),
    shellscript: () => import('shiki/langs/shellscript.mjs'),
    json: () => import('shiki/langs/json.mjs'),
    css: () => import('shiki/langs/css.mjs'),
    html: () => import('shiki/langs/html.mjs'),
    markdown: () => import('shiki/langs/markdown.mjs'),
  },
  themes: {
    'github-light': () => import('shiki/themes/github-light.mjs'),
    'github-dark': () => import('shiki/themes/github-dark.mjs'),
  },
  engine: () => createOnigurumaEngine(import('shiki/wasm')),
})

export const { codeToTokens } = createSingletonShorthands(createHighlighter)
