import { expect, test } from 'bun:test'
import { Scene, Locator } from '@effect/ui/testing'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Effect, Option, Schema } from 'effect'
import {
  InitializeTextareaDefault,
  InputMessage,
  InputMessageWithActions,
} from './input-message.js'
import { InputMessageFiles } from './input-message-files.js'

const draft = { id: 'chat', value: '  Hello\nWorld  ' }
const textarea = Locator.tag('textarea')

test('native composer proposes edits without changing the accepted draft and sends trimmed text', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(InputMessage, draft)
        scene.expectMount(InitializeTextareaDefault({ value: draft.value }))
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
        scene.expectMount(InitializeTextareaDefault({ value: draft.value }))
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
          .expectMount(InitializeTextareaDefault({ value: '' }))
          .expect(Locator.tag('button'))
          .toHaveAttribute('aria-label', 'Stop')
          .fire(Locator.tag('button'), 'click', {})
          .emitted({ _tag: 'Stopped' })
          .props({ id: 'chat', value: 'blocked', disabled: true })
          .expectMount(InitializeTextareaDefault({ value: 'blocked' }))
          .fire(textarea, 'input', { value: 'ignored' })
          .fire(textarea, 'keydown', { key: 'Enter', shift: false, composing: false })
          .expectIgnored()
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

test('empty composer accepts suggested prompt with Tab without sending; modifiers and accepted drafts retain normal traversal', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const props = {
          id: 'suggestion-composer',
          value: '',
          placeholderSuggestion: 'Explain the design system',
        }
        const scene = yield* Scene.make(InputMessage, props)
        scene.expectMount(InitializeTextareaDefault({ value: props.value }))
        scene
          .fire(textarea, 'keydown', { key: 'Tab', shift: true, composing: false })
          .expectIgnored()
        scene
          .fire(textarea, 'keydown', { key: 'Tab', shift: false, composing: true })
          .expectIgnored()
        scene
          .fire(textarea, 'keydown', { key: 'Tab', shift: false, composing: false })
          .emitted({ _tag: 'ValueChanged', value: 'Explain the design system' })
        scene
          .props({ ...props, value: 'Accepted' })
          .expectMount(InitializeTextareaDefault({ value: 'Accepted' }))
          .fire(textarea, 'keydown', { key: 'Tab', shift: false, composing: false })
          .expectIgnored()
      }),
    ),
  ))

test('suggestion list keeps textarea focus semantics, fills the highlighted prompt and resets highlight on edits', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(InputMessage, {
          id: 'suggestion-list',
          value: '',
          suggestions: ['First prompt', 'Second prompt'],
        })
        scene.expectMount(InitializeTextareaDefault({ value: '' }))
        scene
          .fire(textarea, 'keydown', { key: 'ArrowDown', shift: false, composing: false })
          .expect(textarea)
          .toHaveAttribute('aria-activedescendant', 'suggestion-list-suggestions-0')
          .fire(textarea, 'keydown', { key: 'ArrowDown', shift: false, composing: false })
          .expect(textarea)
          .toHaveAttribute('aria-activedescendant', 'suggestion-list-suggestions-1')
          .fire(textarea, 'keydown', { key: 'Enter', shift: false, composing: false })
          .emitted({ _tag: 'ValueChanged', value: 'Second prompt' })
          .fire(textarea, 'keydown', { key: 'ArrowDown', shift: false, composing: false })
          .fire(textarea, 'keydown', { key: 'Escape', shift: false, composing: false })
          .fire(textarea, 'keydown', { key: 'ArrowUp', shift: false, composing: false })
          .expectIgnored()
          .fire(textarea, 'input', { value: 'typed' })
          .emitted({ _tag: 'ValueChanged', value: 'typed' })
      }),
    ),
  ))

const SlotMessage = UiSchema.TaggedEnum({ Clicked: {} })
const SlottedComposer = Html.component({
  name: 'SlottedComposerTest',
  model: Schema.Natural,
  message: SlotMessage,
}).make({
  init: () => 0,
  update: { Clicked: ($) => $.set($.model + 1) },
  view: (h, count) =>
    h.div.children(
      InputMessageWithActions(h, {
        key: 'composer',
        props: { id: 'slotted', value: '', supportsFiles: true },
        slots: {
          left: h.button
            .attr('aria-label', 'Parent action')
            .on('click', SlotMessage.Clicked())
            .children('Attach'),
          right: h.span.children('Sonnet 4.6'),
        },
        onEmit: () => undefined,
      }),
      h.output.children(String(count)),
    ),
})

test('composer action slots render in SSR and preserve parent event ownership beside native file picker', () =>
  Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const { html } = yield* HtmlServer.renderToHtml(SlottedComposer, {})
        expect(html).toContain('Parent action')
        expect(html).toContain('Sonnet 4.6')
        expect(html).toContain('Attach files')
        const scene = yield* Scene.make(SlottedComposer, {})
        scene
          .fire(Locator.attr('aria-label', 'Parent action'), 'click', {})
          .expect(Locator.tag('output'))
          .toHaveText('1')
      }),
    ),
  ))
