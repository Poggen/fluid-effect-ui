# Mapcn for Effect UI

MapLibre components styled with Fluid Functionalism. The [Mapcn section of the showcase](https://fluid-effect-ui.vercel.app/mapcn) has an interactive preview, code, installation and a generated API reference for every item.

## Install

1. Set up [Effect 4.2 and its pinned UI SDK adapter](../../docs/effect-ui-migration.md). Use the same showcase origin for Mapcn and Fluid.
2. Add this namespace to your `components.json`.

   ```json
   {
     "registries": {
       "@mapcn-effect": "https://fluid-effect-ui.vercel.app/r/mapcn/0.2.3/{name}.json"
     }
   }
   ```

3. Install the core or a block. A block pulls in the core and its pinned Fluid source dependency.

   ```sh
   bunx shadcn@4.23.0 add @mapcn-effect/map
   bunx shadcn@4.23.0 add @mapcn-effect/store-locator
   ```

   The [registry index](https://fluid-effect-ui.vercel.app/r/mapcn/0.2.3/registry.json) lists all items. Files are copied under `src/vendor/effect-ui/mapcn`.

4. Import Tailwind, the installed Fluid styles and `src/vendor/effect-ui/mapcn/src/styles.css`. In Vite, bundle the worker with `maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url` and pass the URL to each map or block. Use the same worker URL throughout a browser app.

## Compose a map

Declare the map and its resource children in the view of one normal Effect UI component. Apply `provideMap` to that component once at module scope. Each instance has one MapLibre renderer. A parent can mount multiple instances with distinct keys. MapLibre starts in a browser mount so server markup and hydration stay deterministic.

`Map` takes a stable `key`, optional `ariaLabel`, `center`, `zoom`, `styles`, `blank`, `projection` and a collection of map children. Give it a height using `className` or its container. The defaults use CARTO light and dark vector basemaps with visible attribution. `blank` uses a tile-free style for data visualization. Pass `styles` to use your own provider.

Use `viewport` for camera updates and `onEmit.ViewportChanged` for user movements. `cameraTransition: 'fly'` uses MapLibre's native flight and reduced-motion behavior. `onEmit.Ready` and `onEmit.Failed` let the parent respond to renderer state. For advanced integrations, yield `useMap` in a scoped Mount to access the MapLibre instance. The map owner releases it.

`MapMarker` accepts `children` for marker content, `popup` for an SDK popover and `tooltip` for a Fluid tooltip. Preserve marker keys to retain focus and local popup state. `MapRoute` supplies the measured route to its children callback. Compose `RouteProgress` and `RouteMarker` in that callback. GeoJSON, arcs and clusters accept typed native paint and layout options. Use `MapLayer` for layers such as heatmaps.

The port follows [mapcn at fd8ce8f](https://github.com/AnmolSaini16/mapcn/tree/fd8ce8f7581a80376d7a9426364edeed17c99f35). It uses Effect props and events in place of React hooks and refs. The delivery example uses a fixed demo route, and the community example renders initials. The code includes the original [MIT license](LICENSE).
