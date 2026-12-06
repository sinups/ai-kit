import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_DIFF_COMPONENT_TOKENS = {
  'diff-file-view-bg': {
    component: 'DiffFileView',
    kind: 'color',
    description: 'Background of the card of a file diff',
  },
  'diff-file-view-border-color': {
    component: 'DiffFileView',
    kind: 'color',
    description: 'Color of the border of the card of a file diff',
  },
  'diff-file-view-radius': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Corner radius of the card of a file diff',
  },
  'diff-file-view-shadow': {
    component: 'DiffFileView',
    kind: 'shadow',
    description: 'Shadow of the card of a file diff',
  },
  'diff-file-view-header-min-height': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Minimum height of the header with the path of a file diff',
  },
  'diff-file-view-header-padding': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Padding of the header with the path of a file diff',
  },
  'diff-file-view-title-basis': {
    component: 'DiffFileView',
    kind: 'length',
    description:
      'Width the icon, status and path of a file diff header keep before the counts and actions wrap to a second row',
  },
  'diff-file-view-body-padding-block': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Space above and below the rows of code of a file diff',
  },
  'diff-file-view-line-height': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Line height of a row of code of a file diff',
  },
  'diff-file-view-number-color': {
    component: 'DiffFileView',
    kind: 'color',
    description:
      'Color of every line number of a file diff; unset colors added and removed numbers by kind',
  },
  'diff-file-view-split-border-color': {
    component: 'DiffFileView',
    kind: 'color',
    description: 'Color of the line between the old and the new side of a split file diff',
  },
  'diff-file-view-split-border-width': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Width of the line between the old and the new side of a split file diff',
  },
  'diff-file-view-empty-bg': {
    component: 'DiffFileView',
    kind: 'color',
    description: 'Background of the empty half of a row of a split file diff',
  },
  'diff-file-view-word-radius': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Corner radius of the highlight of a changed word inside a row of a file diff',
  },
  'diff-file-view-gap-bg': {
    component: 'DiffFileView',
    kind: 'color',
    description: 'Background of the row that expands collapsed unchanged lines of a file diff',
  },
  'diff-file-view-gap-font': {
    component: 'DiffFileView',
    kind: 'font',
    description: 'Font of the button that expands collapsed unchanged lines of a file diff',
  },
  'diff-review-toolbar-min-height': {
    component: 'DiffReview',
    kind: 'length',
    description: 'Minimum height of the toolbar of a review when it is not compact',
  },
  'diff-review-meter-direction': {
    component: 'DiffReview',
    kind: 'other',
    description:
      'Flex direction of the viewed count and its bar in a review: column puts the bar under the count, row-reverse before it',
  },
  'diff-review-meter-align': {
    component: 'DiffReview',
    kind: 'other',
    description: 'Cross-axis alignment of the viewed count and its bar in a review',
  },
  'diff-review-meter-gap': {
    component: 'DiffReview',
    kind: 'length',
    description: 'Space between the viewed count and its bar in a review',
  },
  'diff-review-progress-width': {
    component: 'DiffReview',
    kind: 'length',
    description: 'Width of the bar of viewed files in the toolbar of a review',
  },
  'diff-review-progress-width-compact': {
    component: 'DiffReview',
    kind: 'length',
    description: 'Width of the bar of viewed files in the toolbar of a compact review',
  },
  'diff-review-decision-bg': {
    component: 'DiffReview',
    kind: 'color',
    description:
      'Background of the Accept and Reject buttons of the open file while no decision is made; the tinted button background when unset',
  },
  'diff-review-decision-color': {
    component: 'DiffReview',
    kind: 'color',
    description:
      'Text color of the Accept and Reject buttons of the open file while no decision is made',
  },
  'diff-review-decision-border': {
    component: 'DiffReview',
    kind: 'other',
    description:
      'Border of the Accept and Reject buttons of the open file while no decision is made',
  },
  'diff-review-decision-shadow': {
    component: 'DiffReview',
    kind: 'shadow',
    description:
      'Shadow of the Accept and Reject buttons of the open file while no decision is made',
  },
  'diff-review-decision-hover-bg': {
    component: 'DiffReview',
    kind: 'color',
    description: 'Hover background of the Accept and Reject buttons of the open file',
  },
  'diff-review-decision-hover-shadow': {
    component: 'DiffReview',
    kind: 'shadow',
    description: 'Hover shadow of the Accept and Reject buttons of the open file',
  },
  'diff-review-compact-primary-bg': {
    component: 'DiffReview',
    kind: 'color',
    description:
      'Background of Accept all in a compact review; the light accent background when unset',
  },
  'diff-review-compact-primary-color': {
    component: 'DiffReview',
    kind: 'color',
    description: 'Text color of Accept all in a compact review',
  },
  'diff-review-compact-primary-hover-bg': {
    component: 'DiffReview',
    kind: 'color',
    description: 'Hover background of Accept all in a compact review',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_DIFF_TOKEN_FILES: AeComponentTokenFiles = {
  DiffFileView: {
    prefix: 'diff-file-view-',
    files: ['diff/DiffFileView/DiffFileView.module.css'],
    shared: ['diff-digits', 'code-comment'],
  },
  DiffReview: {
    prefix: 'diff-review-',
    files: ['diff/DiffReview/DiffReview.module.css'],
    shared: ['panel-inset'],
  },
};
