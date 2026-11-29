import { Schema } from 'effect'
import { DropdownPlayground } from './dropdown-playground'
import { DropdownSpecimen, DropdownVariant } from './dropdown-specimens'
import type { Html } from '@effect/ui/html'
import { DialogSpecimen } from './dialog-specimens'
import { DialogSettingsSpecimen } from './dialog-settings-specimen'
import { ContextTargetSpecimen, ContextUsageSpecimen, MenuSpecimen } from './menu-specimens'
import { TooltipSpecimen } from './tooltip-specimens'
import { CommandSpecimen, CommandVariant } from './command-specimens'
import { SidebarAdvancedDemos } from './sidebar-advanced-demos'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import type { Appearance } from './preferences'

export function overlaySpecimen<Msg>(
  h: Html.H<Msg>,
  kind: string,
  variant: string,
  appearance: typeof Appearance.Type,
) {
  if (kind === 'dialog' && variant === 'sidebar')
    return DialogSettingsSpecimen(h, { key: variant, props: { appearance } })
  if (kind === 'dialog')
    return variant === 'sizes'
      ? h.div
          .class('flex flex-wrap items-center gap-2')
          .children(
            ['sm', 'lg', 'xl'].map((width) =>
              DialogSpecimen(h, { key: width, props: { appearance, variant: width } }),
            ),
          )
      : DialogSpecimen(h, { key: variant, props: { appearance, variant } })
  if (kind === 'context-menu' && variant === 'targets')
    return ContextTargetSpecimen(h, { key: variant, props: { appearance } })
  if (kind === 'context-menu')
    return ContextUsageSpecimen(h, {
      key: variant,
      props: { appearance, keyboard: variant === 'keyboard' },
    })
  if (kind === 'dropdown' && variant === 'playground')
    return DropdownPlayground(h, { key: variant, props: { appearance } })
  if (kind === 'dropdown')
    return DropdownSpecimen(h, {
      key: variant,
      props: { appearance, variant: Schema.is(DropdownVariant)(variant) ? variant : 'triggered' },
    })
  if (kind === 'select')
    return variant === 'variants' || variant === 'disabled'
      ? h.div
          .class('flex flex-wrap items-center gap-3')
          .children(
            (variant === 'variants'
              ? ['bordered', 'borderless']
              : ['disabled-trigger', 'disabled']
            ).map((entry) =>
              MenuSpecimen(h, { key: entry, props: { appearance, variant: entry } }),
            ),
          )
      : MenuSpecimen(h, { key: variant, props: { appearance, variant } })
  if (kind === 'tooltip')
    return variant === 'placement' || variant === 'delay'
      ? h.div
          .class('flex gap-3')
          .children(
            (variant === 'placement'
              ? ['top', 'right', 'bottom', 'left']
              : ['instant', 'slow']
            ).map((entry) =>
              TooltipSpecimen(h, { key: entry, props: { appearance, variant: entry } }),
            ),
          )
      : TooltipSpecimen(h, { key: variant, props: { appearance, variant } })
  if (kind === 'command-menu')
    return CommandSpecimen(h, {
      key: variant,
      props: { appearance, variant: Schema.is(CommandVariant)(variant) ? variant : 'basic' },
    })
  if (kind === 'sidebar')
    return SidebarAdvancedDemos(h, { key: variant, props: { appearance, variant } })
  const horizontal = variant === 'horizontal'
  return ScrollArea(h, {
    key: variant,
    shape: appearance.shape,
    ariaLabel: horizontal ? 'Artwork' : 'Projects',
    orientation: horizontal ? 'horizontal' : 'vertical',
    fade: true,
    dividers: true,
    className: horizontal
      ? 'h-48 w-full max-w-xl border border-border'
      : 'h-64 w-full max-w-sm border border-border',
    children: [
      h.div.class(horizontal ? 'flex w-max gap-4 p-4' : 'divide-y divide-border').children(
        Array.from({ length: 25 }, (_, index) =>
          h.div
            .key(String(index))
            .class(
              horizontal
                ? 'grid h-36 w-48 place-items-center bg-hover text-sm'
                : 'px-4 py-3 text-sm',
            )
            .children((horizontal ? 'Artwork ' : 'Project ') + (index + 1)),
        ),
      ),
    ],
  })
}
