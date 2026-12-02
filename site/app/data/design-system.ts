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

const color = (name: string, token: string, sample: TokenSample, description?: string): TokenRow => ({
  name,
  token,
  sample,
  measure: "color",
  description,
});

const length = (name: string, token: string, sample: TokenSample, description?: string): TokenRow => ({
  name,
  token,
  sample,
  measure: "length",
  description,
});

export const DESIGN_SYSTEM_PAGES: DesignSystemPage[] = [
  {
    slug: "colors",
    title: "Colors",
    lead: "Every color is a --ae-* token with a light and a dark value, declared in the package's vars.module.css. The values below are read live from this page: they follow the theme and the style picked on the site.",
    groups: [
      {
        title: "Text",
        rows: [
          color("Text", "--ae-fg", "text", "Main text"),
          color("Muted", "--ae-fg-muted", "text", "Secondary text"),
          color("Subtle", "--ae-fg-subtle", "text", "Least emphasized text"),
          color("Placeholder", "--ae-input-placeholder", "text", "Placeholder of the composer"),
        ],
      },
      {
        title: "Surfaces",
        rows: [
          color("Background", "--ae-bg", "fill", "Base surface"),
          color("Secondary", "--ae-bg-secondary", "fill"),
          color("Tertiary", "--ae-bg-tertiary", "fill"),
          color("Muted", "--ae-muted", "fill"),
          color("Tool", "--ae-tool-bg", "fill", "Tool and code cards"),
          color("Input", "--ae-input-bg", "fill", "The composer"),
          color("Popover", "--ae-popover-bg", "fill", "Menus, popovers, comboboxes and modals inside AiKitProvider"),
          color("User message", "--ae-user-message-bg", "fill", "The bubble of the user's message"),
        ],
      },
      {
        title: "Borders",
        rows: [
          color("Border", "--ae-border", "border"),
          color("Tool border", "--ae-tool-border", "border"),
          color("Card border", "--ae-card-border", "border", "Tool cards; transparent in the Clean style, where the card shadow draws the edge"),
          color("Popover border", "--ae-popover-border", "border", "Menus and modals inside AiKitProvider; transparent in the Clean style"),
        ],
      },
      {
        title: "Actions",
        rows: [
          color("Primary", "--ae-primary", "fill", "The primary color; near-black ink in the Clean style"),
          color("Primary hover", "--ae-primary-hover", "fill"),
          color("On primary", "--ae-primary-contrast", "text", "Text and icons on the primary fill"),
          color("Send button", "--ae-send-button-bg", "fill"),
          color("Hover", "--ae-hover", "fill"),
          color("Focus", "--ae-focus", "border", "Focus ring color in the Clean style; the default style keeps Mantine's ring"),
          color("Accent", "--ae-accent", "fill", "The accent color, also in the Clean style, where the primary becomes ink: checked choice cards, step bars"),
        ],
      },
      {
        title: "Status",
        rows: [
          color("Danger", "--ae-danger", "text"),
          color("Danger fill", "--ae-danger-fill", "fill"),
          color("Success", "--ae-success", "text"),
          color("Warning", "--ae-warning", "text"),
          color("Info", "--ae-info", "text"),
          color("Error background", "--ae-error-bg", "fill"),
          color("Warning background", "--ae-warning-bg", "fill"),
        ],
      },
      {
        title: "Diff",
        rows: [
          color("Added", "--ae-diff-added-bg", "fill", "An added line"),
          color("Added text", "--ae-diff-added-text", "text"),
          color("Removed", "--ae-diff-removed-bg", "fill", "A removed line"),
          color("Removed text", "--ae-diff-removed-text", "text"),
        ],
      },
      {
        title: "Glow",
        description: "The colors of InputBar glow, which drift under the composer while the agent works.",
        rows: [
          color("Glow 1", "--ae-glow-1", "fill"),
          color("Glow 2", "--ae-glow-2", "fill"),
          color("Glow 3", "--ae-glow-3", "fill"),
          color("Glow 4", "--ae-glow-4", "fill"),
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
          { name: "Mono", token: "--ae-font-mono", sample: "font-family", measure: "font", description: "The theme's monospace font: code, commands and diffs" },
        ],
      },
      {
        title: "Sizes",
        description: "xs and sm cover almost every component; md is used only by Markdown.",
        rows: [
          length("2xs", "--ae-font-size-2xs", "font-size"),
          length("xxs", "--ae-font-size-xxs", "font-size"),
          length("xs", "--ae-font-size-xs", "font-size", "Mantine xs"),
          length("sm", "--ae-font-size-sm", "font-size", "Mantine sm"),
          length("md", "--ae-font-size-md", "font-size", "Mantine md"),
        ],
      },
      {
        title: "Line heights",
        rows: [
          length("xs", "--ae-line-height-xs", "line-height"),
          length("sm", "--ae-line-height-sm", "line-height", "Also the gap between blocks of a transcript in rows presentation"),
        ],
      },
    ],
  },
  {
    slug: "radius",
    title: "Radius",
    lead: "--ae-radius follows the radius setting of AiKitProvider; the message and composer radii derive from it. The Clean style tightens controls and rows.",
    groups: [
      {
        title: "Radii",
        rows: [
          length("Surface", "--ae-radius", "radius", "Base of --ae-message-radius and --ae-input-radius"),
          length("Tool", "--ae-tool-radius", "radius", "Tool cards, menus and modals"),
          length("Notice", "--ae-notice-radius", "radius", "Equals the tool radius in the Clean style"),
          length("Control", "--ae-control-radius", "radius"),
          length("Row", "--ae-row-radius", "radius"),
          length("Collapsed input", "--ae-input-radius-collapsed", "radius", "The composer folded to one line"),
        ],
      },
    ],
  },
  {
    slug: "shadows",
    title: "Shadows",
    lead: "In the default style cards and menus have borders and no shadow; only the composer has a light one. The Clean style replaces the borders with layered shadows: a hairline, a contact shadow and, for menus, a soft drop.",
    groups: [
      {
        title: "Elevation",
        rows: [
          { name: "Card", token: "--ae-card-shadow", sample: "shadow", measure: "shadow", description: "Tool and code cards" },
          { name: "Input", token: "--ae-input-shadow", sample: "shadow", measure: "shadow", description: "The composer" },
          { name: "Field", token: "--ae-field-shadow", sample: "shadow", measure: "shadow", description: "Inputs and choice cards in the Clean style, in place of a border" },
          { name: "Field hover", token: "--ae-field-shadow-hover", sample: "shadow", measure: "shadow", description: "A pointer over a field in the Clean style" },
          { name: "Field focus", token: "--ae-field-shadow-focus", sample: "shadow", measure: "shadow", description: "A focused field in the Clean style" },
          { name: "Popover", token: "--ae-popover-shadow", sample: "shadow", measure: "shadow", description: "Menus, popovers and modals inside AiKitProvider" },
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
          length("3xs", "--ae-space-3xs", "space"),
          length("2xs", "--ae-space-2xs", "space"),
          length("xs", "--ae-space-xs", "space"),
          length("sm", "--ae-space-sm", "space"),
          length("md", "--ae-space-md", "space"),
          length("lg", "--ae-space-lg", "space"),
          length("xl", "--ae-space-xl", "space"),
          length("2xl", "--ae-space-2xl", "space"),
        ],
      },
      {
        title: "Control heights",
        description: "Default density: 20, 24 and 28px, rows 28px. Compact: 20, 22 and 24px, rows 24px.",
        rows: [
          length("xs", "--ae-control-height-xs", "height"),
          length("sm", "--ae-control-height-sm", "height"),
          length("md", "--ae-control-height-md", "height"),
          length("Row", "--ae-row-height", "height"),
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
          { name: "Ease", token: "--ae-ease", sample: "ease", measure: "raw", description: "Disclosures, dropdowns, copy and approval transitions" },
          { name: "Appear", token: "--ae-appear-ease", sample: "ease", measure: "raw", description: "New messages; ease-out by default, --ae-ease in the Clean style" },
        ],
      },
      {
        title: "Durations",
        rows: [
          { name: "Fade", token: "--ae-fade-in-duration", sample: "duration", measure: "raw", description: "New words of a streaming answer in Markdown" },
          { name: "Appear", token: "--ae-appear-duration", sample: "duration", measure: "raw", description: "A new message in MessageList; with a blur in the Clean style" },
          { name: "Hover", value: "150ms", sample: "duration", description: "The most common transition: colors on hover" },
          { name: "Dropdown", value: "220ms", sample: "duration", description: "Menus and popovers opening inside AiKitProvider" },
          { name: "Disclosure", value: "380ms", sample: "duration", description: "A tool row opening; its content fades in over 240ms" },
          { name: "Unfold", token: "--ae-duration-unfold", sample: "duration", measure: "raw", description: "The collapsible composer unfolding from one line" },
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
          { name: "Idle", token: "--ae-icon-idle", sample: "text", measure: "color", description: "Icons of the composer buttons at rest" },
        ],
      },
    ],
  },
  {
    slug: "focus",
    title: "Focus",
    lead: "Focus is shown for the keyboard via :focus-visible. The default style uses Mantine's focus ring in the primary color; the Clean style recolors it with --ae-focus.",
    groups: [
      {
        title: "Ring",
        description: "Kit components that set their own ring use a 2px outline, offset 2px outside, or −2px inside where a row sits flush in a list. The composer field shows no ring: --ae-input-focus-outline is transparent.",
        rows: [
          { name: "Focus", token: "--ae-focus", sample: "focus", measure: "color" },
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
