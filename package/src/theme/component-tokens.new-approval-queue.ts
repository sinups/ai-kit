import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_APPROVAL_QUEUE_COMPONENT_TOKENS = {
  'approval-queue-after-padding': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Space above the line with the held steps and the pager under the approval stack',
  },
  'approval-queue-bar-padding': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Padding of the heading row of the approval queue summary',
  },
  'approval-queue-empty-bg': {
    component: 'ApprovalQueue',
    kind: 'color',
    description: 'Background of the approval queue area when nothing is open',
  },
  'approval-queue-empty-icon-gap': {
    component: 'ApprovalQueue',
    kind: 'length',
    description:
      'Space between the mark and the text of the approval queue area when nothing is open',
  },
  'approval-queue-empty-icon-size': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Size of the mark of the approval queue area when nothing is open',
  },
  'approval-queue-empty-min-height': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Minimum height of the approval queue area when nothing is open',
  },
  'approval-queue-empty-tile-bg': {
    component: 'ApprovalQueue',
    kind: 'color',
    description:
      'Background of the tile behind the mark of the approval queue area when nothing is open',
  },
  'approval-queue-empty-tile-size': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Size of the tile behind the mark of the approval queue area when nothing is open',
  },
  'approval-queue-mark-success-color': {
    component: 'ApprovalQueue',
    kind: 'color',
    description:
      'Colour of the check of an allowed request in the decided list of an approval queue',
  },
  'approval-queue-mark-success-fill': {
    component: 'ApprovalQueue',
    kind: 'color',
    description:
      'Disc behind the check of an allowed request in the decided list of an approval queue',
  },
  'approval-queue-mark-declined-fill': {
    component: 'ApprovalQueue',
    kind: 'color',
    description:
      'Disc behind the cross of a declined request in the decided list of an approval queue',
  },
  'approval-queue-mark-declined-scale': {
    component: 'ApprovalQueue',
    kind: 'number',
    description:
      'Size of the cross of a declined request against its disc in the decided list of an approval queue',
  },
  'approval-queue-card-title-font-size': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Text size of the title of the request on top of the approval stack',
  },
  'approval-queue-card-title-line-height': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Line height of the title of the request on top of the approval stack',
  },
  'approval-queue-gap': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Space between the summary, the stack and the decided list of an approval queue',
  },
  'approval-queue-mark-display': {
    component: 'ApprovalQueue',
    kind: 'other',
    description: 'Whether the stack icon before the approval queue heading is shown',
  },
  'approval-queue-max-width': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Widest the approval queue grows in its container',
  },
  'approval-queue-peek': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'How far each waiting card behind the top one peeks out of the approval stack',
  },
  'approval-queue-peek-inset': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'How much narrower each waiting card behind the top one is on either side',
  },
  'approval-queue-row-gap': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Space between the rows of decided requests in an approval queue',
  },
  'approval-queue-row-height': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Minimum height of a decided request row in an approval queue',
  },
  'approval-queue-row-indent': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Left padding of the opened details of a decided request, aligned with its title',
  },
  'approval-queue-row-padding': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Padding of the head of a decided request row in an approval queue',
  },
  'approval-queue-row-title-weight': {
    component: 'ApprovalQueue',
    kind: 'number',
    description: 'Font weight of the title of a decided request row in an approval queue',
  },
  'approval-queue-decided-offset': {
    component: 'ApprovalQueue',
    kind: 'length',
    description:
      'Extra offset above the Decided list of an approval queue, negative to pull it closer to the stack',
  },
  'approval-queue-stats-padding': {
    component: 'ApprovalQueue',
    kind: 'length',
    description: 'Padding of the counters row of the approval queue summary',
  },
  'approval-queue-well-bg': {
    component: 'ApprovalQueue',
    kind: 'color',
    description: 'Background of the arguments well of a decided request',
  },
  'approval-queue-well-shadow': {
    component: 'ApprovalQueue',
    kind: 'shadow',
    description: 'Inner edge of the arguments well of a decided request',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_APPROVAL_QUEUE_TOKEN_FILES: AeComponentTokenFiles = {
  ApprovalQueue: {
    prefix: 'approval-queue-',
    files: ['approval-queue/ApprovalQueue.module.css', 'approval-queue/ApprovalQueue.tsx'],
    shared: [
      'empty-tile-size',
      'empty-tile-bg',
      'empty-icon-size',
      'empty-icon-gap',
      'status-mark-success-fill',
      'status-mark-success-color',
      'tool-approval-sentence-color',
      'tool-approval-sentence-font-size',
      'tool-approval-sentence-line-height',
    ],
  },
};
