/** A TextMate rule of a shiki theme: scopes and the colour of their tokens */
export interface AiKitCodeThemeRule {
  scope: string[];
  settings: { foreground: string; fontStyle?: string };
}

/** Structural shape of a shiki `ThemeRegistration`, so the package does not depend on shiki */
export interface AiKitCodeTheme {
  name: 'ai-kit';
  type: 'light';
  fg: string;
  bg: string;
  colors: Record<string, string>;
  tokenColors: AiKitCodeThemeRule[];
}

const rule = (foreground: string, scope: string[]): AiKitCodeThemeRule => ({
  scope,
  settings: { foreground },
});

/**
 * Shiki theme whose colours are the `--ae-code-*` tokens, so code follows the scheme and the look
 * of the kit: purple keywords, teal strings, blue functions, orange numbers and muted comments.
 * Load it with `createHighlighter({ themes: [AI_KIT_CODE_THEME] })` and pass
 * `{ light: 'ai-kit', dark: 'ai-kit' }` to `createShikiHighlighter`.
 */
export const AI_KIT_CODE_THEME: AiKitCodeTheme = {
  name: 'ai-kit',
  type: 'light',
  fg: 'var(--ae-code-color)',
  bg: 'transparent',
  colors: {
    'editor.foreground': 'var(--ae-code-color)',
    'editor.background': 'transparent',
  },
  tokenColors: [
    rule('var(--ae-code-comment)', ['comment', 'punctuation.definition.comment', 'string.comment']),
    rule('var(--ae-code-keyword)', [
      'keyword',
      'storage',
      'storage.type',
      'storage.modifier',
      'keyword.operator.new',
      'keyword.operator.expression',
      'keyword.operator.logical',
      'variable.language',
      'markup.heading',
      'entity.name.tag',
    ]),
    rule('var(--ae-code-string)', [
      'string',
      'string.template',
      'punctuation.definition.string',
      'string.regexp',
      'markup.inline.raw',
      'entity.other.attribute-name',
    ]),
    rule('var(--ae-code-function)', [
      'entity.name.function',
      'support.function',
      'meta.function-call entity.name.function',
      'entity.name.type',
      'entity.name.class',
      'support.class',
      'support.type',
      'markup.underline.link',
    ]),
    rule('var(--ae-code-number)', [
      'constant.numeric',
      'constant.language',
      'constant.character',
      'constant.other',
      'support.constant',
      'variable.other.enummember',
    ]),
    rule('var(--ae-code-color)', [
      'variable',
      'variable.parameter',
      'meta.object-literal.key',
      'support.type.property-name',
      'punctuation',
      'keyword.operator',
      'meta.brace',
    ]),
  ],
};
