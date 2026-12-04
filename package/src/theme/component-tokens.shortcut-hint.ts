import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const SHORTCUT_HINT_COMPONENT_TOKENS = {
  'shortcut-hint-height': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Smallest height and width of the chip that holds one shortcut, at the `xs` size',
  },
  'shortcut-hint-height-step': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Height added to the chip of a shortcut for each size above `xs`',
  },
  'shortcut-hint-font-size': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Text size of the keys of a shortcut at the `xs` size',
  },
  'shortcut-hint-font-size-step': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Text size added to the keys of a shortcut for each size above `xs`',
  },
  'shortcut-hint-font': {
    component: 'ShortcutHint',
    kind: 'font',
    description: 'Font family of the keys of a shortcut',
  },
  'shortcut-hint-letter-spacing': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Letter spacing of the keys of a shortcut',
  },
  'shortcut-hint-glyph-scale': {
    component: 'ShortcutHint',
    kind: 'number',
    description: 'How much larger a symbol key such as ⌘ or ↵ is drawn than a letter key',
  },
  'shortcut-hint-padding': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Space inside the chip that holds one shortcut',
  },
  'shortcut-hint-radius': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Corner radius of the chip that holds one shortcut',
  },
  'shortcut-hint-gap': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Space between the keys of a shortcut on macOS',
  },
  'shortcut-hint-gap-other': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Space between the keys of a shortcut on Windows and Linux',
  },
  'shortcut-hint-bg': {
    component: 'ShortcutHint',
    kind: 'color',
    description: 'Background of the chip that holds one shortcut',
  },
  'shortcut-hint-shadow': {
    component: 'ShortcutHint',
    kind: 'shadow',
    description: 'Shadow of the chip that holds one shortcut, used to draw its hairline edge',
  },
  'shortcut-hint-color': {
    component: 'ShortcutHint',
    kind: 'color',
    description: 'Text color of the chip that holds one shortcut',
  },
  'shortcut-hint-user-select': {
    component: 'ShortcutHint',
    kind: 'other',
    description: 'Whether the keys of a shortcut can be selected as text',
  },
  'shortcut-hint-separator-display': {
    component: 'ShortcutHint',
    kind: 'other',
    description: 'Display of the plus sign between the keys of a shortcut on Windows and Linux',
  },
  'shortcut-hint-outline-width': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Width of the outline of the shortcut chip in forced colors',
  },
  'shortcut-hint-label-color': {
    component: 'ShortcutHint',
    kind: 'color',
    description: 'Color of the label before a shortcut and of the plus sign between its keys',
  },
  'shortcut-hint-key-bg': {
    component: 'ShortcutHint',
    kind: 'color',
    description: 'Background of a single key of a shortcut',
  },
  'shortcut-hint-key-shadow': {
    component: 'ShortcutHint',
    kind: 'shadow',
    description: 'Shadow of a single key of a shortcut',
  },
  'shortcut-hint-key-color': {
    component: 'ShortcutHint',
    kind: 'color',
    description: 'Text color of a single key of a shortcut',
  },
  'shortcut-hint-key-radius': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Corner radius of a single key of a shortcut',
  },
  'shortcut-hint-key-font-size': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Text size of a single key of a shortcut, the size of the chip text by default',
  },
  'shortcut-hint-key-line-height': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Line height of a single key of a shortcut',
  },
  'shortcut-hint-key-min-size': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Smallest width of a single key of a shortcut',
  },
  'shortcut-hint-key-padding': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Space inside a single key of a shortcut',
  },
  'shortcut-hint-key-outline-width': {
    component: 'ShortcutHint',
    kind: 'length',
    description: 'Width of the outline of a single key of a shortcut in forced colors',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const SHORTCUT_HINT_TOKEN_FILES: AeComponentTokenFiles = {
  ShortcutHint: {
    prefix: 'shortcut-hint-',
    files: ['primitives/ShortcutHint/ShortcutHint.module.css'],
    shared: [
      'kbd-bg',
      'kbd-shadow',
      'kbd-color',
      'kbd-radius',
      'kbd-font',
      'kbd-font-size',
      'kbd-line-height',
      'kbd-min-size',
      'kbd-padding',
    ],
  },
};
