import { createRovingFocus, definePrimitive } from '@ui-sdk/core'

const Navigation = definePrimitive({
  name: 'fluid-table-navigation',
  options: {},
  state: (): { focused: string | null } => ({ focused: null }),
  api: (context) => ({ roving: createRovingFocus(context, { slot: 'item', key: 'focused' }) }),
  slots: () => ({}),
})

const controlIn = (row: HTMLElement, column: number) =>
  row
    .querySelectorAll('td')
    [column]?.querySelector<HTMLElement>(
      'button,a[href],input,[role=checkbox],[tabindex]:not([tabindex="-1"])',
    )

/** Each column retains its own focusable controls; body rows form a separate group. */
export function dataTableNavigation(root: HTMLElement, view: Window & typeof globalThis) {
  const groups = new Map<
    number,
    {
      readonly instance: ReturnType<typeof Navigation>
      readonly bindings: Map<HTMLElement, { readonly key: string; readonly release: () => void }>
    }
  >()
  const removed = new view.MutationObserver(() => {
    for (const group of groups.values())
      for (const [element, bound] of group.bindings) {
        if (!root.contains(element)) {
          bound.release()
          group.bindings.delete(element)
        }
      }
  })
  removed.observe(root, { childList: true, subtree: true })
  return {
    keydown(event: KeyboardEvent, current: HTMLElement, target: Element, pointed: boolean) {
      const column = current === target || pointed ? -1 : target.closest('td')?.cellIndex
      if (column === undefined) return
      let group = groups.get(column)
      if (!group) {
        group = {
          instance: Navigation({ id: root.id + '-navigation-' + column }),
          bindings: new Map(),
        }
        groups.set(column, group)
      }
      const items = [...root.querySelectorAll<HTMLElement>('tr[data-grid-row]')].flatMap((row) => {
        const key = row.dataset.gridRow
        const element = column === -1 ? row : controlIn(row, column)
        return key && element ? [{ key, element }] : []
      })
      const wanted = new Map(items.map((item) => [item.element, item.key]))
      for (const [element, bound] of group.bindings) {
        if (wanted.get(element) !== bound.key) {
          bound.release()
          group.bindings.delete(element)
        }
      }
      for (const { element, key } of items) {
        if (!group.bindings.has(element))
          group.bindings.set(element, {
            key,
            release: group.instance.api.roving.bind(element, { key, props: {} }),
          })
      }
      const element = column === -1 ? current : controlIn(current, column)
      return element ? group.instance.api.roving.keydown(event, element) : undefined
    },
    release() {
      removed.disconnect()
      for (const group of groups.values()) {
        for (const bound of group.bindings.values()) bound.release()
        group.instance.destroy()
      }
      groups.clear()
    },
  }
}
