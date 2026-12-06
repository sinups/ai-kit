import { AE_TOKEN_META, type AeToken } from "@sinups/ai-kit";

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
  | "layer";

export type TokenMeasure = "color" | "length" | "shadow" | "raw" | "font";

export type TokenRow = {
  name: string;
  token?: string;
  description?: string;
  value?: string;
  sample: TokenSample;
  measure?: TokenMeasure;
  pattern?: string;
  iconSize?: number;
  layer?: number;
  usedIn?: string[];
};

export type TokenGroup = {
  title: string;
  description?: string;
  rows: TokenRow[];
};

export type DesignSystemPage = {
  slug: string;
  title: string;
  lead: string;
  groups: TokenGroup[];
};

const ae = (name: string, token: AeToken, sample: TokenSample, measure: TokenMeasure): TokenRow => ({
  name,
  token: `--ae-${token}`,
  sample,
  measure,
  description: AE_TOKEN_META[token].description,
});

const color = (name: string, token: AeToken, sample: TokenSample): TokenRow => ae(name, token, sample, "color");

const length = (name: string, token: AeToken, sample: TokenSample): TokenRow => ae(name, token, sample, "length");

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
        ],
      },
      {
        title: "Borders",
        rows: [
          color("Border", "border", "border"),
          color("Tool border", "tool-border", "border"),
          color("Card border", "card-border", "border"),
          color("Popover border", "popover-border", "border"),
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
          color("Empty state action", "empty-action-bg", "fill"),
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
          length("Collapsed input", "input-radius-collapsed", "radius"),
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
        description: "Icons keep Tabler's default stroke of 2; the 24px launcher icons use 1.75. Icons take the color of their text.",
        rows: [
          ae("Idle", "icon-idle", "text", "color"),
        ],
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
