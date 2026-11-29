import ts from 'typescript-api'

interface Fallback {
  readonly roots: readonly ts.Symbol[]
  readonly receiver: ts.Type
  readonly text: string
}

interface Forwarding {
  readonly from: ts.Type
  readonly to: ts.Type
  readonly overrides: ReadonlySet<string>
}

export function defaultValues(checker: ts.TypeChecker) {
  const cache = new Map<
    ts.SourceFile,
    { readonly fallbacks: readonly Fallback[]; readonly forwarding: readonly Forwarding[] }
  >()

  const related = (left: ts.Type, right: ts.Type) =>
    checker.isTypeAssignableTo(left, right) || checker.isTypeAssignableTo(right, left)

  function valueText(expression: ts.Expression) {
    if (ts.isIdentifier(expression)) {
      const binding = checker.getSymbolAtLocation(expression)
      const target =
        binding?.flags && binding.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(binding)
          : binding
      const declaration = target?.valueDeclaration
      if (
        declaration &&
        ts.isVariableDeclaration(declaration) &&
        ts.isVariableDeclarationList(declaration.parent) &&
        declaration.parent.flags & ts.NodeFlags.Const &&
        declaration.initializer
      ) {
        const value = declaration.initializer
        if (
          ts.isStringLiteral(value) ||
          ts.isNumericLiteral(value) ||
          ts.isObjectLiteralExpression(value)
        )
          return value.getText().replace(/\s+/gu, ' ')
      }
    }
    return expression.getText().replace(/\s+/gu, ' ')
  }

  function scan(file: ts.SourceFile) {
    const cached = cache.get(file)
    if (cached) return cached
    const fallbacks: Fallback[] = []
    const forwarding: Forwarding[] = []
    const add = (receiver: ts.Type, key: string, text: string) => {
      const symbol = receiver.getProperty(key)
      if (symbol && text.length <= 170 && text !== 'undefined')
        fallbacks.push({ receiver, roots: checker.getRootSymbols(symbol), text })
    }
    const visit = (node: ts.Node): void => {
      if (
        ts.isBinaryExpression(node) &&
        ts.isPropertyAccessExpression(node.left) &&
        !node.left.questionDotToken
      ) {
        const { text: property } = node.left.name
        const receiver = checker.getTypeAtLocation(node.left.expression)
        if (node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken)
          add(receiver, property, valueText(node.right))
        const parent = node.parent
        if (
          (ts.isVariableDeclaration(parent) || ts.isPropertyAssignment(parent)) &&
          ts.isIdentifier(parent.name) &&
          parent.name.text === property
        ) {
          const equal = node.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken
          const unequal = node.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken
          if (
            (equal && node.right.kind === ts.SyntaxKind.TrueKeyword) ||
            (unequal && node.right.kind === ts.SyntaxKind.FalseKeyword)
          )
            add(receiver, property, String(unequal))
        }
      }
      if (
        (ts.isParameter(node) || ts.isVariableDeclaration(node)) &&
        ts.isObjectBindingPattern(node.name)
      ) {
        const receiver = node.type
          ? checker.getTypeFromTypeNode(node.type)
          : node.initializer && checker.getTypeAtLocation(node.initializer)
        if (receiver)
          for (const element of node.name.elements) {
            const property = element.propertyName ?? element.name
            if (element.initializer && (ts.isIdentifier(property) || ts.isStringLiteral(property)))
              add(receiver, property.text, valueText(element.initializer))
          }
      }
      if (ts.isSatisfiesExpression(node) && ts.isObjectLiteralExpression(node.expression)) {
        const [first, ...rest] = node.expression.properties
        if (first && ts.isSpreadAssignment(first) && rest.every(ts.isPropertyAssignment)) {
          const overrides = new Set<string>()
          for (const { name } of rest) {
            if (!ts.isIdentifier(name) && !ts.isStringLiteral(name)) return
            overrides.add(name.text)
          }
          forwarding.push({
            from: checker.getTypeAtLocation(first.expression),
            to: checker.getTypeFromTypeNode(node.type),
            overrides,
          })
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(file)
    const result = { fallbacks, forwarding }
    cache.set(file, result)
    return result
  }

  return (property: ts.Symbol, owner: ts.Type, files: readonly ts.SourceFile[]): string => {
    if (!(property.flags & ts.SymbolFlags.Optional)) return 'Required'
    const roots = checker.getRootSymbols(property)
    const scanned = files.map(scan)
    const owners = [{ type: owner, roots }]
    for (const { forwarding } of scanned)
      for (const { from, to, overrides } of forwarding) {
        if (overrides.has(property.name) || !related(from, owner)) continue
        const input = from.getProperty(property.name)
        const output = to.getProperty(property.name)
        if (input && output && checker.getRootSymbols(input).some((root) => roots.includes(root)))
          owners.push({ type: to, roots: checker.getRootSymbols(output) })
      }

    const contracts = owners.flatMap((owner) => owner.roots)
    for (const root of contracts) {
      const tag = root
        .getJsDocTags(checker)
        .find(({ name }) => name === 'default' || name === 'defaultValue')
      if (tag?.text) return ts.displayPartsToString(tag.text)
    }
    if (
      property.name === 'key' &&
      roots.some((root) =>
        ts
          .displayPartsToString(root.getDocumentationComment(checker))
          .includes('empty string by default'),
      )
    )
      return "''"

    const candidates = new Set<string>()
    for (const { fallbacks } of scanned)
      for (const fallback of fallbacks) {
        if (
          owners.some(
            (owner) =>
              fallback.roots.some((root) => owner.roots.includes(root)) &&
              related(owner.type, fallback.receiver),
          )
        )
          candidates.add(fallback.text)
      }
    return [...candidates].sort().join('\n') || '—'
  }
}
