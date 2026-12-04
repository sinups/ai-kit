import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const SETUP_GUIDE_COMPONENT_TOKENS = {
  'setup-guide-count-color': {
    component: 'SetupGuide',
    kind: 'color',
    description:
      'Text color of the done and total counter beside the progress bar of a setup guide',
  },
  'setup-guide-inset-x': {
    component: 'SetupGuide',
    kind: 'length',
    description:
      'Side inset of the header, the progress row and the group headers of a setup guide',
  },
  'setup-guide-marker-border-width': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Border width of the marker circle of a task of a setup guide',
  },
  'setup-guide-padding': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Padding of the card of a setup guide',
  },
  'setup-guide-tasks-indent': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Indent of the tasks under a group header of a setup guide',
  },
  'setup-guide-title-font-weight': {
    component: 'SetupGuide',
    kind: 'number',
    description: 'Font weight of the title of a setup guide',
  },
  'setup-guide-track-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Color of the empty part of the progress bar of a setup guide',
  },
  'setup-guide-radius': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Corner radius of the card of a setup guide',
  },
  'setup-guide-fill-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Color of the filled part of the progress bar of a setup guide',
  },
  'setup-guide-marker-done-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Fill and border of the marker of a finished task in a setup guide',
  },
  'setup-guide-marker-done-icon-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Color of the check icon inside the marker of a finished task in a setup guide',
  },
  'setup-guide-header-padding': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Padding of the header row with the title and the actions of a setup guide',
  },
  'setup-guide-header-min-height': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Minimum height of the header row of a setup guide',
  },
  'setup-guide-header-gap': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Gap between the title and the actions in the header of a setup guide',
  },
  'setup-guide-title-font-size': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Font size of the title of a setup guide',
  },
  'setup-guide-title-line-height': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Line height of the title of a setup guide',
  },
  'setup-guide-actions-gap': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Gap between the Edit link and the icon buttons in the header of a setup guide',
  },
  'setup-guide-edit-font-size': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Font size of the Edit link in the header of a setup guide',
  },
  'setup-guide-edit-padding-x': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Side padding of the Edit link in the header of a setup guide',
  },
  'setup-guide-edit-hover-bg': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Background of the Edit link of a setup guide under the mouse',
  },
  'setup-guide-edit-hover-decoration': {
    component: 'SetupGuide',
    kind: 'other',
    description: 'Text decoration of the Edit link of a setup guide under the mouse',
  },
  'setup-guide-icon-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Color of the header icons and the group chevrons of a setup guide',
  },
  'setup-guide-icon-hover-bg': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Background of a header icon button of a setup guide under the mouse',
  },
  'setup-guide-fold-chevron-display': {
    component: 'SetupGuide',
    kind: 'other',
    description: 'Display of the turning chevron on the minimize button of a setup guide',
  },
  'setup-guide-fold-icon-display': {
    component: 'SetupGuide',
    kind: 'other',
    description:
      'Display of the minimize and expand arrows on the minimize button of a setup guide',
  },
  'setup-guide-progress-padding': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Padding of the row with the progress bar and the counter of a setup guide',
  },
  'setup-guide-progress-gap': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Gap between the progress bar and the counter of a setup guide',
  },
  'setup-guide-progress-folded-rows': {
    component: 'SetupGuide',
    kind: 'other',
    description:
      'Grid rows of the progress row while a setup guide is minimized, 0fr hides it and 1fr keeps it',
  },
  'setup-guide-progress-folded-visibility': {
    component: 'SetupGuide',
    kind: 'other',
    description: 'Visibility of the progress row while a setup guide is minimized',
  },
  'setup-guide-track-size': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Height of the progress bar of a setup guide',
  },
  'setup-guide-fill-end-radius': {
    component: 'SetupGuide',
    kind: 'length',
    description:
      'Radius of the leading end of the filled part of the progress bar of a setup guide',
  },
  'setup-guide-divider-display': {
    component: 'SetupGuide',
    kind: 'other',
    description: 'Display of the line between the progress row and the groups of a setup guide',
  },
  'setup-guide-groups-padding': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Padding around the list of groups of a setup guide',
  },
  'setup-guide-group-radius': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Corner radius of a group and of its header in a setup guide',
  },
  'setup-guide-group-open-bg': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Background of an open group of a setup guide',
  },
  'setup-guide-group-header-min-height': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Minimum height of a group header of a setup guide',
  },
  'setup-guide-group-header-padding': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Padding of a group header of a setup guide',
  },
  'setup-guide-group-header-gap': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Gap between the group title and its chevron in a setup guide',
  },
  'setup-guide-row-align': {
    component: 'SetupGuide',
    kind: 'other',
    description: 'Vertical alignment of the content of group headers and tasks of a setup guide',
  },
  'setup-guide-row-icon-offset': {
    component: 'SetupGuide',
    kind: 'length',
    description:
      'Top offset of the chevron and the task marker so they sit on the first line of a setup guide row',
  },
  'setup-guide-row-hover-bg': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Background of a group header or an open task of a setup guide under the mouse',
  },
  'setup-guide-open-header-hover-bg': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Background of the header of an open group of a setup guide under the mouse',
  },
  'setup-guide-label-white-space': {
    component: 'SetupGuide',
    kind: 'other',
    description:
      'White space of group titles and task labels of a setup guide, nowrap cuts them and pre-line wraps them',
  },
  'setup-guide-tasks-inset-end': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'End inset of the task list of a group of a setup guide',
  },
  'setup-guide-tasks-padding-bottom': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Bottom padding of the task list of a group of a setup guide',
  },
  'setup-guide-task-min-height': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Minimum height of a task row of a setup guide',
  },
  'setup-guide-task-padding': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Padding of a task row of a setup guide',
  },
  'setup-guide-task-gap': {
    component: 'SetupGuide',
    kind: 'length',
    description: 'Gap between the marker and the label of a task of a setup guide',
  },
  'setup-guide-marker-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Border color of the marker of the open task of a setup guide',
  },
  'setup-guide-marker-hover-color': {
    component: 'SetupGuide',
    kind: 'color',
    description: 'Border color of the marker of the open task of a setup guide under the mouse',
  },
  'setup-guide-done-color': {
    component: 'SetupGuide',
    kind: 'color',
    description:
      'Text color of the label of a finished task and the title of a finished group of a setup guide',
  },
  'setup-guide-control-size': {
    component: 'SetupGuide',
    kind: 'length',
    description:
      'Width and height of the header icon buttons and height of the Edit link of a setup guide',
  },
  'setup-guide-edit-transition-property': {
    component: 'SetupGuide',
    kind: 'other',
    description:
      'Properties of the Edit link of a setup guide that change smoothly on hover, as transition-property',
  },
  'setup-guide-group-transition-property': {
    component: 'SetupGuide',
    kind: 'other',
    description:
      'Properties of a group of a setup guide that change smoothly when it opens, as transition-property',
  },
  'setup-guide-group-unfold-duration': {
    component: 'SetupGuide',
    kind: 'duration',
    description: 'Time a group of a setup guide takes to unfold and fold',
  },
  'setup-guide-chevron-duration': {
    component: 'SetupGuide',
    kind: 'duration',
    description: 'Time the chevron of a group of a setup guide takes to turn',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const SETUP_GUIDE_TOKEN_FILES: AeComponentTokenFiles = {
  SetupGuide: {
    prefix: 'setup-guide-',
    files: ['onboarding/SetupGuide/SetupGuide.module.css', 'onboarding/SetupGuide/SetupGuide.tsx'],
  },
};
