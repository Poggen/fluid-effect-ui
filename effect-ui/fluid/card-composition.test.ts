import { expect, test } from 'bun:test'
import { UiSchema } from '@effect/ui'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Card, CardButton, CardGroup, CardHeader, CardImage, CardTitle } from './card.js'
import { Field, FieldLabel, FieldDescription, FieldError } from './field.js'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from './table.js'
import { Tooltip } from './tooltip.js'

const Message = UiSchema.TaggedEnum({ Ignored: {} })
const Composition = Html.component({
  name: 'NativeCompositionContract',
  model: Schema.Struct({}),
  message: Message,
}).make({
  init: () => ({}),
  update: { Ignored: ($) => $.model },
  view: (h) =>
    h.div.children(
      CardGroup(h, {
        count: 2,
        columns: 2,
        border: 'outlined',
        selectedIndex: 0,
        orientation: 'inline',
        children: (group) => [
          Card(h, {
            group,
            index: 0,
            selected: true,
            label: 'Select report',
            onPress: Message.Ignored(),
            dismissible: true,
            dismissLabel: 'Dismiss report',
            onDismiss: Message.Ignored(),
            image: (context) =>
              CardImage(h, {
                src: '/report.png',
                alt: 'Report cover',
                orientation: context.orientation ?? 'card',
              }),
            children: (context) => [
              CardHeader(h, {
                ...context,
                children: [CardTitle(h, { ...context, children: ['Report'] })],
              }),
              CardButton(h, { href: '/download', external: true, children: ['Download'] }),
            ],
          }),
          Card(h, {
            group,
            index: 1,
            disabled: true,
            label: 'Unavailable report',
            onPress: Message.Ignored(),
            children: () => ['Unavailable'],
          }),
        ],
      }),
      Field(h, {
        props: { invalid: true, described: true },
        view: (parts) =>
          h.div.children(
            parts.label(FieldLabel(h, { children: ['Name'] })),
            parts.control(h.input).attr('name', 'name'),
            parts.description(FieldDescription(h, { children: ['Public name'] })),
            parts.error(
              FieldError(h, {
                errors: [
                  { message: 'Required' },
                  { message: 'Required' },
                  { message: 'Too short' },
                ],
              }) ?? h.div,
            ),
          ),
      }),
      Table(h, {
        size: 'compact',
        children: [
          h.caption.children('Usage'),
          TableHeader(h, {
            children: [TableRow(h, { children: [TableHead(h, { children: ['Team'] })] })],
          }),
          TableBody(h, {
            children: [
              TableRow(h, {
                index: 0,
                selected: true,
                children: [TableCell(h, { children: ['Core'] })],
              }),
              TableEmpty(h, { columns: 1, title: 'No more teams', rows: 4 }),
            ],
          }),
        ],
      }),
      Tooltip(h, {
        key: 'save-tip',
        props: { open: false, describesTrigger: true },
        onEmit: () => Message.Ignored(),
        label: 'Save',
        description: 'Saves your report',
        trigger: (parts) =>
          parts.trigger(h.button.attr('aria-label', 'Save report')).children('Save'),
      }),
    ),
})
test('native composition SSR preserves independent card actions, table semantics and generated field associations', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Composition, {})
      expect(html).toContain('aria-label="Select report"')
      expect(html).toContain('aria-pressed="true"')
      expect(html).toContain('aria-label="Dismiss report"')
      expect(html).toContain('href="/download"')
      expect(html).toContain('rel="noopener noreferrer"')
      expect(html).not.toContain('aria-label="Unavailable report"')
      expect(html).toContain('aria-disabled="true"')
      expect(html).toContain('alt="Report cover"')
      const controlId = html.match(/<input[^>]* id="([^"]+)"/)?.[1]
      expect(controlId).toBeDefined()
      expect(html).toContain(`for="${controlId}"`)
      expect(html).toContain('aria-invalid="true"')
      expect(html).toContain('aria-describedby=')
      expect(html.match(/<li>Required<\/li>/g)).toHaveLength(1)
      expect(html).toContain('<caption>Usage</caption>')
      expect(html).toContain('scope="col"')
      expect(html).toContain('colspan="1"')
      expect(html).toContain('--table-empty-rows:4')
      expect(html).toContain('popover="manual"')
      expect(html).toContain('aria-label="Save report"')
    }),
  ))
