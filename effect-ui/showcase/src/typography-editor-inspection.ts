/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
type WindowView = Window & typeof globalThis
type Box = { left: number; top: number; width: number; height: number }
type Kind = 'Margin top' | 'Padding top' | 'Padding bottom' | 'Gap'
type Space = Box & { kind: Kind; value: number; owner: string; rule: string | undefined }
const props: Record<Kind, string> = {
  'Margin top': 'margin-top',
  'Padding top': 'padding-top',
  'Padding bottom': 'padding-bottom',
  Gap: 'gap',
}
const pixels = (raw: string) => Number.parseFloat(raw) || 0
const format = (value: number) => String(Math.round(value * 10) / 10)

const boxIn = (element: Element, root: DOMRectReadOnly): Box => {
  const box = element.getBoundingClientRect()
  return {
    left: box.left - root.left,
    top: box.top - root.top,
    width: box.width,
    height: box.height,
  }
}

export function typesetStylesheetRules(view: WindowView, document: Document) {
  const typeset: CSSStyleRule[] = []
  const visit = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof view.CSSStyleRule && rule.selectorText.startsWith(':where(.typeset'))
        typeset.push(rule)
      else if (rule instanceof view.CSSMediaRule && !view.matchMedia(rule.conditionText).matches)
        continue
      else if (rule instanceof view.CSSGroupingRule) visit(rule.cssRules)
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      visit(sheet.cssRules)
    } catch (error) {
      if (!(error instanceof view.DOMException) || error.name !== 'SecurityError') throw error
    }
  }
  return typeset.reverse()
}

function matchingTerm(selector: string, element: Element) {
  const inside = selector.slice(':where('.length)
  let depth = 0
  let start = 0
  for (let offset = 0; offset < inside.length; offset++) {
    const char = inside[offset]
    if ((char === ')' || char === ',') && depth === 0) {
      const term = inside.slice(start, offset).trim()
      if (element.matches(term)) return term
      if (char === ')') break
      start = offset + 1
    }
    if (char === '(' || char === '[') depth++
    if (char === ')' || char === ']') depth--
  }
  return selector
}

export function measureTypesetBlock(
  view: WindowView,
  host: HTMLElement,
  element: HTMLElement,
  rules: readonly CSSStyleRule[],
) {
  const base = host.getBoundingClientRect()
  const box = boxIn(element, base)
  const style = view.getComputedStyle(element)
  const line = pixels(style.lineHeight)
  const size = pixels(style.fontSize)
  const top = pixels(style.paddingTop)
  const left = pixels(style.paddingLeft)
  const bottom = pixels(style.paddingBottom)
  const right = pixels(style.paddingRight)
  const editor = host.querySelector('.tiptap')
  const bands: Space[] = []
  const add = (owner: HTMLElement, kind: Kind, value: number, band: Box) => {
    if (value < 0.5) return
    const property = props[kind]
    const rule = rules.find(
      (rule) =>
        (rule.style.getPropertyValue(property) || (kind === 'Gap' && rule.style.columnGap)) &&
        !rule.selectorText.includes('::') &&
        owner.matches(rule.selectorText),
    )
    bands.push({
      ...band,
      kind,
      value,
      owner: owner.localName,
      rule: rule && matchingTerm(rule.selectorText, owner),
    })
  }
  const row = (node: HTMLElement) => {
    const computed = view.getComputedStyle(node)
    return computed.display.includes('flex') && !computed.flexDirection.startsWith('column')
  }
  const padding = (node: HTMLElement, side: 'top' | 'bottom') => {
    const cs = view.getComputedStyle(node)
    const bounds = boxIn(node, base)
    const above = side === 'top'
    const value = pixels(above ? cs.paddingTop : cs.paddingBottom)
    const border = pixels(above ? cs.borderTopWidth : cs.borderBottomWidth)
    add(node, above ? 'Padding top' : 'Padding bottom', value, {
      ...bounds,
      top: bounds.top + (above ? border : bounds.height - border - value),
      height: value,
    })
  }
  padding(element, 'top')
  for (let node = element; node !== editor;) {
    const margin = pixels(view.getComputedStyle(node).marginTop)
    const bounds = boxIn(node, base)
    add(node, 'Margin top', margin, { ...bounds, top: bounds.top - margin, height: margin })
    const parent = node.parentElement
    if (!parent || parent === editor || (node.previousElementSibling && !row(parent))) break
    padding(parent, 'top')
    if (view.getComputedStyle(parent).display === 'table-cell') break
    node = parent
  }
  padding(element, 'bottom')
  for (let node = element; node !== editor;) {
    const parent = node.parentElement
    if (!parent || parent === editor || (node.nextElementSibling && !row(parent))) break
    padding(parent, 'bottom')
    if (view.getComputedStyle(parent).display === 'table-cell') break
    node = parent
  }
  for (let node = element.parentElement; node && node !== editor; node = node.parentElement) {
    const cs = view.getComputedStyle(node)
    if (!/flex|grid/u.test(cs.display)) continue
    const gap = Math.max(pixels(cs.columnGap), pixels(cs.rowGap))
    const [first, next] = node.children
    if (!first || !next || !gap) continue
    const a = boxIn(first, base)
    const b = boxIn(next, base)
    const bounds = boxIn(node, base)
    const horizontal = b.left >= a.left + a.width - 0.5
    add(
      node,
      'Gap',
      gap,
      horizontal
        ? { ...bounds, left: a.left + a.width, width: Math.max(1, b.left - a.left - a.width) }
        : { ...bounds, top: a.top + a.height, height: Math.max(1, b.top - a.top - a.height) },
    )
    break
  }
  return {
    line,
    size,
    bands,
    content: {
      left: box.left + left,
      top: box.top + top,
      width: box.width - left - right,
      height: box.height - top - bottom,
    },
  }
}

export function paintTypesetInspection(
  measure: ReturnType<typeof measureTypesetBlock>,
  band: HTMLElement,
  spacing: HTMLElement,
  readout: HTMLElement,
) {
  const { line, size, bands, content } = measure
  const document = band.ownerDocument
  const bounds = ({ left, top, width, height }: Box) =>
    `left:${left}px;top:${top}px;width:${width}px;height:${height}px`
  band.hidden = line === 0
  band.style.cssText = `${bounds(content)};background-image:repeating-linear-gradient(to bottom,color-mix(in oklab,var(--fluid-accent) 16%,transparent) 0 ${line}px,transparent ${line}px ${line * 2}px)`
  spacing.hidden = bands.length === 0
  spacing.replaceChildren(
    ...bands.map((item) => {
      const mark = document.createElement('span')
      mark.className =
        'pointer-events-none absolute grid place-content-center font-mono text-[9px] leading-none text-foreground outline-1 -outline-offset-1 outline-dashed'
      mark.classList.add(
        ...(item.kind === 'Margin top'
          ? ['bg-orange-300/30', 'outline-orange-500/90']
          : ['bg-emerald-300/35', 'outline-emerald-500/90']),
      )
      mark.style.cssText = bounds(item)
      mark.textContent = format(item.value)
      return mark
    }),
  )
  readout.hidden = false
  readout.textContent = [
    `Font size ${format(size)}px`,
    `Line height ${format(line)}px`,
    ...bands.map(
      ({ kind, value, owner, rule }) =>
        `${kind} ${format(value)}px · ${owner}${rule ? ` · ${rule}` : ''}`,
    ),
  ].join('\n')
  readout.style.top = `${Math.max(0, content.top - readout.offsetHeight - 8)}px`
}
