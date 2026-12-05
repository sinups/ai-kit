import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_REVIEW_QUEUE_COMPONENT_TOKENS = {
  'review-queue-actions-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Padding of the review queue footer with Approve, Edit, Reject and Skip',
  },
  'review-queue-age-lift': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      'Space under the waiting time of a queue row; one line lifts it onto the title line',
  },
  'review-queue-ask-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Space between the title and the Why line in the review queue detail',
  },
  'review-queue-body-line-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Line height of a text proposal in the review queue detail',
  },
  'review-queue-chip-line-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Line height of the source chips and the note source of the review queue',
  },
  'review-queue-detail-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      'Space between the agent line, the ask, the proposal and the sources of the review queue detail',
  },
  'review-queue-detail-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Padding of the item open in the review queue detail',
  },
  'review-queue-diff-padding-y': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      'Space above and below the diff lines of a file in the review queue; the diff sits flush in the file card',
  },
  'review-queue-file-head-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Height of a file head of a code change in the review queue',
  },
  'review-queue-file-head-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Padding of a file head of a code change in the review queue',
  },
  'review-queue-files-radius': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Corner radius of the card with the files of a code change in the review queue',
  },
  'review-queue-filter-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Space between the filter pills above the rows of the review queue',
  },
  'review-queue-filter-indicator-bg': {
    component: 'ReviewQueue',
    kind: 'color',
    description: 'Fill of the selected filter pill of the review queue',
  },
  'review-queue-filter-indicator-shadow': {
    component: 'ReviewQueue',
    kind: 'shadow',
    description: 'Edge and lift of the selected filter pill of the review queue',
  },
  'review-queue-filter-item-shadow': {
    component: 'ReviewQueue',
    kind: 'shadow',
    description: 'Edge of every filter pill of the review queue',
  },
  'review-queue-filter-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      'Padding of a filter pill of the review queue on a mouse; touch keeps the 40px target',
  },
  'review-queue-flag-radius': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Corner radius of a flagged span the agent is unsure about in the review queue',
  },
  'review-queue-head-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      'Space between the title, the progress and the last decision in the review queue head',
  },
  'review-queue-head-min-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Minimum height of the review queue head',
  },
  'review-queue-head-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Padding of the review queue head',
  },
  'review-queue-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Height of the review queue workspace while the queue sits beside the item',
  },
  'review-queue-keys-display': {
    component: 'ReviewQueue',
    kind: 'other',
    description: 'Display of the key hints inside the review queue buttons; none hides them',
  },
  'review-queue-list-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Padding around the rows of the review queue',
  },
  'review-queue-narrow-list-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      'Height of the rows area of the review queue stacked above the detail on a narrow screen; none lets the rail height decide',
  },
  'review-queue-note-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description:
      "Padding of the agent's note on a flagged span of the review queue, inside the 4px of the popover",
  },
  'review-queue-note-width': {
    component: 'ReviewQueue',
    kind: 'length',
    description: "Maximum width of the agent's note on a flagged span of the review queue",
  },
  'review-queue-progress-fill': {
    component: 'ReviewQueue',
    kind: 'color',
    description: 'Fill of the reviewed part of the progress track in the review queue head',
  },
  'review-queue-progress-fill-edge': {
    component: 'ReviewQueue',
    kind: 'shadow',
    description: 'Inset edge of the reviewed part of the progress track in the review queue head',
  },
  'review-queue-quote-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Space between the rule and the text of a text proposal in the review queue',
  },
  'review-queue-radius': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Corner radius of the review queue workspace',
  },
  'review-queue-rail-bg': {
    component: 'ReviewQueue',
    kind: 'color',
    description: 'Background of the queue column of the review queue',
  },
  'review-queue-rail-head-bg': {
    component: 'ReviewQueue',
    kind: 'color',
    description: 'Background of the filters above the rows of the review queue',
  },
  'review-queue-rail-head-padding': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Padding around the filters of the review queue',
  },
  'review-queue-rail-narrow-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Maximum height of the queue above the item when the review queue is narrow',
  },
  'review-queue-rail-width': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Width of the queue column of the review queue',
  },
  'review-queue-row-inset': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Space around each row of the review queue',
  },
  'review-queue-row-min-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Minimum height of a row of the review queue',
  },
  'review-queue-row-min-height-touch': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Minimum height of a row of the review queue on touch screens',
  },
  'review-queue-row-radius': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Corner radius of a row of the review queue',
  },
  'review-queue-row-selected-bg': {
    component: 'ReviewQueue',
    kind: 'color',
    description: 'Background of the open row of the review queue',
  },
  'review-queue-row-selected-shadow': {
    component: 'ReviewQueue',
    kind: 'shadow',
    description: 'Edge of the open row of the review queue',
  },
  'review-queue-sources-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Space between the source chips of a review queue item',
  },
  'review-queue-title-font-size': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Font size of the title of the item open in the review queue',
  },
  'review-queue-title-line-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Line height of the title of the item open in the review queue',
  },
  'review-queue-track-height': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Height of the progress track in the review queue head',
  },
  'review-queue-track-width': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Width of the progress track in the review queue head',
  },
  'review-queue-who-gap': {
    component: 'ReviewQueue',
    kind: 'length',
    description: 'Space between the agent avatar and its name in the review queue detail',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_REVIEW_QUEUE_TOKEN_FILES: AeComponentTokenFiles = {
  ReviewQueue: {
    prefix: 'review-queue-',
    files: ['review-queue/ReviewQueue.module.css', 'review-queue/ReviewQueue.tsx'],
    shared: [
      'shortcut-hint-key-color',
      'shortcut-hint-key-bg',
      'shortcut-hint-key-shadow',
      'diff-view-bg',
      'diff-view-radius',
      'diff-view-shadow',
      'diff-view-padding-y',
    ],
  },
};
