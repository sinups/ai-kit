import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const token = (kind: AeComponentTokenMeta['kind'], description: string): AeComponentTokenMeta => ({
  component: 'FindingsFeed',
  kind,
  description,
});

export const NEW_FINDINGS_COMPONENT_TOKENS = {
  'findings-feed-header-padding': token('length', 'Padding of the header row of a findings feed'),
  'findings-feed-header-gap': token(
    'length',
    'Space between the mark, the title, the checks and the totals in the header of a findings feed',
  ),
  'findings-feed-spark-color': token(
    'color',
    'Color of the mark before the title of a findings feed',
  ),
  'findings-feed-title-font-size': token('length', 'Text size of the title of a findings feed'),
  'findings-feed-title-line-height': token('length', 'Line height of the title of a findings feed'),
  'findings-feed-title-color': token('color', 'Text color of the title of a findings feed'),
  'findings-feed-total-danger-color': token(
    'color',
    'Text color of the critical total in the header of a findings feed',
  ),
  'findings-feed-total-warning-color': token(
    'color',
    'Text color of the warning total in the header of a findings feed',
  ),
  'findings-feed-body-bg': token(
    'color',
    'Background of the agents and the feed under the header of a findings feed',
  ),
  'findings-feed-agents-padding': token(
    'length',
    'Padding around the agent rows of a findings feed',
  ),
  'findings-feed-agent-height': token('length', 'Fixed height of an agent row of a findings feed'),
  'findings-feed-agent-padding': token('length', 'Padding of an agent row of a findings feed'),
  'findings-feed-agent-gap': token(
    'length',
    'Space between the avatar, the name, the bar and the counts of an agent row',
  ),
  'findings-feed-row-radius': token(
    'length',
    'Corner radius of the highlight behind an agent row and a finding of a findings feed',
  ),
  'findings-feed-row-hover-bg': token(
    'color',
    'Background of an agent row or a finding under the mouse pointer',
  ),
  'findings-feed-row-selected-bg': token(
    'color',
    'Background of the agent row whose findings the feed is filtered to',
  ),
  'findings-feed-dim-opacity': token(
    'number',
    'Opacity of the bar and severity marks of the other agent rows while the feed is filtered to one agent; their text turns muted instead',
  ),
  'findings-feed-name-line-height': token(
    'length',
    'Line height of the agent name of an agent row',
  ),
  'findings-feed-track-width': token('length', 'Width of the progress bar of an agent row'),
  'findings-feed-fill-running': token(
    'color',
    'Fill of the progress bar of an agent that is running',
  ),
  'findings-feed-fill-running-edge': token(
    'shadow',
    'Inner edge of the progress bar of an agent that is running',
  ),
  'findings-feed-fill-done': token('color', 'Fill of the progress bar of an agent that is done'),
  'findings-feed-fill-done-edge': token(
    'shadow',
    'Inner edge of the progress bar of an agent that is done',
  ),
  'findings-feed-fill-failed': token('color', 'Fill of the progress bar of an agent that failed'),
  'findings-feed-fill-failed-edge': token(
    'shadow',
    'Inner edge of the progress bar of an agent that failed',
  ),
  'findings-feed-mark-size': token(
    'length',
    'Size of the severity mark in the agent counts and before a finding',
  ),
  'findings-feed-feed-head-height': token(
    'length',
    'Height of the row with the Latest findings title and the agent filter',
  ),
  'findings-feed-feed-head-padding': token(
    'length',
    'Padding of the row with the Latest findings title and the agent filter',
  ),
  'findings-feed-feed-margin': token('length', 'Side margin of the list of findings'),
  'findings-feed-feed-padding-bottom': token('length', 'Space under the last finding of the feed'),
  'findings-feed-slot-height': token('length', 'Fixed height of a finding row of the feed'),
  'findings-feed-finding-padding': token('length', 'Padding of a finding row of the feed'),
  'findings-feed-finding-gap': token(
    'length',
    'Space between the mark, the text, the agent and the age of a finding row',
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_FINDINGS_TOKEN_FILES: AeComponentTokenFiles = {
  FindingsFeed: {
    prefix: 'findings-feed-',
    files: ['FindingsFeed/FindingsFeed.module.css', 'FindingsFeed/FindingsFeed.tsx'],
    shared: [
      'status-badge-dot-label-color',
      'status-badge-dot-label-danger',
      'status-badge-dot-label-warning',
    ],
  },
};
