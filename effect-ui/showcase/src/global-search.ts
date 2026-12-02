import { Command, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { CommandMenuDialog } from '@effect-ui-visuals/fluid/command-menu-dialog'
import { Schema } from 'effect'
import { Appearance, AppearancePatch } from './preferences'
import { Routes, pages, pageKey } from './routes'

const Message = UiSchema.TaggedEnum({
  Toggled: { open: Schema.Boolean },
  Queried: { query: Schema.String },
  Selected: { value: Schema.String },
})

export const GlobalSearch = Html.component({
  name: 'Showcase.GlobalSearch',
  props: Schema.Struct({
    appearance: Appearance,
    search: AppearancePatch,
    keyboardShortcut: Schema.Boolean,
  }),
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: false, query: '' }),
  update: {
    Toggled: ($, { open }) => $.evolve({ open, query: open ? $.model.query : '' }),
    Queried: ($, { query }) => $.evolve({ query }),
    Selected: ($, { value }) => {
      const match = pages.find(({ route }) => pageKey(route) === value)
      if (match === undefined) return $.model
      const route = { ...match.route, search: { ...match.route.search, ...$.props.search } }
      return $.evolve({ open: false, query: '' }).run(
        Router.push(Routes, route).pipe(Command.asNoop),
      )
    },
  },
  view: (h, { open, query }) =>
    CommandMenuDialog(h, {
      key: 'global-search',
      props: { open },
      title: 'Search components',
      triggerButton: {
        variant: 'ghost',
        className: '@container w-full justify-start px-2 text-site-body text-muted-foreground',
        children: [
          h.span.class('flex w-[100cqw] items-center gap-2').children(
            h.svg
              .attrs({
                'aria-hidden': 'true',
                viewBox: '0 0 16 16',
                fill: 'none',
                stroke: 'currentColor',
              })
              .class('size-4')
              .children(
                h.circle.attrs({ cx: '7', cy: '7', r: '5' }),
                h.path.attr('d', 'm11 11 3 3'),
              ),
            'Search',
            h.kbd
              .attr('aria-hidden', 'true')
              .class('ml-auto flex gap-0.5 text-site-micro')
              .children(
                h.span.class('bg-hover px-1').children('⌘'),
                h.span.class('bg-hover px-1').children('K'),
              ),
          ),
        ],
      },
      shortcut: h.props.keyboardShortcut ? 'mod+k' : null,
      onShortcut: (open) => Message.Toggled({ open }),
      onEmit: {
        RequestedOpen: () => Message.Toggled({ open: true }),
        RequestedClose: () => Message.Toggled({ open: false }),
        Settled: () => undefined,
      },
      menu: {
        key: 'search-results',
        props: {
          id: 'search-results',
          query,
          suggestions: ['Button', 'Input', 'DataTable'],
          items: pages.map(({ route, name }) => ({
            value: pageKey(route),
            label: name,
            group:
              route._tag === 'Home'
                ? 'Showcase'
                : route._tag === 'Mapcn' || route._tag === 'MapcnExample'
                  ? 'Mapcn'
                  : Routes.printPath(route).split('/')[1] === 'charts'
                    ? 'Charts'
                    : 'Documentation',
          })),
        },
        ariaLabel: 'Search documentation',
        placeholder: 'Search components…',
        size: h.props.appearance.size,
        shape: h.props.appearance.shape,
        onEmit: {
          RequestedInputValue: ({ inputValue }) => Message.Queried({ query: inputValue }),
          Picked: ({ value }) =>
            typeof value === 'string' ? Message.Selected({ value }) : undefined,
          RequestedOpen: () => undefined,
          RequestedClose: () => undefined,
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      },
    }),
})
