/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import type { Html } from '@effect/ui/html'
import { pagination } from '@ui-sdk/core/pagination'
import { createParts } from '@ui-sdk/effect/primitive'
import { Button } from './button.js'
import { Select } from './select.js'
import { Message, type DataTableProps } from './data-table-state.js'
import { tableToolIcon } from './data-table-toolbar.js'
import { sizeMap } from './lib/size.js'
import { cn } from './lib/utils.js'

const PageSteps = createParts(pagination, { previous: 'button', next: 'button' })

interface PageInfo {
  readonly count: number
  readonly rowsOnPage: number
  readonly pageCount: number
  readonly pageIndex: number
  readonly pageSize: number
  readonly open: boolean
}

export function dataTablePagination(
  h: Html.H<Message>,
  props: DataTableProps,
  { count, rowsOnPage, pageCount, pageIndex, pageSize, open }: PageInfo,
) {
  const size = sizeMap[props.size ?? 'default']
  const iconToolbar = props.toolbar === 'icons'
  const toolSize = size.variant === 'compact' ? 'icon-compact' : 'icon'
  const pageSizes = props.pageSizes?.length
    ? [...new Set([...props.pageSizes, pageSize])].sort((a, b) => a - b)
    : []
  return h.div
    .class(
      cn(
        'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 tabular-nums text-muted-foreground',
        iconToolbar ? size.text : 'text-caption',
      ),
    )
    .children(
      h.span
        .attr('aria-live', 'polite')
        .class(iconToolbar ? 'pl-2' : '')
        .children(
          props.selectable && (!iconToolbar || (props.selectedIds?.length ?? 0) > 0)
            ? `${props.selectedIds?.length ?? 0} of ${count} rows selected`
            : iconToolbar && pageCount > 1
              ? `${rowsOnPage} / ${count} rows`
              : `${count} rows`,
        ),
      props.pageSize !== undefined &&
        h.div
          .class(
            cn(
              'ml-auto flex flex-wrap items-center gap-x-4 gap-y-2 whitespace-nowrap',
              pageSizes.length > 0 && 'max-sm:ml-0 max-sm:w-full',
            ),
          )
          .children(
            pageSizes.length > 0 &&
              h.span.class('flex items-center gap-1 max-sm:w-full').children(
                'Rows per page',
                Select(h, {
                  key: 'rows-per-page',
                  ariaLabel: 'Rows per page',
                  shape: props.shape ?? 'rounded',
                  size: size.variant,
                  variant: 'borderless',
                  triggerClassName: 'w-auto min-w-0 gap-1 px-2',
                  props: {
                    id: props.id + '-rows-per-page',
                    open: open,
                    value: String(pageSize),
                    disabled: props.disabled === true || props.loading === true,
                    items: pageSizes.map((value) => ({
                      value: String(value),
                      label: String(value),
                    })),
                  },
                  onEmit: {
                    RequestedOpen: () => Message.PageSizeOpen({ open: true }),
                    RequestedClose: () => Message.PageSizeOpen({ open: false }),
                    Settled: () => undefined,
                    Picked: ({ value }) => {
                      if (typeof value !== 'string') return undefined
                      const pageSize = Number(value)
                      return pageSizes.includes(pageSize)
                        ? Message.PageSizePicked({ pageSize })
                        : undefined
                    },
                  },
                }),
              ),
            PageSteps(h, {
              key: 'pagination',
              props: { page: pageIndex + 1, pageCount, disabled: props.disabled === true },
              onEmit: {
                PageChange: ({ args: [page] }) => Message.Paged({ pageIndex: page - 1 }),
              },
              view: (parts) =>
                h.span.class('flex items-center gap-1').children(
                  iconToolbar && h.span.children(`Page ${pageIndex + 1} of ${pageCount}`),
                  parts.previous(
                    Button(h, {
                      variant: 'ghost',
                      buttonSize: iconToolbar ? toolSize : 'compact',
                      ariaLabel: 'Previous page',
                      disabled: parts.stateOf('previous').disabled,
                      children: [iconToolbar ? tableToolIcon(h, 'previous') : 'Previous'],
                    }),
                  ),
                  !iconToolbar && h.span.children(`Page ${pageIndex + 1} of ${pageCount}`),
                  parts.next(
                    Button(h, {
                      variant: 'ghost',
                      buttonSize: iconToolbar ? toolSize : 'compact',
                      ariaLabel: 'Next page',
                      disabled: parts.stateOf('next').disabled,
                      children: [iconToolbar ? tableToolIcon(h, 'next') : 'Next'],
                    }),
                  ),
                ),
            }),
          ),
    )
}
