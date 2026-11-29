import type { Html } from '@effect/ui/html'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import type { Appearance } from './preferences'

export type CodeVariant = 'basic' | 'highlighted' | 'output'
// The fixed fixture can render the same syntax colors before hydration.
const sampleColors = {
  plain: 'light-dark(#24292e,#e1e4e8)',
  keyword: 'light-dark(#d73a49,#f97583)',
  function: 'light-dark(#6f42c1,#b392f0)',
  variable: 'light-dark(#e36209,#ffab70)',
  type: 'light-dark(#005cc5,#79b8ff)',
  tag: 'light-dark(#22863a,#85e89d)',
}
const sampleTokens = [
  ['export function', 'keyword'],
  [' Greeting', 'function'],
  ['({ ', 'plain'],
  ['name', 'variable'],
  [' }', 'plain'],
  [':', 'keyword'],
  [' { ', 'plain'],
  ['name', 'variable'],
  [':', 'keyword'],
  [' string', 'type'],
  [' }) {\n', 'plain'],
  ['  return', 'keyword'],
  [' <', 'plain'],
  ['p', 'tag'],
  ['>Hello, {name}.</', 'plain'],
  ['p', 'tag'],
  ['>;\n}', 'plain'],
] satisfies ReadonlyArray<readonly [string, keyof typeof sampleColors]>
const sample = sampleTokens.map(([text]) => text).join('')
const output = `> next build

   Creating an optimized production build ...
 ✓ Compiled successfully in 4.1s
 ✓ Generating static pages (58/58)

Route (app)                    Size   First Load JS
┌ ○ /                       4.2 kB         118 kB
├ ○ /docs/button            2.9 kB         131 kB
└ ○ /docs/code-block        1.7 kB         112 kB`

export function codeDemos<Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  variant: CodeVariant = 'basic',
) {
  const common = { size: appearance.size, shape: appearance.shape }
  return h.div.class('w-full max-w-[480px] flex flex-col gap-3').children(
    variant === 'basic' && [
      CodeBlock<Msg>(h, { ...common, id: 'basic-code', language: 'tsx', code: sample }),
      CodeBlock<Msg>(h, {
        ...common,
        id: 'numbered-code',
        title: 'greeting.tsx',
        language: 'tsx',
        code: sample,
        lineNumbers: true,
      }),
    ],
    variant === 'highlighted' &&
      CodeBlock<Msg>(h, {
        ...common,
        id: 'highlighted-code',
        language: 'tsx',
        code: sample,
        children: [
          h.pre
            .attr('tabindex', '0')
            .children(
              h.code.children(
                sampleTokens.map(([text, color]) =>
                  h.span.style({ color: sampleColors[color] }).children(text),
                ),
              ),
            ),
        ],
      }),
    variant === 'output' &&
      CodeBlock<Msg>(h, {
        ...common,
        id: 'output-code',
        code: output,
        wrap: true,
        maxHeight: 160,
        hideHeader: true,
      }),
  )
}
