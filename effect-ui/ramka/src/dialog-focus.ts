/* @license Ramka Effect UI port. MIT. Copyright (c) 2026 Artur Bień. */
type FocusTarget = HTMLElement | SVGElement

const collapsedContent = 'details:not([open]) > :not(summary:first-of-type)'

function tabIndex(element: FocusTarget): number {
  if (element.hasAttribute('tabindex')) return element.tabIndex
  const editingHost =
    'isContentEditable' in element &&
    element.isContentEditable &&
    !element.parentElement?.isContentEditable
  const bareDetails =
    element.localName === 'details' && element.querySelector(':scope > summary') === null
  return editingHost || bareDetails ? 0 : element.tabIndex
}

function namedRadio(element: FocusTarget): element is HTMLInputElement {
  return element instanceof HTMLInputElement && element.type === 'radio' && element.name !== ''
}

export function wrapDialogTab(dialog: HTMLElement, event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey) return

  const document = dialog.ownerDocument
  const modal = dialog.closest('dialog:modal')
  const candidates = Array.from(
    dialog.querySelectorAll<FocusTarget>(
      'button,input:not([type="hidden"]),select,textarea,a[href],summary,details,iframe,[tabindex],[contenteditable]',
    ),
  ).filter(
    (node) =>
      typeof node.focus === 'function' &&
      tabIndex(node) >= 0 &&
      !node.matches(':disabled') &&
      !node.closest('[inert],[hidden]') &&
      !node.closest(collapsedContent) &&
      node.closest('dialog:modal') === modal &&
      node.getClientRects().length > 0 &&
      document.defaultView?.getComputedStyle(node).visibility === 'visible',
  )
  const radios = candidates.filter(namedRadio)
  const stops = candidates
    .filter((node) => {
      if (!namedRadio(node)) return true
      const group = radios.filter((radio) => radio.name === node.name && radio.form === node.form)
      return node === (group.find((radio) => radio.checked) ?? group[0])
    })
    .sort(
      (left, right) =>
        (tabIndex(left) || Number.MAX_SAFE_INTEGER) - (tabIndex(right) || Number.MAX_SAFE_INTEGER),
    )

  const active = document.activeElement
  const index = stops.findIndex((stop) => stop === active)
  const step = event.shiftKey ? -1 : 1
  let next = event.shiftKey ? stops.length - 1 : 0
  if (index >= 0) next = index + step
  else if (active && active !== dialog && dialog.contains(active)) {
    const following = event.shiftKey
      ? Node.DOCUMENT_POSITION_PRECEDING
      : Node.DOCUMENT_POSITION_FOLLOWING
    const adjacent = (stop: FocusTarget) => (active.compareDocumentPosition(stop) & following) !== 0
    const nearby = event.shiftKey ? stops.findLastIndex(adjacent) : stops.findIndex(adjacent)
    if (nearby >= 0) next = nearby
  }

  event.preventDefault()
  for (let tried = 0; tried < stops.length; tried++, next += step) {
    const stop = stops.at(next % stops.length)
    stop?.focus({ preventScroll: true })
    if (document.activeElement === stop) return
  }
  dialog.focus({ preventScroll: true })
}
