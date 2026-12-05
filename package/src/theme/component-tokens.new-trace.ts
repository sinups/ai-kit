import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_TRACE_COMPONENT_TOKENS = {
  'trace-waterfall-radius': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Corner radius of the card of a trace waterfall',
  },
  'trace-waterfall-header-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Minimum height of the header row of a trace waterfall',
  },
  'trace-waterfall-header-padding': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Padding of the header row with the title and the run status of a trace waterfall',
  },
  'trace-waterfall-header-font-size': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Text size of the title and the task in the header of a trace waterfall',
  },
  'trace-waterfall-header-line-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Line height of the title and the task in the header of a trace waterfall',
  },
  'trace-waterfall-title-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Text color of the title of a trace waterfall',
  },
  'trace-waterfall-mark-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Color of the chart icon before the title of a trace waterfall',
  },
  'trace-waterfall-body-bg': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Background of the totals and the spans under the header of a trace waterfall',
  },
  'trace-waterfall-stats-padding': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Vertical padding of the row of run totals of a trace waterfall',
  },
  'trace-waterfall-stat-padding': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Padding of one run total, such as Duration or Cost, of a trace waterfall',
  },
  'trace-waterfall-stat-gap': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Space between the label and the number of one run total of a trace waterfall',
  },
  'trace-waterfall-stat-font-size': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Text size of the numbers of the run totals of a trace waterfall',
  },
  'trace-waterfall-stat-line-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Line height of the numbers of the run totals of a trace waterfall',
  },
  'trace-waterfall-axis-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Height of the axis row with the Span label and the ticks of a trace waterfall',
  },
  'trace-waterfall-row-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Height of a span row of a trace waterfall in the wide layout',
  },
  'trace-waterfall-row-padding-start': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Inline start padding of the span rows and the axis of a trace waterfall',
  },
  'trace-waterfall-row-padding-end': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Inline end padding of the span rows and the axis of a trace waterfall',
  },
  'trace-waterfall-name-width': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Width of the column of span names left of the timeline of a trace waterfall',
  },
  'trace-waterfall-column-gap': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Space between the column of span names and the timeline of a trace waterfall',
  },
  'trace-waterfall-icon-size': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Size of the tile with the logo or the kind glyph of a span row',
  },
  'trace-waterfall-icon-radius': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Corner radius of the tile with the logo or the kind glyph of a span row',
  },
  'trace-waterfall-icon-gap': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Space between the tile and the name of a span row of a trace waterfall',
  },
  'trace-waterfall-bar-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Height of the bar of a span on the timeline of a trace waterfall',
  },
  'trace-waterfall-bar-radius': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Corner radius of the bar of a span on the timeline of a trace waterfall',
  },
  'trace-waterfall-bar-fill': {
    component: 'TraceWaterfall',
    kind: 'other',
    description: 'Share of the kind color in the fill of a span bar, a percentage such as 10%',
  },
  'trace-waterfall-bar-edge': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the kind color in the hairline edge of a span bar, a percentage such as 30%',
  },
  'trace-waterfall-rule-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Color of the tick lines and the tree guides of a trace waterfall',
  },
  'trace-waterfall-tool-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Color the bars and glyphs of tool calls are tinted with in a trace waterfall',
  },
  'trace-waterfall-stat-padding-narrow': {
    component: 'TraceWaterfall',
    kind: 'length',
    description:
      'Padding of one run total when a narrow trace waterfall shows the totals in three columns',
  },
  'trace-waterfall-icon-tint': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the kind color in the glyph of a span tile, a percentage: 0% keeps it muted, 100% takes the kind color',
  },
  'trace-waterfall-title-weight': {
    component: 'TraceWaterfall',
    kind: 'other',
    description: 'Font weight of the name of a model or tool call row of a trace waterfall',
  },
  'trace-waterfall-parent-title-weight': {
    component: 'TraceWaterfall',
    kind: 'other',
    description: 'Font weight of the name of an agent or sub-agent row of a trace waterfall',
  },
  'trace-waterfall-slow-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Height of the Slowest tag after the duration of the slowest call',
  },
  'trace-waterfall-slow-padding': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Inline padding of the Slowest tag of a trace waterfall',
  },
  'trace-waterfall-slow-font-size': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Text size of the Slowest tag of a trace waterfall',
  },
  'trace-waterfall-slow-letter-spacing': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Letter spacing of the Slowest tag of a trace waterfall',
  },
  'trace-waterfall-bar-fill-dark': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the kind color in the fill of a span bar in the dark scheme, a percentage; the light value by default',
  },
  'trace-waterfall-bar-edge-dark': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the kind color in the hairline edge of a span bar in the dark scheme, a percentage; the light value by default',
  },
  'trace-waterfall-failed-mark-mix': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the danger color in the mark of a failed call on a folded bar of a trace waterfall, a percentage',
  },
  'trace-waterfall-failed-mark-base': {
    component: 'TraceWaterfall',
    kind: 'color',
    description:
      'Color the danger color is mixed into for the mark of a failed call on a folded bar; transparent by default, a surface makes it opaque',
  },
  'trace-waterfall-open-bg': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Background of the row whose details are open in a trace waterfall',
  },
  'trace-waterfall-value-font-size': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Text size of the duration and cost label of a span bar of a trace waterfall',
  },
  'trace-waterfall-value-line-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Line height of the duration and cost label of a span bar of a trace waterfall',
  },
  'trace-waterfall-body-padding-end': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Space under the last span row of a trace waterfall, where the tree guides stop',
  },
  'trace-waterfall-step-row-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description:
      'Height of a step row in `view="cost"` and `view="plan"` of a trace waterfall; the span row height by default',
  },
  'trace-waterfall-number-width': {
    component: 'TraceWaterfall',
    kind: 'length',
    description:
      'Width of one number column (In, Out, Cost, Time) in `view="cost"` of a trace waterfall',
  },
  'trace-waterfall-number-gap': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Space between the number columns in `view="cost"` of a trace waterfall',
  },
  'trace-waterfall-out-fill': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the kind color in the output-token part of a bar on the tokens axis of a trace waterfall, a percentage such as 20%',
  },
  'trace-waterfall-over-fill': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the warning color in the part of a step bar past its plan in `view="plan"` of a trace waterfall, a percentage; the bar fill by default',
  },
  'trace-waterfall-actual-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Color of the bars of what really ran in `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-expected-bg': {
    component: 'TraceWaterfall',
    kind: 'color',
    description: 'Fill of the expected bar of a queued step in `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-ghost-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description:
      'Color of the dashed planned bar, the planned finish line and the plan swatch in `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-plan-value-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description:
      'Text color of the duration next to a started step in `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-plan-stats-gap': {
    component: 'TraceWaterfall',
    kind: 'length',
    description: 'Space between Time and Cost in the header of `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-gap-fill': {
    component: 'TraceWaterfall',
    kind: 'other',
    description:
      'Share of the warning or success color in the band between the planned and the expected finish in `view="plan"` of a trace waterfall, a percentage such as 7%',
  },
  'trace-waterfall-foot-height': {
    component: 'TraceWaterfall',
    kind: 'length',
    description:
      'Minimum height of the footer with the legend and the finish chips in `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-step-done-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description:
      'Color of the check before a finished step in `view="plan"` of a trace waterfall; the success color by default',
  },
  'trace-waterfall-delta-font-size': {
    component: 'TraceWaterfall',
    kind: 'length',
    description:
      'Text size of the `+12s` / `−4s` tag next to a step bar in `view="plan"` of a trace waterfall',
  },
  'trace-waterfall-early-color': {
    component: 'TraceWaterfall',
    kind: 'color',
    description:
      'Text color of what finished ahead of plan – the `−4s` tag, the ahead verdict and an early ETA chip – in `view="plan"` of a trace waterfall',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_TRACE_TOKEN_FILES: AeComponentTokenFiles = {
  TraceWaterfall: {
    prefix: 'trace-waterfall-',
    files: ['TraceWaterfall/TraceWaterfall.module.css', 'TraceWaterfall/TraceWaterfall.tsx'],
  },
};
