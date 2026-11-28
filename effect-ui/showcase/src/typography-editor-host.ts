import { Editor } from '@tiptap/core'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import { Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import {
  measureTypesetBlock,
  paintTypesetInspection,
  typesetStylesheetRules,
} from './typography-editor-inspection'

export function mountTypographyEditor(frame: HTMLDivElement, initialInspection: boolean) {
  const sample = frame.querySelector<HTMLElement>('[data-typeset-sample]')
  const host = frame.querySelector<HTMLElement>('[data-typeset-host]')
  const band = frame.querySelector<HTMLElement>('[data-typeset-band]')
  const spacing = frame.querySelector<HTMLElement>('[data-typeset-spacing]')
  const readout = frame.querySelector<HTMLElement>('[data-typeset-readout]')
  const window = frame.ownerDocument.defaultView
  if (!sample || !host || !band || !spacing || !readout || !window)
    throw new Error('Markdown specimen is missing its editor elements')
  const editor = new Editor({
    element: host,
    content: sample.innerHTML,
    editorProps: {
      attributes: {
        class: 'relative outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Markdown sample',
        'data-keyboard-scope': '',
      },
    },
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({ table: { resizable: false, renderWrapper: true } }),
      Placeholder.configure({
        placeholder: ({ node }) =>
          node.type.name === 'heading'
            ? 'Heading'
            : node.type.name === 'codeBlock'
              ? 'Code'
              : 'Write something',
      }),
    ],
  })
  sample.hidden = true
  let inspect = initialInspection
  let pointer: { x: number; y: number } | undefined
  let animation = 0
  let painted: HTMLElement | undefined
  let rules: CSSStyleRule[] | undefined
  const hide = () => {
    band.hidden = spacing.hidden = readout.hidden = true
    painted = undefined
  }
  const measure = () => {
    animation = 0
    if (!inspect || pointer === undefined) return hide()
    let nearest: { element: HTMLElement; distance: number } | undefined
    for (const element of host.querySelectorAll<HTMLElement>(
      '.tiptap :is(h1,h2,h3,h4,h5,h6,p,pre,figcaption)',
    )) {
      const box = element.getBoundingClientRect()
      const distance = Math.hypot(
        Math.max(box.left - pointer.x, pointer.x - box.right, 0),
        Math.max(box.top - pointer.y, pointer.y - box.bottom, 0),
      )
      if (nearest === undefined || distance < nearest.distance) nearest = { element, distance }
    }
    if (nearest === undefined) return hide()
    if (painted === nearest.element) return
    painted = nearest.element
    rules ??= typesetStylesheetRules(window, frame.ownerDocument)
    paintTypesetInspection(
      measureTypesetBlock(window, host, painted, rules),
      band,
      spacing,
      readout,
    )
  }
  const schedule = () => {
    if (!animation && inspect) animation = window.requestAnimationFrame(measure)
  }
  const hover = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY }
    schedule()
  }
  const leave = () => {
    pointer = undefined
    hide()
  }
  const refresh = () => {
    painted = undefined
    schedule()
  }
  const focusEnd = (event: MouseEvent) => {
    if (event.button === 0 && event.target === frame) {
      event.preventDefault()
      editor.commands.focus('end')
    }
  }
  const observer = new window.ResizeObserver(refresh)
  observer.observe(host)
  editor.on('update', refresh)
  frame.ownerDocument.fonts.addEventListener('loadingdone', refresh)
  frame.addEventListener('pointermove', hover)
  frame.addEventListener('pointerleave', leave)
  frame.addEventListener('mousedown', focusEnd)
  return {
    setInspection(enabled: boolean) {
      inspect = enabled
      if (enabled) schedule()
      else hide()
    },
    destroy() {
      window.cancelAnimationFrame(animation)
      observer.disconnect()
      frame.ownerDocument.fonts.removeEventListener('loadingdone', refresh)
      frame.removeEventListener('pointermove', hover)
      frame.removeEventListener('pointerleave', leave)
      frame.removeEventListener('mousedown', focusEnd)
      editor.destroy()
      sample.hidden = false
      hide()
    },
  }
}
