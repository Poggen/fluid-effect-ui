import { readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

/** Existing unlayered CSS retains its cascade; only actual named selectors qualify. */
export const classesInCss = (css: string, from: string) => {
  const classes = new Set<string>()
  postcss.parse(css, { from }).walkRules((rule) => {
    selectorParser((selectors) => {
      selectors.walkClasses((selector) => {
        classes.add(selector.value)
      })
    }).processSync(rule.selector)
  })
  return classes
}

// These are stylesheet imports in the normal showcase entry and its lazy compositions.
const roots = [
  'showcase/src/styles.css',
  'showcase/src/sidebar-rail-comparison.css',
  'fluid/data-table.css',
  'charts/renderer.css',
  'charts/funnel-styles.css',
]
export const nativeCssFiles = () => {
  const files = new Set<string>()
  const queue = roots.map((file) => resolve(import.meta.dirname, '../../effect-ui', file))
  while (queue.length) {
    const next = queue.pop()
    if (!next) continue
    const file = realpathSync(next)
    if (files.has(file)) continue
    files.add(file)
    postcss.parse(readFileSync(file, 'utf8'), { from: file }).walkAtRules('import', (rule) => {
      const specifier = /^(['"])(.*?)\1/u.exec(rule.params)?.[2]
      if (!specifier) throw new Error('Unsupported CSS import: ' + rule.params)
      // Tailwind generates utilities and is validated by the maintained plugin itself.
      if (specifier === 'tailwindcss') return
      queue.push(
        specifier.startsWith('.')
          ? resolve(dirname(file), specifier)
          : createRequire(file).resolve(specifier),
      )
    })
  }
  return [...files].sort()
}

export const nativeStyleHooks = () => {
  const hooks = new Set<string>()
  for (const file of nativeCssFiles())
    for (const hook of classesInCss(readFileSync(file, 'utf8'), file)) hooks.add(hook)
  return [...hooks].sort()
}

export const hookPattern = () =>
  '^(?:' +
  nativeStyleHooks()
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'))
    .join('|') +
  ')$'

// Semantic public/foreign-host markers need no local CSS rule. Keep exceptions per source.
export const nativeMarkerHooks = [
  {
    file: 'effect-ui/fluid/data-table-view.ts',
    names: ['fluid-data-table-scroll'],
    reason: 'Public scroll viewport and retained browser locator',
  },
  {
    file: 'effect-ui/fluid/data-table-component.ts',
    names: ['font-heading-display'],
    reason: 'Published title-font customization hook',
  },
  {
    file: 'effect-ui/fluid/range-date-picker.ts',
    names: ['lucide', 'lucide-calendar'],
    reason: 'Retained upstream icon identity and icon contract test',
  },
  {
    file: 'effect-ui/fluid/code-block.ts',
    names: ['code-block', 'code-block-filename'],
    reason: 'Published code block and filename customization hooks',
  },
  {
    file: 'effect-ui/charts/stat-flow.ts',
    names: ['bk-stat-flow'],
    reason: 'Published statistic host identity',
  },
  {
    file: 'effect-ui/charts/bar-composed-server.ts',
    names: ['bkm-bar-server'],
    reason: 'Server chart host identity',
  },
  {
    file: 'effect-ui/showcase/src/system-docs.ts',
    names: ['system-docs'],
    reason: 'Ancestor of the article footer arbitrary selector utilities',
  },
  {
    file: 'effect-ui/showcase/src/landing-gallery.ts',
    names: ['showcase-grid'],
    reason: 'Showcase gallery DOM identity',
  },
  {
    file: 'effect-ui/showcase/src/system-typography-editor.ts',
    names: ['language-bash'],
    reason: 'Standard code-language marker',
  },
] as const
