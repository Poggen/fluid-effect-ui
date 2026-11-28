import type { ChartScene } from '@tanstack/charts'
import type { BrushFact, BrushProps } from './brush-props'
export declare const brushScene: (props: BrushProps) => ChartScene
export declare const mountBrush: (
  element: HTMLElement,
  props: BrushProps,
  observe: (fact: BrushFact) => void,
) => { update(props: BrushProps): void; destroy(): void }
