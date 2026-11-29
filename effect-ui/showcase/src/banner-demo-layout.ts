/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'

const rowWidths = [92, 84, 88, 60, 95, 78, 86, 70, 50, 90, 82, 94, 66, 88, 74, 58]

export function bannerMockPage<Msg, R>(
  h: Html.H<Msg>,
  banner: View.Content<Msg, R>,
  height: 'h-[280px]' | 'h-[300px]',
  reopen?: View.Content<Msg, R>,
) {
  return h.div
    .class(
      'flex w-full max-w-[560px] flex-col overflow-hidden rounded-xl border border-border/60 bg-background ' +
        height,
    )
    .children(
      h.div
        .class('flex h-11 shrink-0 items-center gap-4 border-b border-border/60 px-4')
        .children(
          h.div.attr('aria-hidden', 'true').class('size-5 rounded-md bg-muted'),
          h.div
            .attr('aria-hidden', 'true')
            .class('flex items-center gap-3')
            .children(
              h.div.class('h-2.5 w-10 rounded-full bg-muted'),
              h.div.class('h-2.5 w-12 rounded-full bg-muted'),
              h.div.class('h-2.5 w-9 rounded-full bg-muted'),
            ),
          h.div
            .class('ml-auto')
            .children(
              reopen ?? h.div.attr('aria-hidden', 'true').class('size-6 rounded-full bg-muted'),
            ),
        ),
      banner,
      h.div.class('min-h-0 flex-1 overflow-y-auto').children(
        h.div
          .attr('aria-hidden', 'true')
          .class('flex flex-col gap-3 p-5')
          .children(
            h.div.class('h-3 w-1/3 rounded-full bg-muted'),
            rowWidths.map((width, index) =>
              h.div
                .key(String(index))
                .class('h-2.5 rounded-full bg-muted')
                .style({ width: `${width}%` }),
            ),
          ),
      ),
    )
}
