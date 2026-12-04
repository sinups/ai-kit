import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const CODE_BLOCK_COMPONENT_TOKENS = {
  'code-block-body-bg': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Background of the area with the code, on top of the background of the block',
  },
  'code-block-body-padding': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Padding around the code of a code block without line numbers or marked lines',
  },
  'code-block-body-radius': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Corner radius of the area with the code, for a panel drawn inside the block',
  },
  'code-block-body-shadow': {
    component: 'CodeBlock',
    kind: 'shadow',
    description: 'Shadow of the area with the code, used to draw its outline',
  },
  'code-block-border': {
    component: 'CodeBlock',
    kind: 'other',
    description: 'Border around a code block, as a border shorthand',
  },
  'code-block-color': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Color of code that the highlighter left plain',
  },
  'code-block-copy-bg': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Background of the copy button of a code block at rest',
  },
  'code-block-copy-icon-size': {
    component: 'CodeBlock',
    kind: 'length',
    description:
      'Size of the icon in the copy button of a code block, auto keeps the built-in size',
  },
  'code-block-copy-hover-bg': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Background of the copy button of a code block under the pointer',
  },
  'code-block-copy-radius': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Corner radius of the copy button of a code block',
  },
  'code-block-copy-shadow': {
    component: 'CodeBlock',
    kind: 'shadow',
    description: 'Shadow of the copy button of a code block',
  },
  'code-block-copy-size': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Width and height of the copy button of a code block under a mouse pointer',
  },
  'code-block-gutter-bg': {
    component: 'CodeBlock',
    kind: 'color',
    description:
      'Opaque background of sticky line numbers of a code block while the code is scrolled sideways, transparent keeps them unpainted',
  },
  'code-block-header-bg': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Background of the header with the language and the copy button of a code block',
  },
  'code-block-header-border': {
    component: 'CodeBlock',
    kind: 'other',
    description: 'Border under the header of a code block',
  },
  'code-block-header-height': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Height of the header of a code block',
  },
  'code-block-header-padding': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Padding of the header of a code block',
  },
  'code-block-header-shadow': {
    component: 'CodeBlock',
    kind: 'shadow',
    description: 'Inner shadow of the header of a code block, used as a hairline under it',
  },
  'code-block-label-color': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Color of the language or the title in the header of a code block',
  },
  'code-block-label-font-size': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Font size of the title in the header of a code block',
  },
  'code-block-label-font-weight': {
    component: 'CodeBlock',
    kind: 'number',
    description: 'Font weight of the language or the title in the header of a code block',
  },
  'code-block-label-letter-spacing': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Letter spacing of the title in the header of a code block',
  },
  'code-block-label-transform': {
    component: 'CodeBlock',
    kind: 'other',
    description: 'Letter case of the title in the header of a code block: none or uppercase',
  },
  'code-block-line-padding': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Side padding of a line in a code block with line numbers or marked lines',
  },
  'code-block-margin': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Space above and below a code block',
  },
  'code-block-number-padding': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Padding of a line number of a code block',
  },
  'code-block-number-position': {
    component: 'CodeBlock',
    kind: 'other',
    description:
      'Whether the line numbers of a code block scroll with the code (static) or stay in place (sticky), sticky needs an opaque code-block-gutter-bg',
  },
  'code-block-overflow': {
    component: 'CodeBlock',
    kind: 'other',
    description: 'Whether a code block clips its content to its corners: hidden or visible',
  },
  'code-block-radius': {
    component: 'CodeBlock',
    kind: 'length',
    description: 'Corner radius of a code block',
  },
  'code-block-shadow': {
    component: 'CodeBlock',
    kind: 'shadow',
    description: 'Shadow of a code block',
  },
  'code-block-surface': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Background of a code block',
  },
  'code-block-toggle-border': {
    component: 'CodeBlock',
    kind: 'other',
    description: 'Border above the button that shows the collapsed lines of a code block',
  },
  'code-block-toggle-shadow': {
    component: 'CodeBlock',
    kind: 'shadow',
    description:
      'Inner shadow of the button that shows the collapsed lines of a code block, used as a hairline above it',
  },
  'code-block-copied-color': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Color of the check in the copy button of a code block after the code was copied',
  },
  'code-block-copy-color': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Color of the icon in the copy button of a code block at rest',
  },
  'code-block-mark-bg': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Tint of a line marked with highlightLines in a code block',
  },
  'code-block-mark-edge': {
    component: 'CodeBlock',
    kind: 'color',
    description:
      'Color of the 2px edge on the left of a line marked with highlightLines in a code block',
  },
  'code-block-mark-number-color': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Color of the line number of a marked line in a code block',
  },
  'code-block-number-color': {
    component: 'CodeBlock',
    kind: 'color',
    description: 'Color of the line numbers of a code block',
  },
  'code-block-scrollbar-width': {
    component: 'CodeBlock',
    kind: 'other',
    description: 'Width of the scrollbar of the code in a code block: auto or thin',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const CODE_BLOCK_TOKEN_FILES: AeComponentTokenFiles = {
  CodeBlock: {
    prefix: 'code-block-',
    files: ['CodeBlock/CodeBlock.module.css'],
    shared: ['code-gutter'],
  },
};
