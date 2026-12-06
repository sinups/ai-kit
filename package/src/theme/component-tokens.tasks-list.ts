import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const TASKS_LIST_COMPONENT_TOKENS = {
  'task-list-row-bg': {
    component: 'TaskList',
    kind: 'color',
    description: 'Fill of a task row, `transparent` leaves the row without a surface',
  },
  'task-list-row-shadow': {
    component: 'TaskList',
    kind: 'shadow',
    description: 'Shadow and edge of a task row at rest',
  },
  'task-list-row-hover-shadow': {
    component: 'TaskList',
    kind: 'shadow',
    description: 'Shadow and edge of a task row under the pointer',
  },
  'task-list-row-selected-shadow': {
    component: 'TaskList',
    kind: 'shadow',
    description: 'Shadow and edge of the selected task row',
  },
  'task-list-row-focus-shadow': {
    component: 'TaskList',
    kind: 'shadow',
    description:
      'Shadow and focus ring of the task row that has keyboard focus, drawn on the row so its fill does not hide the ring',
  },
  'task-list-mark-success-fill': {
    component: 'TaskList',
    kind: 'color',
    description: 'Fill of the completed status mark in the status line of a task row',
  },
  'task-list-mark-success-color': {
    component: 'TaskList',
    kind: 'color',
    description: 'Color of the check in the completed status mark of a task row',
  },
  'task-list-failed-label-color': {
    component: 'TaskList',
    kind: 'color',
    description:
      'Color of the status word and time of a failed task; the mark itself stays in the danger color',
  },
  'task-list-row-outline-width': {
    component: 'TaskList',
    kind: 'length',
    description:
      'Width of the outline a task row gets in forced colors, where its shadow is not drawn',
  },
  'task-list-row-radius': {
    component: 'TaskList',
    kind: 'length',
    description: 'Corner radius of a task row and of its focus ring',
  },
  'task-list-row-padding': {
    component: 'TaskList',
    kind: 'length',
    description: 'Padding inside a task row',
  },
  'task-list-row-gap': {
    component: 'TaskList',
    kind: 'length',
    description:
      'Space between task rows of one group, and between the group header and its first row',
  },
  'task-list-group-gap': {
    component: 'TaskList',
    kind: 'length',
    description: 'Space between the groups of the task list',
  },
  'task-list-group-bg': {
    component: 'TaskList',
    kind: 'color',
    description: 'Fill of the lane behind a group of task rows',
  },
  'task-list-group-radius': {
    component: 'TaskList',
    kind: 'length',
    description: 'Corner radius of the lane behind a group of task rows',
  },
  'task-list-group-padding': {
    component: 'TaskList',
    kind: 'length',
    description: 'Padding between the lane of a task group and its rows',
  },
  'task-list-group-label-padding': {
    component: 'TaskList',
    kind: 'length',
    description: 'Padding around the header of a task group',
  },
  'task-list-group-count-display': {
    component: 'TaskList',
    kind: 'other',
    description: 'Whether a task group header shows the number of its tasks, `none` hides it',
  },
  'task-list-group-count-bg': {
    component: 'TaskList',
    kind: 'color',
    description: 'Fill of the number of tasks in a group header',
  },
  'task-list-group-count-color': {
    component: 'TaskList',
    kind: 'color',
    description: 'Text color of the number of tasks in a group header',
  },
  'task-list-lane-min-width': {
    component: 'TaskList',
    kind: 'length',
    description:
      'Narrowest lane of the board layout before the lanes wrap under each other: 300px in Default, where a row keeps its tile, time and menu on the title line, 220px in Modern',
  },
  'task-list-lane-label-justify': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Alignment of the group header inside a lane of the board layout, `center` centres it',
  },
  'task-list-lane-mark-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether a four-pointed star is drawn before the header of a lane of the board layout: `inline-block` draws it, `none` hides it; screen readers skip it',
  },
  'task-list-lane-mark-color': {
    component: 'TaskList',
    kind: 'color',
    description: 'Color of the mark before the header of a lane of the board layout',
  },
  'task-list-lane-edge-margin': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Margin that pushes the lane mark to the start and the task count to the end of a board lane header, `auto` keeps the label centred between them; set it only together with `task-list-lane-mark-display`',
  },
  'task-list-title-font-weight': {
    component: 'TaskList',
    kind: 'number',
    description: 'Weight of the title of a task row',
  },
  'task-list-tile-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether a task row shows the kind icon on a tile to the left of the text, `none` hides it',
  },
  'task-list-kind-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether the title of a task row starts with the kind icon in the color of the status, `none` hides it',
  },
  'task-list-actions-position': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether the actions menu of a task row sits in the row (`static`) or in its top corner (`absolute`)',
  },
  'task-list-actions-top': {
    component: 'TaskList',
    kind: 'length',
    description:
      'Distance from the top of a task row to its actions menu when it sits in the corner',
  },
  'task-list-actions-end': {
    component: 'TaskList',
    kind: 'length',
    description:
      'Distance from the far edge of a task row to its actions menu when it sits in the corner',
  },
  'task-list-title-inset-end': {
    component: 'TaskList',
    kind: 'length',
    description: 'Room the title of a task row leaves for the actions menu in the corner',
  },
  'task-list-badge-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether a finished task shows its status as a badge next to the title, `none` hides it',
  },
  'task-list-meta-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether a task row shows subtasks, time and progress to the right of the text, `none` hides them',
  },
  'task-list-status-row-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Whether a task row ends with a line of status mark, word, time and counters, `none` hides it',
  },
  'task-list-description-display': {
    component: 'TaskList',
    kind: 'other',
    description:
      'Box model of the second line of a task row: `block` for one line cut by width, `-webkit-box` to clamp lines',
  },
  'task-list-description-wrap': {
    component: 'TaskList',
    kind: 'other',
    description: 'Whether the second line of a task row wraps: `nowrap` or `normal`',
  },
  'task-list-description-lines': {
    component: 'TaskList',
    kind: 'number',
    description: 'Lines the second line of a task row may take when it wraps',
  },
  'task-list-description-gap': {
    component: 'TaskList',
    kind: 'length',
    description: 'Space between the title of a task row and its second line',
  },
  'task-list-text-inset': {
    component: 'TaskList',
    kind: 'length',
    description:
      'Indent of the second line and the status line of a task row, so they start under the title text; ignored when the row is narrower than 20rem',
  },
  'task-list-description-font-size': {
    component: 'TaskList',
    kind: 'length',
    description: 'Font size of the second line of a task row',
  },
  'task-list-description-line-height': {
    component: 'TaskList',
    kind: 'length',
    description: 'Line height of the second line of a task row',
  },
  'task-list-rows-min-height': {
    component: 'TaskList',
    kind: 'length',
    description: 'Minimum height of a line of the `rows` layout',
  },
  'task-list-rows-idle-tone': {
    component: 'TaskList',
    kind: 'color',
    description:
      'Ring color of a queued or cancelled task in the `rows` layout; its track is the same color at 28%',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const TASKS_LIST_TOKEN_FILES: AeComponentTokenFiles = {
  TaskList: {
    prefix: 'task-list-',
    files: ['tasks/TaskList/TaskList.module.css'],
    shared: [
      'entity-list-row-padding',
      'entity-list-group-gap',
      'entity-list-gap',
      'entity-list-group-label-padding',
      'entity-list-title-font-weight',
      'entity-list-row-transition-duration',
      'row-radius',
      'status-mark-success-fill',
      'status-mark-success-color',
    ],
  },
};
