import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { SidebarInsetTopbar, SidebarShell, SidebarTrigger } from './sidebar.js'
import { PopupDialogFixture } from './popup-dialog.fixture.js'

const shells = [
  { id: 'default', side: 'left' },
  { id: 'custom', side: 'right', mobileBreakpoint: 640 },
] as const
const Message = UiSchema.TaggedEnum({ ToggledBreakpoint: {} })

export const ResponsiveSidebarFixture = Html.component({
  name: 'ResponsiveSidebarFixture',
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { ToggledBreakpoint: ($) => !$.model },
  view: (h, widerBreakpoint) =>
    h.main.class('text-foreground').children(
      shells.map((shell) =>
        SidebarShell(h, {
          key: shell.id,
          props: {
            ...shell,
            ...(shell.id === 'custom' && widerBreakpoint ? { mobileBreakpoint: 700 } : {}),
            variant: 'inset',
            persist: false,
          },
          className:
            'h-auto min-h-screen overflow-visible [&>[data-slot=sidebar]]:sticky [&>[data-slot=sidebar]]:top-0 [&>[data-slot=sidebar]]:h-screen',
          title: `${shell.id} navigation`,
          content: () => [h.a.attr('href', '#report').children(`${shell.id} report`)],
          inset: (parts) => [
            SidebarInsetTopbar(h, {
              trigger: SidebarTrigger(h, { parts }),
              children: [h.h1.children(`${shell.id} header`)],
            }),
            h.article.class('min-h-[1100px] px-2').children('Report content'),
          ],
        }),
      ),
      PopupDialogFixture(h, {}),
      h.button.on('click', Message.ToggledBreakpoint()).children('Change custom breakpoint'),
    ),
})
