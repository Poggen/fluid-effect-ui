import { Mount, Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  CodeBlock as PlainCodeBlock,
  type CodeBlockProps,
} from '@effect-ui-visuals/fluid/code-block'
import { Effect, Queue, Schema, Stream } from 'effect'

const Language = Schema.Literals([
  'tsx',
  'typescript',
  'javascript',
  'shellscript',
  'json',
  'css',
  'html',
  'markdown',
])
const Token = Schema.Struct({
  text: Schema.String,
  light: Schema.optionalKey(Schema.String),
  dark: Schema.optionalKey(Schema.String),
})
const Lines = Schema.Array(Schema.Array(Token))
const Source = Schema.Struct({ code: Schema.String, language: Language })
const Result = Schema.Struct({ ...Source.fields, lines: Schema.NullOr(Lines) })
const Message = UiSchema.TaggedEnum({ Visible: {}, Highlighted: Result.fields })

const ObserveCodeVisibility = Mount.makeStream(
  'Showcase.CodeVisibility',
  {},
  (element: HTMLElement) =>
    Stream.callback<void>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new IntersectionObserver((entries) => {
            if (entries.some(({ isIntersecting }) => isIntersecting))
              Queue.offerUnsafe(queue, undefined)
          })
          observer.observe(element)
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect()),
      ),
    ).pipe(Stream.take(1)),
)

const highlight = ({ code, language }: typeof Source.Type) =>
  Effect.tryPromise(async () => {
    const { codeToTokens } = await import('./code-highlighter')
    const { tokens } = await codeToTokens(code, {
      lang: language,
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    })
    return tokens.map((line) =>
      line.map(({ content, htmlStyle }) => {
        const light = typeof htmlStyle === 'object' ? htmlStyle['--shiki-light'] : undefined
        const dark = typeof htmlStyle === 'object' ? htmlStyle['--shiki-dark'] : undefined
        return typeof light === 'string' && typeof dark === 'string'
          ? { text: content, light, dark }
          : { text: content }
      }),
    )
  }).pipe(Effect.orElseSucceed(() => null))

const current = (props: typeof Source.Type, result: typeof Result.Type | null) =>
  result?.code === props.code && result.language === props.language

const CodeSyntax = Html.component({
  name: 'Showcase.CodeSyntax',
  props: Schema.Struct({ ...Source.fields, lineNumbers: Schema.Boolean }),
  model: Schema.Struct({ visible: Schema.Boolean, result: Schema.NullOr(Result) }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ visible: false, result: null }),
  update: {
    Visible: ($) => $.evolve({ visible: true }),
    Highlighted: ($, { code, language, lines }) =>
      current($.props, { code, language, lines })
        ? $.evolve({ result: { code, language, lines } })
        : $.model,
  },
  subscriptions: ({ props, model }) =>
    !model.visible || current(props, model.result)
      ? []
      : [
          Subscription.make('syntax', [props.code, props.language], () =>
            Stream.fromEffect(
              highlight(props).pipe(
                Effect.map((lines) =>
                  Message.Highlighted({ code: props.code, language: props.language, lines }),
                ),
              ),
            ),
          ),
        ],
  view: (h, model) => {
    const lines = current(h.props, model.result) ? model.result?.lines : null
    const render = (line: ReadonlyArray<typeof Token.Type>) =>
      line.map(({ text, light, dark }) =>
        light === undefined || dark === undefined
          ? text
          : h.span.style({ color: `light-dark(${light}, ${dark})` }).children(text),
      )
    const plain = h.props.code.split('\n')
    const pre = model.visible
      ? h.pre
      : h.pre.onMount(ObserveCodeVisibility().pipe(Mount.map(() => Message.Visible())))
    return pre.children(
      h.code.children(
        h.props.lineNumbers
          ? plain.map((line, index) =>
              h.span
                .attr('data-code-line', String(index + 1))
                .class('flex')
                .children(
                  h.span
                    .attr('aria-hidden', 'true')
                    .class(
                      'mr-4 shrink-0 select-none text-right tabular-nums text-muted-foreground',
                    )
                    .style({ width: `${String(plain.length).length}ch` })
                    .children(String(index + 1)),
                  h.span
                    .class('min-w-0 flex-1')
                    .children(lines?.[index]?.length ? render(lines[index]) : line || '\n'),
                ),
            )
          : lines
            ? lines.flatMap((line, index) => (index ? ['\n', ...render(line)] : render(line)))
            : h.props.code,
      ),
    )
  },
})

export function CodeBlock<Msg, R = never>(h: Html.H<Msg>, props: CodeBlockProps<Msg, R>) {
  const label = props.language
  const language =
    label === 'ts'
      ? 'typescript'
      : label === 'js'
        ? 'javascript'
        : label === 'shell' || label === 'bash' || label === 'sh'
          ? 'shellscript'
          : label
  if (!Schema.is(Language)(language) || props.children !== undefined)
    return PlainCodeBlock(h, props)
  return PlainCodeBlock(h, {
    ...props,
    children: [
      CodeSyntax(h, {
        key: props.id + '-syntax',
        props: {
          code: props.lineNumbers ? props.code.replace(/\n$/, '') : props.code,
          language,
          lineNumbers: props.lineNumbers === true,
        },
      }),
    ],
  })
}
