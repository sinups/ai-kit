import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const token = (kind: AeComponentTokenMeta['kind'], description: string): AeComponentTokenMeta => ({
  component: 'PromptLibrary',
  kind,
  description,
});

export const NEW_PROMPTS_COMPONENT_TOKENS = {
  'prompt-library-max-width': token('length', 'Widest a prompt library grows inside its container'),
  'prompt-library-body-bg': token(
    'color',
    'Background of the list and the template of a prompt library inside its card'
  ),
  'prompt-library-footer-bg': token(
    'color',
    'Background of the footer with the token estimate, Copy and Use'
  ),
  'prompt-library-list-width': token(
    'length',
    'Width of the list of templates when it stands next to the template'
  ),
  'prompt-library-list-padding': token('length', 'Padding around the list column'),
  'prompt-library-head-padding': token(
    'length',
    'Padding of the row with the list title and count'
  ),
  'prompt-library-title-font-size': token('length', 'Text size of the list title'),
  'prompt-library-title-line-height': token('length', 'Line height of the list title'),
  'prompt-library-title-color': token('color', 'Text color of the list title'),
  'prompt-library-search-height': token('length', 'Height of the search field over the list'),
  'prompt-library-search-gap': token('length', 'Space between the list title and the search field'),
  'prompt-library-list-gap': token(
    'length',
    'Space between the search field and the first template'
  ),
  'prompt-library-option-height': token(
    'length',
    'Height of a template row; touch screens keep at least 40px'
  ),
  'prompt-library-option-padding': token('length', 'Padding of a template row'),
  'prompt-library-option-hover-bg': token(
    'color',
    'Background of a template row under the mouse pointer; the text darkens either way'
  ),
  'prompt-library-tag-tint': token(
    'other',
    'Share of the category colour in a tag, from 0% (the neutral Badge of the theme) to 100%; a template with its own tone always gets 100%'
  ),
  'prompt-library-panel-padding': token('length', 'Padding of the chosen template'),
  'prompt-library-sentence-gap': token(
    'length',
    'Space between the template title and the sentence with the variable fields'
  ),
  'prompt-library-field-radius': token(
    'length',
    'Corner radius of a variable field in the sentence'
  ),
  'prompt-library-field-bg': token('color', 'Background of an empty variable field'),
  'prompt-library-field-edge': token('shadow', 'Inner edge of an empty variable field'),
  'prompt-library-field-filled-bg': token('color', 'Background of a filled variable field'),
  'prompt-library-field-focus-bg': token(
    'color',
    'Background of the variable field being typed in'
  ),
  'prompt-library-field-touch-scale': token(
    'other',
    'Font size of the sentence divided by 16px: on touch screens a variable field types at 16px, so the page does not zoom on focus, and is drawn at this scale to match the sentence'
  ),
  'prompt-library-use-disabled-bg': token(
    'color',
    'Background of Use prompt while variables are missing; unset keeps the disabled filled Button of the theme'
  ),
  'prompt-library-use-disabled-color': token(
    'color',
    'Text color of Use prompt while variables are missing; unset keeps the disabled filled Button of the theme'
  ),
  'prompt-library-use-disabled-opacity': token(
    'other',
    'Opacity of Use prompt while variables are missing; 0.6 like every disabled Button of the theme'
  ),
  'prompt-library-meter-display': token(
    'other',
    'Display of the squares before "N of M filled"; `none` leaves only the words'
  ),
  'prompt-library-preview-bg': token('color', 'Background of the assembled prompt'),
  'prompt-library-preview-edge': token('shadow', 'Inner edge of the assembled prompt'),
  'prompt-library-preview-radius': token('length', 'Corner radius of the assembled prompt'),
  'prompt-library-preview-color': token(
    'color',
    'Text color of the assembled prompt around the filled values and the missing ones'
  ),
  'prompt-library-hole-color': token(
    'color',
    'Text color of a missing variable in the assembled prompt'
  ),
  'prompt-library-footer-height': token('length', 'Least height of the footer'),
  'prompt-library-footer-padding': token('length', 'Padding of the footer'),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_PROMPTS_TOKEN_FILES: AeComponentTokenFiles = {
  PromptLibrary: {
    prefix: 'prompt-library-',
    files: ['PromptLibrary/PromptLibrary.module.css', 'PromptLibrary/PromptLibrary.tsx'],
  },
};
