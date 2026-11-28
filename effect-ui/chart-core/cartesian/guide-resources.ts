import type { GuideResources, GuideSvgNode } from '../../charts/guide-resource-view'
export type { GuideResources, GuideSvgNode } from '../../charts/guide-resource-view'
export const guideResourceId = (key: string) =>
  `bklit-${Array.from(key, (character) => (character.codePointAt(0) ?? 0).toString(16)).join('-')}`
export function guidePaintResource(svg: SVGSVGElement) {
  let signature = ''
  const document = svg.ownerDocument
  const root = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  svg.append(root, style)
  const create = (node: GuideSvgNode): SVGElement => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', node.tag)
    for (const [key, value] of Object.entries(node.attributes))
      element.setAttribute(key, String(value))
    for (const child of node.children ?? []) element.append(create(child))
    return element
  }
  return (resources: GuideResources = { nodes: [], css: [] }) => {
    const next = JSON.stringify(resources)
    if (next === signature) return
    signature = next
    root.replaceChildren(...resources.nodes.map(create))
    style.textContent = resources.css.join('')
  }
}
