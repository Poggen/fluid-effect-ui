import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Card, CardHeader, CardTitle, CardFooter, CardButton } from '../card.js'
import { Field, FieldLabel, FieldDescription, FieldError } from '../field.js'
import { Tooltip, TooltipProvider } from '../tooltip.js'
import { Banner, BannerTitle, BannerDescription } from '../banner.js'
import './styles.css'
const Message = UiSchema.TaggedEnum({
  Press: {},
  Dismiss: {},
  Open: {},
  Close: {},
  Unmount: {},
  BannerDismiss: {},
  BannerExited: {},
  Reopen: {},
  AcceptBanner: {},
})
const App = Html.component({
  name: 'CompositionBrowser',
  model: Schema.Struct({
    count: Schema.Number,
    dismissed: Schema.Boolean,
    open: Schema.Boolean,
    mounted: Schema.Boolean,
    bannerOpen: Schema.Boolean,
    bannerExited: Schema.Number,
    rejectBanner: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({
    count: 0,
    dismissed: false,
    open: false,
    mounted: true,
    bannerOpen: true,
    bannerExited: 0,
    rejectBanner: true,
  }),
  update: {
    BannerDismiss: ($) => ($.model.rejectBanner ? $.model : $.evolve({ bannerOpen: false })),
    BannerExited: ($) => $.evolve({ bannerExited: $.model.bannerExited + 1 }),
    Reopen: ($) => $.evolve({ bannerOpen: true }),
    AcceptBanner: ($) => $.evolve({ rejectBanner: false }),
    Press: ($) => $.evolve({ count: $.model.count + 1 }),
    Dismiss: ($) => $.evolve({ dismissed: true }),
    Open: ($) => $.evolve({ open: true }),
    Close: ($) => $.evolve({ open: false }),
    Unmount: ($) => $.evolve({ mounted: !$.model.mounted }),
  },
  view: (h, m) =>
    h.main.class('m-8 flex max-w-lg flex-col gap-5').children(
      !m.dismissed &&
        Card(h, {
          label: 'Select card',
          onPress: Message.Press(),
          dismissible: true,
          onDismiss: Message.Dismiss(),
          children: (context) => [
            CardHeader(h, {
              ...context,
              children: [CardTitle(h, { ...context, children: ['Report'] })],
            }),
            CardFooter(h, {
              ...context,
              children: [CardButton(h, { onPress: Message.Press(), children: ['Inner action'] })],
            }),
          ],
        }),
      Field(h, {
        key: 'name',
        props: { invalid: true, described: true },
        view: (parts) =>
          h.div
            .class('flex flex-col gap-1')
            .children(
              parts.label(FieldLabel(h, { children: ['Name'] })),
              parts.control(h.input).class('border p-2').attr('name', 'name'),
              parts.description(FieldDescription(h, { children: ['Public name'] })),
              parts.error(FieldError(h, { errors: [{ message: 'Required' }] }) ?? h.div),
            ),
      }),
      m.mounted &&
        TooltipProvider(h, {
          props: {},
          view: () =>
            Tooltip(h, {
              key: 'tip',
              props: { open: m.open, delay: 20, describesTrigger: true },
              onEmit: {
                RequestedOpen: () => Message.Open(),
                RequestedClose: () => Message.Close(),
              },
              label: 'Save report',
              shortcut: '⌘S',
              trigger: (parts) =>
                parts
                  .trigger(h.button)
                  .attrs({ type: 'button', 'aria-label': 'Save report' })
                  .class('border p-2')
                  .children('Save'),
            }),
        }),
      Banner(h, {
        key: 'notice',
        props: { open: m.bannerOpen, status: 'warning' },
        described: true,
        dismissible: true,
        dismissLabel: 'Dismiss notice',
        onEmit: {
          DismissRequested: () => Message.BannerDismiss(),
          Exited: () => Message.BannerExited(),
        },
        children: [
          BannerTitle(h, { children: ['Review report'] }),
          BannerDescription(h, { children: ['Check totals before saving.'] }),
        ],
      }),
      h.button
        .attrs({ type: 'button' })
        .on('click', Message.AcceptBanner())
        .children('Accept banner dismiss'),
      h.button.attrs({ type: 'button' }).on('click', Message.Reopen()).children('Reopen banner'),
      h.button
        .attrs({ type: 'button', id: 'unmount' })
        .on('click', Message.Unmount())
        .children('Toggle tooltip mount'),
      h.output.children(JSON.stringify(m)),
    ),
})
const target = document.querySelector('#app')
if (!target) throw new Error('Missing root')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, target)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
