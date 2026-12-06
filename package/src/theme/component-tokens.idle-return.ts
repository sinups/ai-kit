import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const IDLE_RETURN_COMPONENT_TOKENS = {
  'notice-bar-radius': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Corner radius of the notice bar above the composer',
  },
  'notice-bar-bg': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Fill of the notice bar above the composer',
  },
  'notice-bar-shadow': {
    component: 'NoticeBar',
    kind: 'shadow',
    description: 'Shadow ring that draws the edge of the notice bar',
  },
  'notice-bar-padding': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Inner padding of the notice bar',
  },
  'notice-bar-appear': {
    component: 'NoticeBar',
    kind: 'other',
    description: 'Keyframes the notice bar plays when it appears; none shows it at once',
  },
  'notice-bar-gap': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Gap between the text and the buttons of the notice bar, row and column',
  },
  'notice-bar-text-basis': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Width the text of a notice bar keeps before its buttons move to their own row',
  },
  'notice-bar-title-font-size': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Text size of the notice bar title',
  },
  'notice-bar-title-line-height': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Line height of the notice bar title',
  },
  'notice-bar-description-display': {
    component: 'NoticeBar',
    kind: 'other',
    description:
      'Display of the notice bar description: inline after the title or block on its own line',
  },
  'notice-bar-description-color': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Text color of the notice bar description',
  },
  'notice-bar-muted-color': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Text color of the quiet button of a notice bar, such as Stop asking',
  },
  'notice-bar-action-height': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Height of a notice bar button and of its row',
  },
  'notice-bar-action-padding': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Inner padding of a notice bar button',
  },
  'notice-bar-action-radius': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Corner radius of a notice bar button',
  },
  'notice-bar-action-font-size': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Text size of the notice bar buttons',
  },
  'notice-bar-secondary-bg': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Fill of an ordinary notice bar button, such as New chat with this message',
  },
  'notice-bar-secondary-hover-bg': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Fill of an ordinary notice bar button under the pointer',
  },
  'notice-bar-secondary-shadow': {
    component: 'NoticeBar',
    kind: 'shadow',
    description: 'Shadow ring of an ordinary notice bar button',
  },
  'notice-bar-secondary-hover-shadow': {
    component: 'NoticeBar',
    kind: 'shadow',
    description: 'Shadow ring of an ordinary notice bar button under the pointer',
  },
  'notice-bar-primary-bg': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Fill of the main button of a notice bar, such as Continue',
  },
  'notice-bar-primary-hover-bg': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Fill of the main notice bar button under the pointer',
  },
  'notice-bar-primary-color': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Text color of the main notice bar button',
  },
  'notice-bar-primary-shadow': {
    component: 'NoticeBar',
    kind: 'shadow',
    description: 'Shadow ring of the main notice bar button',
  },
  'notice-bar-primary-hover-shadow': {
    component: 'NoticeBar',
    kind: 'shadow',
    description: 'Shadow ring of the main notice bar button under the pointer',
  },
  'notice-bar-close-size': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Width and height of the close button of a notice bar',
  },
  'notice-bar-close-radius': {
    component: 'NoticeBar',
    kind: 'length',
    description: 'Corner radius of the close button of a notice bar',
  },
  'notice-bar-close-transition-property': {
    component: 'NoticeBar',
    kind: 'other',
    description: 'Properties of the close button that change smoothly on hover; none jumps at once',
  },
  'notice-bar-actions-justify': {
    component: 'NoticeBar',
    kind: 'other',
    description:
      'Alignment of the notice bar buttons inside their row once they wrap under the text',
  },
  'notice-bar-actions-margin': {
    component: 'NoticeBar',
    kind: 'length',
    description:
      'Inline start margin of the button row; auto pushes the buttons to the end of the bar',
  },
  'notice-bar-danger-title-color': {
    component: 'NoticeBar',
    kind: 'color',
    description: 'Title color of a notice that reports a failure, such as an unavailable tool',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const IDLE_RETURN_TOKEN_FILES: AeComponentTokenFiles = {
  NoticeBar: {
    prefix: 'notice-bar-',
    files: ['ChatNotices/NoticeBar.module.css', 'ChatNotices/NoticeBar.tsx'],
  },
};
