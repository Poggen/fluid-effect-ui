export const lightboxChromeButton =
  'pointer-events-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ' +
  'border border-black/20 bg-white/55 text-neutral-900 ' +
  'shadow-[0_0.5px_1px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.08),inset_0_0.5px_0_rgba(255,255,255,0.65)] ' +
  'backdrop-blur-2xl backdrop-saturate-150 ' +
  'transition-[background-color,box-shadow,transform,opacity,color] duration-150 ease-out ' +
  'hover:[background-image:linear-gradient(rgba(0,0,0,0.05),rgba(0,0,0,0.05))] ' +
  'active:scale-[0.96] active:[background-image:linear-gradient(rgba(0,0,0,0.09),rgba(0,0,0,0.09))] ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 ' +
  'disabled:pointer-events-none disabled:opacity-30 ' +
  'ramka-dark:border-white/25 ramka-dark:bg-neutral-900/45 ramka-dark:text-white ' +
  'ramka-dark:shadow-[0_0_0_0.5px_#000,0_0.5px_1px_rgba(0,0,0,0.45),0_1px_2px_rgba(0,0,0,0.35),inset_0_0.5px_0_rgba(255,255,255,0.14)] ' +
  'ramka-dark:hover:[background-image:linear-gradient(rgba(255,255,255,0.08),rgba(255,255,255,0.08))] ' +
  'ramka-dark:active:[background-image:linear-gradient(rgba(255,255,255,0.12),rgba(255,255,255,0.12))] ' +
  'ramka-dark:focus-visible:ring-white/40'

export const lightboxChromeButtonMd = `hidden md:inline-flex ${lightboxChromeButton.replace('inline-flex ', '')}`

export const lightboxChromeButtonGroup =
  'pointer-events-auto hidden h-9 items-stretch overflow-hidden rounded-full md:inline-flex ' +
  'border border-black/20 bg-white/55 ' +
  'shadow-[0_0.5px_1px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.08),inset_0_0.5px_0_rgba(255,255,255,0.65)] ' +
  'backdrop-blur-2xl backdrop-saturate-150 ' +
  'ramka-dark:border-white/25 ramka-dark:bg-neutral-900/45 ' +
  'ramka-dark:shadow-[0_0_0_0.5px_#000,0_0.5px_1px_rgba(0,0,0,0.45),0_1px_2px_rgba(0,0,0,0.35),inset_0_0.5px_0_rgba(255,255,255,0.14)]'

export const lightboxChromeButtonSegment =
  'relative inline-flex w-9 shrink-0 items-center justify-center text-neutral-900 ' +
  'transition-[background-color,box-shadow,opacity,color] duration-150 ease-out ' +
  'hover:[background-image:linear-gradient(rgba(0,0,0,0.05),rgba(0,0,0,0.05))] ' +
  'active:[background-image:linear-gradient(rgba(0,0,0,0.09),rgba(0,0,0,0.09))] ' +
  'focus:outline-none focus-visible:shadow-[inset_0_0_0_2px_rgba(0,0,0,0.25)] ' +
  'disabled:pointer-events-none disabled:opacity-30 ' +
  'ramka-dark:text-white ' +
  'ramka-dark:hover:[background-image:linear-gradient(rgba(255,255,255,0.08),rgba(255,255,255,0.08))] ' +
  'ramka-dark:active:[background-image:linear-gradient(rgba(255,255,255,0.12),rgba(255,255,255,0.12))] ' +
  'ramka-dark:focus-visible:shadow-[inset_0_0_0_2px_rgba(255,255,255,0.4)]'

export const lightboxChromeSegmentDivider =
  "before:absolute before:inset-y-[22%] before:start-0 before:w-px before:bg-black/15 before:content-[''] ramka-dark:before:bg-white/20"

export const triggerFocusClass =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
