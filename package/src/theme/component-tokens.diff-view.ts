import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';
import { TOOL_CALL_HEADER_TOKENS } from './component-tokens.tools';

const DIFF_VIEW_WELL_TOKENS = ['diff-view-bg', 'diff-view-radius', 'diff-view-shadow'];

export const DIFF_VIEW_COMPONENT_TOKENS = {
  'diff-view-bg': {
    component: 'DiffView',
    kind: 'color',
    description: 'Background of the diff, the well it sits in',
  },
  'diff-view-radius': {
    component: 'DiffView',
    kind: 'length',
    description: 'Corner radius of the diff well',
  },
  'diff-view-shadow': {
    component: 'DiffView',
    kind: 'shadow',
    description: 'Inset edge of the diff well',
  },
  'diff-view-added-bg': {
    component: 'DiffView',
    kind: 'color',
    description: 'Background of an added line; unset uses --ae-diff-added-bg',
  },
  'diff-view-removed-bg': {
    component: 'DiffView',
    kind: 'color',
    description: 'Background of a removed line; unset uses --ae-diff-removed-bg',
  },
  'diff-view-added-mark': {
    component: 'DiffView',
    kind: 'color',
    description:
      'Background of a changed word in an added line; unset uses --ae-diff-added-highlight',
  },
  'diff-view-removed-mark': {
    component: 'DiffView',
    kind: 'color',
    description:
      'Background of a changed word in a removed line; unset uses --ae-diff-removed-highlight',
  },
  'diff-view-padding-y': {
    component: 'DiffView',
    kind: 'length',
    description: 'Space above the first and below the last line of the diff',
  },
  'diff-view-gutter-width': {
    component: 'DiffView',
    kind: 'length',
    description: 'Width of the colored bar at the start of a changed line; 0px hides it',
  },
  'diff-view-sign-display': {
    component: 'DiffView',
    kind: 'other',
    description: 'Display of the plus and minus column; none hides it outside forced colors',
  },
  'diff-view-number-color': {
    component: 'DiffView',
    kind: 'color',
    description: 'Color of every line number; unset colors added and removed numbers by kind',
  },
  'diff-view-added-sign': {
    component: 'DiffView',
    kind: 'color',
    description: 'Color of the plus sign of an added line; unset uses --ae-diff-added-text',
  },
  'diff-view-removed-sign': {
    component: 'DiffView',
    kind: 'color',
    description: 'Color of the minus sign of a removed line; unset uses --ae-diff-removed-text',
  },
  'diff-view-sign-width': {
    component: 'DiffView',
    kind: 'length',
    description: 'Width of the plus and minus column after the line number',
  },
  'diff-view-number-start': {
    component: 'DiffView',
    kind: 'length',
    description: 'Space between the colored bar and the line number',
  },
  'diff-view-number-end': {
    component: 'DiffView',
    kind: 'length',
    description: 'Space between the line number column and the code',
  },
  'diff-view-line-height': {
    component: 'DiffView',
    kind: 'length',
    description: 'Height of one diff line',
  },
  'diff-view-mark-radius': {
    component: 'DiffView',
    kind: 'length',
    description: 'Corner radius of a highlighted changed word',
  },
  'edit-tool-card-bg': {
    component: 'EditTool',
    kind: 'color',
    description: 'Background of the card',
  },
  'edit-tool-diff-bg': {
    component: 'EditTool',
    kind: 'color',
    description: 'Background under the diff',
  },
  'edit-tool-header-border': {
    component: 'EditTool',
    kind: 'other',
    description:
      'Line under the header of a file edit card when the diff is open; none in Modern, where the diff is an inset well',
  },
  'edit-tool-diff-margin': {
    component: 'EditTool',
    kind: 'other',
    description:
      'Space around the diff inside the card; with a radius and an edge the diff becomes an inset well',
  },
  'edit-tool-diff-radius': {
    component: 'EditTool',
    kind: 'length',
    description: 'Corner radius of the diff inside the card',
  },
  'edit-tool-diff-border': {
    component: 'EditTool',
    kind: 'other',
    description: 'Edge of the diff inside the card; a border, not a shadow, so tinted diff rows do not cover it',
  },
  'edit-tool-header-height': {
    component: 'EditTool',
    kind: 'length',
    description:
      'Height of the header of a file edit card; auto lets it grow from its minimum height',
  },
  'edit-tool-header-shadow': {
    component: 'EditTool',
    kind: 'shadow',
    description: 'Shadow of the header of a file edit card, used to draw the line under it',
  },
  'edit-tool-stats-font-size': {
    component: 'EditTool',
    kind: 'length',
    description: 'Font size of the added and removed line counts',
  },
  'edit-tool-title-color': {
    component: 'EditTool',
    kind: 'color',
    description: 'Color of the file name in the header of a file edit card',
  },
  'edit-tool-title-weight': {
    component: 'EditTool',
    kind: 'number',
    description:
      'Font weight of the finished title of a file edit card, 500 in Modern like the other tool cards',
  },
  'edit-tool-trail-display': {
    component: 'EditTool',
    kind: 'other',
    description:
      'Display of the cluster of line counts, status mark and finished time in a file edit card header, contents by default and inline-flex in Modern',
  },
  'edit-tool-status-mark-display': {
    component: 'EditTool',
    kind: 'other',
    description:
      'Display of the status mark (spinner, check or error) in a file edit card header; none by default, inline-flex in Modern',
  },
  'edit-tool-duration-display': {
    component: 'EditTool',
    kind: 'other',
    description:
      'Display of the time a finished edit took, after the status mark; none by default, inline in Modern',
  },
  'edit-tool-duration-offset': {
    component: 'EditTool',
    kind: 'length',
    description:
      'Start margin of the finished time of a file edit card that brings it closer to the status mark than the header gap, 0 by default',
  },
  'edit-tool-header-gap': {
    component: 'EditTool',
    kind: 'length',
    description:
      'Space between the file icon and the title of a file edit card, 10px in Modern so titles share one column',
  },
  'edit-tool-icon-size': {
    component: 'EditTool',
    kind: 'length',
    description: 'Size of the file type icon in the header of a file edit card, 16px in Modern',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const DIFF_VIEW_TOKEN_FILES: AeComponentTokenFiles = {
  DiffView: {
    prefix: 'diff-view-',
    files: ['tools/DiffView.module.css'],
    shared: ['diff-digits', 'diff-scroll-left', 'code-comment'],
  },
  EditTool: {
    prefix: 'edit-tool-',
    files: ['tools/EditTool.module.css'],
    shared: [...TOOL_CALL_HEADER_TOKENS, ...DIFF_VIEW_WELL_TOKENS],
  },
};
