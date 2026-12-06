import type { AeToken } from './tokens';

export const AE_TOKEN_KINDS = [
  'color',
  'length',
  'shadow',
  'duration',
  'easing',
  'font',
  'number',
  'animation',
  'other',
] as const;

export const AE_TOKEN_GROUPS = [
  'text',
  'surface',
  'border',
  'action',
  'status',
  'diff',
  'code',
  'glow',
  'typography',
  'radius',
  'shadow',
  'spacing',
  'size',
  'motion',
] as const;

/** Keyframes declared by the kit; the only values an `animation` token accepts */
export const AE_KEYFRAMES = [
  'ae-appear',
  'ae-appear-soft',
  'ae-blink',
  'ae-fade-in',
  'ae-glow-drift',
  'ae-loading-dots',
  'ae-shimmer',
  'ae-spin',
] as const;

/** Longest value of a `duration` token, in milliseconds */
export const AE_TOKEN_MAX_DURATION = 2000;

/** What a token holds, which decides the values it accepts */
export type AeTokenKind = (typeof AE_TOKEN_KINDS)[number];

/** Section a token belongs to in the documentation */
export type AeTokenGroup = (typeof AE_TOKEN_GROUPS)[number];

export interface AeTokenMeta {
  /** Section of the Design System the token belongs to */
  group: AeTokenGroup;
  /** What the token holds */
  kind: AeTokenKind;
  /** Where the token shows up in the interface, in one sentence */
  description: string;
  /** Whether the kit gives the token a separate value per color scheme */
  perScheme: boolean;
  /** For a text color: the token of the surface the text sits on, used for the contrast check */
  on?: AeToken;
}

function token(
  group: AeTokenGroup,
  kind: AeTokenKind,
  perScheme: boolean,
  description: string,
  on?: AeToken,
): AeTokenMeta {
  return on ? { group, kind, description, perScheme, on } : { group, kind, description, perScheme };
}

/** Group, kind and description of every `--ae-*` token; a look may change only what is listed here */
export const AE_TOKEN_META: Record<AeToken, AeTokenMeta> = {
  accent: token(
    'action',
    'color',
    false,
    'The accent color: checked choice cards, step bars, marked code lines and the active thinking step; stays the accent in the Modern style, where the primary becomes ink',
  ),
  'accent-contrast': token(
    'action',
    'color',
    false,
    'Color of a glyph drawn on the accent, such as the check mark of a finished tool call; follows the contrast color of the accent',
  ),
  'anim-appear': token(
    'motion',
    'animation',
    false,
    'Keyframes of a new message entering MessageList',
  ),
  'anim-blink': token(
    'motion',
    'animation',
    false,
    'Keyframes of the caret at the end of a streaming answer and of the recording dot',
  ),
  'anim-fade-in': token(
    'motion',
    'animation',
    false,
    'Keyframes of new words fading in while Markdown streams',
  ),
  'anim-glow-drift': token(
    'motion',
    'animation',
    false,
    'Keyframes of the glow drifting under the composer while the agent works',
  ),
  'anim-loading-dots': token(
    'motion',
    'animation',
    false,
    'Keyframes of the waiting dots in the footer of a tool approval',
  ),
  'anim-shimmer': token(
    'motion',
    'animation',
    false,
    'Keyframes of TextShimmer, the label of a step that is still working',
  ),
  'anim-spin': token(
    'motion',
    'animation',
    false,
    'Keyframes of spinners; the kit spinner icons name ae-spin directly and do not read this token',
  ),
  'appear-duration': token(
    'motion',
    'duration',
    false,
    'How long a new message takes to enter MessageList; longer in the Modern style, where it enters with a blur',
  ),
  'appear-ease': token(
    'motion',
    'easing',
    false,
    'Easing of a new message entering MessageList; ease-out by default, --ae-ease in the Modern style',
  ),
  bg: token('surface', 'color', true, 'Base surface of the chat, panels and layouts'),
  'bg-secondary': token(
    'surface',
    'color',
    true,
    'Stronger tinted fill: notice bars, suggestion pills, question headers and the wizard tray',
  ),
  'bg-tertiary': token(
    'surface',
    'color',
    true,
    'Faint tinted fill: side panels of layouts, the terminal output and quiet hover states',
  ),
  'block-gap': token(
    'spacing',
    'length',
    false,
    'Gap between the blocks of a transcript when MessageList spaces them evenly',
  ),
  border: token(
    'border',
    'color',
    true,
    'Default hairline: dividers, panel edges, table and input borders',
  ),
  'card-border': token(
    'border',
    'color',
    false,
    'Border of tool, code and approval cards; transparent in the Modern style, where the card shadow draws the edge',
  ),
  'card-shadow': token(
    'shadow',
    'shadow',
    true,
    'Shadow of tool, code and approval cards; none by default, layered in the Modern style',
  ),
  'chip-bg': token('surface', 'color', true, 'Fill of pills and chips in the Modern style'),
  'chip-edge': token(
    'border',
    'color',
    true,
    'Inner hairline around pills and chips in the Modern style',
  ),
  'modern-ink': token(
    'action',
    'color',
    true,
    'Near-black fill that replaces the primary color in the Modern style',
  ),
  'modern-ink-hover': token(
    'action',
    'color',
    true,
    'Hover shade of the ink fill in the Modern style',
  ),
  'modern-on-ink': token(
    'action',
    'color',
    true,
    'Text and icons on the ink fill in the Modern style',
    'modern-ink',
  ),
  'code-bg': token(
    'code',
    'color',
    true,
    'Surface of the EditTool card and its diff in the dark scheme',
  ),
  'code-block-bg': token(
    'code',
    'color',
    true,
    'Tint laid over the surface of CodeBlock; transparent in the light scheme',
  ),
  'code-color': token('code', 'color', true, 'Text of code in CodeBlock'),
  'code-comment': token(
    'code',
    'color',
    true,
    'Comments in code highlighted with AI_KIT_CODE_THEME',
    'bg',
  ),
  'code-function': token(
    'code',
    'color',
    true,
    'Function and type names in code highlighted with AI_KIT_CODE_THEME',
    'bg',
  ),
  'code-header-bg': token('code', 'color', true, 'Header bar of CodeBlock'),
  'code-keyword': token(
    'code',
    'color',
    true,
    'Keywords and operators in code highlighted with AI_KIT_CODE_THEME',
    'bg',
  ),
  'code-number': token(
    'code',
    'color',
    true,
    'Numbers, booleans and constants in code highlighted with AI_KIT_CODE_THEME',
    'bg',
  ),
  'code-string': token(
    'code',
    'color',
    true,
    'Strings in code highlighted with AI_KIT_CODE_THEME',
    'bg',
  ),
  'column-inset': token(
    'spacing',
    'length',
    false,
    'Horizontal padding of the chat column: MessageList, the welcome screen and the composer row',
  ),
  'column-pad-x': token(
    'spacing',
    'length',
    false,
    'Horizontal padding of inspector panels and of the SettingsLayout content',
  ),
  'column-pad-y': token(
    'spacing',
    'length',
    false,
    'Vertical padding of a content column; reserved, no kit component reads it yet',
  ),
  'context-padding': token(
    'spacing',
    'length',
    false,
    'Padding of the attachments strip in the composer; the attachment radius derives from it',
  ),
  'control-gap': token(
    'spacing',
    'length',
    false,
    'Gap between neighbouring controls, as in the actions of SetupGuide',
  ),
  'control-height-md': token(
    'size',
    'length',
    false,
    'Height of medium controls: composer buttons, selectors and menu rows; follows the density setting',
  ),
  'control-height-sm': token(
    'size',
    'length',
    false,
    'Height of small controls: approval buttons, schema toggles and question options; follows the density setting',
  ),
  'control-height-xs': token(
    'size',
    'length',
    false,
    'Height of the smallest controls: badges, counters and key hints; follows the density setting',
  ),
  'control-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of buttons, inputs and other controls',
  ),
  danger: token(
    'status',
    'color',
    true,
    'Error text, icons and markers: failed tools, validation errors and destructive actions',
  ),
  'danger-fill': token(
    'status',
    'color',
    false,
    'Fill of a filled destructive button, under white text',
  ),
  'diff-added-bg': token('diff', 'color', true, 'Background of an added line in a diff'),
  'diff-added-border': token(
    'diff',
    'color',
    true,
    'Gutter stripe of an added line in the inline diff of EditTool',
  ),
  'diff-added-highlight': token(
    'diff',
    'color',
    true,
    'Highlight of the changed words inside an added line',
  ),
  'diff-added-line': token(
    'diff',
    'color',
    true,
    'Added lines in charts and bars: the diff stat meter and DiffTimeline',
  ),
  'diff-added-text': token(
    'diff',
    'color',
    true,
    'Text of added-line counts and plus markers',
    'bg',
  ),
  'diff-removed-bg': token('diff', 'color', true, 'Background of a removed line in a diff'),
  'diff-removed-border': token(
    'diff',
    'color',
    true,
    'Gutter stripe of a removed line in the inline diff of EditTool',
  ),
  'diff-removed-highlight': token(
    'diff',
    'color',
    true,
    'Highlight of the changed words inside a removed line',
  ),
  'diff-removed-line': token(
    'diff',
    'color',
    true,
    'Removed lines in charts and bars: the diff stat meter and DiffTimeline',
  ),
  'diff-removed-text': token(
    'diff',
    'color',
    true,
    'Text of removed-line counts and minus markers',
    'bg',
  ),
  'duration-unfold': token(
    'motion',
    'duration',
    false,
    'How long the collapsible composer and the SetupGuide panel take to unfold',
  ),
  ease: token(
    'motion',
    'easing',
    false,
    'The one easing curve of the kit: disclosures, dropdowns, copy and approval transitions',
  ),
  'error-bg': token('status', 'color', true, 'Fill of an error card and of the error alert'),
  'error-border': token(
    'status',
    'color',
    false,
    'Border of an error card and of an attachment that failed to upload',
  ),
  'fade-in-duration': token(
    'motion',
    'duration',
    false,
    'How long a new word of a streaming answer takes to fade in',
  ),
  fg: token('text', 'color', true, 'Main text and icons', 'bg'),
  'fg-muted': token(
    'text',
    'color',
    true,
    'Secondary text: labels, descriptions and timestamps',
    'bg',
  ),
  'fg-subtle': token(
    'text',
    'color',
    true,
    'Least emphasized text that still reads at 4.5:1: hints, counters and idle step labels; idle icons take icon-idle',
    'bg',
  ),
  'neutral-tint-fg': token(
    'text',
    'color',
    true,
    'Text and initials on a gray tint: light Badge, Avatar, ThemeIcon and buttons in gray; unset by default, where it is the muted text color. The Default look sets a shade that reads at 4.5:1 on the tint in light and dark',
  ),
  'field-danger-edge': token(
    'status',
    'color',
    true,
    'Outline of an invalid field in the Modern style',
  ),
  'field-shadow': token(
    'shadow',
    'shadow',
    true,
    'Shadow that outlines inputs and choice cards in the Modern style, in place of a border',
  ),
  'field-shadow-focus': token(
    'shadow',
    'shadow',
    true,
    'Shadow of a focused field in the Modern style',
  ),
  'field-shadow-hover': token(
    'shadow',
    'shadow',
    true,
    'Shadow of a field under the pointer in the Modern style',
  ),
  focus: token(
    'action',
    'color',
    true,
    'Focus ring of the components that draw their own ring, and of every control in the Modern style',
  ),
  'font-mono': token(
    'typography',
    'font',
    false,
    'Monospace font family: code, commands, diffs and tool arguments',
  ),
  'font-size-2xs': token(
    'typography',
    'length',
    false,
    'Smallest text, 10px: badges on attachments and launcher counters',
  ),
  'font-size-md': token(
    'typography',
    'length',
    false,
    'Largest body text: Markdown lead text and large inputs',
  ),
  'font-size-sm': token(
    'typography',
    'length',
    false,
    'Body text of messages, Markdown and most components',
  ),
  'font-size-xs': token(
    'typography',
    'length',
    false,
    'Small text: tool rows, labels, captions and menus',
  ),
  'font-size-xxs': token(
    'typography',
    'length',
    false,
    'Very small text, 11px: line numbers of EditTool and small badges',
  ),
  'glow-1': token('glow', 'color', false, 'First color of the glow under the composer'),
  'glow-2': token('glow', 'color', false, 'Second color of the glow under the composer'),
  'glow-3': token('glow', 'color', false, 'Third color of the glow under the composer'),
  'glow-4': token('glow', 'color', false, 'Fourth color of the glow under the composer'),
  hover: token(
    'action',
    'color',
    true,
    'Fill of a row or a ghost button under the pointer: message actions, tool rows and composer buttons',
  ),
  'icon-idle': token(
    'text',
    'color',
    true,
    'Idle icons and chevrons that carry no text, lighter than fg-subtle: composer buttons at rest, row chevrons and tile glyphs',
  ),
  info: token(
    'status',
    'color',
    true,
    'Informational accents: the stripe of a plan note and a segment of the context breakdown',
  ),
  'input-bg': token('surface', 'color', true, 'Surface of the composer'),
  'input-border': token(
    'border',
    'color',
    true,
    'Border color of the composer; reserved, the kit outlines the composer with --ae-input-shadow and does not read this token',
  ),
  'input-color': token(
    'text',
    'color',
    true,
    'Text color of the composer; reserved, the kit uses --ae-fg there and does not read this token',
  ),
  'input-focus-outline': token(
    'action',
    'color',
    false,
    'Outline of the focused composer; transparent by default, so the composer shows no ring',
  ),
  'input-placeholder': token(
    'text',
    'color',
    true,
    'Placeholder of the composer and of every input inside AiKitProvider',
  ),
  'input-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of the composer, the notice bar above it and the drop zone',
  ),
  'input-radius-collapsed': token(
    'radius',
    'length',
    false,
    'Corner radius of the composer folded to one line',
  ),
  'input-shadow': token('shadow', 'shadow', true, 'Shadow that outlines the composer'),
  'inset-bubble-x': token(
    'spacing',
    'length',
    false,
    'Horizontal inset of a message bubble; reserved, no kit component reads it yet',
  ),
  'inset-tool-x': token(
    'spacing',
    'length',
    false,
    'Horizontal inset inside tool cards: approval rows and the headers of SetupGuide and ProgressTracker',
  ),
  'line-height-sm': token(
    'typography',
    'length',
    false,
    'Line height of body text; also the gap between blocks of a transcript in rows presentation',
  ),
  'line-height-xs': token(
    'typography',
    'length',
    false,
    'Line height of small text: tool rows, labels and captions',
  ),
  'max-width': token(
    'size',
    'length',
    false,
    'Widest the chat column, the composer and onboarding cards grow',
  ),
  'message-radius': token('radius', 'length', false, 'Corner radius of the user message bubble'),
  'message-radius-inner': token(
    'radius',
    'length',
    false,
    'Corner radius of an image inside the user message bubble',
  ),
  'message-radius-inner-offset': token(
    'radius',
    'length',
    false,
    'How much smaller the inner radius of a bubble is than the bubble radius',
  ),
  muted: token(
    'surface',
    'color',
    true,
    'Quiet fill: attachment tiles, the drop zone and the disabled send button',
  ),
  'notice-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of notices: error cards, alerts and the agent status card; equals the tool radius in the Modern style',
  ),
  'panel-header-height': token(
    'size',
    'length',
    false,
    'Height of the header shared by the chat, artifact, diff and task panels; unset by default, each panel falls back to 48px',
  ),
  'popover-bg': token(
    'surface',
    'color',
    true,
    'Surface of menus, popovers, comboboxes and modals inside AiKitProvider',
  ),
  'popover-border': token(
    'border',
    'color',
    false,
    'Border of menus, popovers and modals inside AiKitProvider; transparent in the Modern style',
  ),
  'popover-shadow': token(
    'shadow',
    'shadow',
    true,
    'Shadow of menus, popovers and modals inside AiKitProvider',
  ),
  primary: token(
    'action',
    'color',
    false,
    'The primary fill: main buttons, selected options, the launcher and progress; near-black ink in the Modern style',
  ),
  'primary-contrast': token(
    'action',
    'color',
    false,
    'Text and icons on the primary fill',
    'primary',
  ),
  'primary-hover': token(
    'action',
    'color',
    false,
    'Hover shade of the primary fill; reserved, kit buttons take their hover from the Mantine theme',
  ),
  radius: token(
    'radius',
    'length',
    false,
    'Base surface radius, set by the radius setting; the message and composer radii derive from it',
  ),
  'row-gap': token(
    'spacing',
    'length',
    false,
    'Gap between rows of a list; reserved, no kit component reads it yet',
  ),
  'row-height': token(
    'size',
    'length',
    false,
    'Height of a tool row and of list rows; follows the density setting',
  ),
  'row-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of rows, menu items, chips and small buttons',
  ),
  'rows-block-gap': token(
    'spacing',
    'length',
    false,
    'Gap between blocks of a transcript in rows presentation',
  ),
  'rows-gutter-width': token(
    'size',
    'length',
    false,
    'Width of the gutter beside a row in rows presentation',
  ),
  'rows-marker-width': token(
    'size',
    'length',
    false,
    'Width of the marker column in front of a call line in rows presentation',
  ),
  scrim: token('surface', 'color', true, 'Backdrop behind ConfirmDialog'),
  'segmented-bg': token(
    'surface',
    'color',
    false,
    'Fill behind the options of a SegmentedControl; unset in both built-in styles, where it is transparent',
  ),
  'segmented-indicator-bg': token(
    'surface',
    'color',
    true,
    'Fill of the selected SegmentedControl option; unset by default, where it is a 6% tint of the text color',
  ),
  'segmented-indicator-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of every SegmentedControl option and of the indicator under the selected one; the control radius in the Modern style',
  ),
  'segmented-indicator-shadow': token(
    'shadow',
    'shadow',
    false,
    'Shadow of the indicator under the selected SegmentedControl option; unset in both built-in styles',
  ),
  'segmented-padding': token(
    'spacing',
    'length',
    false,
    'Space between the edge of a SegmentedControl and its options; none in both built-in styles',
  ),
  'segmented-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of the SegmentedControl itself; the row radius by default, the control radius in the Modern style',
  ),
  'send-button-bg': token('action', 'color', false, 'Fill of the send button'),
  'send-button-color': token(
    'action',
    'color',
    false,
    'Icon of the send button and text on other primary fills, such as approval buttons and the launcher',
    'send-button-bg',
  ),
  'shimmer-highlight': token('text', 'color', true, 'The bright band that runs across TextShimmer'),
  'space-2xl': token('spacing', 'length', false, 'Spacing step, 32px'),
  'space-2xs': token('spacing', 'length', false, 'Spacing step, 4px'),
  'space-3xs': token('spacing', 'length', false, 'Spacing step, 2px'),
  'space-lg': token('spacing', 'length', false, 'Spacing step, 16px'),
  'space-md': token('spacing', 'length', false, 'Spacing step, 12px'),
  'space-sm': token('spacing', 'length', false, 'Spacing step, 8px'),
  'space-xl': token('spacing', 'length', false, 'Spacing step, 24px'),
  'space-xs': token('spacing', 'length', false, 'Spacing step, 6px'),
  'status-row-height': token(
    'size',
    'length',
    false,
    'Least height of the agent status row and of the working row in MessageList',
  ),
  success: token(
    'status',
    'color',
    true,
    'Success text and marks: the copied check, approved tools and finished tasks',
    'bg',
  ),
  'detail-pad': token(
    'spacing',
    'length',
    false,
    'Padding of a settings detail or editor pane: AgentDetail, AgentEditor, SkillDetail, SkillEditor and the detail of McpSettingsPanel in Modern',
  ),
  'surface-pad': token(
    'spacing',
    'length',
    false,
    'Horizontal padding of the artifact, diff review and background task panels',
  ),
  'terminal-prompt': token(
    'code',
    'color',
    true,
    'The prompt sign in front of a BashTool command',
    'bg',
  ),
  'tool-bg': token(
    'surface',
    'color',
    true,
    'Surface of tool cards, code blocks, inline code and onboarding cards',
  ),
  'tool-border': token(
    'border',
    'color',
    true,
    'Dividers inside tool cards and the default color of the card border',
  ),
  'tool-color': token(
    'text',
    'color',
    true,
    'Main text inside tool cards, questions and plans',
    'tool-bg',
  ),
  'tool-color-muted': token(
    'text',
    'color',
    true,
    'Secondary text inside tool cards: descriptions, paths and counters',
  ),
  'tool-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of tool and code cards, menus and modals',
  ),
  'top-fade-size': token(
    'size',
    'length',
    false,
    'Height of the fade at the top of a scrolled MessageList',
  ),
  'turn-gap': token(
    'spacing',
    'length',
    false,
    'Gap between the parts of one turn; reserved, no kit component reads it yet',
  ),
  'user-message-bg': token('surface', 'color', true, 'Bubble of the user message'),
  'user-message-text': token('text', 'color', true, 'Text of the user message', 'user-message-bg'),
  'user-message-x': token(
    'spacing',
    'length',
    false,
    'Horizontal padding of the user message bubble; follows the density setting',
  ),
  'user-message-y': token(
    'spacing',
    'length',
    false,
    'Vertical padding of the user message bubble; follows the density setting',
  ),
  'accent-text': token(
    'action',
    'color',
    false,
    'Accent used as a text color, such as the number of the current Wizard step; unset by default, where text reads the accent itself, and a darker accent in the Modern style',
    'bg',
  ),
  'modern-accent': token(
    'action',
    'color',
    true,
    'Accent of the Modern style: checked marks, step bars and progress; the accent setting replaces it',
  ),
  'modern-accent-text': token(
    'action',
    'color',
    true,
    'Accent of the Modern style when it colors text',
  ),
  'modern-on-accent': token('action', 'color', true, 'Color of a glyph drawn on the Modern accent'),
  'fg-faint': token(
    'text',
    'color',
    true,
    'Decorative marks that carry no text, such as an axis or a separator dot; unset by default, where they read the subtle text color',
  ),
  divider: token(
    'border',
    'color',
    true,
    'Hairline between rows and sections inside a card; unset by default, where it reads the border color',
  ),
  'divider-width': token(
    'border',
    'length',
    false,
    'Thickness of the hairline between rows and sections: 1px by default, half a pixel in the Modern style',
  ),
  'field-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of text inputs and selects; unset by default, where fields read the row radius',
  ),
  'menu-item-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of menu items and combobox options; unset by default, where they read the row radius',
  ),
  'field-label-font-size': token(
    'typography',
    'length',
    false,
    'Font size of the label above a field; unset by default, where it is the extra small size',
  ),
  'field-label-line-height': token(
    'typography',
    'length',
    false,
    'Line height of the label above a field',
  ),
  'field-label-gap': token(
    'spacing',
    'length',
    false,
    'Space between the label of a field and the field; none by default',
  ),
  'form-gap': token(
    'spacing',
    'length',
    false,
    'Space between the fields of a form – Wizard steps, agent fields, skill editor; unset by default, where it is the medium spacing',
  ),
  'dialog-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of Modal and Drawer panels; unset by default, where they read the card radius',
  ),
  'dialog-shadow': token(
    'shadow',
    'shadow',
    true,
    'Shadow of Modal and Drawer panels; unset by default, where they read the dropdown shadow',
  ),
  'skeleton-bg': token(
    'surface',
    'color',
    true,
    'Fill of a Skeleton placeholder, drawn over the surface it sits on; unset by default, where it is a 10% tint of the text color',
  ),
  'eyebrow-color': token(
    'text',
    'color',
    false,
    'Color of a small group caption above a list; unset by default, where each reader keeps its own fallback, and the muted text color in the Modern style',
  ),
  'eyebrow-font-size': token(
    'typography',
    'length',
    false,
    'Font size of a small group caption above a list: extra small by default, 10px in the Modern style',
  ),
  'eyebrow-letter-spacing': token(
    'typography',
    'length',
    false,
    'Letter spacing of a small group caption; none by default',
  ),
  'eyebrow-transform': token(
    'typography',
    'other',
    false,
    'Text transform of a small group caption: none by default, uppercase in the Modern style',
  ),
  'tile-bg': token(
    'surface',
    'color',
    false,
    'Fill of the tile behind an entity icon (ThemeIcon variant tile); transparent by default',
  ),
  'tile-icon-size': token('size', 'length', false, 'Size of the icon inside an icon tile'),
  'tile-radius': token('radius', 'length', false, 'Corner radius of an icon tile'),
  'tile-shadow': token(
    'shadow',
    'shadow',
    true,
    'Hairline shadow that draws the edge of an icon tile; none by default',
  ),
  'tile-size': token(
    'size',
    'length',
    false,
    'Size of the tile behind an entity icon; the icon size by default, where the tile is invisible',
  ),
  'empty-tile-size': token(
    'size',
    'length',
    false,
    'Side of the tile under the icon of an empty state; not set by default, where the icon has no tile',
  ),
  'empty-tile-radius': token('radius', 'length', false, 'Corner radius of the empty state tile'),
  'empty-tile-bg': token('surface', 'color', false, 'Fill of the tile under the empty state icon'),
  'empty-icon-size': token('size', 'length', false, 'Size of the icon of an empty state'),
  'empty-icon-gap': token(
    'spacing',
    'length',
    false,
    'Space between the icon of an empty state and its title',
  ),
  'empty-text-gap': token(
    'spacing',
    'length',
    false,
    'Space between the title of an empty state and its description',
  ),
  'empty-action-gap': token(
    'spacing',
    'length',
    false,
    'Extra space above the actions of an empty state',
  ),
  'empty-description-max-width': token(
    'size',
    'length',
    false,
    'Widest the description of an empty state gets before it wraps',
  ),
  'empty-description-font-size': token(
    'typography',
    'length',
    false,
    'Text size of the description of an empty state',
  ),
  'empty-description-line-height': token(
    'typography',
    'length',
    false,
    'Line height of the description of an empty state',
  ),
  'empty-description-wrap': token(
    'typography',
    'other',
    false,
    'How the description of an empty state breaks into lines, balance or pretty',
  ),
  'icon-stroke': token('size', 'number', false, 'Stroke width of Tabler icons in the Modern style'),
  'chart-1': token(
    'status',
    'color',
    true,
    'First color of a data series, such as the largest part of the context',
  ),
  'chart-2': token('status', 'color', true, 'Second color of a data series'),
  'chart-3': token('status', 'color', true, 'Third color of a data series'),
  'chart-4': token('status', 'color', true, 'Fourth color of a data series'),
  'chart-5': token('status', 'color', true, 'Fifth color of a data series'),
  'chart-6': token(
    'status',
    'color',
    true,
    'Sixth color of a data series, the neutral one in the Modern style',
  ),
  'control-surface-bg': token(
    'surface',
    'color',
    false,
    'Fill of a Button or ActionIcon of the default variant; unset by default, where the button is transparent',
  ),
  'control-surface-shadow': token(
    'shadow',
    'shadow',
    false,
    'Shadow that raises a Button or ActionIcon of the default variant; none by default',
  ),
  'control-ease': token(
    'motion',
    'easing',
    false,
    'Easing of the colour and shadow change of a Button or ActionIcon; ease by default, --ae-ease in the Modern style',
  ),
  'control-surface-shadow-hover': token(
    'shadow',
    'shadow',
    false,
    'Shadow of a raised default Button or ActionIcon under the pointer',
  ),
  'empty-action-border': token(
    'action',
    'other',
    false,
    'Border of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'empty-action-bg': token(
    'action',
    'color',
    false,
    'Background of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'empty-action-color': token(
    'action',
    'color',
    false,
    'Text color of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'empty-action-hover-bg': token(
    'action',
    'color',
    false,
    'Background under the pointer of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'empty-action-shadow': token(
    'action',
    'shadow',
    false,
    'Shadow of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'empty-action-shadow-hover': token(
    'action',
    'shadow',
    false,
    'Shadow under the pointer of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'empty-action-font-weight': token(
    'action',
    'number',
    false,
    'Font weight of a filled button in the actions of an empty state; Modern draws it as a secondary button',
  ),
  'button-quiet-font-weight': token(
    'typography',
    'number',
    false,
    'Font weight of default, subtle and light buttons',
  ),
  'button-disabled-bg': token(
    'surface',
    'color',
    false,
    'Fill of a disabled filled Button; unset by default, where Mantine draws its disabled gray',
  ),
  'button-disabled-color': token(
    'text',
    'color',
    false,
    'Text color of a disabled filled Button; unset by default, where Mantine uses its disabled text color',
  ),
  'button-fill': token(
    'action',
    'color',
    false,
    'Fill of a filled primary Button; unset by default, where it is the primary fill. In the Default look the kit sets a darker primary shade here when white text on the host shade is under 4.5:1',
  ),
  'button-fill-hover': token(
    'action',
    'color',
    false,
    'Hover fill of a filled primary Button; unset by default, where it is the primary hover fill',
  ),
  'button-padding-x-sm': token(
    'size',
    'length',
    false,
    'Inline padding of a Button of size sm; unset by default, where it is 8px',
  ),
  'tint-hover-mix': token(
    'action',
    'length',
    false,
    'Share of the text color mixed into a tinted or destructive button under the pointer; 0% by default',
  ),
  'row-hover-bg': token(
    'surface',
    'color',
    false,
    'Fill of a NavLink row under the pointer; unset by default, where it is a 6% tint of the text color',
  ),
  'row-selected-bg': token(
    'surface',
    'color',
    true,
    'Fill of the active NavLink row; unset by default, where it is a 6% tint of the text color',
  ),
  'badge-font-size': token(
    'typography',
    'length',
    false,
    'Font size of a Badge; unset by default, where it is the extra small size',
  ),
  'badge-height': token(
    'size',
    'length',
    false,
    'Height of a Badge; unset by default, where it is the smallest control height',
  ),
  'badge-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of a Badge; unset by default, where it reads the control radius',
  ),
  'badge-font-size-xs': token(
    'typography',
    'length',
    false,
    'Font size of a Badge of size xs; unset by default, where it follows the regular Badge',
  ),
  'badge-height-xs': token(
    'size',
    'length',
    false,
    'Height of a Badge of size xs; unset by default, where it follows the regular Badge',
  ),
  'badge-radius-xs': token(
    'radius',
    'length',
    false,
    'Corner radius of a Badge of size xs; unset by default, where it follows the regular Badge',
  ),
  'progress-radius': token('radius', 'length', false, 'Corner radius of a Progress bar'),
  'progress-size': token('size', 'length', false, 'Thickness of a Progress bar; 4px when unset'),
  'progress-track': token(
    'surface',
    'color',
    true,
    'Track of a Progress bar under its sections; unset by default, where it is a 10% tint of the text color in light and 8% in dark',
  ),
  'progress-fill': token(
    'action',
    'color',
    false,
    'Fill of a Progress section that gets no color of its own; unset by default, where it is the primary color, and the accent in the Modern style',
  ),
  'field-description-line-height': token(
    'typography',
    'length',
    false,
    'Line height of the description under a field, switch or checkbox; unset by default, where it is 1.2 of the font size',
  ),
  'nav-link-padding': token(
    'spacing',
    'other',
    false,
    'Padding of a NavLink row, such as a settings navigation item; 6px 8px when unset',
  ),
  'nav-link-min-height': token(
    'size',
    'length',
    false,
    'Least height of a NavLink row; unset by default, where the content sets it, and the medium control height in the Modern style',
  ),
  'nav-link-font-size': token(
    'typography',
    'length',
    false,
    'Font size of the NavLink name; unset by default, where it is the extra small size',
  ),
  'nav-link-line-height': token(
    'typography',
    'length',
    false,
    'Line height of the NavLink name; unset by default, where it is the extra small line height',
  ),
  'nav-link-font-weight': token(
    'typography',
    'number',
    false,
    'Font weight of a NavLink name that is not selected; a selected row always reads 500',
  ),
  'nav-link-color': token(
    'text',
    'color',
    false,
    'Color of the NavLink name; unset by default, where the row inherits its color, and the main text color in the Modern style',
  ),
  'nav-link-description-color': token(
    'text',
    'color',
    false,
    'Color of the second line of a NavLink; unset by default, where it is a 40% tint of the text',
  ),
  'nav-link-description-line-height': token(
    'typography',
    'length',
    false,
    'Line height of the second line of a NavLink; unset by default, where it is inherited',
  ),
  'nav-link-icon-color': token(
    'text',
    'color',
    false,
    'Color of the left icon of a NavLink row that is not selected; unset by default, where it is the row text color',
  ),
  'switch-width': token(
    'size',
    'length',
    false,
    'Track width of a Switch of the default size; unset by default, where Mantine sets it',
  ),
  'switch-height': token(
    'size',
    'length',
    false,
    'Track height of a Switch of the default size; unset by default, where Mantine sets it',
  ),
  'switch-thumb-size': token(
    'size',
    'length',
    false,
    'Thumb size of a Switch of the default size; unset by default, where Mantine sets it',
  ),
  'switch-width-xs': token(
    'size',
    'length',
    false,
    'Track width of a compact Switch of size xs; unset by default, where Mantine sets it',
  ),
  'switch-height-xs': token(
    'size',
    'length',
    false,
    'Track height of a compact Switch of size xs; unset by default, where Mantine sets it',
  ),
  'switch-thumb-size-xs': token(
    'size',
    'length',
    false,
    'Thumb size of a compact Switch of size xs; unset by default, where Mantine sets it',
  ),
  'switch-radius-xs': token(
    'radius',
    'length',
    false,
    'Corner radius of the track of a compact Switch; unset by default, where the track is a pill',
  ),
  'switch-thumb-radius-xs': token(
    'radius',
    'length',
    false,
    'Corner radius of the thumb of a compact Switch; unset by default, where it follows the track',
  ),
  'switch-track-padding': token(
    'spacing',
    'length',
    false,
    'Space between the Switch thumb and the end of its track; unset by default, where Mantine sets it',
  ),
  'switch-track-bg': token(
    'surface',
    'color',
    true,
    'Track of a Switch that is off; unset by default, where it is a tint of the text',
  ),
  'switch-checked-bg': token(
    'action',
    'color',
    false,
    'Track of a Switch that is on; unset by default, where it is the primary color, and the accent in the Modern style',
  ),
  'switch-checked-thumb-bg': token(
    'surface',
    'color',
    false,
    'Thumb of a Switch that is on; unset by default, where it follows the thumb color; lets a look give the on state its own thumb, such as a dark thumb on a light ink track',
  ),
  'switch-thumb-bg': token(
    'surface',
    'color',
    false,
    'Thumb of a Switch in both states; unset by default, where it is muted when off and the primary contrast color when on',
  ),
  'switch-thumb-shadow': token(
    'shadow',
    'shadow',
    true,
    'Shadow that lifts the Switch thumb off its track; none by default',
  ),
  'switch-thumb-indicator-display': token(
    'size',
    'other',
    false,
    'Display of the dot inside the Switch thumb: shown by default, hidden in the Modern style',
  ),
  'kbd-bg': token(
    'surface',
    'color',
    false,
    'Fill of a key cap; unset by default, where it is a tint of the text around it',
  ),
  'kbd-color': token(
    'text',
    'color',
    false,
    'Text color of a key cap; unset by default, where it is the text color',
  ),
  'kbd-display': token(
    'size',
    'other',
    false,
    'Display of a key cap: inline by default, inline-block in the Modern style so the cap keeps its height',
  ),
  'kbd-font': token('typography', 'font', false, 'Font family of a key cap; monospace when unset'),
  'kbd-font-size': token('typography', 'length', false, 'Font size of a key cap'),
  'kbd-line-height': token(
    'typography',
    'length',
    false,
    'Line height of a key cap, which sets its height in the Modern style',
  ),
  'kbd-min-size': token(
    'size',
    'length',
    false,
    'Smallest width of a key cap, so a single letter stays square',
  ),
  'kbd-padding': token('spacing', 'other', false, 'Padding of a key cap'),
  'kbd-radius': token(
    'radius',
    'length',
    false,
    'Corner radius of a key cap; unset by default, where it reads the control radius',
  ),
  'kbd-shadow': token(
    'shadow',
    'shadow',
    true,
    'Inset hairline that draws the edge of a key cap in the Modern style; none by default',
  ),
  'tooltip-bg': token(
    'surface',
    'color',
    true,
    'Fill of a Tooltip; unset by default, where Mantine draws it; the popover surface in the Modern style',
  ),
  'tooltip-color': token('text', 'color', true, 'Text color of a Tooltip', 'tooltip-bg'),
  'tooltip-padding': token('spacing', 'other', false, 'Padding of a Tooltip'),
  'tooltip-radius': token('radius', 'length', false, 'Corner radius of a Tooltip'),
  'tooltip-shadow': token('shadow', 'shadow', true, 'Shadow under a Tooltip; none by default'),
  'tooltip-line-height': token(
    'typography',
    'length',
    false,
    'Line height of a Tooltip; the extra small line height when unset',
  ),
  'tooltip-font-weight': token(
    'typography',
    'number',
    false,
    'Font weight of a Tooltip; 400 by default, 500 in the Modern style',
  ),
  'tooltip-arrow-display': token(
    'size',
    'other',
    false,
    'Display of the Tooltip arrow: shown by default, none in the Modern style',
  ),
  'segmented-font-size': token(
    'typography',
    'length',
    false,
    'Font size of a SegmentedControl option; unset by default, where it is the extra small size',
  ),
  'segmented-gap': token(
    'spacing',
    'length',
    false,
    'Space between the options of a SegmentedControl; none by default, 8px in the Modern style, where every option is its own pill',
  ),
  'segmented-hover-bg': token(
    'surface',
    'color',
    false,
    'Fill of an unselected SegmentedControl option under the pointer; none by default',
  ),
  'segmented-item-shadow': token(
    'shadow',
    'shadow',
    true,
    'Inset hairline around every SegmentedControl option in the Modern style; none by default',
  ),
  'segmented-label-line-height': token(
    'typography',
    'length',
    false,
    'Line height of a SegmentedControl option, which with its padding sets the height of the pill',
  ),
  'segmented-label-padding': token(
    'spacing',
    'other',
    false,
    'Padding of a SegmentedControl option; 4px 8px when unset',
  ),
  warning: token(
    'status',
    'color',
    true,
    'Warning text, icons and stripes: rejected hooks, MCP warnings and validation notes',
    'bg',
  ),
  'warning-bg': token('status', 'color', true, 'Fill of a warning card and of the warning alert'),
  'warning-border': token('status', 'color', false, 'Border of a warning card'),
  'warning-mark': token(
    'status',
    'color',
    true,
    'Color of a warning glyph that is not text, such as the waiting mark of a decision; the warning color when unset',
  ),
};

const GLOBAL_KEYWORDS = 'initial|inherit|unset|revert';
const NUMBER = '-?(?:[0-9]+|[0-9]*\\.[0-9]+)';
const LENGTH_UNITS =
  'px|rem|em|%|ch|ex|lh|rlh|vh|vw|vmin|vmax|dvh|dvw|svh|svw|lvh|lvw|cqw|cqh|cqi|cqb';

/**
 * Shape of the values each kind accepts, as regular expression sources that also work as JSON
 * Schema `pattern`. Kinds without an entry accept any safe CSS value.
 */
export const AE_TOKEN_KIND_PATTERNS: Partial<Record<AeTokenKind, string>> = {
  color: `^(?:#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|[a-zA-Z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|var)\\(.+\\))$`,
  length: `^(?:0|${NUMBER}(?:${LENGTH_UNITS})|(?:calc|min|max|clamp|var)\\(.+\\)|auto|none|min-content|max-content|fit-content|${GLOBAL_KEYWORDS})$`,
  duration: '^(?:[0-9]+|[0-9]*\\.[0-9]+)(?:ms|s)$',
  easing: `^(?:linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|(?:cubic-bezier|steps|linear|var)\\(.+\\))$`,
  number: `^${NUMBER}$`,
};

const KIND_RULES: Partial<Record<AeTokenKind, { pattern: RegExp; hint: string }>> = {
  color: {
    pattern: new RegExp(AE_TOKEN_KIND_PATTERNS.color ?? ''),
    hint: 'must be a color: a hex, rgb(), hsl(), oklch(), color-mix(), light-dark(), var() or a color name',
  },
  length: {
    pattern: new RegExp(AE_TOKEN_KIND_PATTERNS.length ?? ''),
    hint: 'must be a length with a unit, such as 8px or 0.5rem, or calc(), min(), max(), clamp(), var()',
  },
  duration: {
    pattern: new RegExp(AE_TOKEN_KIND_PATTERNS.duration ?? ''),
    hint: `must be a duration in ms or s, at most ${AE_TOKEN_MAX_DURATION}ms`,
  },
  easing: {
    pattern: new RegExp(AE_TOKEN_KIND_PATTERNS.easing ?? ''),
    hint: 'must be an easing: an easing keyword, cubic-bezier(), steps(), linear() or var()',
  },
  number: {
    pattern: new RegExp(AE_TOKEN_KIND_PATTERNS.number ?? ''),
    hint: 'must be a number without a unit',
  },
};

const NOT_A_LITERAL_COLOR = new Set([
  'transparent',
  'currentcolor',
  'none',
  ...GLOBAL_KEYWORDS.split('|'),
]);

/** Duration of a `ms` or `s` value in milliseconds, `null` for anything else */
export function parseAeDuration(value: string): number | null {
  const match = value.trim().match(/^([0-9]+|[0-9]*\.[0-9]+)(ms|s)$/);
  return match ? Number(match[1]) * (match[2] === 's' ? 1000 : 1) : null;
}

/**
 * Whether a color value is fixed for both color schemes: it names a color itself instead of
 * pointing at a variable or carrying a `light-dark()` pair
 */
export function isLiteralAeColor(value: string): boolean {
  const text = value.trim().toLowerCase();
  return (
    !text.includes('var(') && !text.startsWith('light-dark(') && !NOT_A_LITERAL_COLOR.has(text)
  );
}

/** What is wrong with a value for the kind of this token, or `null` when the value fits */
export function getAeTokenValueIssue(name: AeToken, value: string): string | null {
  const { kind } = AE_TOKEN_META[name];
  const text = value.trim();
  if (kind === 'animation') {
    return (AE_KEYFRAMES as readonly string[]).includes(text)
      ? null
      : `must be one of the kit keyframes: ${AE_KEYFRAMES.join(', ')}`;
  }
  const rule = KIND_RULES[kind];
  if (!rule) {
    return null;
  }
  if (!rule.pattern.test(text)) {
    return rule.hint;
  }
  if (kind === 'duration' && (parseAeDuration(text) ?? 0) > AE_TOKEN_MAX_DURATION) {
    return rule.hint;
  }
  return null;
}
