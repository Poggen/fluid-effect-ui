/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount, UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema, Stream } from 'effect'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { shapeMap } from '../../fluid/lib/shape'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({ Inspect: { checked: Schema.Boolean } })
const MountMarkdown = Mount.make(
  'Showcase/TypographyMarkdown',
  { args: { inspect: Schema.Boolean } },
  (frame: HTMLDivElement, initial, changes) =>
    Effect.gen(function* () {
      const { mountTypographyEditor } = yield* Effect.promise(
        () => import('./typography-editor-host'),
      )
      const editor = yield* Effect.acquireRelease(
        Effect.sync(() => mountTypographyEditor(frame, initial.inspect)),
        (resource) => Effect.sync(resource.destroy),
      )
      yield* Stream.runForEach(changes, ({ inspect }) =>
        Effect.sync(() => editor.setInspection(inspect)),
      )
      return Component.noop
    }),
)

function sample<Msg>(h: Html.H<Msg>) {
  const task = (text: string, checked: boolean, children?: View.Content<Msg>) =>
    h.li
      .attrs({ 'data-type': 'taskItem', 'data-checked': String(checked) })
      .children(
        h.label.children(
          h.input.attrs({ type: 'checkbox', 'aria-label': text }).checked(checked).disabled(true),
          h.span,
        ),
        h.div.children(h.p.children(text), children),
      )
  const taskList = (children: View.Children<Msg, never>) =>
    h.ul.attr('data-type', 'taskList').children(children)
  return h.div.attr('data-typeset-sample', '').children(
    h.h1.children('Getting started with Fluid Functionalism'),
    h.p.children(
      h.strong.children('Flavors'),
      ' Radix and Base UI · ',
      h.strong.children('Stack'),
      ' React and Tailwind v4 · ',
      h.strong.children('License'),
      ' MIT',
    ),
    h.h2.children('Setup'),
    taskList([
      task('Install the type scale and the markdown styles', true),
      task('Add a dropdown and a dialog', true),
      task(
        'Move every list to fluid hover',
        false,
        taskList([task('Sidebar', true), task('Command menu', false)]),
      ),
      task('Switch dense screens to compact', false),
    ]),
    h.h2.children('How it moves'),
    h.p.children(
      'Every component animates with ',
      h.strong.children('3 spring speeds'),
      ', and hover ',
      h.em.children('glides'),
      ' to the item under your cursor instead of blinking. A label turns ',
      h.code.children('semibold'),
      ' without moving its neighbors, since ',
      h.code.children('fontWeights'),
      ' pairs each weight with an optical size. The ',
      h.a.attr('href', '/motion').children('motion page'),
      ' has every value.',
    ),
    h.blockquote.children(
      h.p.children('No component invents its own timing, so everything moves at the same pace.'),
    ),
    h.h3.children('What you get'),
    h.ul.children(
      h.li.children(
        h.p.children('Components in 2 flavors'),
        h.ul.children(h.li.children(h.p.children('Radix')), h.li.children(h.p.children('Base UI'))),
      ),
      h.li.children(h.p.children('A size ladder of 36px and 28px rows')),
      h.li.children(h.p.children('A skill for your coding agent')),
    ),
    h.h3.children('Spring speeds'),
    h.div.class('tableWrapper').children(
      h.table.children(
        h.tbody.children(
          h.tr.children(
            ['Speed', 'Duration', 'Used for'].map((value) =>
              h.th.attr('scope', 'col').children(h.p.children(value)),
            ),
          ),
          [
            ['fast', '0.08s', 'Hover, tooltips, focus rings'],
            ['moderate', '0.16s', 'Dropdowns and tabs'],
            ['slow', '0.24s', 'Dialogs and drawers'],
          ].map((row) => h.tr.children(row.map((value) => h.td.children(h.p.children(value))))),
        ),
      ),
    ),
    h.h2.children('Install'),
    h.p.children(
      'Each piece installs with the shadcn CLI. We planned to ',
      h.s.children('ship one big bundle'),
      ' ship one item per component, so you only add what you use:',
    ),
    h.pre.children(
      h.code
        .class('language-bash')
        .children(
          '# One component\nnpx shadcn@latest add https://www.fluidfunctionalism.com/r/dropdown.json\n\n# The skill for your coding agent\nnpx skills add mickadesign/fluid-functionalism',
        ),
    ),
    h.h3.children('Next steps'),
    h.ol.children(
      h.li.children(h.p.children('Read the craft notes for each component')),
      h.li.children(
        h.p.children('Install the skill'),
        h.ol.children(
          h.li.children(h.p.children('Let it read your stack')),
          h.li.children(h.p.children('Fix what it flags')),
        ),
      ),
      h.li.children(h.p.children('Ship it')),
    ),
    h.hr,
    h.p.children('Found a bug? Open an issue on ', h.strong.children('GitHub'), '.'),
  )
}

export const TypographyEditor = Html.component({
  name: 'Showcase.TypographyEditor',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: Message,
  restore: false,
}).make({
  init: () => false,
  update: ($, { checked }) => $.set(checked),
  view: (h, inspect) => {
    const {
      appearance: { shape, size },
    } = h.props
    const typesetClasses = [
      'typeset cursor-text bg-background px-5 py-6 sm:px-8 sm:py-8',
      size === 'compact' ? 'typeset-compact' : '',
      '[[data-font=geist-serif]_&]:[--typeset-display:var(--fs-site-display)] [[data-font=geist-serif]_&]:[--typeset-display-leading:var(--lh-site-display)]',
      '[[data-font=geist-serif]_&]:[&_h1]:font-[Geist_Serif] [[data-font=geist-serif]_&]:[&_h2]:font-[Geist_Serif] [[data-font=geist-serif]_&]:[&_h3]:font-[Geist_Serif]',
      '[[data-font=custom]_&]:[&_h1]:font-[family-name:var(--font-custom)] [[data-font=custom]_&]:[&_h2]:font-[family-name:var(--font-custom)] [[data-font=custom]_&]:[&_h3]:font-[family-name:var(--font-custom)]',
      '[[data-font=custom]_&]:[&_h1]:font-[weight:var(--font-custom-weight)] [[data-font=custom]_&]:[&_h2]:font-[weight:var(--font-custom-weight)] [[data-font=custom]_&]:[&_h3]:font-[weight:var(--font-custom-weight)]',
      '[&_.is-empty]:before:pointer-events-none [&_.is-empty]:before:float-left [&_.is-empty]:before:h-0 [&_.is-empty]:before:whitespace-nowrap [&_.is-empty]:before:text-muted-foreground [&_.is-empty]:before:content-[attr(data-placeholder)]',
    ].join(' ')
    return h.div
      .class(
        'flex w-full min-w-0 flex-col overflow-hidden border border-border/60 transition-[border-color] duration-150 ease-out focus-within:border-foreground/40 ' +
          shapeMap[shape].container,
      )
      .children(
        h.div
          .class(
            'flex items-center justify-between gap-3 border-b border-border/60 py-1.5 pl-4 pr-2',
          )
          .children(
            h.p
              .class('hidden min-w-0 text-site-caption text-muted-foreground sm:block')
              .children(
                'Type ',
                h.code.children('#'),
                ' for a heading, ',
                h.code.children('-'),
                ' for a list, ',
                h.code.children('[]'),
                ' for a to-do, ',
                h.code.children('>'),
                ' for a quote.',
              ),
            h.div.class('ml-auto flex shrink-0 items-center gap-1').children(
              Switch(h, {
                key: 'inspect',
                props: {
                  id: 'typography-markdown-inspect',
                  label: 'Inspect',
                  checked: inspect,
                  shape,
                  size,
                  className: 'h-8 rounded-md px-2',
                },
                onEmit: Message.Inspect,
              }),
            ),
          ),
        h.div
          .class(typesetClasses)
          .onMount(MountMarkdown({ inspect }))
          .children(
            h.div
              .class('relative w-full')
              .children(
                h.div
                  .attrs({ 'data-typeset-band': '', 'aria-hidden': 'true', hidden: '' })
                  .class('pointer-events-none absolute outline-1 outline-[var(--fluid-accent)]'),
                h.div
                  .attrs({ 'data-typeset-spacing': '', 'aria-hidden': 'true', hidden: '' })
                  .class('pointer-events-none'),
                sample(h),
                h.div.attr('data-typeset-host', ''),
                h.div
                  .attrs({ 'data-typeset-readout': '', 'aria-hidden': 'true', hidden: '' })
                  .class(
                    'pointer-events-none absolute right-0 z-20 max-w-full rounded-md bg-foreground px-3 py-2 font-mono text-[11px] whitespace-pre-line break-words text-background',
                  ),
              ),
          ),
      )
  },
})
