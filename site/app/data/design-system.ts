import { AE_TOKEN_META, AE_TOKENS, type AeToken } from "@sinups/ai-kit";

export type TokenSample =
  | "text"
  | "fill"
  | "border"
  | "radius"
  | "shadow"
  | "space"
  | "height"
  | "font-size"
  | "font-family"
  | "line-height"
  | "ease"
  | "duration"
  | "pattern"
  | "icon"
  | "focus"
  | "layer"
  | "value";

export type TokenMeasure = "color" | "length" | "shadow" | "raw" | "font";

export type TokenRow = {
  name: string;
  token?: string;
  description?: string;
  value?: string;
  fallback?: string;
  sample: TokenSample;
  measure?: TokenMeasure;
  pattern?: string;
  iconSize?: number;
  layer?: number;
  usedIn?: string[];
  kind?: string;
  deprecated?: { replacement?: string };
};

export type TokenGroup = {
  id?: string;
  title: string;
  description?: string;
  href?: string;
  rows: TokenRow[];
};

export type DesignSystemPage = {
  slug: string;
  title: string;
  lead: string;
  groups: TokenGroup[];
};

type TokenKind = (typeof AE_TOKEN_META)[AeToken]["kind"];

const ae = (name: string, token: AeToken, sample: TokenSample, measure: TokenMeasure): TokenRow => ({
  name,
  token: `--ae-${token}`,
  sample,
  measure,
  description: AE_TOKEN_META[token].description,
});

const color = (name: string, token: AeToken, sample: TokenSample): TokenRow => ae(name, token, sample, "color");

const length = (name: string, token: AeToken, sample: TokenSample): TokenRow => ae(name, token, sample, "length");

const raw = (name: string, token: AeToken, sample: TokenSample = "value"): TokenRow => ae(name, token, sample, "raw");

export function sampleOf(token: string, kind: TokenKind): TokenSample {
  switch (kind) {
    case "color":
      if (/(^|-)(border|edge|divider|outline|ring)(-|$)/.test(token)) return "border";
      if (/(^|-)(bg|fill|track|tint|scrim|highlight|line|surface|stripe|glow)(-|$)/.test(token)) return "fill";
      return "text";
    case "shadow":
      return "shadow";
    case "easing":
      return "ease";
    case "duration":
      return "duration";
    case "font":
      return "font-family";
    case "length":
      if (/radius/.test(token)) return "radius";
      if (/font-size/.test(token)) return "font-size";
      if (/line-height|letter-spacing|max-width|width$|mix/.test(token)) return "value";
      if (/height|(^|-)size(-|$)/.test(token)) return "height";
      return "space";
    default:
      return "value";
  }
}

export function measureOf(token: string, kind: TokenKind): TokenMeasure {
  if (kind === "color") return "color";
  if (kind === "shadow") return "shadow";
  if (kind === "font") return "font";
  if (kind === "length" && /radius|gap|pad|inset|size|height|offset/.test(token) && !/line-height/.test(token)) {
    return "length";
  }
  return "raw";
}

function humanize(rest: string): string {
  const words = rest.replace(/-/g, " ").replace(/\bbg\b/g, "background").replace(/\bx\b/, "inline").replace(/\by\b/, "block");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const auto = (name: string, token: AeToken): TokenRow => {
  const { kind } = AE_TOKEN_META[token];
  return ae(name, token, sampleOf(token, kind), measureOf(token, kind));
};

const family = (prefix: string, exclude: string[] = []): TokenRow[] =>
  AE_TOKENS.filter((token) => token.startsWith(prefix) && !exclude.includes(token)).map((token) =>
    auto(humanize(token.slice(prefix.length)) || humanize(token), token),
  );

const DEPRECATED_ALIAS = /^Deprecated alias of `(--ae-[a-z0-9-]+)`/;

export function deprecatedReplacement(description: string): { replacement?: string } | undefined {
  if (!/deprecated/i.test(description)) return undefined;
  const match = DEPRECATED_ALIAS.exec(description);
  return match ? { replacement: match[1] } : {};
}

export const DESIGN_SYSTEM_PAGES: DesignSystemPage[] = [
  {
    slug: "colors",
    title: "Colors",
    lead: "Every color is a --ae-* token with a light and a dark value, declared in the package's vars.module.css. The values below are read live from this page: they follow the theme and the style picked on the site.",
    groups: [
      {
        title: "Text",
        rows: [
          color("Text", "fg", "text"),
          color("Muted", "fg-muted", "text"),
          color("Subtle", "fg-subtle", "text"),
          color("On a gray tint", "neutral-tint-fg", "text"),
          color("Placeholder", "input-placeholder", "text"),
          color("Tool text", "tool-color", "text"),
          color("Tool muted", "tool-color-muted", "text"),
          color("User message", "user-message-text", "text"),
          color("Shimmer band", "shimmer-highlight", "text"),
          color("Faint marks", "fg-faint", "fill"),
          color("Composer text", "input-color", "text"),
        ],
      },
      {
        title: "Surfaces",
        rows: [
          color("Background", "bg", "fill"),
          color("Secondary", "bg-secondary", "fill"),
          color("Tertiary", "bg-tertiary", "fill"),
          color("Muted", "muted", "fill"),
          color("Tool", "tool-bg", "fill"),
          color("Input", "input-bg", "fill"),
          color("Popover", "popover-bg", "fill"),
          color("User message", "user-message-bg", "fill"),
          color("Chip", "chip-bg", "fill"),
          color("Skeleton", "skeleton-bg", "fill"),
          color("Scrim", "scrim", "fill"),
        ],
      },
      {
        title: "Borders",
        rows: [
          color("Border", "border", "border"),
          color("Tool border", "tool-border", "border"),
          color("Card border", "card-border", "border"),
          color("Popover border", "popover-border", "border"),
          color("Chip edge", "chip-edge", "border"),
          color("Divider", "divider", "border"),
          raw("Divider width", "divider-width"),
          color("Composer border", "input-border", "border"),
          color("Composer focus outline", "input-focus-outline", "border"),
        ],
      },
      {
        title: "Actions",
        rows: [
          color("Primary", "primary", "fill"),
          color("Primary hover", "primary-hover", "fill"),
          color("On primary", "primary-contrast", "text"),
          color("Send button", "send-button-bg", "fill"),
          color("Hover", "hover", "fill"),
          color("Focus", "focus", "border"),
          color("Accent", "accent", "fill"),
          color("On accent", "accent-contrast", "text"),
          color("Accent text", "accent-text", "text"),
          color("Send button icon", "send-button-color", "text"),
          color("Empty state action", "empty-action-bg", "fill"),
        ],
      },
      {
        title: "Modern palette",
        description: "The ink and accent the Modern look paints with; a custom look can point the action tokens at them.",
        rows: [
          color("Ink", "modern-ink", "fill"),
          color("Ink hover", "modern-ink-hover", "fill"),
          color("On ink", "modern-on-ink", "text"),
          color("Accent", "modern-accent", "fill"),
          color("Accent text", "modern-accent-text", "text"),
          color("On accent", "modern-on-accent", "text"),
        ],
      },
      {
        title: "Status",
        rows: [
          color("Danger", "danger", "text"),
          color("Danger fill", "danger-fill", "fill"),
          color("Success", "success", "text"),
          color("Warning", "warning", "text"),
          color("Warning mark", "warning-mark", "fill"),
          color("Info", "info", "text"),
          color("Error background", "error-bg", "fill"),
          color("Warning background", "warning-bg", "fill"),
          color("Error border", "error-border", "border"),
          color("Warning border", "warning-border", "border"),
          color("Invalid field edge", "field-danger-edge", "border"),
        ],
      },
      {
        title: "Diff",
        rows: [
          color("Added", "diff-added-bg", "fill"),
          color("Added text", "diff-added-text", "text"),
          color("Removed", "diff-removed-bg", "fill"),
          color("Removed text", "diff-removed-text", "text"),
          color("Added line", "diff-added-line", "fill"),
          color("Removed line", "diff-removed-line", "fill"),
          color("Added gutter", "diff-added-border", "border"),
          color("Removed gutter", "diff-removed-border", "border"),
          color("Added words", "diff-added-highlight", "fill"),
          color("Removed words", "diff-removed-highlight", "fill"),
        ],
      },
      {
        title: "Code",
        description: "Colors of highlighted code: AI_KIT_CODE_THEME maps shiki scopes to these tokens.",
        rows: [
          color("Code text", "code-color", "text"),
          color("Keyword", "code-keyword", "text"),
          color("String", "code-string", "text"),
          color("Function", "code-function", "text"),
          color("Number", "code-number", "text"),
          color("Comment", "code-comment", "text"),
          color("Terminal prompt", "terminal-prompt", "text"),
          color("Code surface", "code-bg", "fill"),
          color("CodeBlock tint", "code-block-bg", "fill"),
          color("CodeBlock header", "code-header-bg", "fill"),
        ],
      },
      {
        title: "Glow",
        description: "The colors of InputBar glow, which drift under the composer while the agent works.",
        rows: [
          color("Glow 1", "glow-1", "fill"),
          color("Glow 2", "glow-2", "fill"),
          color("Glow 3", "glow-3", "fill"),
          color("Glow 4", "glow-4", "fill"),
        ],
      },
      {
        title: "Charts",
        description: "Series colors of charts and breakdowns, in order; every mark reaches 3:1 to the page and the card.",
        rows: [
          color("Series 1", "chart-1", "fill"),
          color("Series 2", "chart-2", "fill"),
          color("Series 3", "chart-3", "fill"),
          color("Series 4", "chart-4", "fill"),
          color("Series 5", "chart-5", "fill"),
          color("Series 6", "chart-6", "fill"),
        ],
      },
    ],
  },
  {
    slug: "typography",
    title: "Typography",
    lead: "The kit takes its fonts and most sizes from your Mantine theme. It adds two small sizes of its own, 10px and 11px, and two line heights.",
    groups: [
      {
        title: "Families",
        rows: [
          { name: "Sans", token: "--mantine-font-family", sample: "font-family", measure: "font", description: "The theme's font, for everything but code" },
          ae("Mono", "font-mono", "font-family", "font"),
        ],
      },
      {
        title: "Sizes",
        description: "xs and sm cover almost every component; md is used only by Markdown.",
        rows: [
          length("2xs", "font-size-2xs", "font-size"),
          length("xxs", "font-size-xxs", "font-size"),
          length("xs", "font-size-xs", "font-size"),
          length("sm", "font-size-sm", "font-size"),
          length("md", "font-size-md", "font-size"),
        ],
      },
      {
        title: "Line heights",
        rows: [
          length("xs", "line-height-xs", "line-height"),
          length("sm", "line-height-sm", "line-height"),
        ],
      },
      {
        title: "Captions",
        description: "The small group caption above a list (the eyebrow): muted and plain in the default look, 10px uppercase in the Modern look.",
        rows: [
          color("Color", "eyebrow-color", "text"),
          length("Size", "eyebrow-font-size", "font-size"),
          raw("Letter spacing", "eyebrow-letter-spacing"),
          raw("Transform", "eyebrow-transform"),
        ],
      },
    ],
  },
  {
    slug: "radius",
    title: "Radius",
    lead: "--ae-radius follows the radius setting of AiKitProvider; the message and composer radii derive from it. The Modern style tightens controls and rows.",
    groups: [
      {
        title: "Radii",
        rows: [
          length("Surface", "radius", "radius"),
          length("Tool", "tool-radius", "radius"),
          length("Notice", "notice-radius", "radius"),
          length("Control", "control-radius", "radius"),
          length("Row", "row-radius", "radius"),
          length("Composer", "input-radius", "radius"),
          length("Collapsed input", "input-radius-collapsed", "radius"),
          length("Field", "field-radius", "radius"),
          length("Menu item", "menu-item-radius", "radius"),
          length("Dialog", "dialog-radius", "radius"),
          length("User message", "message-radius", "radius"),
          length("Image in a message", "message-radius-inner", "radius"),
          length("Inner offset", "message-radius-inner-offset", "radius"),
        ],
      },
    ],
  },
  {
    slug: "shadows",
    title: "Shadows",
    lead: "In the default style cards and menus have borders and no shadow; only the composer has a light one. The Modern style replaces the borders with layered shadows: a hairline, a contact shadow and, for menus, a soft drop.",
    groups: [
      {
        title: "Elevation",
        rows: [
          ae("Card", "card-shadow", "shadow", "shadow"),
          ae("Input", "input-shadow", "shadow", "shadow"),
          ae("Field", "field-shadow", "shadow", "shadow"),
          ae("Field hover", "field-shadow-hover", "shadow", "shadow"),
          ae("Field focus", "field-shadow-focus", "shadow", "shadow"),
          ae("Popover", "popover-shadow", "shadow", "shadow"),
          ae("Dialog", "dialog-shadow", "shadow", "shadow"),
          ae("Raised control", "control-surface-shadow", "shadow", "shadow"),
          ae("Raised control hover", "control-surface-shadow-hover", "shadow", "shadow"),
        ],
      },
    ],
  },
  {
    slug: "spacing",
    title: "Spacing",
    lead: "Eight spacing steps and four heights. The density setting of AiKitProvider changes the heights; the spacing steps stay the same.",
    groups: [
      {
        title: "Steps",
        rows: [
          length("3xs", "space-3xs", "space"),
          length("2xs", "space-2xs", "space"),
          length("xs", "space-xs", "space"),
          length("sm", "space-sm", "space"),
          length("md", "space-md", "space"),
          length("lg", "space-lg", "space"),
          length("xl", "space-xl", "space"),
          length("2xl", "space-2xl", "space"),
        ],
      },
      {
        title: "Control heights",
        description: "Default density: 20, 24 and 28px, rows 28px. Compact: 20, 22 and 24px, rows 24px.",
        rows: [
          length("xs", "control-height-xs", "height"),
          length("sm", "control-height-sm", "height"),
          length("md", "control-height-md", "height"),
          length("Row", "row-height", "height"),
          length("Status row", "status-row-height", "height"),
          length("Panel header", "panel-header-height", "height"),
        ],
      },
      {
        title: "Layout",
        description: "Padding of columns and panels and the gaps between transcript blocks. Tokens marked reserved are part of the contract but no kit component reads them yet.",
        rows: [
          raw("Column width", "max-width"),
          length("Chat column inset", "column-inset", "space"),
          length("Panel padding inline", "column-pad-x", "space"),
          length("Column padding block", "column-pad-y", "space"),
          length("Panel padding", "surface-pad", "space"),
          length("Detail pane padding", "detail-pad", "space"),
          length("Tool inset", "inset-tool-x", "space"),
          length("Bubble inset", "inset-bubble-x", "space"),
          length("Bubble padding inline", "user-message-x", "space"),
          length("Bubble padding block", "user-message-y", "space"),
          length("Attachments strip", "context-padding", "space"),
          length("Between controls", "control-gap", "space"),
          length("Between fields", "form-gap", "space"),
          length("Between blocks", "block-gap", "space"),
          length("Between blocks, rows", "rows-block-gap", "space"),
          length("Between rows", "row-gap", "space"),
          length("Within a turn", "turn-gap", "space"),
          length("Row gutter", "rows-gutter-width", "space"),
          length("Row marker", "rows-marker-width", "space"),
          length("Top fade", "top-fade-size", "height"),
        ],
      },
    ],
  },
  {
    slug: "motion",
    title: "Motion",
    lead: "One easing curve, a handful of durations and five animations. The kit's own animations stop under prefers-reduced-motion; a few small transitions do not yet, and each component's Motion section names them.",
    groups: [
      {
        title: "Easing",
        rows: [
          ae("Ease", "ease", "ease", "raw"),
          ae("Appear", "appear-ease", "ease", "raw"),
          ae("Controls", "control-ease", "ease", "raw"),
        ],
      },
      {
        title: "Durations",
        rows: [
          ae("Fade", "fade-in-duration", "duration", "raw"),
          ae("Appear", "appear-duration", "duration", "raw"),
          { name: "Hover", value: "150ms", sample: "duration", description: "The most common transition: colors on hover" },
          { name: "Dropdown", value: "220ms", sample: "duration", description: "Menus and popovers opening inside AiKitProvider" },
          { name: "Disclosure", value: "380ms", sample: "duration", description: "A tool row opening; its content fades in over 240ms" },
          ae("Unfold", "duration-unfold", "duration", "raw"),
        ],
      },
      {
        title: "Animations",
        description: "Hover a row to play it.",
        rows: [
          { name: "Appear", pattern: "appear", sample: "pattern", value: "opacity, translateY", description: "A new message rises 4px into place" },
          { name: "Shimmer", pattern: "shimmer", sample: "pattern", value: "2s, linear", description: "TextShimmer: a label that is still working" },
          { name: "Spin", pattern: "spin", sample: "pattern", value: "1s, linear", description: "The spinner icon of running tool calls" },
          { name: "Blink", pattern: "blink", sample: "pattern", value: "1s, steps", description: "The caret at the end of a streaming answer" },
          { name: "Glow drift", pattern: "glow", sample: "pattern", value: "11s, ease-in-out", description: "InputBar glow while the agent works" },
        ],
      },
      {
        title: "Keyframes",
        description: "A look can point these at another of the kit's keyframes (ae-appear, ae-appear-soft, ae-blink, ae-fade-in, ae-glow-drift, ae-loading-dots, ae-shimmer, ae-spin).",
        rows: family("anim-").map((row) => ({ ...row, sample: "value" as const })),
      },
    ],
  },
  {
    slug: "iconography",
    title: "Iconography",
    lead: "Tabler icons (@tabler/icons-react, a peer dependency), outline only. Sizes below are how often each appears in the shipped source of the package, without tests and stories.",
    groups: [
      {
        title: "Sizes",
        rows: [
          { name: "14px", iconSize: 14, sample: "icon", value: "136 uses", description: "The most common size" },
          { name: "16px", iconSize: 16, sample: "icon", value: "103 uses" },
          { name: "12px", iconSize: 12, sample: "icon", value: "50 uses" },
          { name: "18px", iconSize: 18, sample: "icon", value: "15 uses" },
          { name: "24px", iconSize: 24, sample: "icon", value: "9 uses", description: "Among others, the launcher button" },
        ],
      },
      {
        title: "Stroke and color",
        description: "Icons keep Tabler's default stroke of 2 in the default look and 1.5 in the Modern look (--ae-icon-stroke); the 24px launcher icons use 1.75. Icons take the color of their text.",
        rows: [
          ae("Idle", "icon-idle", "text", "color"),
          raw("Stroke", "icon-stroke"),
        ],
      },
    ],
  },
  {
    slug: "controls",
    title: "Controls",
    lead: "The kit theme draws Mantine's own controls – buttons, fields, badges, switches, key caps, tooltips – and a few shared building blocks. Each token below is read by every instance of that control in the kit; most are unset in the default look, where Mantine's value stays, and set by the Modern look.",
    groups: [
      {
        title: "Button",
        rows: [
          color("Primary fill", "button-fill", "fill"),
          color("Primary fill hover", "button-fill-hover", "fill"),
          color("Disabled fill", "button-disabled-bg", "fill"),
          color("Disabled text", "button-disabled-color", "text"),
          color("Raised surface", "control-surface-bg", "fill"),
          ae("Raised shadow", "control-surface-shadow", "shadow", "shadow"),
          ae("Raised shadow hover", "control-surface-shadow-hover", "shadow", "shadow"),
          raw("Quiet weight", "button-quiet-font-weight"),
          length("Padding sm", "button-padding-x-sm", "space"),
          raw("Tint hover mix", "tint-hover-mix"),
          ae("Ease", "control-ease", "ease", "raw"),
        ],
      },
      {
        title: "Fields",
        rows: [
          length("Radius", "field-radius", "radius"),
          ae("Shadow", "field-shadow", "shadow", "shadow"),
          ae("Shadow hover", "field-shadow-hover", "shadow", "shadow"),
          ae("Shadow focus", "field-shadow-focus", "shadow", "shadow"),
          color("Invalid edge", "field-danger-edge", "border"),
          length("Label size", "field-label-font-size", "font-size"),
          raw("Label line height", "field-label-line-height"),
          length("Label gap", "field-label-gap", "space"),
          raw("Description line height", "field-description-line-height"),
          length("Between fields", "form-gap", "space"),
          color("Chip", "chip-bg", "fill"),
          color("Chip edge", "chip-edge", "border"),
        ],
      },
      { title: "Badge", rows: family("badge-") },
      { title: "Switch", rows: family("switch-") },
      { title: "SegmentedControl", rows: family("segmented-") },
      {
        title: "NavLink",
        rows: [...family("nav-link-"), color("Row hover", "row-hover-bg", "fill"), color("Row selected", "row-selected-bg", "fill")],
      },
      { title: "Kbd", rows: family("kbd-") },
      { title: "Tooltip", rows: family("tooltip-") },
      {
        title: "Progress and Skeleton",
        rows: [...family("progress-"), color("Skeleton", "skeleton-bg", "fill")],
      },
      {
        title: "Menus and dialogs",
        rows: [
          length("Menu item radius", "menu-item-radius", "radius"),
          length("Dialog radius", "dialog-radius", "radius"),
          ae("Dialog shadow", "dialog-shadow", "shadow", "shadow"),
          color("Scrim", "scrim", "fill"),
        ],
      },
      {
        title: "Icon tile",
        description: 'ThemeIcon variant="tile": the tile behind an entity icon in lists and cards.',
        rows: family("tile-"),
      },
      {
        title: "Empty state",
        description: "The icon, text and actions of an empty list or panel.",
        rows: family("empty-"),
      },
    ],
  },
  {
    slug: "focus",
    title: "Focus",
    lead: "Focus is shown for the keyboard via :focus-visible. The default style uses Mantine's focus ring in the primary color; the Modern style recolors it with --ae-focus.",
    groups: [
      {
        title: "Ring",
        description: "Kit components that set their own ring use a 2px outline, offset 2px outside, or −2px inside where a row sits flush in a list. The composer field shows no ring: --ae-input-focus-outline is transparent.",
        rows: [
          ae("Focus", "focus", "focus", "color"),
          { name: "Width", value: "2px", sample: "focus" },
          { name: "Offset", value: "2px / −2px", sample: "focus", description: "Outside a control / inside a row" },
        ],
      },
    ],
  },
  {
    slug: "layers",
    title: "Layers",
    lead: "Inside a component, z-index stays between −1 and 2. Dialogs and menus go through Mantine portals and use Mantine's z-index scale.",
    groups: [
      {
        title: "Stack",
        rows: [
          { name: "In component", value: "−1 to 2", layer: 1, sample: "layer", description: "The sticky top and the jump-to-latest button of MessageList, the drop zone overlay; −1 puts the mic pulse behind its button" },
          { name: "Launcher", value: "200", layer: 2, sample: "layer", description: "ChatLauncher; its zIndex prop changes it" },
          { name: "Modal", token: "--mantine-z-index-modal", measure: "raw", layer: 3, sample: "layer", description: "Mantine modals and the ImageLightbox" },
          { name: "Popover", token: "--mantine-z-index-popover", measure: "raw", layer: 4, sample: "layer", description: "Mantine menus, popovers and tooltips" },
          { name: "Widget", value: "2 147 483 000", layer: 5, sample: "layer", description: "The one-script widget sits just under the browser maximum (2 147 483 647), so a host page cannot cover it; its zIndex option changes it" },
        ],
      },
    ],
  },
];

export function getDesignSystemPage(slug: string): DesignSystemPage | undefined {
  return DESIGN_SYSTEM_PAGES.find((page) => page.slug === slug);
}

export function countTokens(page: DesignSystemPage): number {
  return page.groups.reduce((total, group) => total + group.rows.length, 0);
}
