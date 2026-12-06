import { UNIT_CHANGELOGS } from "@/app/data/units";
import { mergeUnreleased } from "@/app/data/units/merge";
import { kindsOf, type ChangeKind } from "@/app/data/changelog-kinds";

export type ChangelogTag =
  | "Components"
  | "Theming"
  | "Motion"
  | "Docs"
  | "Quality"
  | "Breaking";

export type ChangelogUpdate = {
  name: string;
  description: string;
};

export type ChangelogRelease = {
  id: string;
  version?: string;
  date: string;
  title?: string;
  tags: ChangelogTag[];
  paragraphs: string[];
  points?: string[];
  components: string[];
  updates?: ChangelogUpdate[];
};

const RELEASES: ChangelogRelease[] = [
  {
    id: "unreleased",
    date: "2026-12-02",
    title: "Modern look, Design System and the MCP server",
    tags: ["Components", "Theming", "Docs"],
    paragraphs: [
      "A second look for the whole kit and new docs around it. The default look is unchanged: the Modern look is opt-in, one prop on AiKitProvider.",
    ],
    points: [
      "Looks as data: AiKitProvider takes looks, a list of AiKitLookConfig objects (a name, a built-in look to extend, a Mantine theme override, --ae-* tokens for light and dark); look selects one by name and validateAiKitLook lists what is wrong with a config",
      'look="modern" on AiKitProvider: softer surfaces, layered shadows, a calmer focus ring and slower appearance, in light and dark',
      "Design System pages: colors, typography, radius, shadows, spacing, motion, iconography, focus and layers, with the live value of every token",
      "New tokens: --ae-accent, --ae-ease, --ae-appear-duration, --ae-appear-ease, --ae-card-border, --ae-card-shadow, --ae-input-shadow, --ae-popover-bg, --ae-popover-border, --ae-popover-shadow, --ae-focus and --ae-scrim",
      "Tool rows unfold in 380ms on --ae-ease and their content fades in over 240ms (was 180ms ease-out)",
      "Fields in the Modern style: a hairline shadow instead of a border, darker on hover and focus, a red edge on error; new tokens --ae-field-shadow, --ae-field-shadow-hover, --ae-field-shadow-focus, --ae-field-danger-edge, --ae-chip-bg and --ae-chip-edge",
      "Tags in TagsInput and MultiSelect appear with a short pop, and an error message fades in under its field; reduced motion turns both off",
      "Radio.Card and Checkbox.Card highlight the checked card in --ae-accent, the accent that stays colored in the Modern style",
      "Filled primary buttons write their text in the primary contrast color, so the Modern ink button stays readable in dark mode",
      "On touch screens fields use 16px text, so phones do not zoom in on focus",
      "FloatingIndicator glides in 320ms on --ae-ease (was Mantine's 150ms ease) and stops with reduced motion",
      "Chevrons, press feedback and the theme customizer options stop moving with reduced motion in 15 components that missed it, among them AgentTree, ContextBreakdown, DiffFileList, ImageLightbox and QuestionPrompt",
      "Component tokens: a look changes the geometry of one component through its own token, --ae-<component>-<property>; 16 components read them and the list is in the look schema, /r/look.json and the MCP tools get_look_schema and validate_look",
      "Nested providers: an AiKitProvider inside another one starts from the host theme and the default token values and can use a different look; it inherits only the accent, radius, density, look and looks it does not set. The tokens and theme of the outer provider no longer reach the inner one. Alternating looks work up to four levels deep",
      "A look can set only value props in components.X.defaultProps (size, radius, variant, color, withBorder and 41 more); any other prop name is an issue. Values that load a resource (url, image-set, image, cross-fade, element, src, paint, attr) and quotes outside a font family are rejected",
      "validateAiKitLook returns issues instead of throwing for cyclic objects, BigInt, class instances and input nested deeper than 12 levels, and it returns a JSON copy of the look rather than the object it was given",
      "Font sizes, the monospace font, radius and scale set in a look's theme reach the kit's own --ae-* tokens",
      "Modern look: SetupGuide, ProgressTracker and DiffTimeline cards use the tool radius, SetupGuide draws its progress and ticked markers in the accent color, Markdown text is the full text color, and a collapsed EditTool diff fades into the card background",
      "File rows in DiffFileList fade their hover background in 150ms in the Default look too (was instant)",
      "SegmentedControl in the Modern style: every option is its own 28px pill with a hairline edge, 8px apart, and the selected one is filled; tokens --ae-segmented-gap, --ae-segmented-item-shadow, --ae-segmented-hover-bg, --ae-segmented-font-size, --ae-segmented-label-line-height, --ae-segmented-label-padding, --ae-segmented-radius, --ae-segmented-indicator-bg and --ae-segmented-indicator-radius; --ae-segmented-bg, --ae-segmented-padding and --ae-segmented-indicator-shadow stay for custom looks",
      "Modern scale: text is 13px on a 20px line and controls are 24, 28 and 32px tall; buttons round to 6px and fields to 8px (new token --ae-field-radius). The Default look is unchanged by this and by every Modern point below",
      "Modern accent: rgb(0 96 226 / 0.765) in light and rgb(79 176 254) in dark, with --ae-accent-text for accent-colored text; the accent setting still replaces it",
      "Modern buttons: Button and ActionIcon of the default variant are raised surfaces (--ae-control-surface-bg, --ae-control-surface-shadow, --ae-control-surface-shadow-hover), quiet buttons are medium weight (--ae-button-quiet-font-weight), and light and destructive buttons darken under the pointer (--ae-tint-hover-mix)",
      "Modern Badge is 20px tall with 12px text and a 5px radius, and 18px with 11px text and a 4px radius at size xs (--ae-badge-height, --ae-badge-font-size, --ae-badge-radius and their -xs pairs); Kbd is an outlined 20px key cap in the interface font (--ae-kbd-*); Tooltip is inverted with a 6px radius and a soft shadow (--ae-tooltip-*)",
      "Modern Modal and Drawer use a 14px radius and a deeper shadow (--ae-dialog-radius, --ae-dialog-shadow); field labels are 13px with a 4px gap (--ae-field-label-*); Progress is 6px thick (--ae-progress-size, --ae-progress-radius); Skeleton reads --ae-skeleton-bg; NavLink rows read --ae-row-hover-bg and --ae-row-selected-bg; Tabler icons use a 1.5 stroke (--ae-icon-stroke)",
      "Modern composer: the placeholder is 36% of the text color and the input shadow loses its wide soft layer",
      "New shared tokens for components to read: --ae-divider and --ae-divider-width, --ae-fg-faint, --ae-chart-1 to --ae-chart-6, --ae-eyebrow-font-size, --ae-eyebrow-letter-spacing, --ae-eyebrow-transform and --ae-eyebrow-color, and --ae-tile-size, --ae-tile-radius, --ae-tile-bg, --ae-tile-shadow and --ae-tile-icon-size",
      'New variants: Paper variant="card" draws the kit card surface and ThemeIcon variant="tile" draws an icon tile from the --ae-tile-* tokens',
      "ModelOption accepts description, icon, speed, quality and cost",
      "The SegmentedControl indicator glides in 320ms on --ae-ease in both looks (was 200ms) and its labels change color in 150ms (was 200ms); reduced motion stops the glide. On touch screens its options are 36px tall",
      "CodeBlock on touch screens: the header is at least 36px tall, so the copy button is no longer clipped",
      "New token --ae-accent-contrast: the color of a glyph drawn on the accent, the accent's own contrast color in both looks",
      "Default look: chart colors --ae-chart-3, --ae-chart-5 and --ae-chart-6 are one or two shades darker in light (cyan 7, teal 8, orange 8) and --ae-chart-4 is violet 5 in dark, so every series mark is at least 3:1 to the page and the card",
      "Default look: Skeleton is drawn over the surface it sits on, a 10% tint of the text color (was the muted fill on the page color), so loading placeholders show on card surfaces in light and dark; a look sets it with --ae-skeleton-bg",
      "Modern look: Button of size sm has 10px inline padding (new token --ae-button-padding-x-sm), rows and action icons round to 6px with fields kept at 8px, the Progress track is 4% of the text color in light and 6% in dark (new token --ae-progress-track), and the glyph of an icon tile is 14px",
      "Modern dark: the Running status badge text is lighter, at least 4.5:1 on its tint on page and card surfaces",
      "New component tokens of CodeBlock for its margin, border, shadow, radius, title, copy button and code area, of ErrorMessage for its row layout and of ToolCallCard for its status marks, icons and group header; their default values are the look the components had",
      "Modern theme speaks the style language in the shared controls: Switch is 31×18 (26×16 at size xs) with an accent track and a white thumb on a light gray track when off (--ae-switch-*); NavLink rows are 32px with 13px regular names and 12/16 descriptions in --ae-fg-muted (--ae-nav-link-*); field descriptions sit on a 16px line (--ae-field-description-line-height); Divider, DataList and Table lines are 0.5px in --ae-divider; the eyebrow reads --ae-fg-muted (--ae-eyebrow-color)",
      "New: Switch token --ae-switch-checked-thumb-bg, the thumb of a Switch that is on; unset in both looks (the thumb keeps --ae-switch-thumb-bg), so a look can pair an ink track with a dark thumb the way the affectUI Switch primitive does",
      "Modern disabled filled Button keeps the ink fill at the disabled opacity instead of Mantine's gray (--ae-button-disabled-bg, --ae-button-disabled-color); the Default look keeps Mantine's disabled gray",
      "Default fixes: a focused field shows the primary border again (the kit's border color had replaced Mantine's focus border, so a focused Textarea or TextInput had no visible focus); Tabs are 40px tall on touch screens; with reduced motion the Button press no longer animates its transform; the running and pending loader of StatusBadge is the muted gray again, as before, instead of the status color",
      "More Default fixes: shortcut keys on the filled Allow once button of ToolApprovalCard are white again, like the button text (any Kbd on a filled or gradient Button now takes the button's text color); in ContextBreakdown a group action started from the keyboard no longer leaves its group highlighted, so the footer says how many tokens it freed, and that line is a darker green in light (--ae-context-breakdown-saved-color, at least 4.5:1); the Switch thumb moves on the kit's curve (--ae-ease) and stops moving with reduced motion; McpServerList hides the tool count in rows narrower than 18rem (was 15rem) so the server name is not cut; the PlanTool toggle keeps its 28px header on touch screens and gets its 40px touch area from an invisible zone",
      "Modern focus and labels: the focus ring of a SegmentedControl segment and of a Chip uses the accent ring (--ae-focus), like menu items and fields; Menu.Label reads --ae-eyebrow-color, the muted text color in Modern, so group captions reach 4.5:1; a field label sits 6px above its field (--ae-field-label-gap). Default keeps its values",
      "An MCP server, @sinups/ai-kit-mcp, and one JSON address per component for coding assistants",
      "Accessibility and Using with AI pages; every doc page in a single column with breadcrumbs",
      "Default palette reaches 4.5:1 for text. Light: --ae-fg-muted and --ae-tool-color-muted #737373 → #666, --ae-fg-subtle #a3a3a3 → #6b6b6b, --ae-danger red-6 → #b52626, --ae-success green-6 → #217031, --ae-warning orange-6 → #a83f09, --ae-info blue-6 → blue-9, --ae-diff-added-text #15803d → #166e33, --ae-diff-removed-text #dc2626 → #ae1a1a, --ae-terminal-prompt #d97706 → #b45309, changed-word highlights lighter (--ae-diff-added-highlight 30% → 22%, --ae-diff-removed-highlight 25% → 18%) so code and diff text on them reach 4.5:1. Dark: --ae-fg-muted and --ae-tool-color-muted dark-2 → #a3a3a3, --ae-fg-subtle dark-3 → #969696, --ae-diff-removed-text #f87171 → #fb9191, changed-word highlights in a deeper green and red (--ae-diff-added-highlight rgb(21 128 61 / 25%), --ae-diff-removed-highlight rgb(185 28 28 / 35%)) so code on them reads at 4.5:1. Idle icons keep the lighter --ae-icon-idle",
      "Default contrast, second pass: in dark --ae-fg-muted #a3a3a3 → #a8a8a8, so muted text reads at 4.5:1 on --ae-bg-secondary too (was 4.44:1); changed-word highlights of a diff in dark are deeper and more saturated (--ae-diff-added-highlight rgb(21 128 61 / 25%) → rgb(0 90 37 / 80%), --ae-diff-removed-highlight rgb(185 28 28 / 35%) → rgb(130 20 20 / 90%)), so a changed word stands apart from its line while code on it stays at 4.5:1, and Modern keeps its values; the description of a selected NavLink row (EntityList and every list built on it, SettingsLayout, CommandPalette) is drawn at full opacity instead of Mantine's 90%, 4.1:1 → 5.1:1 in light",
      "Colored text in the kit is readable in both schemes: --mantine-color-{color}-text (badges, light and subtle buttons, Text c=\"green\") moves from the Mantine shade only as far as it takes to read at 4.5:1 on its own tint, darker in light and lighter in dark. Light: green #40c057 → rgb(32 104 47), blue → rgb(23 95 162), gray #868e96 → rgb(88 96 103), which stays muted next to body text; links take the readable blue. Dark: red, pink, grape, violet, indigo and blue are lighter, for example violet #9775fa → rgb(194 173 254)",
      "New tokens --ae-button-fill and --ae-button-fill-hover: the fill of a filled primary Button and of the kit's own primary text buttons (ToolApprovalCard, ToolApprovalFooter, QuestionPrompt, the InputBar info action). In the Default look, when white text on the host primary shade is under 4.5:1, the kit sets them to a darker shade: Mantine blue-6 → blue-8, hover blue-9. Every other fill keeps the host shade: status dots, Switch, Checkbox, Loader, Progress, filled Badge and other colors. A primaryShade given to AiKitProvider is kept, and Modern keeps its ink. Shortcut keys on a filled button sit on a darker chip, so they read at 4.5:1 too",
      "NavLink descriptions use --ae-fg-muted (were 40% of the text color) and the detail of ToolRowBase rows uses --ae-fg-muted (was 60% of it)",
      "Code highlight palette: AI_KIT_CODE_THEME, a shiki theme on the new tokens --ae-code-keyword, --ae-code-string, --ae-code-function, --ae-code-number and --ae-code-comment: purple keywords, teal strings, blue functions, orange numbers and muted comments, each 4.5:1 or more in light and dark, also on the changed-word highlights of a diff. Light: keyword rgb(123 47 191), string rgb(8 100 88), function rgb(27 86 176), number rgb(138 71 0); dark: keyword rgb(207 174 245), string rgb(107 205 192), function rgb(144 191 255), number rgb(244 175 117). Declared constant names stay in the code color. The docs use it in both looks",
      "Modern: --ae-fg-subtle 45% → 56% in light and 46% → 54% in dark; --ae-danger rgb(196 50 10) → rgb(182 42 8), --ae-success, --ae-warning, --ae-info and --ae-accent-text darker in light; in dark --ae-tool-bg and --ae-input-bg rgb(28 28 30) → rgb(43 43 46) and --ae-popover-bg → rgb(48 48 52), so cards sit above the page",
      "Modern: menu dividers are 0.5px hairlines in --ae-divider, like Divider, DataList and Table rows; Default keeps the 1px --ae-border line",
      "Default contrast, third pass: text that modules drew as a fraction of --ae-fg-muted or --ae-fg reaches 4.5:1. Elapsed time of ToolGroup, SubagentTool and ToolActivity (ThinkingTool) uses --ae-fg-muted (was 60% of it, 2.47:1 light, 3.38:1 dark); the InputBar info bar description and its close icon, the ContextBreakdown description and \"frees about\" line, the MessageList toolbar timestamp and the reset icon of AiKitThemeCustomizer use --ae-fg-muted (were 70–80% of it, 2.8–3.7:1); TodoTool placeholder and dimmed rows use --ae-fg-muted (were 60% of --ae-fg, 4.37:1), its count, activity and note are 80% of --ae-fg in dark (were 70%, 4.20:1) and its status marks use --ae-fg-muted (2.82:1 → 5.0:1); Markdown blockquote text is 80% of --ae-fg in dark. In dark --ae-code-comment #a3a3a3 → #ababab so comments read at 4.5:1 on an added diff line (was 4.16:1), and a comment inside a changed word of DiffView and DiffFileView is drawn 60% toward the code color (was 3.52:1 dark, 3.77:1 light). Modern keeps its values",
      "Fits a 360px phone: a vertical Wizard narrower than 480px shows the compact Step 2 of 4 header instead of squeezing its content beside the step list, the Wizard action buttons wrap to a second line when Cancel, Skip and the primary action do not fit, and the InputBar glow clips its drifting bands to its own box, so it no longer makes the page scroll sideways. Wider layouts are unchanged",
      "Default contrast, fourth pass: gray light Badge text, gray Avatar initials and every other gray light variant (ThemeIcon, Button, ActionIcon) use the new token --ae-neutral-tint-fg, #636363 in light (was --ae-fg-muted #666), so they read at 4.5:1 on their tint on every kit surface: 4.47:1 → 4.68:1 on --ae-tool-bg and --ae-muted, 4.31:1 → 4.51:1 on --ae-bg-secondary, 4.90:1 → 5.13:1 on --ae-bg. Dark and Modern keep --ae-fg-muted",
      "Default contrast, fifth pass: in dark, gray light Badge text, gray Avatar initials and the other gray light variants use --ae-neutral-tint-fg #b4b4b4 (was --ae-fg-muted #a8a8a8), so they read at 4.5:1 on their tint on every kit surface: 3.97:1 → 4.55:1 on --ae-bg-secondary, 4.78:1 → 5.49:1 on --ae-tool-bg and --ae-muted, 5.47:1 → 6.27:1 on --ae-bg. Modern keeps --ae-fg-muted",
      "Default contrast, sixth pass: in dark --ae-fg-subtle #969696 → #a5a5a5, so the least emphasized text (idle Wizard steps, counters, hints, row details) reads at 4.5:1 on --ae-bg-secondary too: 3.79:1 → 4.55:1 there, 4.59:1 → 5.51:1 on --ae-tool-bg and --ae-muted, 5.25:1 → 6.30:1 on --ae-bg. It now sits next to --ae-fg-muted #a8a8a8, as #6b6b6b sits next to #666 in light. Idle icons keep the dimmer --ae-icon-idle; Modern keeps its values",
      "Default contrast, seventh pass: in dark --ae-tool-color-muted #a3a3a3 → #a5a5a5, so muted text in tool cards, questions and approvals reads at 4.5:1 on --ae-bg-secondary too (4.44:1 → 4.55:1); Modern keeps its values",
      "Dimmed rows keep their text readable: they fade only their marks and turn the text muted. FindingsFeed, while filtered to one agent, fades the bar and severity icons of the other agents (--ae-findings-feed-dim-opacity), shows their avatars in grey and writes the name and the critical and warning counts in --ae-fg-muted. Counts, separators and initials were 2.1–3.9:1 and are now 4.9:1 or more in both looks and schemes. HooksPanel in the Default look fades only the icon of a switched-off hook, and its matcher or title turns --ae-fg-muted (new token --ae-hooks-panel-disabled-color; Modern keeps the full text color). The scope badge and description were 2.35–3.6:1 and are now 4.9:1 or more. TraceWaterfall fades the icon and bar of a cancelled span and mutes its title; it used to fade the whole label, details included",
    ],
    components: ["SetupGuide", "ProgressTracker", "ToolCallCard"],
    updates: [
      {
        name: "RewindDialog",
        description:
          "Modern look: the dialog shows its close cross again, as affectUI does – a 28px button with a 15px icon in subtle ink, 6px corners and a 3% fill under the pointer, centred on the title line 13px from the top and 12px from the right edge. New tokens --ae-rewind-dialog-close-radius, --ae-rewind-dialog-close-hover-bg, --ae-rewind-dialog-close-hover-color and --ae-rewind-dialog-close-transition; the Default look is unchanged",
      },
      {
        name: "ToolRenderer",
        description:
          "Tool parts take optional timing: startedAt and finishedAt (ms since epoch or a Date) and durationMs. In the Modern look a finished generic or MCP call shows how long it took after the check (\"1s\", \"700ms\"), also inside ToolGroup and SubagentTool; the Default look shows nothing new. New prop duration on GenericTool, new helper getToolPartDuration, and a Date in startedAt now starts the running timer. New tokens --ae-generic-tool-duration-display, --ae-generic-tool-duration-offset, --ae-generic-tool-settled-trail-display and the same three for --ae-mcp-tool-row-*",
      },
      {
        name: "MessageActions",
        description:
          "What went wrong? unfolds inside the message under the bar instead of a popover: one reason as a quiet outlined button, Other opens a text field, Send sits on the same line and turns into a green Thanks! before the row folds away; closing it or Escape keeps the plain vote. Retry turns its arrow once per press and keeps turning while the new answer is written; a vote pops the thumb; icons are drawn thinner, buttons shrink a little when pressed and grow to 38px on touch. New versions, version and onVersionChange unfold a ‹ 2 / 3 › switcher next to Retry, also through messageActions in MessageList",
      },
      {
        name: "DiffTimeline",
        description:
          "New: what a coding agent changed in a pull request, edit by edit – lines added and removed over time, a bar piece per edit for every file, the edit's totals and lines on hover or with the arrow keys, live and replay modes. Two looks: Default draws plain lines on a solid grid with monospace figures and thin 4px bars; Modern fills the areas under the lines, puts the totals on soft pills, dashes the grid and uses 6px bars",
      },
      {
        name: "DiffFileList",
        description:
          "Each file row shows a bar of added and removed lines against the largest change, in both looks; bars grow in and files that join later rise in. DiffStats takes a new `max` prop for the same bar. A binary file now says Binary file where the counts stand. In Modern the whole Diff group speaks the DiffTimeline language: file names at body size over a quiet folder, a soft row wash, 6px bars in the same line colors, zero counts in grey, and the DiffFileView header path in the body font",
      },
      {
        name: "ProgressTracker",
        description:
          "Modern look: the bar and the ticked circles take the accent color, a light sweeps along the bar until every step is done, the title is 15px and the circles 18px",
      },
      {
        name: "ThinkingTool",
        description:
          "Opened, the reasoning reads as steps on a timeline: one step per paragraph, code blocks kept whole, each fading up as it arrives, the newest dot glowing while the model thinks. A three-by-three mark in front of the label twinkles until the thought is done. The reasoning now scrolls inside 320px instead of 175px",
      },
      {
        name: "AgentStatus",
        description:
          "An eight-ray spinner in front of the label; a new label rolls the old one up and out and the line glides to its width. New done turns the spinner into a drawn check and the label into Thought for 12s (labels.done, labels.doneShort); variant=\"pill\" puts it in a small card, withSpinner={false} drops the spinner",
      },
      {
        name: "CodeBlock",
        description:
          "highlightLines marks lines with a tint and an accent edge, maxHeight keeps long output scrolling inside as a focusable region, onCopy reports a copy. Line numbers stay in place while long lines scroll sideways and are left out of screen readers and selections; the block is a figure with its file name as the caption, a long name ends in …, the copied check turns green and is announced",
      },
      {
        name: "ErrorMessage",
        description:
          'fullWidth stretches the card to its container, for an error inside another card. New layout="row": no title, a status mark, the message and Retry with an icon on one line, for an error inside a card that already names it. On touch screens Retry and Show more are 40px tall in every layout (were 20px)',
      },
      {
        name: "ToolCallCard",
        description:
          "Changes in both looks: the error is one row with Retry instead of a card that repeated Failed under the header; Waiting for result… is plain text, and in a running group only the header shimmers while the spinners of its cards stand still; the timer shows 0s from the first tick, so the header no longer shifts after a second; the icon is drawn at 14px in the header and 12px in a group tile whatever size it was passed with, at stroke 2; focus moves to the header when Retry is pressed; the spinner stops with reduced motion and is hidden from screen readers; openOnError asks a controlled card to open through onOpenChange; ToolCallGroup counts only ToolCallCard elements, also inside fragments. Modern look: arguments and result are flat panels with an uppercase label and a raised copy button above them, the success mark is a check on an accent disc, the spinner an accent arc on a ring turning in 800ms, the failed mark a filled circle; the error row is tinted with the danger color, with a hairline edge, 13px text and a raised Retry button; the icon is 16px with a 1.4 stroke, the summary 13px, the group header 32px with 22px tiles. Docs: the main example is a turn with the user message and an open ToolCallGroup (ToolCallCard/turn)",
      },
      {
        name: "Wizard",
        description:
          "New look: a step row on a gray tray in the default style, thin step bars in the Modern style. Steps slide, the content glides to each step's height, an invalid field shakes and gets the focus, Enter continues. New: step heading, success view, controlled step, submitting label, and WizardTextInput, WizardTagsInput, WizardChoiceCards, WizardReview and WizardSuccess",
      },
      {
        name: "AiKitProvider",
        description:
          "The look prop: default or modern, for every kit component inside, kept with the other saved settings; modals and menus already mounted switch with it",
      },
    ],
  },
  {
    id: "v0.9.0",
    version: "0.9.0",
    date: "2026-10-22",
    title: "Multiline answers and checkbox options for a question",
    tags: ["Components"],
    paragraphs: [
      "A question from the agent can now take a longer answer and more than one option.",
    ],
    components: [],
    updates: [
      {
        name: "QuestionPrompt",
        description:
          "control: checkbox draws squares for a question with several answers and circles for one",
      },
      {
        name: "ElicitationForm",
        description:
          "A string field with multiline becomes a text area that grows from three lines to eight",
      },
    ],
  },
  {
    id: "v0.8.0",
    version: "0.8.0",
    date: "2026-10-09",
    title: "Pictures on both sides and a glow under the composer",
    tags: ["Components", "Motion", "Quality"],
    paragraphs: [
      "A picture that comes with an answer renders the same way as one the user attaches: as a picture that opens fullscreen, or as a file chip with its name and size. While the agent works, colour drifts under the composer.",
      "Paced text survives the switch between streaming phases, and activity rows keep their place. Unresolved approvals and errors stay visible when finished activity folds.",
    ],
    points: [
      'InputBar glow: lights on submitted and streaming, glow="always" keeps it on; the colours are --ae-glow-1 to --ae-glow-4, and reduced motion leaves them still',
      "Nested disclosures open and close in 180ms, by height and opacity",
      "toolRuns.elapsed: running and finished durations as readable sentences",
      "Larger touch targets for the composer controls on mobile",
    ],
    components: [],
    updates: [
      {
        name: "MessageList",
        description:
          "A file part of an answer renders like one in the user's bubble; AnswerFile is exported for custom layouts",
      },
      {
        name: "InputBar",
        description:
          "The glow prop: colour under the composer while the agent works",
      },
      {
        name: "ToolRowBase",
        description:
          "Nested disclosures in 180ms, without frame-delayed measurements",
      },
    ],
  },
  {
    id: "v0.7.0",
    version: "0.7.0",
    date: "2026-10-05",
    tags: ["Components"],
    paragraphs: [
      "Ask before a tool runs, in one card. And a composer that folds to a single line when the conversation needs the room.",
    ],
    components: ["ToolApprovalCard"],
    updates: [
      {
        name: "InputBar",
        description:
          "The collapsible prop: folds to one line and opens again on focus",
      },
    ],
  },
  {
    id: "v0.6.0",
    version: "0.6.0",
    date: "2026-09-28",
    title: "Embeddable widget and live typing",
    tags: ["Components", "Motion"],
    paragraphs: [
      "The chat goes onto any page with one script tag, without React. Answers type in evenly as they stream, new words fade in, and half-written Markdown at the end of a stream is healed before it renders.",
    ],
    components: [],
    updates: [
      {
        name: "Markdown",
        description:
          "Healed tails: unclosed emphasis, code and links at the end of a stream render cleanly",
      },
      {
        name: "MessageList",
        description:
          "Steadier rows while a message streams; retry only on the last error",
      },
      {
        name: "AgentStatus",
        description: "Live typing pace for the working row",
      },
    ],
  },
  {
    id: "v0.5.0",
    version: "0.5.0",
    date: "2026-09-19",
    title: "Steady scroll and quiet tool formatters",
    tags: ["Components", "Quality"],
    paragraphs: [
      "A sent message moves to the top of the view and stays there while the answer grows below it, instead of the view chasing the last line. The quiet presentation reads tool calls with the same catalog, arguments and outputs as the cards.",
    ],
    components: [],
    updates: [
      {
        name: "MessageList",
        description:
          'sendScroll="prompt-top-hold" and a calmer "N new messages" button',
      },
      {
        name: "ThinkingTool",
        description: "Labels and host-reported timings for restored history",
      },
    ],
  },
  {
    id: "v0.4.0",
    version: "0.4.0",
    date: "2026-09-19",
    tags: ["Components"],
    paragraphs: [
      "Pictures, audio and video in the conversation, artifacts beside it, voice input and drop-to-upload. MCP tool results render by their content type, as the protocol defines them.",
    ],
    components: [
      "ArtifactPanel",
      "ChatDropZone",
      "CommandToggles",
      "MediaPart",
      "MicButton",
      "SpeakingIndicator",
      "StarterCategories",
      "VoiceLevel",
    ],
  },
  {
    id: "v0.3.0",
    version: "0.3.0",
    date: "2026-09-18",
    tags: ["Components"],
    paragraphs: [
      "A quieter transcript, readable titles for MCP calls, approvals under any tool call and every word of the interface in one labels prop.",
    ],
    points: [
      "presentation: cards, rows or quiet transcript",
      "toolCatalog, toolArgs and toolOutputs: readable titles, arguments and results of MCP calls",
      "Tool approvals by call id: approvals on AgentChat, or ToolApprovalsProvider around a MessageList",
      "ModeSelector title, badge and shortcuts; a shared header height in ChatInspectorLayout",
      "InputBar context chips: contextItems, onRemoveContext, onRestoreContext",
    ],
    components: [
      "ChatHeader",
      "ChatInspectorLayout",
      "SchemaValues",
      "ToolUnavailableNotice",
    ],
  },
  {
    id: "v0.2.0",
    version: "0.2.0",
    date: "2026-09-17",
    title: "From chat components to a UI kit for agent products",
    tags: ["Components", "Theming", "Breaking"],
    paragraphs: [
      "Everything around the chat: agents, MCP servers, skills, permissions, hooks, memory, sessions, tasks, diff review, settings and wizards – with AiKitProvider and the theme customizer to set accent, radius and density across all of them.",
      "Breaking changes:",
    ],
    points: [
      "@tabler/icons-react is a peer dependency; @mantine/core and @mantine/hooks ^9.4.0, react ^19.2.0",
      "Suggestions render above the composer only; AgentChat emptySuggestionsPosition is deprecated",
      "InputBar questionBar.onSubmit receives { questionIndex }; skipping calls questionBar.onSkip",
    ],
    components: [
      "AddPermissionRuleWizard",
      "AgentAvatar",
      "AgentCreateWizard",
      "AgentDetail",
      "AgentEditor",
      "AgentIdentityFields",
      "AgentList",
      "AgentMessage",
      "AgentStatus",
      "AgentTree",
      "AgentsSettingsPanel",
      "AiKitProvider",
      "AiKitThemeCustomizer",
      "BackgroundTasksPanel",
      "ChatLauncher",
      "CodeBlock",
      "CommandChip",
      "CommandPalette",
      "CommandsHelp",
      "CompactBoundary",
      "ConfirmDialog",
      "ContextBreakdown",
      "ContextEventRow",
      "ContextUsage",
      "DiffFileList",
      "DiffFileView",
      "DiffReview",
      "DiffStats",
      "EditMessageComposer",
      "EffortSelector",
      "ElicitationForm",
      "EntityList",
      "ExportDialog",
      "FeedbackForm",
      "HookActivity",
      "HookWizard",
      "HooksPanel",
      "IdleReturnPrompt",
      "InvalidSettingsNotice",
      "KeyValueEditor",
      "MasterDetail",
      "McpConfigWarnings",
      "McpDiscoveredServers",
      "McpImportDialog",
      "McpServerDetail",
      "McpServerList",
      "McpServerWizard",
      "McpSettingsPanel",
      "McpToolAnnotationBadges",
      "McpToolDetail",
      "McpTransportIcon",
      "MemoryFileDetail",
      "MemoryNotice",
      "MemoryPanel",
      "MessageActions",
      "ModelSettingsPanel",
      "OutputStylePicker",
      "PastedTextAttachment",
      "PermissionModeSelector",
      "PermissionRuleInput",
      "PermissionRulesPanel",
      "PlanApproval",
      "PromptHistorySearch",
      "RewindDialog",
      "SchemaView",
      "SessionList",
      "SessionPreview",
      "SettingsLayout",
      "SettingsModal",
      "ShellOutput",
      "ShortcutHint",
      "SkillCatalog",
      "SkillDetail",
      "SkillEditor",
      "SkillPicker",
      "SkillsSettingsPanel",
      "SpendThresholdNotice",
      "StatusBadge",
      "StatusPanel",
      "TaskDetail",
      "TaskElapsed",
      "TaskList",
      "TaskStatusPill",
      "ToolResultNotice",
      "ToolSelector",
      "TranscriptSearch",
      "TurnSummary",
      "UsagePanel",
      "ValidationErrorsList",
      "Wizard",
    ],
  },
  {
    id: "v0.1.0",
    version: "0.1.0",
    date: "2026-09-16",
    title: "First release",
    tags: ["Components"],
    paragraphs: [
      "Agent Elements rebuilt on Mantine as one npm package: the chat shell, messages, the composer and a card for every kind of tool call.",
    ],
    components: [
      "ActionRow",
      "AgentChat",
      "AttachmentButton",
      "BashTool",
      "DiffView",
      "EditTool",
      "ErrorMessage",
      "FileAttachment",
      "FileExtIcon",
      "GenericTool",
      "ImageLightbox",
      "InputBar",
      "InputPopover",
      "Markdown",
      "McpTool",
      "MessageList",
      "ModeSelector",
      "ModelPicker",
      "PlanTool",
      "QuestionPrompt",
      "QuestionTool",
      "SearchTool",
      "SendButton",
      "SpiralLoader",
      "SubagentTool",
      "Suggestions",
      "TextShimmer",
      "ThinkingTool",
      "TodoTool",
      "ToolApprovalFooter",
      "ToolGroup",
      "ToolRenderer",
      "ToolRowBase",
      "UserMessage",
    ],
  },
];

export const CHANGELOG: ChangelogRelease[] = mergeUnreleased(RELEASES, UNIT_CHANGELOGS);

export type { ChangeKind };

export type ChangelogEntry = {
  text: string;
  kinds: ChangeKind[];
};

export type ChangelogComponent = {
  name: string;
  entries: ChangelogEntry[];
};

export type ChangelogSection<T> = {
  title: string;
  items: T[];
};

export type ChangelogReleaseView = Omit<ChangelogRelease, "points" | "updates" | "components"> & {
  points: ChangelogEntry[];
  pointsTitle: string;
  added: ChangelogSection<string>[];
  updated: ChangelogSection<ChangelogComponent>[];
  updatedCount: number;
};

const SHOWN_UNDER: Record<string, string[]> = {
  NoticeBar: ["IdleReturnPrompt", "SpendThresholdNotice", "ToolUnavailableNotice"],
};

const entryOf = (text: string): ChangelogEntry => ({ text, kinds: kindsOf(text) });

function sectionsOf<T>(
  items: T[],
  nameOf: (item: T) => string,
  groups: Array<{ title: string; components: string[] }>,
  other: string,
): ChangelogSection<T>[] {
  const titleOf = new Map<string, string>();
  for (const group of groups) for (const name of group.components) if (!titleOf.has(name)) titleOf.set(name, group.title);
  const order = [...groups.map((group) => group.title), other];
  const byTitle = new Map<string, T[]>();
  for (const item of items) {
    const title = titleOf.get(nameOf(item)) ?? other;
    byTitle.set(title, [...(byTitle.get(title) ?? []), item]);
  }
  return order.filter((title) => byTitle.has(title)).map((title) => ({ title, items: byTitle.get(title) ?? [] }));
}

export function buildChangelogView(
  groups: Array<{ title: string; components: string[] }>,
  other = "Theme and provider",
): ChangelogReleaseView[] {
  const unitUpdates = UNIT_CHANGELOGS.flatMap((unit) => unit.updates);
  const unitComponents = UNIT_CHANGELOGS.flatMap((unit) => unit.components);
  return RELEASES.map(({ points, updates, components, paragraphs, ...release }) => {
    const last = paragraphs.at(-1);
    const intro = last?.endsWith(":") && points?.length ? last : undefined;
    const unreleased = release.id === "unreleased";
    const rows = [...(updates ?? []), ...(unreleased ? unitUpdates : [])];
    const byName = new Map<string, ChangelogEntry[]>();
    for (const row of rows) {
      for (const name of SHOWN_UNDER[row.name] ?? [row.name]) {
        byName.set(name, [...(byName.get(name) ?? []), entryOf(row.description)]);
      }
    }
    const changed = [...byName].map(([name, entries]) => ({ name, entries }));
    const added = [...new Set([...components, ...(unreleased ? unitComponents : [])])];
    return {
      ...release,
      paragraphs: intro ? paragraphs.slice(0, -1) : paragraphs,
      pointsTitle: intro ? intro.slice(0, -1) : "Across the kit",
      points: (points ?? []).map(entryOf),
      added: sectionsOf(added, (name) => name, groups, other),
      updated: sectionsOf(changed, (item) => item.name, groups, other),
      updatedCount: changed.length,
    };
  });
}
