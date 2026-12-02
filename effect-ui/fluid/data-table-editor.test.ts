import { expect, test } from 'bun:test'
import { HtmlServer } from 'effect/ui/html'
import { Play, TestHost } from 'effect/ui/testing'
import { Effect, Layer } from 'effect'
import { TestClock } from 'effect/testing'
import * as Editor from './data-table-editor.js'

const testEnvironment = TestHost.layer().pipe(Layer.provideMerge(TestClock.layer()))

const props = {
  id: 'editor',
  label: 'Date',
  value: null,
  editor: { type: 'date' },
  size: 'default',
  shape: 'rounded',
  reducedMotion: 'always',
} as const

test('date editor retains its injected UTC snapshot while a new editor observes midnight', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      yield* TestClock.setTime(Date.UTC(2026, 11, 31, 23, 59, 59))
      const before = yield* Play.make(Editor.DataTableCellEditor, props)
      expect(before.root.model()?.today).toBe('2026-12-31')
      expect(before.root.model()?.month).toBe('2026-12-31')
      yield* TestClock.adjust('1 second')
      before.root.setProps({ ...props, label: 'Date after midnight' })
      yield* TestHost.settle
      expect(before.root.model()?.today).toBe('2026-12-31')
      expect(before.root.model()?.month).toBe('2026-12-31')
      const after = yield* Play.make(Editor.DataTableCellEditor, { ...props, value: '2027-02-11' })
      expect(after.root.model()?.today).toBe('2027-01-01')
      expect(after.root.model()?.month).toBe('2027-02-11')
    }).pipe(Effect.scoped, Effect.provide(testEnvironment)),
  ))

test('date SSR waits for its owned snapshot, other editors keep immediate admission', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const date = yield* HtmlServer.renderToHtml(Editor.DataTableCellEditor, props)
      expect(date.html).toContain('aria-busy="true"')
      expect(date.html).not.toContain('role="dialog"')
      expect(date.html).not.toContain('role="grid"')
      const text = yield* HtmlServer.renderToHtml(Editor.DataTableCellEditor, {
        ...props,
        value: 'retained',
        editor: { type: 'text' },
      })
      expect(text.html).toContain('value="retained"')
      expect(text.html).not.toContain('aria-busy')
    }),
  ))

test('a retained text editor can become a date editor without waiting for another clock read', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      yield* TestClock.setTime(Date.UTC(2026, 11, 31, 23, 59, 59))
      const play = yield* Play.make(Editor.DataTableCellEditor, {
        ...props,
        value: '2027-02-11',
        editor: { type: 'text' },
      })
      yield* TestClock.adjust('1 second')
      play.root.setProps({ ...props, value: '2027-02-11', editor: { type: 'date' } })
      yield* TestHost.settle
      expect(play.root.model()?.today).toBe('2026-12-31')
      expect(play.root.model()?.month).toBe('2027-02-11')
    }).pipe(Effect.scoped, Effect.provide(testEnvironment)),
  ))
