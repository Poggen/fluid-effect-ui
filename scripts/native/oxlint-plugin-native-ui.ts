import { definePlugin, defineRule } from '@oxlint/plugins'
import type { ESTree, Scope } from '@oxlint/plugins'

import { nativeUiProvenance, staticName } from './native-ui-provenance.ts'
import { nativeSource } from './ui-purity.ts'

const lifecycleNames = new Set([
  'init',
  'update',
  'view',
  'parts',
  'share',
  'onProps',
  'subscriptions',
])

const runtime =
  /^effect(?:[/.](?:Effect|ManagedRuntime))?[/.](?:run(?:Promise|Sync|Fork|Callback)(?:Exit)?(?:With)?|make)$/u

const managed = /^effect(?:[/.]ManagedRuntime)[/.]make$/u

const browser =
  /^global\.(?:(?:globalThis|window|self)\.)?(?:window|document|self|navigator|location|localStorage|sessionStorage|performance|fetch|requestAnimationFrame|cancelAnimationFrame|setTimeout|clearTimeout|setInterval|clearInterval|crypto)(?:\.|$)/u

const owned =
  /^(?:effect(?:[/.](?:Effect|Stream|Layer))?|effect\/ui[/.](?:Command|Query|Subscription|Mount))[/.][A-Za-z]+$/u

const runtimeCapability = (value: string) =>
  runtime.test(value) && (!value.endsWith('.make') || managed.test(value))

const ownership = defineRule({
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')

    if (!nativeSource(filename)) return {}

    const origin = nativeUiProvenance(context)
    const root = filename.endsWith('/effect-ui/showcase/src/client.ts')
    const referenceNodes = new WeakMap<Scope, ReadonlySet<ESTree.Node>>()
    const references = (scope: Scope) => {
      let nodes = referenceNodes.get(scope)
      if (!nodes) {
        nodes = new Set(
          [...scope.references, ...scope.through].map((reference) => reference.identifier),
        )
        referenceNodes.set(scope, nodes)
      }
      return nodes
    }

    const isOwnedCallback = (node: ESTree.Node) => {
      let value = node

      while (value.parent?.type === 'CallExpression' && value.parent.callee === value) {
        value = value.parent
      }

      if (
        value.parent?.type !== 'CallExpression' ||
        !value.parent.arguments.some((argument) => argument === value)
      ) {
        return false
      }

      const { callee } = value.parent

      return owned.test(origin(callee) ?? '')
    }

    const pure = (node: ESTree.Node) => {
      let current = node.parent

      while (current !== null) {
        if (
          (current.type === 'ArrowFunctionExpression' || current.type === 'FunctionExpression') &&
          isOwnedCallback(current)
        ) {
          return false
        }

        if (current.type === 'Property' && lifecycleNames.has(staticName(current.key) ?? '')) {
          const object = current.parent

          if (
            object.type === 'ObjectExpression' &&
            object.properties.some(
              (property) => property.type === 'Property' && staticName(property.key) === 'init',
            ) &&
            object.properties.some(
              (property) => property.type === 'Property' && staticName(property.key) === 'update',
            ) &&
            object.parent?.type === 'CallExpression' &&
            object.parent.callee.type === 'MemberExpression' &&
            staticName(object.parent.callee.property) === 'make'
          ) {
            return true
          }
        }

        current = current.parent
      }

      return false
    }

    const inspect = (
      node: Extract<ESTree.Node, { type: 'Identifier' }> | ESTree.MemberExpression,
    ) => {
      if (
        node.parent?.type === 'MemberExpression' &&
        (node.parent.object === node || (!node.parent.computed && node.parent.property === node))
      ) {
        return
      }

      if (node.type === 'Identifier') {
        const scope = context.sourceCode.getScope(node)

        if (!references(scope).has(node)) {
          return
        }
      }

      const value = origin(node)

      if (value === undefined) {
        return
      }

      if (!root && runtimeCapability(value)) context.report({ messageId: 'runtime', node })
      if (/^effect[/.]DateTime[/.]nowUnsafe$/u.test(value))
        context.report({ messageId: 'clock', node })

      if (
        pure(node) &&
        (browser.test(value) || /^global\.(?:Date(?:\.now)?|Math\.random)$/u.test(value))
      ) {
        if (
          value === 'global.Date' &&
          node.parent?.type === 'NewExpression' &&
          node.parent.arguments.length > 0
        ) {
          return
        }

        context.report({ messageId: 'pure', node })
      }
    }

    return {
      ExportAllDeclaration(node) {
        if (
          node.exportKind !== 'type' &&
          /^effect(?:\/(?:Effect|ManagedRuntime))?$/u.test(staticName(node.source) ?? '')
        )
          context.report({ messageId: 'export', node })
      },
      ExportNamedDeclaration(node) {
        if (node.exportKind === 'type') return
        const source = node.source ? staticName(node.source) : undefined
        const namespace = (value: string) =>
          /^(?:effect[/.](?:Effect|ManagedRuntime)|effect\/(?:Effect|ManagedRuntime))$/u.test(value)
        for (const specifier of node.specifiers) {
          if (specifier.type !== 'ExportSpecifier' || specifier.exportKind === 'type') continue
          const value = source
            ? `${source}.${staticName(specifier.local)}`
            : origin(specifier.local)
          if (value && (runtimeCapability(value) || namespace(value)))
            context.report({ messageId: 'export', node: specifier })
          if (value && /^effect[/.]DateTime[/.]nowUnsafe$/u.test(value))
            context.report({ messageId: 'clock', node: specifier })
        }
        if (node.declaration?.type === 'VariableDeclaration') {
          for (const declaration of node.declaration.declarations) {
            const value = declaration.init ? origin(declaration.init) : undefined
            if (value && (runtimeCapability(value) || namespace(value)))
              context.report({ messageId: 'export', node: declaration })
          }
        }
      },
      Identifier: inspect,
      MemberExpression: inspect,
    }
  },
  meta: {
    messages: {
      export:
        '[runtime-owner] Keep Effect imports at their owner; do not hide runtime capabilities behind re-exports.',
      pure: '[native-lifecycle-io] Native lifecycle callbacks consume facts; put clock, random and browser I/O in an owned Effect, Command, Query, Subscription, Layer or Mount.',
      runtime: '[runtime-owner] Only client.ts starts the browser runtime. Return owned Effects.',
      clock:
        '[native-unsafe-clock] Acquire DateTime.now in an owned Effect and pass its UTC fact to pure lifecycle callbacks.',
    },
    schema: [],
    type: 'problem',
  },
})

export default definePlugin({
  meta: { name: 'native-ui' },
  rules: { ownership },
})
