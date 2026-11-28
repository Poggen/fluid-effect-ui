# Particle Line

`ParticleLineChart` composes the native time-series chart and the Particle Line renderer from Bklit UI. Install the Charts registry family and import `ParticleLineChart` and `PARTICLE_LINE_GOLD` from `charts/particle-line`.

```ts
ParticleLineChart(h, {
  key: 'visitors',
  props: {
    chart: { id: 'visitors', kind: 'line', ariaLabel: 'Daily visitors', data, tooltip: {} },
    particles: [{ dataKey: 'visitors', effect: 'comet', colors: PARTICLE_LINE_GOLD }],
  },
})
```

Put native dimensions, axes, data and tooltip options in `chart`. Put each stroke's styling, timing, highlight and density in `particles`. The native implementation uses the time-series chart's monotone-x curves. Increment the optional `replay` counter to replay while retaining the chart and its keyboard focus.

The scoped renderer allocates WebGL only while revealing in view. It releases the contexts after the reveal, when scrolled out of view, or when the chart unmounts. The resting line is an SVG path with the gradient and glow. Reduced motion and unavailable WebGL use this SVG immediately. The server delivers a visible SVG line and accessible data table before the browser mounts the gradient and glow.
