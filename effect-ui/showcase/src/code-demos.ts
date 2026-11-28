import type { Html } from '@effect/ui/html'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import type { Appearance } from './preferences'

export type CodeVariant = 'basic' | 'highlighted' | 'output'
const sample = `export function Greeting({ name }: { name: string }) {
  return <p>Hello, {name}.</p>;
}`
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
          h.pre.children(
            h.code.children(
              h.span.style({ color: 'light-dark(#cf222e,#ff7b72)' }).children('export function '),
              h.span.style({ color: 'light-dark(#8250df,#d2a8ff)' }).children('Greeting'),
              '({ name }: { name: string }) {\n  ',
              h.span.style({ color: 'light-dark(#cf222e,#ff7b72)' }).children('return '),
              '<p>Hello, {name}.</p>;\n}',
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
