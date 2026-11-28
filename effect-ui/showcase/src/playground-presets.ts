import { Mount, Router, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import { InputCopy } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Queue, Schema, Stream } from 'effect'
import { Appearance } from './preferences'
import { decodePlaygroundPreset, encodePlaygroundPreset } from './playground-preset-codec'

const ReadOrigin = Mount.make('Showcase/PlaygroundLinkOrigin', {}, (node: HTMLElement) =>
  Effect.sync(() => node.ownerDocument.defaultView?.location.origin ?? ''),
)
const LinkMessage = UiSchema.TaggedEnum({ Origin: { origin: Schema.String } })
const ShareLink = Html.component({
  name: 'Showcase.PlaygroundShareLink',
  props: Schema.Struct({ family: Schema.String, path: Schema.String, appearance: Appearance }),
  model: Schema.Struct({ origin: Schema.String }),
  message: LinkMessage,
}).make({
  init: () => ({ origin: '' }),
  update: { Origin: ($, { origin }) => $.evolve({ origin }) },
  view: (h, model) =>
    h.div
      .class('grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2')
      .onMount(ReadOrigin({}).pipe(Mount.map((origin) => LinkMessage.Origin({ origin }))))
      .children(
        h.a
          .attr('href', h.props.path)
          .class('text-site-body text-foreground underline underline-offset-4')
          .children('Share configuration'),
        InputCopy(h, {
          key: 'share-copy',
          props: {
            id: h.props.family + '-share-copy',
            value: model.origin + h.props.path,
            accessibleLabel: 'Copy configuration link',
            label: 'Configuration link',
            className: 'min-w-0',
            shape: h.props.appearance.shape,
            size: 'compact',
          },
          onEmit: { Copied: () => undefined, CopyFailed: () => undefined },
        }),
      ),
})

export function makePlaygroundPreset<A>(options: {
  readonly family: string
  readonly schema: Schema.Codec<A, unknown>
  readonly defaults: NoInfer<A>
  readonly source: (config: NoInfer<A>, appearance: typeof Appearance.Type) => string
}) {
  const { family, schema, defaults } = options
  const encode = (config: A) => encodePlaygroundPreset(family, config)
  const defaultCode = encode(defaults)
  const mount = Mount.makeStream(
    'Showcase/PlaygroundPreset/' + family,
    { args: { config: schema } },
    (node: HTMLElement, _initial, changes) =>
      Stream.callback<A, never, Router.Router>((queue) =>
        Effect.gen(function* () {
          const router = yield* Router.Router
          const route = router.location().route
          let currentCode = encode(_initial.config)
          let awaiting: string | undefined
          const read = (location: Router.Location, restoreDefaults = false) => {
            if (location.route._tag !== route._tag) return
            const code = new URL(location.url, 'https://showcase.invalid').searchParams.get(
              'preset',
            )
            const config =
              code === null && restoreDefaults
                ? defaults
                : decodePlaygroundPreset(code, family, schema)
            if (config !== undefined && encode(config) !== currentCode) {
              awaiting = encode(config)
              Queue.offerUnsafe(queue, config)
            }
          }
          read(router.location())
          yield* Stream.runForEach(router.changes, (location) =>
            Effect.sync(() => {
              // Search replaces carry this owner's writes and global appearance changes.
              // Only navigation restores configuration; replaying a replace can undo a later edit.
              if (location.action === 'push' || location.action === 'pop') read(location, true)
            }),
          ).pipe(Effect.forkScoped)
          yield* Stream.runForEach(changes, ({ config }) =>
            Effect.gen(function* () {
              const code = encode(config)
              if (awaiting !== undefined && code !== awaiting) return
              awaiting = undefined
              currentCode = code
              yield* router.patchSearch(route, {
                preset: code === defaultCode ? undefined : code,
              })
              yield* Effect.sync(() => node.setAttribute('data-preset-ready', ''))
            }),
          ).pipe(Effect.forkScoped)
        }),
      ),
  )
  const source = <Msg>(
    h: Html.H<Msg>,
    config: A,
    appearance: typeof Appearance.Type,
    suffix = '',
  ) =>
    CodeBlock(h, {
      id: family + '-configured-source' + suffix,
      label: 'Configured ' + family + ' source',
      code: options.source(config, appearance),
      language: 'typescript',
      shape: appearance.shape,
      size: appearance.size,
      hideHeader: true,
    })
  return {
    mount,
    encode,
    source,
    tools: <Msg>(h: Html.H<Msg>, config: A, appearance: typeof Appearance.Type) => {
      const search = new URLSearchParams()
      for (const [key, value] of Object.entries(appearance)) search.set(key, value)
      const code = encode(config)
      if (code !== undefined) search.set('preset', code)
      const link = '/components/' + family + '?' + search.toString()
      return h.div
        .attr('data-playground-preset', family)
        .class('grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 border-t border-border/60 pt-3')
        .children(
          code === undefined
            ? h.p
                .attr('role', 'status')
                .class('text-site-body text-muted-foreground')
                .children(
                  'Configuration is too large to share. Shorten its text to enable a link; these changes remain local.',
                )
            : ShareLink(h, { key: family + '-share', props: { family, path: link, appearance } }),
          h.details
            .class('min-w-0')
            .children(
              h.summary.class('cursor-pointer text-site-body').children('Configuration source'),
              source(h, config, appearance, '-details'),
            ),
        )
    },
  }
}
