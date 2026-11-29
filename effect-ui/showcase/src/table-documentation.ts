import { Examples } from './examples'
import { makeDataTableDemos } from './table-demos'

export const DataTableDocumentation = makeDataTableDemos(
  'Showcase.DataTableDocumentation',
  (h, { appearance, desktopPreferences, preview, source, controls }) =>
    Examples(h, {
      key: 'data-table-docs',
      props: { doc: 'data-table', appearance },
      slots: {
        desktopPreferences,
        playgroundPreview: h.div.class('min-w-0 px-4 py-8 sm:px-6').children(preview),
        playgroundSource: source,
        playgroundControls: controls,
      },
    }),
)
