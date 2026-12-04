import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_RESEARCH_COMPONENT_TOKENS = {
  'research-progress-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description:
      'Surface of the research card, also the ring around cite tiles and the fill of the wire ports',
  },
  'research-progress-body-padding': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Padding around the two columns of the research card',
  },
  'research-progress-cite-overlap': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Space between the cite tiles of a section; a negative value stacks them',
  },
  'research-progress-column-gap': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Space between the source column and the report column, where the wire runs',
  },
  'research-progress-column-head-inline': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Side padding of the Sources and Report heads',
  },
  'research-progress-columns': {
    component: 'ResearchProgress',
    kind: 'other',
    description: 'Grid columns of the source and report columns on a wide card',
  },
  'research-progress-done-check-size': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Size of the check of a written section',
  },
  'research-progress-done-check-stroke': {
    component: 'ResearchProgress',
    kind: 'number',
    description: 'Stroke width of the check of a written section',
  },
  'research-progress-done-mark-color': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Color of the check of a written section',
  },
  'research-progress-done-mark-fill': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Fill of the disc behind the check of a written section',
  },
  'research-progress-done-mark-size': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Side of the disc that holds the check of a written section',
  },
  'research-progress-done-time-display': {
    component: 'ResearchProgress',
    kind: 'other',
    description: 'CSS display of the elapsed time once the run is done; none hides it',
  },
  'research-progress-foot-height': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Minimum height of the footer with the counters',
  },
  'research-progress-foot-padding': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Padding of the footer with the counters',
  },
  'research-progress-head-height': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Minimum height of the header with the agent, the time and Stop',
  },
  'research-progress-head-padding': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Padding of the header with the agent, the time and Stop',
  },
  'research-progress-inline': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Side padding of the error row under the header',
  },
  'research-progress-mark-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of the highlighted words in the quoted passage of the source card',
  },
  'research-progress-mark-color': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Text color of the highlighted words in the quoted passage',
  },
  'research-progress-mark-padding': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Padding around the highlighted words in the quoted passage',
  },
  'research-progress-mark-radius': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Corner radius of the highlighted words in the quoted passage',
  },
  'research-progress-model-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of the model chip after the agent name',
  },
  'research-progress-model-radius': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Corner radius of the model chip after the agent name',
  },
  'research-progress-number-color': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Color of the numbers in the footer counters',
  },
  'research-progress-queued-opacity': {
    component: 'ResearchProgress',
    kind: 'number',
    description: 'Opacity of the logo tile of queued and skipped sources',
  },
  'research-progress-quote-radius': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Corner radius of the quoted passage in the source card',
  },
  'research-progress-quote-shadow': {
    component: 'ResearchProgress',
    kind: 'shadow',
    description: 'Edge of the quoted passage in the source card',
  },
  'research-progress-radius': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Corner radius of the research card',
  },
  'research-progress-ring-color': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Color of the written part of the sections ring in the footer',
  },
  'research-progress-ring-track': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Color of the track of the sections ring in the footer',
  },
  'research-progress-section-active-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of the section being written',
  },
  'research-progress-section-active-shadow': {
    component: 'ResearchProgress',
    kind: 'shadow',
    description: 'Edge of the section being written',
  },
  'research-progress-section-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of a report section',
  },
  'research-progress-section-border': {
    component: 'ResearchProgress',
    kind: 'other',
    description: 'Border of a report section',
  },
  'research-progress-section-gap': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Space between the report sections',
  },
  'research-progress-section-padding': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Padding of a report section',
  },
  'research-progress-section-queued-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of a section waiting for sources',
  },
  'research-progress-section-queued-shadow': {
    component: 'ResearchProgress',
    kind: 'shadow',
    description: 'Edge of a section waiting for sources',
  },
  'research-progress-section-radius': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Corner radius of a report section',
  },
  'research-progress-section-shadow': {
    component: 'ResearchProgress',
    kind: 'shadow',
    description: 'Edge of a report section',
  },
  'research-progress-section-text-gap': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Space between the state mark and the text of a report section',
  },
  'research-progress-source-active-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of the source being read',
  },
  'research-progress-source-gap': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Space between the logo, the text and the state of a source row',
  },
  'research-progress-source-height': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Height of a source row; the source list is a whole number of rows tall',
  },
  'research-progress-source-hover-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of a source row under the pointer',
  },
  'research-progress-source-line-height': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Line height of the source title',
  },
  'research-progress-source-open-bg': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Background of the source row whose card is open',
  },
  'research-progress-source-open-shadow': {
    component: 'ResearchProgress',
    kind: 'shadow',
    description: 'Edge of the source row whose card is open',
  },
  'research-progress-source-padding': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Padding of a source row',
  },
  'research-progress-source-radius': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Corner radius of a source row',
  },
  'research-progress-spinner-color': {
    component: 'ResearchProgress',
    kind: 'color',
    description:
      'Color of the ring of the source being read and the mark of the section being written',
  },
  'research-progress-stat-gap': {
    component: 'ResearchProgress',
    kind: 'length',
    description: 'Space between the counters in the footer',
  },
  'research-progress-wire-color': {
    component: 'ResearchProgress',
    kind: 'color',
    description: 'Color of the wire from the source being read to the section being written',
  },
  'research-progress-wire-display': {
    component: 'ResearchProgress',
    kind: 'other',
    description: 'CSS display of the wire between the columns; none hides it',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_RESEARCH_TOKEN_FILES: AeComponentTokenFiles = {
  ResearchProgress: {
    prefix: 'research-progress-',
    files: [
      'ResearchProgress/ResearchProgress.module.css',
      'ResearchProgress/ResearchProgress.tsx',
    ],
  },
};
