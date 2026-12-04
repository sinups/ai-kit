import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const DIFF_TIMELINE_COMPONENT_TOKENS = {
  'diff-timeline-area-added-opacity': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Opacity at the top of the fill under the added line of the chart',
  },
  'diff-timeline-area-removed-opacity': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Opacity at the top of the fill under the removed line of the chart',
  },
  'diff-timeline-count-font-weight': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Font weight of the added and removed counts in a file row',
  },
  'diff-timeline-dot-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Diameter of the markers on the added and removed lines of the chart',
  },
  'diff-timeline-edit-gap': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Space between the edits in the bar of a file row',
  },
  'diff-timeline-edit-radius': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Corner radius of one edit in the bar of a file row',
  },
  'diff-timeline-grid-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the horizontal grid lines of the chart',
  },
  'diff-timeline-grid-dash': {
    component: 'DiffTimeline',
    kind: 'other',
    description: 'Dash pattern of the horizontal grid lines of the chart, none for solid lines',
  },
  'diff-timeline-line-width': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Stroke width of the added and removed lines of the chart',
  },
  'diff-timeline-number-font': {
    component: 'DiffTimeline',
    kind: 'font',
    description: 'Font of the totals, the axis labels and the counts of the timeline',
  },
  'diff-timeline-total-added-bg': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Background of the added total in the header of the timeline',
  },
  'diff-timeline-total-padding': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Padding of the added and removed totals in the header of the timeline',
  },
  'diff-timeline-total-removed-bg': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Background of the removed total in the header of the timeline',
  },
  'diff-timeline-track-height': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Height of the bar of edits in a file row',
  },
  'diff-timeline-radius': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Corner radius of the card of a diff timeline',
  },
  'diff-timeline-base-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description:
      'Color of the zero baseline of the chart and of the live line at the current moment',
  },
  'diff-timeline-bg': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Surface of the timeline card, also the ring around the markers on the chart',
  },
  'diff-timeline-binary-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the mark that stands in for the bar of a binary file',
  },
  'diff-timeline-binary-text-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the binary label in place of the counts of a file row',
  },
  'diff-timeline-binary-radius': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Corner radius of the mark of a binary file',
  },
  'diff-timeline-chart-cursor': {
    component: 'DiffTimeline',
    kind: 'other',
    description: 'Pointer cursor over the chart',
  },
  'diff-timeline-count-min-width': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Minimum width of the added and removed counts in a file row',
  },
  'diff-timeline-count-min-width-narrow': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Minimum width of the counts of a file row in a container up to 440px',
  },
  'diff-timeline-focus-offset': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Offset of the focus outline around the chart',
  },
  'diff-timeline-head-align': {
    component: 'DiffTimeline',
    kind: 'other',
    description: 'Vertical alignment of the agent mark, the name and the totals in the header',
  },
  'diff-timeline-legend-gap-narrow': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Space between the legend items in a container up to 440px',
  },
  'diff-timeline-legend-padding': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Padding around the legend under the file list',
  },
  'diff-timeline-mark-live-off-opacity': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Opacity of the unlit cells of the agent mark while the run is live',
  },
  'diff-timeline-mark-off-opacity': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Opacity of the unlit cells of the agent mark at rest',
  },
  'diff-timeline-mark-offset': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Space above the agent mark in the header',
  },
  'diff-timeline-net-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the dashed net line, its marker and its legend stroke',
  },
  'diff-timeline-net-dot-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Diameter of the marker on the net line and of the waiting marker',
  },
  'diff-timeline-net-line-width': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Stroke width of the dashed net line and of its legend stroke',
  },
  'diff-timeline-now-display': {
    component: 'DiffTimeline',
    kind: 'other',
    description: 'Display of the dashed line at the current moment of a live run, none to hide it',
  },
  'diff-timeline-padding-bottom': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Space under the legend at the bottom of the card',
  },
  'diff-timeline-path-font-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Font size of the file path in a file row',
  },
  'diff-timeline-pin-border-width': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Ring width of the marks a file row puts on the baseline',
  },
  'diff-timeline-pin-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Diameter of the marks a file row puts on the baseline',
  },
  'diff-timeline-row-columns': {
    component: 'DiffTimeline',
    kind: 'other',
    description: 'Grid columns of a file row: icon, path, bar and counts',
  },
  'diff-timeline-row-columns-narrow': {
    component: 'DiffTimeline',
    kind: 'other',
    description: 'Grid columns of a file row in a container up to 440px',
  },
  'diff-timeline-row-radius': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Corner radius of a file row and of the wash under the current file',
  },
  'diff-timeline-scale-width-narrow': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Width of the value scale left of the chart in a container up to 440px',
  },
  'diff-timeline-status-line-height': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Line height of the status line under the agent name',
  },
  'diff-timeline-tick-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the value scale and the time axis labels',
  },
  'diff-timeline-tick-font-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Font size of the value scale and the time axis labels',
  },
  'diff-timeline-tip-context-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of an unchanged line in the edit card',
  },
  'diff-timeline-tip-diff-bg': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Background of the changed lines block in the edit card',
  },
  'diff-timeline-tip-diff-font-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Font size of the changed lines in the edit card',
  },
  'diff-timeline-tip-diff-line-height': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Line height of the changed lines in the edit card',
  },
  'diff-timeline-tip-diff-padding': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Padding of the changed lines block in the edit card',
  },
  'diff-timeline-tip-diff-shadow': {
    component: 'DiffTimeline',
    kind: 'shadow',
    description: 'Inner ring of the changed lines block in the edit card',
  },
  'diff-timeline-tip-emphasis-font-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Font size of the path and of the deltas in the edit card',
  },
  'diff-timeline-tip-emphasis-font-weight': {
    component: 'DiffTimeline',
    kind: 'number',
    description: 'Font weight of the path and of the deltas in the edit card',
  },
  'diff-timeline-tip-line-added-bg': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Background of an added line in the edit card',
  },
  'diff-timeline-tip-line-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description:
      'Text color of an added or removed line in the edit card, the sign keeps the diff color',
  },
  'diff-timeline-tip-line-padding': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Padding of one changed line in the edit card',
  },
  'diff-timeline-tip-line-removed-bg': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Background of a removed line in the edit card',
  },
  'diff-timeline-tip-sign-width': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Width of the column with the plus or minus sign in the edit card',
  },
  'diff-timeline-title-line-height': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Line height of the agent name in the header',
  },
  'diff-timeline-totals-indent-narrow': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Indent of the totals under the name in a container up to 440px',
  },
  'diff-timeline-zero-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of a zero count in a file row',
  },
  'diff-timeline-line-height': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Line height of the text of the timeline card',
  },
  'diff-timeline-tile-width': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Width of the tile that holds the agent mark in the header',
  },
  'diff-timeline-mark-size': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Size of the agent mark, a grid of three by three cells',
  },
  'diff-timeline-context-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the context after the agent name in the header',
  },
  'diff-timeline-dir-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Color of the folder part of the path in a file row',
  },
  'diff-timeline-total-removed-color': {
    component: 'DiffTimeline',
    kind: 'color',
    description: 'Text color of the removed total in the header of the timeline',
  },
  'diff-timeline-dot-border-width': {
    component: 'DiffTimeline',
    kind: 'length',
    description: 'Width of the border in the card color around the markers on the chart',
  },
  'diff-timeline-dot-ring': {
    component: 'DiffTimeline',
    kind: 'shadow',
    description: 'Ring outside the markers on the chart, drawn as a shadow',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const DIFF_TIMELINE_TOKEN_FILES: AeComponentTokenFiles = {
  DiffTimeline: {
    prefix: 'diff-timeline-',
    files: ['diff/DiffTimeline/DiffTimeline.module.css', 'diff/DiffTimeline/DiffTimeline.tsx'],
  },
};
