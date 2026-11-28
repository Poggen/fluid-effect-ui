import { conversation, rowOfImage } from './shared-lightbox-data.js'

const horizontalPadding = 24
const incomingAvatarWidth = 32
const textHeight = 44
const overscan = 4

function rowHeight(index: number, viewportWidth: number) {
  const message = conversation[index]
  if (!message) return 0
  const mine = message.author === 'me'
  const first = message.images[0]
  const headingHeight = !mine && message.startsRun ? 18 : 0
  const mediaWidth = Math.max(
    0,
    viewportWidth - horizontalPadding - (mine ? 0 : incomingAvatarWidth),
  )
  const photoHeight = !first
    ? 0
    : message.images.length === 1
      ? Math.ceil((Math.min(240, mediaWidth) * first.media.height) / first.media.width)
      : message.images.length === 2
        ? 150
        : 240
  return 8 + headingHeight + photoHeight + (message.text ? textHeight : 0)
}

function offsetsFor(width: number) {
  const starts = [0]
  let total = 0
  for (let index = 0; index < conversation.length; index += 1) {
    total += rowHeight(index, width)
    starts.push(total)
  }
  return { width, starts, total }
}

let layout = offsetsFor(574)

export function messageLayout(width: number) {
  if (layout.width !== width) layout = offsetsFor(width)
  return layout
}

function indexAt(offsets: readonly number[], top: number) {
  let lo = 0
  let hi = conversation.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if ((offsets[mid + 1] ?? 0) <= top) lo = mid + 1
    else hi = mid
  }
  return lo
}

export function visibleRows(width: number, height: number, bottomRelativeTop: number) {
  const { starts, total } = messageLayout(width)
  const top = Math.max(0, total - height + bottomRelativeTop)
  const first = Math.max(0, indexAt(starts, top) - overscan)
  const last = Math.min(conversation.length, indexAt(starts, top + height) + 1 + overscan)
  return { first, last, starts, total }
}

export function revealChatTrigger(root: Element, photoId: string) {
  const rowIndex = rowOfImage.get(photoId)
  const viewport = root.querySelector<HTMLElement>('[data-ramka-chat-viewport]')
  if (rowIndex === undefined || !viewport) return false
  const { starts, total } = messageLayout(viewport.clientWidth)
  const start = starts[rowIndex]
  const end = starts[rowIndex + 1]
  if (start === undefined || end === undefined) return false
  const target = (start + end - viewport.clientHeight) / 2
  const maximum = Math.max(0, total - viewport.clientHeight)
  viewport.scrollTop = Math.max(0, Math.min(maximum, target)) - maximum
  return true
}
