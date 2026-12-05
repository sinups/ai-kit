import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_JOB_QUEUE_COMPONENT_TOKENS = {
  'job-queue-body-bg': {
    component: 'JobQueue',
    kind: 'color',
    description: 'Background of the stats, flow and chart under the header of a job queue',
  },
  'job-queue-header-height': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Minimum height of the header with the title, status, Pause and the worker stepper of a job queue',
  },
  'job-queue-header-padding': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Padding of the header row of a job queue',
  },
  'job-queue-icon-color': {
    component: 'JobQueue',
    kind: 'color',
    description: 'Colour of the stack glyph in front of the title of a job queue',
  },
  'job-queue-title-font-size': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Font size of the title and the queue name in the header of a job queue',
  },
  'job-queue-title-line-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Line height of the title and the queue name in the header of a job queue',
  },
  'job-queue-stepper-shadow': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Ring or shadow around the worker stepper (− N +) of a job queue; none by default',
  },
  'job-queue-resume-color': {
    component: 'JobQueue',
    kind: 'color',
    description: 'Text colour of the Resume button while a job queue is paused',
  },
  'job-queue-stats-padding': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Padding of the band with Waiting, Running, Throughput and Wait p95 of a job queue',
  },
  'job-queue-stat-padding': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Padding of one number in the stats band of a job queue',
  },
  'job-queue-stat-font-size': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Font size of the numbers in the stats band of a job queue',
  },
  'job-queue-stat-line-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Line height of the numbers in the stats band of a job queue',
  },
  'job-queue-well-bg': {
    component: 'JobQueue',
    kind: 'color',
    description:
      'Background of the wells (worker slots, Done and Failed bins, the overflow of the queue) of a job queue',
  },
  'job-queue-well-ring': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Inset ring of the wells of a job queue',
  },
  'job-queue-well-radius': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Corner radius of the overflow well and of the fact list in a job card of a job queue',
  },
  'job-queue-flow-padding': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Padding of the flow with the queue, the workers and the bins of a job queue',
  },
  'job-queue-flow-gap': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Gap between the queue, workers and bins columns of a job queue',
  },
  'job-queue-queue-width': {
    component: 'JobQueue',
    kind: 'other',
    description: 'Grid track of the queue column next to the 2fr workers column of a job queue',
  },
  'job-queue-nothing-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Minimum height of the Nothing waiting message in the queue column of a job queue',
  },
  'job-queue-nothing-height-narrow': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Minimum height of the Nothing waiting message when the job queue is 600px wide or less',
  },
  'job-queue-row-gap': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Gap between queued jobs and between worker slots of a job queue',
  },
  'job-queue-job-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Height of a job button, queued or running, of a job queue',
  },
  'job-queue-job-radius': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Corner radius of a job button and of the rail it runs on in a job queue',
  },
  'job-queue-job-bg': {
    component: 'JobQueue',
    kind: 'color',
    description: 'Background of a job button of a job queue',
  },
  'job-queue-job-shadow': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Ring or shadow of a job button of a job queue',
  },
  'job-queue-job-hover-shadow': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Ring or shadow of a job button under the mouse of a job queue',
  },
  'job-queue-job-open-shadow': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Ring or shadow of the job button whose card is open in a job queue',
  },
  'job-queue-kind-size': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Size of the tinted mark of the job kind (LLM, tool, sub-agent, human) of a job queue',
  },
  'job-queue-kind-radius': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Corner radius of the kind mark and of the bin icons of a job queue',
  },
  'job-queue-mark-size': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Size of the small square for each queued job beyond the visible ones in a job queue',
  },
  'job-queue-mark-radius': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Corner radius of the small squares of the queue overflow of a job queue',
  },
  'job-queue-overflow-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Minimum height of the overflow well under the visible queued jobs of a job queue',
  },
  'job-queue-slot-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Minimum height of a worker slot of a job queue',
  },
  'job-queue-slot-radius': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Corner radius of a worker slot of a job queue',
  },
  'job-queue-who-width': {
    component: 'JobQueue',
    kind: 'other',
    description: 'Share of a worker slot taken by the model tile and name of a job queue',
  },
  'job-queue-model-tile-size': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Size of the model tile in a worker slot of a job queue',
  },
  'job-queue-model-tile-radius': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Corner radius of the model tile in a worker slot of a job queue',
  },
  'job-queue-model-icon-size': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Size of the model icon on its tile in a worker slot of a job queue',
  },
  'job-queue-model-tile-shadow': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Ring or shadow of the model tile in a worker slot of a job queue',
  },
  'job-queue-rail-ring': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Inset ring of the rail a running job sits on in a worker slot of a job queue',
  },
  'job-queue-bin-width': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Width of the Done and Failed column of a job queue',
  },
  'job-queue-bins-offset': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Space above the Done and Failed bins that lines them up with the worker slots of a job queue',
  },
  'job-queue-bin-padding': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Padding of the Done and Failed bins of a job queue',
  },
  'job-queue-bin-radius': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Corner radius of the Done and Failed bins of a job queue',
  },
  'job-queue-bin-icon-size': {
    component: 'JobQueue',
    kind: 'length',
    description:
      'Size of the tinted check and cross icons of the Done and Failed bins of a job queue',
  },
  'job-queue-count-font-size': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Font size of the Done and Failed counts of a job queue',
  },
  'job-queue-count-line-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Line height of the Done and Failed counts of a job queue',
  },
  'job-queue-count-letter-spacing': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Letter spacing of the Done and Failed counts of a job queue',
  },
  'job-queue-chart-padding': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Padding of the queue depth chart of a job queue',
  },
  'job-queue-plot-height': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Height of the plot of the queue depth chart of a job queue',
  },
  'job-queue-line-color': {
    component: 'JobQueue',
    kind: 'color',
    description: 'Colour of the depth line, its area and its end dot in the chart of a job queue',
  },
  'job-queue-line-width': {
    component: 'JobQueue',
    kind: 'length',
    description: 'Stroke width of the depth line in the chart of a job queue',
  },
  'job-queue-area-opacity': {
    component: 'JobQueue',
    kind: 'number',
    description:
      'Opacity of the area under the depth line at its top in the chart of a job queue, from 0 to 1',
  },
  'job-queue-area-fade-opacity': {
    component: 'JobQueue',
    kind: 'number',
    description:
      'Opacity of the area under the depth line at the baseline in the chart of a job queue; lower than the top fades it out',
  },
  'job-queue-band-fill': {
    component: 'JobQueue',
    kind: 'color',
    description: 'Fill of the rate-limited stretches behind the depth chart of a job queue',
  },
  'job-queue-facts-bg': {
    component: 'JobQueue',
    kind: 'color',
    description:
      'Background of the fact list (Waited, Running, Worker, Priority, Attempt) in a job card of a job queue',
  },
  'job-queue-facts-ring': {
    component: 'JobQueue',
    kind: 'shadow',
    description: 'Inset ring of the fact list in a job card of a job queue',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_JOB_QUEUE_TOKEN_FILES: AeComponentTokenFiles = {
  JobQueue: {
    prefix: 'job-queue-',
    files: ['JobQueue/JobQueue.module.css', 'JobQueue/JobQueue.tsx'],
  },
};
