import { existsSync, statSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript-api'

export const resolveSource = (directory: string, specifier: string) => {
  const file = path.resolve(directory, specifier)
  const candidates = file.endsWith('.js')
    ? [file.slice(0, -3) + '.ts', file.slice(0, -3) + '.tsx', file]
    : [file, `${file}.ts`, `${file}.tsx`, path.join(file, 'index.ts')]
  const found = candidates.find(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
  )
  if (!found) throw new Error(`Unresolved source import: ${directory} -> ${specifier}`)
  return found
}

export const moduleReferences = (file: string, text: string) => {
  const references: { value: string; start: number; end: number }[] = []
  if (file.endsWith('.css')) {
    for (const match of text.matchAll(/@import\s*['"]([^'"]+)['"]/gu)) {
      if (match[1]) references.push({ value: match[1], start: 0, end: 0 })
    }
    return references
  }
  if (!/\.[cm]?tsx?$/u.test(file)) return references
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  const add = (node: ts.StringLiteralLike) =>
    references.push({ value: node.text, start: node.getStart(source) + 1, end: node.end - 1 })
  const visit: (node: ts.Node) => void = (node: ts.Node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteralLike(node.moduleSpecifier)
    )
      add(node.moduleSpecifier)
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const argument = node.arguments[0]
      if (argument && ts.isStringLiteralLike(argument)) add(argument)
    }
    if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteralLike(node.argument.literal)
    )
      add(node.argument.literal)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return references
}
