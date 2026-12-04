import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const PROGRESS_TRACKER_COMPONENT_TOKENS = {
  'progress-tracker-bar-height': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Height of the progress bar of a progress tracker',
  },
  'progress-tracker-check-border-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Border color of the check circle of a step that is not done',
  },
  'progress-tracker-check-border-width': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Border width of the check circle of a step',
  },
  'progress-tracker-check-done-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Fill and border color of the check circle of a done step',
  },
  'progress-tracker-check-done-icon-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Color of the check icon inside the circle of a done step',
  },
  'progress-tracker-check-icon-size': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Size of the check mark inside the check circle of a step',
  },
  'progress-tracker-check-size': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Diameter of the check circle of a step',
  },
  'progress-tracker-count-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Text color of the done and total counter in the header of a progress tracker',
  },
  'progress-tracker-count-font-size': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Text size of the done and total counter in the header of a progress tracker',
  },
  'progress-tracker-fill-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Color of the filled part of the progress bar of a progress tracker',
  },
  'progress-tracker-font-size': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Base text size of a progress tracker, inherit to take it from the parent',
  },
  'progress-tracker-gap': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Space between the header, the progress bar and the step list',
  },
  'progress-tracker-inset-x': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Side inset of the header and the progress bar inside a progress tracker',
  },
  'progress-tracker-padding': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Padding of the card of a progress tracker',
  },
  'progress-tracker-step-gap': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Space between the check circle, the label and the icon of a step',
  },
  'progress-tracker-step-padding': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Padding of a step row of a progress tracker',
  },
  'progress-tracker-title-font-size': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Text size of the title of a progress tracker',
  },
  'progress-tracker-title-line-height': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Line height of the title of a progress tracker',
  },
  'progress-tracker-title-overflow': {
    component: 'ProgressTracker',
    kind: 'other',
    description:
      'Overflow of the tracker title: hidden cuts a long title with an ellipsis, visible wraps it',
  },
  'progress-tracker-title-white-space': {
    component: 'ProgressTracker',
    kind: 'other',
    description: 'Wrapping of the tracker title: nowrap keeps it on one line, inherit lets it wrap',
  },
  'progress-tracker-title-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description:
      'Text color of the title of a progress tracker, inherit to take the card text color',
  },
  'progress-tracker-muted-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description:
      'Muted text color of a progress tracker: the empty line and, unless set apart, the labels of done steps',
  },
  'progress-tracker-sweep-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description:
      'Color of the light that sweeps once along the filled part of the bar after a change',
  },
  'progress-tracker-track-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Color of the empty part of the progress bar of a progress tracker',
  },
  'progress-tracker-radius': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Corner radius of the card of a progress tracker',
  },
  'progress-tracker-appear': {
    component: 'ProgressTracker',
    kind: 'other',
    description: 'Keyframes the card appears with, none in Default',
  },
  'progress-tracker-bar-offset': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Extra space above the progress bar, added to the gap under the header',
  },
  'progress-tracker-bar-radius': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Corner radius of the progress bar and its filled part',
  },
  'progress-tracker-check-stroke': {
    component: 'ProgressTracker',
    kind: 'number',
    description: 'Stroke width of the check mark inside the circle of a done step',
  },
  'progress-tracker-digit-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Text color of the done number in the counter of a progress tracker',
  },
  'progress-tracker-done-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Text color of the label of a done step',
  },
  'progress-tracker-icon-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Color of the icon at the end of a step row',
  },
  'progress-tracker-icon-size': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Size of the icon at the end of a step row',
  },
  'progress-tracker-max-width': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Widest the card of a progress tracker grows',
  },
  'progress-tracker-step-hover-bg': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Background of a step row under the mouse pointer',
  },
  'progress-tracker-step-spacing': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Space between two step rows',
  },
  'progress-tracker-strike-color': {
    component: 'ProgressTracker',
    kind: 'color',
    description: 'Color of the line that strikes the label of a done step through',
  },
  'progress-tracker-strike-offset': {
    component: 'ProgressTracker',
    kind: 'other',
    description:
      'Vertical position of the strike line in the label of a done step, as a percentage of the line box',
  },
  'progress-tracker-strike-width': {
    component: 'ProgressTracker',
    kind: 'length',
    description: 'Thickness of the line that strikes the label of a done step through',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const PROGRESS_TRACKER_TOKEN_FILES: AeComponentTokenFiles = {
  ProgressTracker: {
    prefix: 'progress-tracker-',
    files: ['onboarding/ProgressTracker/ProgressTracker.module.css'],
  },
};
