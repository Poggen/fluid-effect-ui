export const resourceElement: (resource: SvgResource) => SVGElement = function resourceElement(
  resource: SvgResource,
) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', resource.tag)

  for (const [name, value] of Object.entries(resource.attributes)) {
    if (name === 'xlink:href') {
      element.setAttributeNS('http://www.w3.org/1999/xlink', name, String(value))
    } else {
      element.setAttribute(name, String(value))
    }
  }

  for (const child of resource.children ?? []) {
    element.append(
      typeof child === 'string' ? document.createTextNode(child) : resourceElement(child),
    )
  }

  return element
}

export const scopePatterns: <Tag extends string>(
  resources: ReadonlyArray<SvgResource<Tag>>,
  prefix: string,
) => ReadonlyArray<SvgResource<Tag>> = function <Tag extends string>(
  resources: ReadonlyArray<SvgResource<Tag>>,
  prefix: string,
) {
  return resources.map((resource) => {
    const a = resource.attributes

    return {
      ...resource,
      attributes: {
        ...a,
        ...(typeof a.id === 'string' && a.id.length > 0 ? { id: scopedId(prefix, a.id) } : {}),
        ...(typeof a.href === 'string' && a.href.startsWith('#')
          ? { href: `#${scopedId(prefix, a.href.slice(1))}` }
          : {}),
        ...(typeof a['xlink:href'] === 'string' && a['xlink:href'].startsWith('#')
          ? { 'xlink:href': `#${scopedId(prefix, a['xlink:href'].slice(1))}` }
          : {}),
      },
      children: (resource.children ?? []).map((child) =>
        typeof child === 'string' ? child : (scopePatterns([child], prefix)[0] ?? child),
      ),
    }
  })
}

export interface SvgResource<Tag extends string = string> {
  readonly tag: Tag
  readonly attributes: Readonly<Record<string, string | number>>
  readonly children?: ReadonlyArray<SvgResource<Tag> | string>
}

const scopedId: (prefix: string, id: string) => string = (prefix: string, id: string) =>
  id.startsWith(prefix) ? id : `${prefix}${id}`
