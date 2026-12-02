import type { Context, ESTree, Scope, Variable } from '@oxlint/plugins'

const variableAt = (name: string, scope: Scope | null): Variable | undefined =>
  scope === null ? undefined : (scope.set.get(name) ?? variableAt(name, scope.upper))

export const staticName = (node: ESTree.Node): string | undefined => {
  if (node.type === 'Identifier') {
    return node.name
  }

  if (node.type === 'Literal') {
    return typeof node.value === 'string' ? node.value : undefined
  }

  return undefined
}

const bindingOrigin = (
  node: Extract<ESTree.Node, { type: 'Identifier' }>,
  seen: Set<ESTree.Node>,
  context: Context,
  origin: (node: ESTree.Node, seen: Set<ESTree.Node>) => string | undefined,
): string | undefined => {
  const variable = variableAt(node.name, context.sourceCode.getScope(node))
  const definition = variable?.defs[0]

  if (definition === undefined) {
    return `global.${node.name}`
  }

  if (definition.type === 'ImportBinding' && definition.node.parent?.type === 'ImportDeclaration') {
    const source = staticName(definition.node.parent.source)

    const imported =
      definition.node.type === 'ImportSpecifier' ? staticName(definition.node.imported) : undefined

    return source === undefined
      ? undefined
      : `${source}${imported === undefined ? '' : `.${imported}`}`
  }

  const annotation = definition.name.typeAnnotation?.typeAnnotation
  if (annotation?.type === 'TSTypeReference') {
    const value = origin(annotation.typeName, seen)
    if (
      value !== undefined &&
      /^effect(?:[/.]ManagedRuntime)(?:[/.]ManagedRuntime)?$/u.test(value)
    ) {
      return 'effect/ManagedRuntime'
    }
  }

  if (
    definition.type !== 'Variable' ||
    definition.node.type !== 'VariableDeclarator' ||
    definition.node.init === null ||
    variable?.references.some((reference) => reference.isWrite() && !reference.init) === true
  ) {
    return undefined
  }

  const value = origin(definition.node.init, seen)

  if (definition.node.id.type === 'Identifier') {
    return value
  }

  if (definition.node.id.type === 'ObjectPattern') {
    const property = definition.node.id.properties.find(
      (item) =>
        item.type === 'Property' &&
        item.value.type === 'Identifier' &&
        item.value.name === node.name,
    )

    const key = property?.type === 'Property' ? staticName(property.key) : undefined

    return value === undefined || key === undefined ? undefined : `${value}.${key}`
  }

  return undefined
}

export const nativeUiProvenance = (context: Context) => {
  const origin = (node: ESTree.Node, seen = new Set<ESTree.Node>()): string | undefined => {
    if (seen.has(node)) {
      return undefined
    }

    seen.add(node)

    if (
      node.type === 'TSAsExpression' ||
      node.type === 'TSSatisfiesExpression' ||
      node.type === 'ParenthesizedExpression' ||
      node.type === 'ChainExpression'
    ) {
      return origin(node.expression, seen)
    }

    if (node.type === 'TSQualifiedName') {
      const owner = origin(node.left, seen)
      return owner === undefined ? undefined : `${owner}.${node.right.name}`
    }

    if (node.type === 'MemberExpression') {
      const owner = origin(node.object, seen)
      const name = staticName(node.property)

      if (name === 'bind' || name === 'call' || name === 'apply') {
        return owner
      }

      return owner === undefined || name === undefined ? undefined : `${owner}.${name}`
    }

    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'MemberExpression' &&
      staticName(node.callee.property) === 'bind'
    ) {
      return origin(node.callee.object, seen)
    }

    if (node.type !== 'Identifier') {
      return undefined
    }

    return bindingOrigin(node, seen, context, origin)
  }

  return origin
}
