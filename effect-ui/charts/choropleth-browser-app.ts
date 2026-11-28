import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { ChoroplethChart, ChoroplethData } from './choropleth'
import world from '../showcase/src/assets/world.json' with { type: 'json' }
const worldData = Schema.decodeUnknownSync(ChoroplethData)(world)
const Message = UiSchema.TaggedEnum({
  Update: {},
  Toggle: {},
  Zoom: {},
  Reset: {},
  Hover: {},
  Hovered: { index: Schema.NullOr(Schema.Int) },
  Transformed: {
    scale: Schema.Finite,
    x: Schema.Finite,
    y: Schema.Finite,
    dragging: Schema.Boolean,
  },
})
export const ChoroplethBrowserApp = Html.component({
  name: 'ChoroplethBrowserApp',
  model: Schema.Struct({
    value: Schema.Finite,
    visible: Schema.Boolean,
    index: Schema.NullOr(Schema.Int),
    programmaticHover: Schema.optionalKey(Schema.NullOr(Schema.Int)),
    transform: Schema.optionalKey(
      Schema.Struct({ scale: Schema.Finite, x: Schema.Finite, y: Schema.Finite }),
    ),
    transformRevision: Schema.Int,
    observedScale: Schema.Finite,
    observedX: Schema.Finite,
    observedY: Schema.Finite,
  }),
  message: Message,
}).make({
  init: () => ({
    value: 25,
    visible: true,
    index: null,
    transformRevision: 0,
    observedScale: 1,
    observedX: 0,
    observedY: 0,
  }),
  update: {
    Update: ($) => $.evolve({ value: (v) => (v === 25 ? 75 : 25) }),
    Toggle: ($) => $.evolve({ visible: (v) => !v }),
    Zoom: ($) =>
      $.evolve({
        transformRevision: (value) => value + 1,
        transform: () => ({ scale: 1.5, x: -20, y: -10 }),
      }),
    Reset: ($) =>
      $.evolve({
        transformRevision: (value) => value + 1,
        transform: () => ({ scale: 1, x: 0, y: 0 }),
      }),
    Hover: ($) => $.evolve({ programmaticHover: () => 1 }),
    Hovered: ($, { index }) => $.evolve({ index: () => index }),
    Transformed: ($, { scale, x, y }) =>
      $.evolve({ observedScale: () => scale, observedX: () => x, observedY: () => y }),
  },
  view: (h, model) =>
    h.main.children(
      h.button.id('update').on('click', Message.Update()).children('Update'),
      h.button.id('zoom').on('click', Message.Zoom()).children('Zoom'),
      h.button.id('reset').on('click', Message.Reset()).children('Reset'),
      h.button.id('hover').on('click', Message.Hover()).children('Focus East'),
      h.button.id('toggle').on('click', Message.Toggle()).children('Toggle'),
      h.output.id('observed').children(String(model.index)),
      h.output.id('observed-scale').children(String(model.observedScale)),
      h.output.id('observed-x').children(String(model.observedX)),
      h.output.id('observed-y').children(String(model.observedY)),
      model.visible &&
        ChoroplethChart(h, {
          key: 'regions',
          props: {
            id: 'regions',
            ariaLabel: 'Regional demand',
            ariaDescription: 'West, East and South regions',
            scale: model.value === 25 ? 230 : 260,
            center: [0, 0],
            zoomEnabled: true,
            animationDuration: 280,
            ...(model.transform
              ? { transform: model.transform, transformRevision: model.transformRevision }
              : {}),
            ...(model.programmaticHover === undefined
              ? {}
              : { hoveredIndex: model.programmaticHover }),
            data: {
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  properties: { name: 'West', value: model.value },
                  geometry: {
                    type: 'Polygon',
                    coordinates: [
                      [
                        [-32, 0],
                        [-32, 26],
                        [-6, 26],
                        [-6, 0],
                        [-32, 0],
                      ],
                    ],
                  },
                },
                {
                  type: 'Feature',
                  properties: { name: 'East', value: 55 },
                  geometry: {
                    type: 'Polygon',
                    coordinates: [
                      [
                        [0, 0],
                        [0, 26],
                        [26, 26],
                        [26, 0],
                        [0, 0],
                      ],
                    ],
                  },
                },
                {
                  type: 'Feature',
                  properties: { name: 'South', value: 20 },
                  geometry: {
                    type: 'Polygon',
                    coordinates: [
                      [
                        [-16, -26],
                        [-16, -6],
                        [12, -6],
                        [12, -26],
                        [-16, -26],
                      ],
                    ],
                  },
                },
              ],
            },
            graticule: { stroke: 'var(--border)' },
            tooltip: { suffix: ' users' },
            feature: { colors: ['#60a5fa', '#a78bfa', '#34d399'] },
          },
          onEmit: { HoverChanged: Message.Hovered, TransformChanged: Message.Transformed },
        }),
      h.div.id('world-wrapper').children(
        ChoroplethChart(h, {
          key: 'world',
          props: {
            id: 'world',
            data: worldData,
            scale: 50,
            zoomEnabled: true,
            graticule: { stroke: 'var(--border)' },
            tooltip: {},
          },
        }),
      ),
    ),
})
