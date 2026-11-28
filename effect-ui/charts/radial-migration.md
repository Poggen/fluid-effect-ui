# Radial Chart

Use `RadialChart` with a stable key and id, serializable data and a list of
layers. The same chart supports radial bins and angular rings, including
partial arcs. A clock uses null series values for future bins. Time axes
take UTC timestamps or ISO dates.

```ts
RadialChart(h, {
  key: 'usage',
  props: {
    id: 'usage',
    ariaLabel: 'Storage by device',
    data,
    series,
    xDataKey: 'device',
    orientation: 'angular',
    startAngle: -90,
    endAngle: 90,
    maxValue: 100,
    layers: [
      RadialAxis({ valueTickFormat: 'percent', valueTicks: [0, 50, 100] }),
      RadialRingBar({ cornerRadius: 3 }),
    ],
    center: { defaultLabel: 'used across devices', unit: 'percent' },
    legend: { showValues: false },
  },
  onEmit: { HoverChanged: ({ index }) => Message.Hovered({ index }) },
})
```

The chart accepts controlled `hoveredIndex` and emits the user-selected
index. Normal keyboard navigation also works without controlling it.
`center` and `legend` are display configurations. Consumers can place
custom readouts beside the chart using the selected row from the event.

The Effect UI scope owns browser events, the scrubber spring, and entrance
motion. Plot markup is a static SVG child, so cursor movement retains
its identity. `RadialDotBar` supports the diagonal, cross, and dot
pattern presets. Each installed chart includes the upstream geometry and
source notice.
