import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_ISSUES_COMPONENT_TOKENS = {
  'issue-stack-card-padding': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Padding of an issue card',
  },
  'issue-stack-card-radius': {
    component: 'IssueStack',
    kind: 'length',
    description:
      'Corner radius of an issue card, of its loading placeholder and of the focus ring of the stack; the strips of the cycle keep the tool radius',
  },
  'issue-stack-depth': {
    component: 'IssueStack',
    kind: 'number',
    description: 'How many cards peek out behind the front one in the stack, up to 3',
  },
  'issue-stack-diff-added-color': {
    component: 'IssueStack',
    kind: 'color',
    description:
      'Color of the added lines count in the foot of an issue card; the diff added color by default, the muted text color in Modern',
  },
  'issue-stack-diff-removed-color': {
    component: 'IssueStack',
    kind: 'color',
    description:
      'Color of the removed lines count in the foot of an issue card; the diff removed color by default, the muted text color in Modern',
  },
  'issue-stack-foot-gap': {
    component: 'IssueStack',
    kind: 'length',
    description:
      'Space between the text of an issue card and its line of priority, users and agent',
  },
  'issue-stack-front-shadow': {
    component: 'IssueStack',
    kind: 'shadow',
    description: 'Shadow of the issue card in front; the cards behind keep the card shadow',
  },
  'issue-stack-gap': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Space between the stack and the Previous and Next buttons under it',
  },
  'issue-stack-head-gap': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Space between the head of an issue card (tile, ref, time) and its title',
  },
  'issue-stack-max-width': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Largest width of an issue stack',
  },
  'issue-stack-meta-gap': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Space between the marks in the bottom line of an issue card',
  },
  'issue-stack-move-duration': {
    component: 'IssueStack',
    kind: 'duration',
    description: 'How long the cards of an issue stack take to move to their new place',
  },
  'issue-stack-peek': {
    component: 'IssueStack',
    kind: 'length',
    description: 'How far each card behind peeks out above the one in front of it',
  },
  'issue-stack-peek-1-opacity': {
    component: 'IssueStack',
    kind: 'number',
    description: 'Opacity of the first card behind the front one',
  },
  'issue-stack-peek-2-opacity': {
    component: 'IssueStack',
    kind: 'number',
    description: 'Opacity of the second card behind the front one',
  },
  'issue-stack-peek-3-opacity': {
    component: 'IssueStack',
    kind: 'number',
    description: 'Opacity of the third card behind the front one, 0 hides it',
  },
  'issue-stack-peek-scale': {
    component: 'IssueStack',
    kind: 'number',
    description: 'How much smaller each card behind gets, as a share of the front card',
  },
  'issue-stack-skeleton-height': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Height of the loading placeholder and of the empty state of an issue stack',
  },
  'issue-stack-strip-gap': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Space between a strip and the open card in the cycle',
  },
  'issue-stack-strip-height': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Height of the strip of the next or the previous issue in the cycle',
  },
  'issue-stack-strip-inset': {
    component: 'IssueStack',
    kind: 'length',
    description: 'How much narrower a strip is than the open card on each side in the cycle',
  },
  'issue-stack-strip-padding': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Padding of the strip of the next or the previous issue in the cycle',
  },
  'issue-stack-strip-tile-size': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Size of the tile of the kind of work on a strip in the cycle',
  },
  'issue-stack-text-font-size': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Font size of the text under the title of an issue card',
  },
  'issue-stack-text-line-height': {
    component: 'IssueStack',
    kind: 'length',
    description:
      'Line height of the text under the title of an issue card; the card keeps two lines of it',
  },
  'issue-stack-tile-icon-size': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Size of the glyph of the kind of work on its tile',
  },
  'issue-stack-tile-radius': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Corner radius of the tile of the kind of work',
  },
  'issue-stack-tile-size': {
    component: 'IssueStack',
    kind: 'length',
    description: 'Size of the tile of the kind of work in the head of an issue card',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_ISSUES_TOKEN_FILES: AeComponentTokenFiles = {
  IssueStack: {
    prefix: 'issue-stack-',
    files: ['IssueStack/IssueStack.module.css', 'IssueStack/IssueStack.tsx'],
  },
};
