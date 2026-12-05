import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_SCHEDULE_COMPONENT_TOKENS = {
  'scheduled-runs-aim-chip-radius': {
    component: 'ScheduledRuns',
    kind: 'length',
    description:
      'Corner radius of the chip that says why the aimed session cannot take the held card',
  },
  'scheduled-runs-aim-chip-shadow': {
    component: 'ScheduledRuns',
    kind: 'shadow',
    description:
      'Edge or shadow of the chip that says why the aimed session cannot take the held card',
  },
  'scheduled-runs-blocked-hatch': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Color of the thin diagonal lines on sessions that cannot take the held card',
  },
  'scheduled-runs-count-bg': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Background of the count chip in the To schedule head',
  },
  'scheduled-runs-count-color': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Text color of the count chip in the To schedule head',
  },
  'scheduled-runs-stack-shadow': {
    component: 'ScheduledRuns',
    kind: 'shadow',
    description: 'Inner edge of the To schedule stack',
  },
  'scheduled-runs-card-bg': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Background of a task card in scheduled runs',
  },
  'scheduled-runs-card-height': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Height of a task card in the stack and in a session',
  },
  'scheduled-runs-card-padding': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Padding of a task card in scheduled runs',
  },
  'scheduled-runs-card-radius': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Corner radius of a task card in scheduled runs',
  },
  'scheduled-runs-card-shadow': {
    component: 'ScheduledRuns',
    kind: 'shadow',
    description: 'Edge or shadow of a task card in scheduled runs',
  },
  'scheduled-runs-card-shadow-hover': {
    component: 'ScheduledRuns',
    kind: 'shadow',
    description: 'Edge or shadow of a task card under the mouse',
  },
  'scheduled-runs-cell-bg': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Background of one session of the week',
  },
  'scheduled-runs-cell-radius': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Corner radius of one session of the week',
  },
  'scheduled-runs-cell-shadow': {
    component: 'ScheduledRuns',
    kind: 'shadow',
    description: 'Inner edge of one session of the week',
  },
  'scheduled-runs-crew-overlap': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'How far the agent toggles in the header overlap each other',
  },
  'scheduled-runs-dim-opacity': {
    component: 'ScheduledRuns',
    kind: 'number',
    description: 'Opacity of the cards of other agents while one agent is picked',
  },
  'scheduled-runs-head-bg': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Background of a day head of the week',
  },
  'scheduled-runs-head-height': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Height of a day head of the week',
  },
  'scheduled-runs-head-padding': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Padding of a day head of the week',
  },
  'scheduled-runs-head-radius': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Corner radius of a day head of the week',
  },
  'scheduled-runs-head-shadow': {
    component: 'ScheduledRuns',
    kind: 'shadow',
    description: 'Inner edge of a day head of the week',
  },
  'scheduled-runs-mark-size': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Size of the logo tile on a task card',
  },
  'scheduled-runs-meter-color': {
    component: 'ScheduledRuns',
    kind: 'color',
    description:
      'Fill of the bar at the foot of a session that shows how much of its limit is booked',
  },
  'scheduled-runs-now-color': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Color of the line and dot that mark the session running now',
  },
  'scheduled-runs-past-opacity': {
    component: 'ScheduledRuns',
    kind: 'number',
    description: 'Opacity of the logo and stat icons of a card in a session that is over',
  },
  'scheduled-runs-stack-bg': {
    component: 'ScheduledRuns',
    kind: 'color',
    description: 'Background of the To schedule stack',
  },
  'scheduled-runs-stack-gap': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Space between the cards of the To schedule stack',
  },
  'scheduled-runs-stack-padding': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Padding of the To schedule stack',
  },
  'scheduled-runs-stack-radius': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Corner radius of the To schedule stack',
  },
  'scheduled-runs-stack-width': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Width of the To schedule stack next to the week',
  },
  'scheduled-runs-title-font-size': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Text size of the heading of scheduled runs and of the title in the details',
  },
  'scheduled-runs-title-line-height': {
    component: 'ScheduledRuns',
    kind: 'length',
    description: 'Line height of the heading of scheduled runs and of the title in the details',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_SCHEDULE_TOKEN_FILES: AeComponentTokenFiles = {
  ScheduledRuns: {
    prefix: 'scheduled-runs-',
    files: [
      'tasks/ScheduledRuns/ScheduledRuns.module.css',
      'tasks/ScheduledRuns/ScheduledRuns.tsx',
    ],
  },
};
