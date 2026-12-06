import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const token = (kind: AeComponentTokenMeta['kind'], description: string): AeComponentTokenMeta => ({
  component: 'CommitTrail',
  kind,
  description,
});

export const NEW_COMMITS_COMPONENT_TOKENS = {
  'commit-trail-header-height': token('length', 'Smallest height of the header of a commit trail'),
  'commit-trail-header-padding': token('length', 'Padding of the header of a commit trail'),
  'commit-trail-header-gap': token(
    'length',
    'Space between the branch and the commit count in the header of a commit trail'
  ),
  'commit-trail-header-rule-display': token(
    'other',
    'Display of the line under the header of a commit trail, none hides it'
  ),
  'commit-trail-title-font-size': token(
    'length',
    'Text size of the branch title of a commit trail'
  ),
  'commit-trail-title-line-height': token(
    'length',
    'Line height of the branch title of a commit trail'
  ),
  'commit-trail-title-color': token('color', 'Text color of the branch title of a commit trail'),
  'commit-trail-chevron-color': token(
    'color',
    'Color of the chevron of the branch switcher of a commit trail'
  ),
  'commit-trail-body-bg': token('color', 'Background of the list of commits under the header'),
  'commit-trail-empty-padding': token(
    'length',
    'Padding of the empty state (No commits yet) that takes the place of the list'
  ),
  'commit-trail-list-padding': token('length', 'Padding around the commit rows of a commit trail'),
  'commit-trail-row-height': token('length', 'Height of a commit row of a commit trail'),
  'commit-trail-sub-height': token(
    'length',
    'Height of a row of a commit a merge brought in, inside a commit trail'
  ),
  'commit-trail-row-padding': token('length', 'Side padding of a commit row of a commit trail'),
  'commit-trail-row-radius': token(
    'length',
    'Corner radius of the highlight behind a commit row of a commit trail'
  ),
  'commit-trail-marker-gap': token(
    'length',
    'Space between the marker on the trail and the commit message'
  ),
  'commit-trail-line-width': token('length', 'Width of the trail line between commit markers'),
  'commit-trail-line-color': token(
    'color',
    'Color of the trail line, the branch line of a merge and its commit dots'
  ),
  'commit-trail-line-idle': token(
    'color',
    'Color of the trail line under a commit that is still being written'
  ),
  'commit-trail-branch-offset': token(
    'length',
    'How far the branch line of an open merge bends away from the trail'
  ),
  'commit-trail-marker-bg': token('color', 'Fill of the round marker of a landed commit'),
  'commit-trail-check-color': token('color', 'Color of the check in the marker of a landed commit'),
  'commit-trail-check-stroke': token(
    'number',
    'Stroke width of the check in the marker of a landed commit'
  ),
  'commit-trail-pending-color': token(
    'color',
    'Color of the turning ring of a commit that is still being written'
  ),
  'commit-trail-committing-color': token(
    'color',
    'Text color of the Committing label of a commit that is still being written'
  ),
  'commit-trail-message-color': token('color', 'Text color of the message of a closed commit row'),
  'commit-trail-row-hover-bg': token('color', 'Background of a commit row under the mouse pointer'),
  'commit-trail-open-bg': token('color', 'Background of the row of the open commit'),
  'commit-trail-dim-opacity': token(
    'number',
    'Opacity of the markers and chip icons of the other rows while a commit is open'
  ),
  'commit-trail-ref-padding': token(
    'length',
    'Padding of a file or branch chip in a commit message and of a release tag'
  ),
  'commit-trail-ref-radius': token(
    'length',
    'Corner radius of a file or branch chip in a commit message'
  ),
  'commit-trail-ref-bg': token('color', 'Background of a file or branch chip in a commit message'),
  'commit-trail-ref-edge': token(
    'color',
    'Color of the thin inner edge of a file or branch chip in a commit message'
  ),
  'commit-trail-ref-font-size': token(
    'length',
    'Text size of a file or branch chip in a commit message'
  ),
  'commit-trail-fold-opacity': token(
    'number',
    'Opacity of the fold chevron of a merge row at rest, before hover or focus'
  ),
  'commit-trail-body-line-height': token(
    'length',
    'Line height of the body of the commit message in an open commit'
  ),
  'commit-trail-body-gap': token(
    'length',
    'Space above the body of the commit message in an open commit'
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_COMMITS_TOKEN_FILES: AeComponentTokenFiles = {
  CommitTrail: {
    prefix: 'commit-trail-',
    files: ['CommitTrail/CommitTrail.module.css', 'CommitTrail/CommitTrail.tsx'],
    shared: ['spinner-color'],
  },
};
