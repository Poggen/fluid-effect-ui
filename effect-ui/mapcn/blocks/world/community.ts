/* @license Derived from mapcn. MIT. See ../../LICENSE. */
import { Component, Mount } from '@effect/ui'
import { Effect, Schema, Stream } from 'effect'
import type { Html } from '@effect/ui/html'
import type { Member, MemberGroup } from './community-data.js'

export const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part.slice(0, 1))
    .slice(0, 2)
    .join('')

export function MemberAvatar<Msg>(h: Html.H<Msg>, member: Member, large = false) {
  return h.span
    .attr('aria-hidden', 'true')
    .class(
      `flex shrink-0 items-center justify-center rounded-full bg-accent text-xs font-medium text-foreground ${large ? 'size-9 ring-2 ring-background shadow-sm' : 'size-8'} ${member.awake ? '' : 'opacity-65'}`,
    )
    .children(initials(member.name))
}

/** The upstream distance grouping follows the current map zoom, including globe clusters. */
export function groupMembers(items: ReadonlyArray<Member>, zoom: number): MemberGroup[] {
  const spacing = (60 / (512 * 2 ** zoom)) * 360
  const groups: MemberGroup[] = []
  for (const member of items) {
    const group = groups.find(({ lng, lat }) => {
      const dx = (member.lng - lng) * Math.cos((lat * Math.PI) / 180)
      return Math.hypot(dx, member.lat - lat) < spacing
    })
    if (!group) groups.push({ lng: member.lng, lat: member.lat, members: [member] })
    else {
      const count = group.members.push(member)
      group.lng += (member.lng - group.lng) / count
      group.lat += (member.lat - group.lat) / count
    }
  }
  return groups
}

/** Scroll only the owning member list; selection never moves the document or steals focus. */
export const RevealSelectedMember = Mount.make(
  'Mapcn/CommunitySelectedRow',
  { args: Schema.Struct({ selected: Schema.Boolean }) },
  (row: HTMLElement, initial, changes) =>
    Effect.gen(function* () {
      const reveal = (selected: boolean) =>
        Effect.sync(() => {
          if (!selected) return
          const viewport = row.closest('[data-slot="scroll-area-viewport"]')
          const view = row.ownerDocument.defaultView
          if (!view || !(viewport instanceof view.HTMLElement)) return
          const bounds = viewport.getBoundingClientRect()
          const item = row.getBoundingClientRect()
          if (item.top < bounds.top) viewport.scrollTop -= bounds.top - item.top
          else if (item.bottom > bounds.bottom) viewport.scrollTop += item.bottom - bounds.bottom
        })
      yield* reveal(initial.selected)
      yield* Stream.runForEach(changes, (next) => reveal(next.selected))
      return Component.noop
    }),
)
