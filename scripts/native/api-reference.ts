import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import ts from 'typescript-api'
import charts from '../../effect-ui/charts/package.json' with { type: 'json' }
import fluid from '../../effect-ui/fluid/package.json' with { type: 'json' }
import type {
  ApiCatalog,
  ApiRow,
  ApiSurface,
} from '../../effect-ui/showcase/src/api-reference-types'
import { referencePages } from './api-reference-catalog'
import { defaultValues } from './api-reference-defaults'

const repository = resolve(import.meta.dir, '../..')
const libraries = join(repository, 'effect-ui')
const showcase = join(libraries, 'showcase')
const packages = { fluid, charts }
const configFile = join(showcase, 'tsconfig.json')
const config = ts.getParsedCommandLineOfConfigFile(
  configFile,
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(diagnostic) {
      throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
    },
  },
)
if (config === undefined || config.errors.length > 0)
  throw new Error('Cannot read showcase tsconfig')

function moduleFile(family: keyof typeof packages, module: string) {
  const exported = Object.entries(packages[family].exports).find(([name]) => name === './' + module)
  if (!exported) throw new Error('Not a public package subpath: ' + family + '/' + module)
  return resolve(libraries, family, exported[1])
}

const targets = Object.entries(referencePages).flatMap(([family, pages]) =>
  Object.values(pages).flatMap((entries) =>
    entries.map(([module]) => moduleFile(family === 'fluid' ? 'fluid' : 'charts', module)),
  ),
)
const engines = ts.sys.readDirectory(join(libraries, 'charts'), ['.ts'], [], ['*-entry.ts'])
const program = ts.createProgram({
  rootNames: [join(showcase, 'src/routes.ts'), ...new Set([...targets, ...engines])],
  options: config.options,
})
const checker = program.getTypeChecker()

function source(file: string): ts.SourceFile {
  const result = program.getSourceFile(file)
  if (!result) throw new Error('Missing TypeScript source: ' + file)
  return result
}

function validateRoutes() {
  const known = new Set([
    ...Object.keys(referencePages.fluid).map((slug) => '/components/' + slug),
    ...Object.keys(referencePages.charts).map((slug) => '/charts/' + slug),
  ])
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === 'Route' &&
      node.expression.name.text === 'make'
    ) {
      const path = node.arguments[0]
      if (path && ts.isStringLiteral(path) && /^\/(components|charts)\//u.test(path.text))
        if (!known.delete(path.text)) throw new Error('Missing API reference for ' + path.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source(join(showcase, 'src/routes.ts')))
  if (known.size) throw new Error('API references without routes: ' + [...known].join(', '))
}

const resolveCache = ts.createModuleResolutionCache(repository, (file) => file, config.options)
const dependencies = new Map<ts.SourceFile, readonly ts.SourceFile[]>()
function localDependencies(file: ts.SourceFile) {
  const cached = dependencies.get(file)
  if (cached) return cached
  const files: ts.SourceFile[] = []
  for (const node of file.statements) {
    if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) continue
    const specifier = node.moduleSpecifier
    if (!specifier || !ts.isStringLiteral(specifier) || !specifier.text.startsWith('.')) continue
    const resolved = ts.resolveModuleName(
      specifier.text,
      file.fileName,
      program.getCompilerOptions(),
      ts.sys,
      resolveCache,
    ).resolvedModule?.resolvedFileName
    if (!resolved?.startsWith(libraries + '/')) continue
    const engineEntry = resolved.replace(/\.d\.ts$/u, '-entry.ts')
    const imported = program.getSourceFile(engineEntry) ?? program.getSourceFile(resolved)
    if (imported && !imported.isDeclarationFile) files.push(imported)
  }
  dependencies.set(file, files)
  return files
}

function implementationFiles(file: ts.SourceFile) {
  const files = new Set([file])
  for (const current of files)
    for (const imported of localDependencies(current)) files.add(imported)
  return [...files]
}

const defaults = defaultValues(checker)
const typeFlags =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
function componentSurface(path: string, name: string): ApiSurface {
  const module = source(path)
  const moduleSymbol = checker.getSymbolAtLocation(module)
  const exported =
    moduleSymbol && checker.getExportsOfModule(moduleSymbol).find((item) => item.name === name)
  if (!exported) throw new Error('Missing public export: ' + path + '#' + name)
  const symbol =
    exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
  const declaration = symbol.valueDeclaration ?? module
  const files = implementationFiles(declaration.getSourceFile())
  const signatures = checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures()
  const rows = new Map<string, ApiRow>()
  const add = (owner: ts.Type, at: ts.Node, prefix = '') => {
    for (const prop of owner.getProperties()) {
      const fullName = prefix + prop.name
      if (rows.has(fullName)) continue
      const type = checker.getTypeOfSymbolAtLocation(prop, at)
      if (prop.name === 'props' && prefix === '' && type.getProperties().length > 0) {
        add(type, at, 'props.')
        continue
      }
      if (!prefix && ['fallback', 'onFailure'].includes(prop.name)) continue
      if (type.flags & ts.TypeFlags.Never) continue
      const typeText = checker.typeToString(type, at, typeFlags)
      if (typeText === 'undefined') continue
      const description =
        ts.displayPartsToString(prop.getDocumentationComment(checker)) ||
        checker
          .getRootSymbols(prop)
          .map((root) => ts.displayPartsToString(root.getDocumentationComment(checker)))
          .find((text) => text.length > 0) ||
        ''
      rows.set(fullName, [fullName, typeText, defaults(prop, owner, files), description])
    }
  }
  for (const signature of signatures) {
    const options = signature.getParameters()[1]
    if (options) {
      const at = signature.declaration ?? declaration
      add(checker.getTypeOfSymbolAtLocation(options, at), at)
    }
  }
  if (!rows.size) throw new Error('No public options found for ' + name)
  const file = declaration.getSourceFile()
  const line = file.getLineAndCharacterOfPosition(declaration.getStart(file)).line + 1
  return {
    name,
    source: relative(repository, file.fileName) + '#L' + line,
    rows: [...rows.values()],
  }
}

validateRoutes()
const surfaces: Record<string, ApiSurface> = {}
const pages: Record<string, ApiCatalog['pages'][string]> = {}
for (const family of ['fluid', 'charts'] as const) {
  for (const [slug, entries] of Object.entries(referencePages[family])) {
    pages[slug] = entries.map(([module, name, highlight]) => {
      const surface = family + '/' + module + '#' + name
      const api = (surfaces[surface] ??= componentSurface(moduleFile(family, module), name))
      if (highlight && !api.rows.some(([prop]) => prop === highlight))
        throw new Error('Missing highlighted prop ' + highlight + ' on ' + slug)
      return highlight ? { surface, highlight } : { surface }
    })
  }
}
const output = join(showcase, '.verification/api-reference.json')
if (!existsSync(dirname(output))) mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, JSON.stringify({ pages, surfaces } satisfies ApiCatalog))
console.log(
  `Generated API references for ${Object.keys(pages).length} pages from ${Object.keys(surfaces).length} public exports.`,
)
