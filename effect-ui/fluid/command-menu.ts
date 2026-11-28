/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { Combobox as NativeCombobox } from '@effect/ui-kit'
import type { ComboboxEvents } from '@effect/ui-kit/Combobox'
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { sizeMap, type SizeVariant } from './lib/size.js'
import { popupShape, type ShapeVariant } from './lib/shape.js'
import { cn } from './lib/utils.js'
import { Tabs } from './tabs.js'
import { CommandMenuShortcut } from './command-menu-parts.js'
export { CommandMenuShortcut, CommandMenuFooter } from './command-menu-parts.js'

export interface CommandMenuItem {
  readonly value: string
  readonly label: string
  readonly description?: string
  readonly action?: string
  readonly keywords?: ReadonlyArray<string>
  readonly group?: string
  readonly disabled?: boolean
  readonly shortcut?: string
}
export interface CommandMenuProps {
  readonly id: string
  readonly items: ReadonlyArray<CommandMenuItem>
  readonly query: string
  readonly suggestions?: ReadonlyArray<string>
  readonly suggestionsLabel?: string
}
export const defaultCommandMenuFilter = (item: CommandMenuItem, query: string) => {
  const haystack = [item.label, item.description ?? '', ...(item.keywords ?? [])]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/u)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}
export function commandMenuRows(
  items: ReadonlyArray<CommandMenuItem>,
  query: string,
  suggestions: ReadonlyArray<string> = [],
  label = 'Suggestions',
  filter = defaultCommandMenuFilter,
) {
  const visible = query === '' ? items : items.filter((item) => filter(item, query))
  const suggested =
    query === ''
      ? suggestions.flatMap((value) => {
          const item = visible.find((entry) => entry.value === value)
          return item === undefined ? [] : [{ ...item, group: label }]
        })
      : []
  const groups = new Map<string, CommandMenuItem[]>()
  for (const item of [
    ...suggested,
    ...visible.filter((candidate) => !suggested.some((entry) => entry.value === candidate.value)),
  ]) {
    const key = item.group ?? ''
    const group = groups.get(key)
    if (group === undefined) groups.set(key, [item])
    else group.push(item)
  }
  return [...groups.values()].flat()
}
export type CommandMenuOptions<Msg, R = never> = View.Child.Options<
  CommandMenuProps,
  ComboboxEvents,
  NoInfer<Msg>
> & {
  readonly ariaLabel: string
  readonly size?: SizeVariant
  readonly shape?: ShapeVariant
  readonly className?: string
  readonly placeholder?: string
  readonly emptyText?: string
  readonly reducedMotion?: 'user' | 'always' | 'never'
  readonly filter?: (item: CommandMenuItem, query: string) => boolean
  readonly header?: View.Input<Msg, R>
  readonly tabs?: {
    readonly value: string
    readonly items: ReadonlyArray<{ readonly value: string; readonly label: string }>
    readonly onSelected: (value: string) => NoInfer<Msg>
  }
  readonly mac?: boolean
  readonly footer?:
    | View.Input<Msg, R>
    | ((activeItem: CommandMenuItem | undefined) => View.Input<Msg, R>)
  readonly renderIcon?: (item: CommandMenuItem) => View.Content<Msg, R>
  readonly renderItemLabel?: (item: CommandMenuItem) => View.Content<Msg, R>
}

/** Controlled query; Picked is an action request, never a retained selection. */
export function CommandMenu<Msg, R = never>(h: Html.H<Msg>, options: CommandMenuOptions<Msg, R>) {
  const size = sizeMap[options.size ?? 'default']
  const tabs = options.tabs
  const rows = commandMenuRows(
    options.props.items,
    options.props.query,
    options.props.suggestions,
    options.props.suggestionsLabel,
    options.filter,
  )
  return NativeCombobox(h, {
    ...options,
    props: {
      id: `${options.props.id}-input`,
      items: options.props.items,
      filteredItems: rows,
      inputValue: options.props.query,
      open: false,
      inline: true,
      autoHighlight: true,
      loopFocus: true,
      highlightItemOnHover: true,
    },
    view: (parts) =>
      h.div
        .id(options.props.id)
        .attr('data-fluid-command-menu', '')
        .class(
          cn(
            'relative flex w-full max-h-[inherit] min-h-0 flex-col overflow-hidden',
            options.className,
          ),
        )
        .children(
          parts
            .inputGroup(h.div)
            .attr('data-command-input-group', '')
            .class(
              cn(
                'group/command-input flex shrink-0 items-center',
                size.variant === 'compact' ? 'h-10 gap-2 px-3' : 'h-12 gap-2.5 px-4',
              ),
            )
            .children(
              h.svg
                .attrs({
                  width: String(size.icon),
                  height: String(size.icon),
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': '1.5',
                  'aria-hidden': 'true',
                })
                .class('shrink-0 text-muted-foreground')
                .children(
                  h.circle.attrs({ cx: '10.5', cy: '10.5', r: '6.5' }),
                  h.path.attr('d', 'm16 16 4 4'),
                ),
              parts
                .input(h.input)
                .attrs({
                  'aria-label': options.ariaLabel,
                  placeholder: options.placeholder ?? 'Type a command or search…',
                  autocomplete: 'off',
                  autocorrect: 'off',
                  spellcheck: 'false',
                })
                .on(
                  'keydown',
                  ({ key, composing, shift, alt, meta, ctrl }) => {
                    if (
                      !tabs ||
                      tabs.items.length === 0 ||
                      composing ||
                      shift ||
                      alt ||
                      meta ||
                      ctrl ||
                      (key !== 'ArrowLeft' && key !== 'ArrowRight')
                    )
                      return undefined
                    const active = Math.max(
                      0,
                      tabs.items.findIndex((item) => item.value === tabs.value),
                    )
                    const step = key === 'ArrowRight' ? 1 : -1
                    const next = tabs.items.at((active + step) % tabs.items.length)
                    return next === undefined ? undefined : tabs.onSelected(next.value)
                  },
                  { preventDefault: true },
                )
                .class(
                  cn(
                    'min-w-0 flex-1 rounded-none bg-transparent text-foreground placeholder:text-muted-foreground outline-none font-[inherit]',
                    size.variant === 'compact'
                      ? 'text-[length:var(--fs-subtitle-compact,13px)] leading-5'
                      : 'text-[length:var(--fs-subtitle,14px)] leading-6',
                  ),
                ),
            ),
          tabs === undefined
            ? options.header
            : h.div
                .attr('data-slot', 'command-menu-tabs')
                .class('flex shrink-0 flex-wrap items-center gap-2 px-2.5 pb-2')
                .children(
                  h.div
                    .class('flex min-w-0 flex-1 items-center')
                    .on('mousedown', () => undefined, { preventDefault: 'always' })
                    .children(
                      Tabs(h, {
                        key: options.props.id + '-tabs',
                        ariaLabel: 'Filter results',
                        size: 'compact',
                        value: tabs.value,
                        activateOnFocus: true,
                        shape: options.shape ?? 'rounded',
                        items: tabs.items,
                        onSelected: tabs.onSelected,
                      }),
                    ),
                  options.header,
                ),
          h.div
            .attr('data-command-scroll', '')
            .class('min-h-0 flex-1 overflow-y-auto border-t border-border/60')
            .children(
              parts
                .list(h.div)
                .attr('aria-label', options.ariaLabel)
                .class('relative flex flex-col gap-1 p-1 outline-none')
                .children(
                  parts
                    .empty(h.div)
                    .attr('data-fluid-empty-results', '')
                    .class(
                      'text-center text-muted-foreground [&:not(:empty)]:px-3 [&:not(:empty)]:py-6',
                    )
                    .children(options.emptyText ?? 'No results found.'),
                  parts.groups.map((group) =>
                    parts
                      .group({ element: h.div, group: group.key ?? '' })
                      .class('flex flex-col')
                      .children(
                        group.key !== undefined &&
                          parts
                            .groupLabel({ element: h.div, group: group.key ?? '' })
                            .class(
                              cn(
                                'flex shrink-0 items-center text-muted-foreground',
                                size.variant === 'compact' ? 'h-6 px-1.5' : 'h-7 px-2',
                                size.type.caption,
                              ),
                            )
                            .children(group.key),
                        group.items.map((item) => {
                          const source = rows.find((row) => row.value === item.value)
                          if (source === undefined) return undefined
                          return parts
                            .item({ element: h.div, value: item.value })
                            .attr('data-command-value', item.value)
                            .class(
                              cn(
                                'relative flex shrink-0 cursor-pointer select-none items-center outline-none text-muted-foreground data-highlighted:bg-hover data-highlighted:text-foreground data-disabled:opacity-50 data-disabled:pointer-events-none',
                                size.control,
                                size.itemPx,
                                size.gap,
                                size.text,
                                popupShape(options.shape ?? 'rounded').item,
                                options.reducedMotion === 'always'
                                  ? ''
                                  : 'transition-colors duration-80 motion-reduce:transition-none',
                              ),
                            )
                            .children(
                              options.renderIcon?.(source),
                              options.renderItemLabel?.(source) ??
                                h.span
                                  .class('flex min-w-0 flex-1 items-baseline gap-2')
                                  .children(
                                    h.span
                                      .class(
                                        'truncate [text-box:trim-both_cap_alphabetic] py-1 -my-1',
                                      )
                                      .children(source.label),
                                    source.description &&
                                      h.span
                                        .class(
                                          'min-w-0 truncate [text-box:trim-both_cap_alphabetic] py-1 -my-1 text-muted-foreground',
                                        )
                                        .children(source.description),
                                  ),
                              source.shortcut &&
                                CommandMenuShortcut(h, {
                                  keys: source.shortcut,
                                  mac: options.mac ?? false,
                                }),
                            )
                        }),
                      ),
                  ),
                ),
            ),
          typeof options.footer === 'function'
            ? options.footer(
                rows.find((item) => item.value === parts.highlighted) ??
                  rows.find((item) => !item.disabled),
              )
            : options.footer,
        ),
  })
}

export function CommandMenuFilters<Msg, R = never>(
  h: Html.H<Msg>,
  options: { readonly children: View.Children<Msg, R>; readonly inTabs?: boolean },
) {
  return h.div
    .attr('data-slot', 'command-menu-filters')
    .class(
      cn(
        'flex shrink-0 flex-wrap items-center gap-1 [&_[role=combobox]]:w-auto [&_[role=combobox]]:min-w-0',
        !options.inTabs && 'px-2.5 pb-2',
      ),
    )
    .children(options.children)
}
