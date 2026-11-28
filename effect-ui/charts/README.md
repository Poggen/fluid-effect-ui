# Effect UI chart cohort

Use Effect `4.1.6` and the Effect UI source snapshot `22128c656d2aa86ced33a2d28abe1e226de52bad`. Import `styles.css` and `renderer.css` through Tailwind. In the workspace, `index.ts` and the individual package exports provide native chart components. The installable source includes the corresponding generated renderer and declaration files.

Keep a stable component key and chart ID across data, size and Ramka maximization changes. Each renderer lives in a scoped Effect UI mount. Components that emit selection, hover or gesture facts map those events at the caller. ChartStatFlow follows the same lifetime, with scoped NumberFlow elements and native reduced motion.

Gauge, Scatter, Candlestick, ChartStatFlow and SeriesPointMarker pass configuration through typed mount arguments. Their mounts ignore duplicate initial argument replay, update retained resources and release them with their scopes. ChartStatFlow updates the native NumberFlow element directly while keeping its formatted SSR text, accessible label, affixes and reduced-motion behavior.

SVG charts with SSR support render a fallback scene from the checked compiler and adopt the surrounding host. The interactive renderer mounts inside that host, hides the server fallback, and updates in place. Use the family notes for keyboard, data, accessibility and event contracts.

| Charts                                                | Contracts                                                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Line, Area and ChartStatFlow                          | [TimeSeries](time-series-migration.md), [stat-flow.ts](stat-flow.ts)                            |
| Bar and Composed                                      | [Bar and Composed](bar-composed-migration.md)                                                   |
| Candlestick and Scatter                               | [Candlestick](candlestick-migration.md), [Scatter](scatter-migration.md)                        |
| Gauge, Pie, Ring and Radar                            | [Gauge](gauge-migration.md), [Pie and Ring](pie-ring-migration.md), [Radar](radar-migration.md) |
| Heatmap, Funnel and Sankey                            | [Heatmap](heatmap-migration.md), [Funnel](funnel-migration.md), [Sankey](sankey-migration.md)   |
| Sunburst and Choropleth                               | [Sunburst](sunburst-migration.md), [Choropleth](choropleth-migration.md)                        |
| Brush and LiveLine                                    | [Brush](brush-migration.md), [LiveLine](live-line-migration.md)                                 |
| Legend, TooltipBox, SeriesPointMarker and BarSkeleton | [Chart atoms](legend-migration.md)                                                              |

`bun run charts:build` builds the checked Bklit TypeScript compilers and renderer resources. Geometry, DOM resources and animation lifecycles are framework independent. The one build rejects Foldkit runtime imports and performs no source or output rewriting. Effect UI mounts own admission, typed event mapping and release. Registry installs carry the built runtime output and its local imports. The family notes list advanced options and parity gaps. Pie and Ring still retain source animations that can run under reduced motion.

Band, Weekends, Deadline and TrendLine use serializable arrays on TimeSeries and
layers on Bar/Composed. See [guide contracts](guides-migration.md) for dates,
range tooltips, patterns, motion, supported families and JSX migration differences.
