import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const TASK_DETAIL_COMPONENT_TOKENS = {
  'task-detail-padding': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Padding around the whole task detail',
  },
  'task-detail-gap': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Space between the summary, the instruction field, the errors and the tabs',
  },
  'task-detail-summary-gap': {
    component: 'TaskDetail',
    kind: 'length',
    description:
      'Space between the header, description, current activity and progress of the summary',
  },
  'task-detail-tile-size': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Size of the tile with the task kind icon in the header',
  },
  'task-detail-tile-radius': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Corner radius of the task kind tile in the header',
  },
  'task-detail-tile-bg': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the task kind tile in the header',
  },
  'task-detail-tile-color': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Color of the task kind icon in the header tile',
  },
  'task-detail-tile-shadow': {
    component: 'TaskDetail',
    kind: 'shadow',
    description: 'Shadow and edge of the task kind tile in the header',
  },
  'task-detail-tile-icon-size': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Size of the task kind icon inside its header tile',
  },
  'task-detail-title-line-height': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Line height of the task title',
  },
  'task-detail-title-color': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Color of the task title',
  },
  'task-detail-separator-color': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Color of the dot between the kind, time, tokens and tool uses of the stats line',
  },
  'task-detail-compact-narrow-header-display': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'Display of the compact header when the card is narrower than 24rem: grid puts the cost under the status badge, flex keeps them on one row and cuts the subtitle (Modern)',
  },
  'task-detail-compact-narrow-meta-align': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'Vertical alignment of the cost in a compact header narrower than 24rem, start under the badge by default and center on one row in Modern',
  },
  'task-detail-compact-narrow-status-align': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'Vertical alignment of the status badge next to the cost in a compact header narrower than 24rem, end above the cost by default and center in Modern',
  },
  'task-detail-separator-width': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Width of the dot between the items of the stats line',
  },
  'task-detail-separator-content': {
    component: 'TaskDetail',
    kind: 'other',
    description: 'Text of the separator between the items of the stats line, a quoted string',
  },
  'task-detail-separator-align': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'Alignment of the separator text inside its width, `end` keeps it next to the item',
  },
  'task-detail-stat-font-size': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Font size of the stats line under the title',
  },
  'task-detail-stat-line-height': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Line height of the stats line under the title',
  },
  'task-detail-action-bg': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the Stop and Retry buttons',
  },
  'task-detail-action-color': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Text and icon color of the Stop and Retry buttons',
  },
  'task-detail-action-hover-bg': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the Stop and Retry buttons on hover or press',
  },
  'task-detail-action-hover-color': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Text and icon color of the Stop and Retry buttons on hover or press',
  },
  'task-detail-action-coarse-min-height': {
    component: 'TaskDetail',
    kind: 'length',
    description:
      'Minimum visible height of the Stop and Retry buttons on a touch screen, the hit area stays 40px either way',
  },
  'task-detail-narrow-action-shift': {
    component: 'TaskDetail',
    kind: 'length',
    description:
      'Inline start shift of the first action when the actions wrap under the title, aligns the button with the stats line',
  },
  'task-detail-progress-fill': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the progress bar while the task is not failed',
  },
  'task-detail-stat-time-display': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'Display of the elapsed time in the stats line while the current activity line shows it, `none` moves the time into that line',
  },
  'task-detail-progress-order': {
    component: 'TaskDetail',
    kind: 'number',
    description:
      'Flex order of the progress bar in the summary, `1` puts it below the current activity',
  },
  'task-detail-progress-failed-fill': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the progress bar of a failed task',
  },
  'task-detail-activity-min-height': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Minimum height of the current activity line',
  },
  'task-detail-activity-padding': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Padding inside the current activity line',
  },
  'task-detail-activity-radius': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Corner radius of the current activity line',
  },
  'task-detail-activity-bg': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the current activity line, `transparent` leaves it as plain text',
  },
  'task-detail-activity-outline-width': {
    component: 'TaskDetail',
    kind: 'length',
    description:
      'Width of the outline the current activity line gets in forced colors, where its fill is not drawn',
  },
  'task-detail-activity-color': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Text color of the current activity or of the blockers of a queued task',
  },
  'task-detail-activity-font-weight': {
    component: 'TaskDetail',
    kind: 'number',
    description: 'Font weight of the current activity text',
  },
  'task-detail-activity-wrap': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'White space of the current activity text, `nowrap` keeps it on one line with an ellipsis',
  },
  'task-detail-activity-time-display': {
    component: 'TaskDetail',
    kind: 'other',
    description:
      'Display of the elapsed time at the end of the current activity line, `none` hides it',
  },
  'task-detail-segment-height': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Height of the bar of steps in the compact card',
  },
  'task-detail-segment-gap': {
    component: 'TaskDetail',
    kind: 'length',
    description: 'Space between the steps of the bar in the compact card',
  },
  'task-detail-segment-track': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of a step of the bar in the compact card that has not started',
  },
  'task-detail-segment-done-fill': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of a completed or cancelled step of the bar in the compact card',
  },
  'task-detail-segment-running-fill': {
    component: 'TaskDetail',
    kind: 'color',
    description: 'Fill of the running step of the bar in the compact card',
  },
  'shell-output-panel-radius': {
    component: 'ShellOutput',
    kind: 'length',
    description: 'Corner radius of the tinted panel behind the output log',
  },
  'shell-output-panel-bg': {
    component: 'ShellOutput',
    kind: 'color',
    description: 'Fill of the tinted panel behind the output log inside the kit',
  },
  'shell-output-log-bg': {
    component: 'ShellOutput',
    kind: 'color',
    description:
      'Fill of the log block inside the tinted panel, `transparent` leaves only the panel',
  },
  'shell-output-log-radius': {
    component: 'ShellOutput',
    kind: 'length',
    description: 'Corner radius of the log block inside the tinted panel',
  },
  'shell-output-panel-shadow': {
    component: 'ShellOutput',
    kind: 'shadow',
    description: 'Edge of the tinted panel behind the output log inside the kit',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const TASK_DETAIL_TOKEN_FILES: AeComponentTokenFiles = {
  TaskDetail: {
    prefix: 'task-detail-',
    files: ['tasks/TaskDetail/TaskDetail.module.css'],
  },
  ShellOutput: {
    prefix: 'shell-output-',
    files: ['tools/ShellOutput.module.css'],
  },
};
