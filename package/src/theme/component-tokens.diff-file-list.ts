import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const DIFF_FILE_LIST_COMPONENT_TOKENS = {
  'diff-file-list-row-hover-bg': {
    component: 'DiffFileList',
    kind: 'color',
    description:
      'Background of a file row or a tree row under the pointer in the list of changed files',
  },
  'diff-file-list-row-transition-duration': {
    component: 'DiffFileList',
    kind: 'duration',
    description:
      'Time the background of a list row or a tree row takes to change in the list of changed files',
  },
  'diff-file-list-title-font-size': {
    component: 'DiffFileList',
    kind: 'length',
    description:
      'Text size of the file name in the flat list and of the file and folder names in the tree',
  },
  'diff-file-list-filter-width': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Width of the status filter next to the summary of changed files',
  },
  'diff-file-list-filter-touch-width': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Width of the status filter on a touch screen, where its text is larger',
  },
  'diff-file-list-indent': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Shift of each nested level of the folder tree of changed files',
  },
  'diff-file-list-node-gap': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Gap between the chevron, the icon, the name and the counts of a tree row',
  },
  'diff-file-list-node-min-height': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Smallest height of a row of the folder tree of changed files',
  },
  'diff-file-list-node-padding-block': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Space above and below the content of a row of the folder tree',
  },
  'diff-file-list-node-padding-inline': {
    component: 'DiffFileList',
    kind: 'length',
    description:
      'Space at the start and the end of a row of the folder tree, before the level shift',
  },
  'diff-file-list-node-radius': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Corner radius of the hover and selection background of a tree row',
  },
  'diff-file-list-node-selected-bg': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Background of the selected file in the folder tree of changed files',
  },
  'diff-file-list-chevron-size': {
    component: 'DiffFileList',
    kind: 'length',
    description:
      'Box of the folder chevron, also kept empty in front of a file so names of one level line up',
  },
  'diff-file-list-chevron-color': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Color of the chevron that opens and closes a folder of the tree',
  },
  'diff-file-list-icon-color': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Color of the folder icon in the tree of changed files',
  },
  'diff-file-list-name-line-height': {
    component: 'DiffFileList',
    kind: 'length',
    description: 'Line height of the file and folder names in the tree of changed files',
  },
  'diff-file-list-name-color': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Color of a file name in the folder tree of changed files',
  },
  'diff-file-list-folder-color': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Color of a folder name in the tree of changed files',
  },
  'diff-file-list-guide-color': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Vertical guide line under an open folder of the tree, transparent when hidden',
  },
  'diff-file-list-guide-active-color': {
    component: 'DiffFileList',
    kind: 'color',
    description: 'Guide line of the open folder that holds the selected file',
  },
  'diff-file-list-chevron-duration': {
    component: 'DiffFileList',
    kind: 'duration',
    description: 'Time the folder chevron takes to turn when a folder of the tree opens or closes',
  },
  'diff-file-list-tree-bar-display': {
    component: 'DiffFileList',
    kind: 'other',
    description:
      'Whether a tree row shows the bar of its added and removed lines when it has room: flex or none',
  },
  'diff-file-list-open-folder-icon-display': {
    component: 'DiffFileList',
    kind: 'other',
    description: 'Whether an open folder of the tree shows the open-folder icon: block or none',
  },
  'diff-file-list-closed-folder-icon-display': {
    component: 'DiffFileList',
    kind: 'other',
    description: 'Whether an open folder of the tree keeps the closed-folder icon: block or none',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const DIFF_FILE_LIST_TOKEN_FILES: AeComponentTokenFiles = {
  DiffFileList: {
    prefix: 'diff-file-list-',
    files: ['diff/DiffFileList/DiffFileList.module.css', 'diff/DiffFileList/DiffFileList.tsx'],
  },
};
