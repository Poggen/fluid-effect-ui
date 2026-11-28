/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. See ../../fluid/NOTICE. */
import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { fontWeights } from '../../fluid/lib/font-weight'
import { shapeMap } from '../../fluid/lib/shape'
import type { Appearance } from './preferences'

const threads = [
  ['Maya Chen', 'MC', 'Invoice 2041 is missing the VAT line', 'Billing', '9:41', true],
  ['Rafael Ortiz', 'RO', 'Can we move the onboarding call?', 'Sales', '9:12', true],
  ['Lena Park', 'LP', 'Card ending 4242 expires in May', 'Billing', '8:55', false],
  ['Ines Duarte', 'ID', 'Love the new export, one question', 'Support', 'Mon', false],
  ['Tom Becker', 'TB', 'SSO for the second workspace?', 'Sales', 'Mon', false],
] as const

const stats = [
  ['Open', '38'],
  ['First reply', '42m'],
  ['Waiting', '5'],
] as const
const nav = [
  ['inbox', 'Inbox', '38', 'w-12'],
  ['user', 'Assigned to me', '5', 'w-24'],
  ['clock', 'Snoozed', '2', 'w-16'],
  ['check', 'Done', '', 'w-10'],
] as const
const teams = [
  ['Support', 'w-14'],
  ['Billing', 'w-12'],
  ['Sales', 'w-10'],
] as const
const features = [
  ['1 inbox', 'Support, sales, and billing in one list, sorted by who owes a reply.'],
  ['Claim, then type', 'A name on the thread before the draft. Nobody answers twice.'],
  ['Quiet nudges', 'A thread waiting 4 hours pings its owner once. Only its owner.'],
] as const
const landingNumbers = [
  ['40m', 'First reply'],
  ['3×', 'Threads per agent'],
  ['0', 'Double replies'],
] as const
const steps = [
  ['Forward your address', 'Point support@ at Tidepool. Old threads come along.'],
  ['Invite the team', 'Everyone sees the same inbox and who owns what.'],
  ['Set your nudges', 'Pick how long a customer can wait before someone hears.'],
] as const
const plans = [
  [
    'Starter',
    'For a team of up to 3',
    '$0',
    ['1 shared inbox', 'Claims and nudges', '30 days of history'],
  ],
  [
    'Team',
    'Per seat, per month',
    '$12',
    ['Unlimited inboxes', 'Shared drafts', 'Reports and CSV export'],
  ],
] as const

const semibold = { fontVariationSettings: fontWeights.semibold }
const bold = { fontVariationSettings: fontWeights.bold }
const icons = {
  inbox:
    'M22 12h-6l-2 3h-4l-2-3H2m5-8h10a2 2 0 0 1 1.75 1L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6l3.25-7A2 2 0 0 1 7 4Z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  clock: 'M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  check: 'm20 6-11 11-5-5',
  search: 'm21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  replay: 'M3 12a9 9 0 1 1 2.7 6.4M3 5v7h7',
} as const

export const revealIcon = <Msg>(h: Html.H<Msg>, name: keyof typeof icons) =>
  h.svg
    .attr('viewBox', '0 0 24 24')
    .attrs({
      width: '16',
      height: '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('shrink-0')
    .children(h.path.attr('d', icons[name]))

const skeleton = <Msg>(h: Html.H<Msg>, classes: string) =>
  h.span
    .attr('data-slot', 'skeleton')
    .attr('aria-hidden', 'true')
    .class('block rounded-md bg-hover ' + classes)

const line = <Msg>(h: Html.H<Msg>, classes: string, height = 'h-4') =>
  h.span.class('flex items-center ' + height).children(skeleton(h, 'h-2.5 ' + classes))

const swap = <Msg>(
  h: Html.H<Msg>,
  ready: boolean | undefined,
  placeholder: View.Content<Msg>,
  loaded: View.Content<Msg>,
) =>
  ready === undefined ? loaded : h.div.class('reveal-swap').children(placeholder, ready && loaded)

const sidebarItems = <Msg>(h: Html.H<Msg>) =>
  h.nav
    .class('reveal-items flex flex-col gap-0.5')
    .attr('aria-label', 'Tidepool folders')
    .children(
      nav.map(([icon, label, count], index) =>
        h.span
          .key(label)
          .class(
            'flex items-center gap-2 rounded-md px-2 py-1.5 text-site-caption ' +
              (index === 0 ? 'bg-muted text-foreground' : 'text-muted-foreground'),
          )
          .children(
            revealIcon(h, icon),
            h.span.class('flex-1 truncate').children(label),
            count && h.span.class('tabular-nums').children(count),
          ),
      ),
      h.span.class('px-2 pt-4 pb-1.5 text-site-caption text-muted-foreground').children('Teams'),
      teams.map(([team]) =>
        h.span
          .key(team)
          .class(
            'flex items-center gap-2 rounded-md px-2 py-1.5 text-site-caption text-muted-foreground',
          )
          .children(
            h.span
              .class('flex size-4 items-center justify-center')
              .children(h.span.class('size-1.5 rounded-full bg-muted-foreground')),
            team,
          ),
      ),
    )

const sidebarSkeleton = <Msg>(h: Html.H<Msg>) => {
  const row = (key: string, width: string) =>
    h.span
      .key(key)
      .class('flex items-center gap-2 px-2 py-1.5')
      .children(skeleton(h, 'size-4 rounded-sm'), line(h, width))
  return h.div
    .attr('aria-hidden', 'true')
    .class('reveal-items flex flex-col gap-0.5')
    .children(
      nav.map(([, label, , width]) => row(label, width)),
      h.span.class('px-2 pt-4 pb-1.5').children(line(h, 'w-10')),
      teams.map(([team, width]) => row(team, width)),
    )
}

const loadedThreads = <Msg>(h: Html.H<Msg>) =>
  h.div
    .class('reveal-items flex flex-col divide-y divide-border')
    .attr('data-reveal-ready', 'threads')
    .children(
      threads.map(([from, initials, subject, tag, time, unread]) =>
        h.div
          .key(subject)
          .class('flex items-center gap-3 py-2.5')
          .children(
            h.span.class(
              'size-1.5 shrink-0 rounded-full ' + (unread ? 'bg-foreground' : 'bg-transparent'),
            ),
            h.span
              .class(
                'flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-site-micro text-muted-foreground',
              )
              .children(initials),
            h.span
              .class('w-24 shrink-0 truncate text-site-caption text-foreground')
              .style(unread ? semibold : {})
              .children(from),
            h.span
              .class(
                'min-w-0 flex-1 truncate text-site-caption ' +
                  (unread ? 'text-foreground' : 'text-muted-foreground'),
              )
              .children(subject),
            h.span
              .class(
                'hidden shrink-0 rounded-full border border-border px-2 text-[11px] leading-[18px] text-muted-foreground @xl:inline',
              )
              .children(tag),
            h.span
              .class('w-9 shrink-0 text-right text-site-caption text-muted-foreground tabular-nums')
              .children(time),
          ),
      ),
    )

const threadsSkeleton = <Msg>(h: Html.H<Msg>) =>
  h.div
    .attr('aria-hidden', 'true')
    .class('reveal-items flex flex-col divide-y divide-border')
    .children(
      threads.map(([, , subject]) =>
        h.div
          .key(subject)
          .class('flex items-center gap-3 py-2.5')
          .children(
            h.span.class('size-1.5 shrink-0'),
            skeleton(h, 'size-7 shrink-0 rounded-full'),
            line(h, 'w-20'),
            h.span.class('min-w-0 flex-1').children(line(h, 'w-full')),
            skeleton(h, 'hidden h-[20px] w-14 shrink-0 rounded-full @xl:block'),
            line(h, 'ml-auto w-8'),
          ),
      ),
    )

export type InboxBlock = 'sidebar' | (typeof stats)[number][0] | 'threads'

export function appScreen<Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  mainClassName = '',
  ready?: readonly InboxBlock[],
) {
  const card =
    'flex min-w-0 flex-col gap-1 bg-muted p-2 sm:p-4 ' + shapeMap[appearance.shape].container
  return h.div.class('flex h-full min-h-[500px] text-left').children(
    h.aside
      .class('hidden w-48 shrink-0 flex-col gap-4 border-r border-border p-3 sm:flex')
      .children(
        h.span
          .class('flex items-center gap-2 px-2 py-1')
          .children(
            h.span
              .class(
                'flex size-6 items-center justify-center rounded-md bg-foreground text-[12px] leading-4 text-background',
              )
              .style(bold)
              .children('T'),
            h.span.class('text-site-body text-foreground').style(semibold).children('Tidepool'),
          ),
        swap(h, ready?.includes('sidebar'), sidebarSkeleton(h), sidebarItems(h)),
        h.span
          .class(
            'mt-auto flex items-center gap-2 px-2 py-1 text-site-caption text-muted-foreground',
          )
          .children(
            h.span
              .class(
                'flex size-6 items-center justify-center rounded-full bg-muted text-[10px] leading-3',
              )
              .children('AL'),
            'Ana Lima',
          ),
      ),
    h.div
      .class('@container flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6 ' + mainClassName)
      .children(
        h.div.class('flex items-center justify-between gap-4').children(
          h.div
            .class('flex min-w-0 flex-col')
            .children(
              h.span
                .class('text-[20px] leading-[26px] text-foreground')
                .style(bold)
                .children('Inbox'),
              h.span
                .class('truncate text-site-caption text-muted-foreground')
                .children('38 open, 5 waiting on you'),
            ),
          h.div.class('flex items-center gap-2').children(
            h.span
              .class(
                'hidden h-7 w-40 items-center gap-2 rounded-full border border-border px-3 text-site-caption text-muted-foreground @lg:flex',
              )
              .children(revealIcon(h, 'search'), 'Search'),
            Button(h, {
              buttonSize: 'compact',
              shape: appearance.shape,
              children: ['New thread'],
            }).attr('tabindex', '-1'),
          ),
        ),
        h.div
          .class('reveal-items grid grid-cols-3 gap-2 sm:gap-3')
          .children(
            stats.map(([label, value]) =>
              swap(
                h,
                ready?.includes(label),
                h.div
                  .class(card)
                  .children(line(h, 'w-14 max-w-full'), line(h, 'h-5 w-10 max-w-full', 'h-7')),
                h.div
                  .class(card)
                  .attr('data-reveal-ready', label)
                  .children(
                    h.span
                      .class('truncate text-site-caption text-muted-foreground')
                      .children(label),
                    h.span
                      .class('text-[24px] leading-[28px] text-foreground tabular-nums')
                      .style(semibold)
                      .children(value),
                  ),
              ),
            ),
          ),
        swap(h, ready?.includes('threads'), threadsSkeleton(h), loadedThreads(h)),
      ),
  )
}

export function landingPage<Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  className: string,
) {
  const start = () =>
    Button(h, { shape: appearance.shape, children: ['Start free'] }).attr('tabindex', '-1')
  return h.div.class('flex flex-col').children(
    h.header
      .class('flex items-center justify-between px-6 py-5 text-site-caption sm:px-10')
      .children(
        h.span.class('text-site-body text-foreground').style(bold).children('Tidepool'),
        h.span
          .class('flex gap-5 text-muted-foreground')
          .children(
            h.span.class('hidden sm:inline').children('Product'),
            h.span.class('hidden sm:inline').children('Pricing'),
            h.span.class('text-foreground').children('Sign in'),
          ),
      ),
    h.div.class('flex flex-col gap-28 px-6 pb-28 sm:px-10 ' + className).children(
      h.section.class('flex flex-col items-center gap-3 pt-16 text-center').children(
        h.span
          .class('text-site-caption text-muted-foreground')
          .children('The shared inbox for support teams'),
        h.h3
          .class(
            'max-w-lg text-[36px] leading-[40px] text-foreground sm:text-[48px] sm:leading-[52px]',
          )
          .style(bold)
          .children('Every email, answered once.'),
        h.p
          .class('max-w-sm text-balance text-site-subtitle text-muted-foreground')
          .children('Claim a thread, reply together, and see who is waiting on you.'),
        h.div.class('flex gap-2 pt-1').children(
          start(),
          Button(h, {
            variant: 'secondary',
            shape: appearance.shape,
            children: ['Book a demo'],
          }).attr('tabindex', '-1'),
        ),
        h.div
          .attr('aria-hidden', 'true')
          .class(
            'pointer-events-none mt-9 w-[calc(100%+24px)] overflow-hidden border border-border bg-background select-none sm:w-[calc(100%+48px)] ' +
              shapeMap[appearance.shape].container,
          )
          .children(appScreen(h, appearance)),
      ),
      h.section
        .class('grid gap-8 sm:grid-cols-3')
        .children(
          features.map(([title, body]) =>
            h.div
              .key(title)
              .class('flex flex-col gap-1.5')
              .children(
                h.span.class('text-site-body text-foreground').style(semibold).children(title),
                h.span.class('text-site-body text-muted-foreground').children(body),
              ),
          ),
        ),
      h.section
        .class('grid grid-cols-3 gap-6 border-y border-border py-10 text-center')
        .children(
          landingNumbers.map(([value, label]) =>
            h.div
              .key(label)
              .class('flex flex-col gap-1')
              .children(
                h.span
                  .class('text-[32px] leading-[38px] text-foreground tabular-nums')
                  .style(bold)
                  .children(value),
                h.span.class('text-site-caption text-muted-foreground').children(label),
              ),
          ),
        ),
      h.section
        .class('flex flex-col items-center gap-4 text-center')
        .children(
          h.p
            .class('max-w-lg text-[24px] leading-[32px] text-foreground')
            .style(semibold)
            .children(
              '“First reply went from 6 hours to 40 minutes. Nobody answers the same customer twice.”',
            ),
          h.span
            .class('text-site-caption text-muted-foreground')
            .children('Ana Lima, Head of Support, Northwind'),
        ),
      h.section.class('flex flex-col gap-6').children(
        h.h4
          .class('text-[22px] leading-[28px] text-foreground')
          .style(bold)
          .children('Live in an afternoon'),
        h.ol.class('grid gap-6 sm:grid-cols-3').children(
          steps.map(([title, body], index) =>
            h.li
              .key(title)
              .class('flex flex-col gap-1.5')
              .children(
                h.span
                  .class('text-site-caption text-muted-foreground tabular-nums')
                  .children(String(index + 1)),
                h.span.class('text-site-body text-foreground').style(semibold).children(title),
                h.span.class('text-site-body text-muted-foreground').children(body),
              ),
          ),
        ),
      ),
      h.section.class('flex flex-col items-center gap-6').children(
        h.h4
          .class('text-[22px] leading-[28px] text-foreground')
          .style(bold)
          .children('Simple pricing'),
        h.div.class('grid w-full gap-3 sm:grid-cols-2').children(
          plans.map(([name, note, price, perks]) =>
            h.div
              .key(name)
              .class('flex flex-col gap-4 bg-muted p-6 ' + shapeMap[appearance.shape].container)
              .children(
                h.div
                  .class('flex flex-col gap-1')
                  .children(
                    h.span.class('text-site-body text-foreground').style(semibold).children(name),
                    h.span.class('text-site-caption text-muted-foreground').children(note),
                  ),
                h.span
                  .class('text-[32px] leading-[38px] text-foreground tabular-nums')
                  .style(bold)
                  .children(price),
                h.ul
                  .class('flex flex-col gap-1.5 text-site-caption text-muted-foreground')
                  .children(perks.map((perk) => h.li.key(perk).children(perk))),
              ),
          ),
        ),
      ),
      h.section
        .class('flex flex-col items-center gap-5 text-center')
        .children(
          h.h4
            .class('text-[28px] leading-[34px] text-foreground')
            .style(bold)
            .children('Answer once.'),
          start(),
        ),
    ),
    h.footer
      .class(
        'flex justify-between border-t border-border px-6 py-5 text-site-caption text-muted-foreground sm:px-10',
      )
      .children(
        h.span.children('© Tidepool'),
        h.span.class('flex gap-5').children(h.span.children('Privacy'), h.span.children('Terms')),
      ),
  )
}
