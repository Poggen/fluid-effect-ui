import { expect, test } from 'bun:test'
import { Scene, Locator } from '@effect/ui/testing'
import { HtmlServer } from '@effect/ui/html'
import { Effect, Option } from 'effect'
import { InputMessage } from './input-message.js'
import { InputMessageFiles } from './input-message-files.js'

const draft = { id: 'chat', value: '  Hello\nWorld  ' }
const textarea = Locator.tag('textarea')

test('native composer proposes edits without changing the accepted draft and sends trimmed text', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(InputMessage, draft)
        scene
          .fire(textarea, 'input', { value: 'proposed' })
          .emitted({ _tag: 'ValueChanged', value: 'proposed' })
        expect(scene.current.get(textarea).props?.value).toBe(draft.value)
        scene
          .fire(textarea, 'keydown', { key: 'Enter', shift: true, composing: false })
          .expectIgnored()
          .fire(textarea, 'keydown', { key: 'Enter', shift: false, composing: true })
          .expectIgnored()
          .fire(textarea, 'keydown', { key: 'Enter', shift: false, composing: false })
          .emitted({ _tag: 'Sent', text: 'Hello\nWorld', files: [], queuedId: null })
      }),
    ),
  ))

test('streaming queues draft only on request; empty streaming composer exposes stop; disabled blocks actions', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(InputMessage, {
          ...draft,
          status: 'streaming',
          supportsQueue: true,
          supportsStop: true,
        })
        scene
          .fire(Locator.tag('button'), 'click', {})
          .emitted({ _tag: 'QueueRequested', text: 'Hello\nWorld', files: [] })
          .props({
            id: 'chat',
            value: '',
            status: 'streaming',
            supportsQueue: true,
            supportsStop: true,
          })
          .expect(Locator.tag('button'))
          .toHaveAttribute('aria-label', 'Stop')
          .fire(Locator.tag('button'), 'click', {})
          .emitted({ _tag: 'Stopped' })
          .props({ id: 'chat', value: 'blocked', disabled: true })
          .fire(textarea, 'input', { value: 'ignored' })
          .fire(textarea, 'keydown', { key: 'Enter', shift: false, composing: false })
      }),
    ),
  ))

test('SSR preserves accessible composer, attachment removal and queued-message controls', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const file = {
        id: 'file-1',
        name: 'report.pdf',
        type: 'application/pdf',
        size: 4,
        lastModified: 0,
      }
      const { html } = yield* HtmlServer.renderToHtml(InputMessage, {
        ...draft,
        files: [file],
        supportsQueue: true,
        supportsFiles: true,
        queue: [{ id: 'queue-1', text: 'Next request', files: [] }],
        textareaDescribedBy: 'help',
        minRows: 2,
      })
      expect(html).toContain('aria-label="Message"')
      expect(html).toContain('aria-describedby="help"')
      expect(html).toContain('aria-label="Attach files"')
      expect(html).toContain('aria-label="Remove report.pdf"')
      expect(html).toContain('aria-label="Edit queued message: Next request"')
      expect(html).toContain('aria-label="Remove queued message: Next request"')
      expect(html).toContain('Hello\nWorld')
    }),
  ))

test('explicit file scope keeps capability out of metadata and releases it on scope closure', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const retained = yield* Effect.scoped(
        Effect.gen(function* () {
          const owner = yield* InputMessageFiles
          const file = new File(['private'], 'report.pdf', {
            type: 'application/pdf',
            lastModified: 42,
          })
          const metadata = yield* owner.retain([file])
          const first = metadata[0]
          if (!first) throw new Error('Retained file must have an identity')
          expect(Option.getOrNull(yield* owner.file(first.id))).toBe(file)
          expect(first).toEqual({
            id: first.id,
            name: 'report.pdf',
            type: 'application/pdf',
            size: 7,
            lastModified: 42,
          })
          return { owner, id: first.id }
        }).pipe(Effect.provide(InputMessageFiles.layer)),
      )
      expect(Option.isNone(yield* retained.owner.file(retained.id))).toBe(true)
    }),
  ))
