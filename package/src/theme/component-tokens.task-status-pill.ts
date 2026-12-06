import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const TASK_STATUS_PILL_COMPONENT_TOKENS = {
  'task-status-pill-height': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Height of the task status pill, as a button and as a badge',
  },
  'task-status-pill-padding-start': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Padding before the first mark or count of the task status pill',
  },
  'task-status-pill-padding-end': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Padding after the last word of the task status pill',
  },
  'task-status-pill-chevron-padding-end': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Padding after the chevron of a task status pill that controls an open list',
  },
  'task-status-pill-radius': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Corner radius of the task status pill',
  },
  'task-status-pill-bg': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Fill of the task status pill at rest',
  },
  'task-status-pill-hover-bg': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Fill of the task status pill button under the pointer',
  },
  'task-status-pill-badge-bg': {
    component: 'TaskStatusPill',
    kind: 'color',
    description:
      'Fill of the task status pill without `onOpen`, the status badge that is not a control',
  },
  'task-status-pill-badge-shadow': {
    component: 'TaskStatusPill',
    kind: 'shadow',
    description:
      'Shadow of the task status badge, `none` keeps it flat so it does not read as a button',
  },
  'task-status-pill-touch-height': {
    component: 'TaskStatusPill',
    kind: 'length',
    description:
      'Smallest visible height of the button on a coarse pointer, `0` keeps the resting height; the touch area grows to 44px either way',
  },
  'task-status-pill-shadow': {
    component: 'TaskStatusPill',
    kind: 'shadow',
    description: 'Shadow and edge of the task status pill',
  },
  'task-status-pill-color': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Color of the words and separators of the task status pill',
  },
  'task-status-pill-font-weight': {
    component: 'TaskStatusPill',
    kind: 'number',
    description: 'Font weight of the words of the task status pill',
  },
  'task-status-pill-line-height': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Line height of the text of the task status pill',
  },
  'task-status-pill-loader-display': {
    component: 'TaskStatusPill',
    kind: 'other',
    description: 'Display of the spinning loader before the counts, `none` hides it',
  },
  'task-status-pill-parts-display': {
    component: 'TaskStatusPill',
    kind: 'other',
    description: 'Display of the row of parts, `inline-flex` spaces them with the part gap',
  },
  'task-status-pill-gap': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Space between the parts, the separators and the chevron of the task status pill',
  },
  'task-status-pill-part-display': {
    component: 'TaskStatusPill',
    kind: 'other',
    description: 'Display of one part, `inline-flex` sets its mark, count and word apart',
  },
  'task-status-pill-part-gap': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Space between the mark, the count and the word of one part',
  },
  'task-status-pill-needs-you-color': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Text color of the count of tasks waiting for the person in the task status pill',
  },
  'task-status-pill-needs-you-mark': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Fill of the dot before the count of tasks waiting for the person',
  },
  'task-status-pill-failed-color': {
    component: 'TaskStatusPill',
    kind: 'color',
    description:
      'Color of the failed word and count, the muted text color leaves the warning to its dot',
  },
  'task-status-pill-count-color': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Color of the number in each part of the task status pill',
  },
  'task-status-pill-count-font-weight': {
    component: 'TaskStatusPill',
    kind: 'number',
    description: 'Font weight of the number in each part of the task status pill',
  },
  'task-status-pill-count-numeric': {
    component: 'TaskStatusPill',
    kind: 'other',
    description: 'Digit style of the numbers, `tabular-nums` keeps the width steady as they change',
  },
  'task-status-pill-roll-duration': {
    component: 'TaskStatusPill',
    kind: 'duration',
    description:
      'How long a changed number takes to roll: the old one up and out, the new one in from below; `0ms` swaps it at once',
  },
  'task-status-pill-roll-out-display': {
    component: 'TaskStatusPill',
    kind: 'other',
    description:
      'Display of the old number that rolls up and out as the new one rolls in, `none` drops it',
  },
  'task-status-pill-separator-color': {
    component: 'TaskStatusPill',
    kind: 'color',
    description: 'Color of the dot between the parts of the task status pill',
  },
  'task-status-pill-mark-display': {
    component: 'TaskStatusPill',
    kind: 'other',
    description: 'Display of the ring or dot before running, queued and failed counts',
  },
  'task-status-pill-chevron-display': {
    component: 'TaskStatusPill',
    kind: 'other',
    description: 'Display of the chevron of a task status pill that has `opened` set',
  },
  'task-status-pill-chevron-gap': {
    component: 'TaskStatusPill',
    kind: 'length',
    description: 'Space between the last word and the chevron of the task status pill',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const TASK_STATUS_PILL_TOKEN_FILES: AeComponentTokenFiles = {
  TaskStatusPill: {
    prefix: 'task-status-pill-',
    files: ['tasks/TaskStatusPill/TaskStatusPill.module.css'],
  },
};
