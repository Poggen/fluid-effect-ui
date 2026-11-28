export const resourceElement: (resource: SvgResource) => SVGElement = function resourceElement(
  resource: SvgResource,
) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', resource.tag)

  for (const [name, value] of Object.entries(resource.attributes)) {
    element.setAttribute(name, String(value))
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
  return resources.map((resource) => ({
    ...resource,
    attributes: {
      ...resource.attributes,
      ...(typeof resource.attributes.id === 'string'
        ? { id: prefix + resource.attributes.id }
        : {}),
    },
    children: (resource.children ?? []).map((child) =>
      typeof child === 'string' ? child : (scopePatterns([child], prefix)[0] ?? child),
    ),
  }))
}

export interface SvgResource<Tag extends string = string> {
  readonly tag: Tag
  readonly attributes: Readonly<Record<string, string | number>>
  readonly children?: ReadonlyArray<SvgResource<Tag> | string>
}
