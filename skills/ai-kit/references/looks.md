# Custom looks

Generated from the docs site – how to write, check and apply a look of the kit as data.

A look is a named set of values for the kit: settings, a Mantine theme override and `--ae-*` tokens. The kit ships two, `default` and `modern`. Any other look is an `AiKitLookConfig` object: plain data without functions, selectors or class names, so it can be stored as JSON, loaded from a server or written by a model.

## Fields

| Field | Type | Description |
| --- | --- | --- |
| `name` (required) | `string` | The value of the `look` setting that selects this look: lowercase letters, digits and dashes, starting with a letter, at most 40 characters. Not `default` or `modern`. |
| `extends` | `AiKitLook` | The built-in look this one starts from. `default` when omitted. The look stores only what differs from it. |
| `accent` | `AiKitAccent` | The accent used unless the provider gets its own `accent`. Ignored when `theme.primaryColor` is set. In a look that extends `modern` an accent recolors the filled primary actions too, not only the checked marks and step bars: Send, filled buttons and Allow take the accent instead of the near-black ink. To keep the ink with another accent, leave `accent` unset and point the `accent` token at the color in `tokens.light` and `tokens.dark`. |
| `radius` | `AiKitRadius` | The radius used unless the provider gets its own `radius`. |
| `density` | `AiKitDensity` | The density used unless the provider gets its own `density`. |
| `colors` | `Record<string, string[] \| { light: string; dark: string }>` | Theme colors added by the look, in the Mantine formats: ten shades from lightest to darkest (`theme.colors`), or a pair of existing color names, one per color scheme (`virtualColor`). At most 24 colors. |
| `theme` | `MantineThemeOverride` | A Mantine theme override limited to values: `primaryColor`, `primaryShade`, `fontFamily`, `fontFamilyMonospace`, `headings`, the `fontSizes`, `lineHeights`, `spacing`, `radius` and `shadows` scales, `defaultRadius`, `colors`, `other.aiKit` and `components.X.defaultProps` limited to value-only props such as `size`, `radius`, `variant`, `color` and `withBorder`; any other prop name is rejected. The JSON Schema lists every allowed field. |
| `tokens` | `{ variables?, light?, dark? }` | `--ae-*` token values in the three groups of the Mantine `cssVariablesResolver`; keys are token names without the `--ae-` prefix. `variables` holds values that do not depend on the color scheme, `light` and `dark` hold one value per scheme. |

## Allowed values

- `extends`: `default`, `modern`
- `accent`: `gray`, `blue`, `indigo`, `violet`, `grape`, `pink`
- `radius`: `sharp`, `default`, `round`
- `density`: `default`, `compact`
- `anim-*` tokens: `ae-appear`, `ae-appear-soft`, `ae-blink`, `ae-fade-in`, `ae-glow-drift`, `ae-loading-dots`, `ae-shimmer`, `ae-spin`

## Rules

- A look changes values, not structure. Allowed: tokens listed in `AE_TOKENS` and `AE_COMPONENT_TOKENS`, the theme fields above and `components.X.defaultProps`. Not allowed: CSS selectors, class names, `styles`, `classNames`, `vars`, event handlers, props that take a function, a node or an object, private `--_*` variables and token names of your own.
- Every color has a value for both schemes: a token set in `tokens.light` is also set in `tokens.dark`. A color in `tokens.variables` must point at a variable or carry a `light-dark()` pair; a fixed color there is an issue.
- A value must fit the kind of its token: a color, a length, a shadow, a duration of at most 2000ms, an easing, a font, or one of the kit keyframes for an `anim-*` token. No value contains `;`, `{`, `}`, `<`, `>`, `\`, `@`, a comment, or a function that loads a resource: `url(`, `image-set(`, `image(`, `cross-fade(`, `element(`, `src(`, `paint(`, `attr(`. Quotes are allowed only in a font family. A `{ light, dark }` color points at Mantine colors or at shades this look defines, not at another pair.
- Text keeps a contrast of at least 4.5:1 against its surface in each scheme. The validator measures the pairs it can read as fixed colors, such as `fg` on `bg` and `primary-contrast` on `primary`; check the rest on screen.
- Start from `extends` and store only the differences. Do not copy the values of a built-in look into the config.
- Change the geometry of one component only through its token. When no token exists for it, the look cannot change it.
- A config is ready when `validateAiKitLook` returns no issues. An issue is an error, not advice: a look with issues is ignored by the provider.
- After a change, look at the screens in light and dark.

## Which value wins

From the weakest to the strongest:

1. The host Mantine theme.
2. The built-in look named in `extends`.
3. The `accent`, `radius` and `density` of the look.
4. The `accent`, `radius` and `density` props of `AiKitProvider`, and changes made through `useAiKitTheme` or the customizer.
5. The `colors` of the look, then its `theme`. `theme.primaryColor` wins over the `accent` of the look; the `accent` prop of the provider wins over both.
6. The `theme` prop of `AiKitProvider`.
7. For `--ae-*` tokens: values derived from the settings, then `tokens` of the look (`variables`, then `light` and `dark`), then the `tokens` prop of `AiKitProvider`.

## Writing a look

1. Read the config: the fields, the tokens with their kind and description, and the allowed accents, radii, densities and built-in looks.
2. Pick the built-in look that is closer to the result and name it in `extends`.
3. Set `accent`, `radius` and `density` first. Add `theme` values for fonts and scales, then `tokens` for what the settings do not reach.
4. Give every color a light and a dark value and keep text at 4.5:1 or more on its surface.
5. Validate the config. Fix every issue it lists and validate again until the list is empty.
6. Save the config as JSON and pass it to `AiKitProvider` through `looks`, with its name in `look`.

## Example

```json
{
  "name": "paper",
  "extends": "modern",
  "accent": "indigo",
  "radius": "round",
  "density": "default",
  "colors": {
    "sand": [
      "#faf7f2",
      "#f1ebe1",
      "#e4d9c8",
      "#d5c5ab",
      "#c6b08e",
      "#b99c75",
      "#a88a63",
      "#8c7251",
      "#705b41",
      "#4f402e"
    ],
    "ink": {
      "light": "dark",
      "dark": "gray"
    }
  },
  "theme": {
    "fontFamily": "Georgia, 'Times New Roman', serif",
    "headings": {
      "fontFamily": "Georgia, 'Times New Roman', serif"
    },
    "components": {
      "Button": {
        "defaultProps": {
          "size": "sm"
        }
      }
    }
  },
  "tokens": {
    "variables": {
      "tool-radius": "12px",
      "max-width": "720px",
      "appear-duration": "240ms",
      "user-message-bg": "light-dark(var(--mantine-color-sand-1), var(--mantine-color-dark-5))"
    },
    "light": {
      "bg": "#fbf9f5",
      "fg": "#2b2620",
      "fg-muted": "#6b6257",
      "tool-bg": "#f3eee6",
      "tool-color": "#2b2620"
    },
    "dark": {
      "bg": "#1c1a17",
      "fg": "#efe9df",
      "fg-muted": "#b3a999",
      "tool-bg": "#26231f",
      "tool-color": "#efe9df"
    }
  }
}
```

## Applying and checking

```tsx
import { AiKitProvider, type AiKitLookConfig } from "@sinups/ai-kit";
import paper from "./looks/paper.json";

const looks = [paper as AiKitLookConfig];

export function App() {
  return (
    <MantineProvider theme={appTheme}>
      <AiKitProvider looks={looks} look="paper">
        <AgentChat {...chat} />
      </AiKitProvider>
    </MantineProvider>
  );
}
```

- Pass the configs to `looks` and the name of one of them to `look`. `AiKitProvider` checks every config with `validateAiKitLook`, ignores the ones with issues and reports them in the console in development.
- A `look` name that matches no config falls back to `default`.
- `validateAiKitLook(value)` returns `{ look, issues }` for one config; `parseAiKitLooks(value)` keeps the valid configs of a list. Run one of them on every config that comes from outside the code.
- `getAiKitLookJsonSchema()` returns the JSON Schema of the config for an editor or a model. The schema covers the structure; the light and dark pairs, the duration cap and the contrast are checked only by `validateAiKitLook`.

```ts
import { parseAiKitLooks, validateAiKitLook } from "@sinups/ai-kit";

const { look, issues } = validateAiKitLook(JSON.parse(text));
if (!look) {
  throw new Error(issues.join("\n"));
}

const { looks } = parseAiKitLooks(await loadLooksFromServer());
```

## Not supported

- More than four alternating levels of providers. An `AiKitProvider` inside another one starts from the host theme and the default token values and may use a different look; a fifth alternating level (Modern, Default, Modern, Default, Modern) keeps Default fields, pills and focus rings.
- A third built-in look to extend. `extends` takes `default` or `modern`; a look cannot extend another custom look.
- New tokens, CSS rules, fonts loaded by URL, images and anything else that is not a value of an existing token or theme field.

Machine-readable copy with the JSON Schema and every token: https://sinups.github.io/ai-kit/r/look.json

## Tokens

Keys of `tokens.variables`, `tokens.light` and `tokens.dark`, without the `--ae-` prefix. Per scheme: the kit gives the token a separate light and dark value. On: the surface token a text color is measured against.

| Token | Kind | Group | Per scheme | On | Description |
| --- | --- | --- | --- | --- | --- |
| `accent` | color | action | no |  | The accent color: checked choice cards, step bars, marked code lines and the active thinking step; stays the accent in the Modern style, where the primary becomes ink |
| `accent-contrast` | color | action | no |  | Color of a glyph drawn on the accent, such as the check mark of a finished tool call; follows the contrast color of the accent |
| `anim-appear` | animation | motion | no |  | Keyframes of a new message entering MessageList |
| `anim-blink` | animation | motion | no |  | Keyframes of the caret at the end of a streaming answer and of the recording dot |
| `anim-fade-in` | animation | motion | no |  | Keyframes of new words fading in while Markdown streams |
| `anim-glow-drift` | animation | motion | no |  | Keyframes of the glow drifting under the composer while the agent works |
| `anim-loading-dots` | animation | motion | no |  | Keyframes of the waiting dots in the footer of a tool approval |
| `anim-shimmer` | animation | motion | no |  | Keyframes of TextShimmer, the label of a step that is still working |
| `anim-spin` | animation | motion | no |  | Keyframes of spinners; the kit spinner icons name ae-spin directly and do not read this token |
| `appear-duration` | duration | motion | no |  | How long a new message takes to enter MessageList; longer in the Modern style, where it enters with a blur |
| `appear-ease` | easing | motion | no |  | Easing of a new message entering MessageList; ease-out by default, --ae-ease in the Modern style |
| `bg` | color | surface | yes |  | Base surface of the chat, panels and layouts |
| `bg-secondary` | color | surface | yes |  | Stronger tinted fill: notice bars, suggestion pills, question headers and the wizard tray |
| `bg-tertiary` | color | surface | yes |  | Faint tinted fill: side panels of layouts, the terminal output and quiet hover states |
| `block-gap` | length | spacing | no |  | Gap between the blocks of a transcript when MessageList spaces them evenly |
| `border` | color | border | yes |  | Default hairline: dividers, panel edges, table and input borders |
| `card-border` | color | border | no |  | Border of tool, code and approval cards; transparent in the Modern style, where the card shadow draws the edge |
| `card-shadow` | shadow | shadow | yes |  | Shadow of tool, code and approval cards; none by default, layered in the Modern style |
| `chip-bg` | color | surface | yes |  | Fill of pills and chips in the Modern style |
| `chip-edge` | color | border | yes |  | Inner hairline around pills and chips in the Modern style |
| `modern-ink` | color | action | yes |  | Near-black fill that replaces the primary color in the Modern style |
| `modern-ink-hover` | color | action | yes |  | Hover shade of the ink fill in the Modern style |
| `modern-on-ink` | color | action | yes | `modern-ink` | Text and icons on the ink fill in the Modern style |
| `code-bg` | color | code | yes |  | Surface of the EditTool card and its diff in the dark scheme |
| `code-block-bg` | color | code | yes |  | Tint laid over the surface of CodeBlock; transparent in the light scheme |
| `code-color` | color | code | yes |  | Text of code in CodeBlock |
| `code-comment` | color | code | yes | `bg` | Comments in code highlighted with AI_KIT_CODE_THEME |
| `code-function` | color | code | yes | `bg` | Function and type names in code highlighted with AI_KIT_CODE_THEME |
| `code-header-bg` | color | code | yes |  | Header bar of CodeBlock |
| `code-keyword` | color | code | yes | `bg` | Keywords and operators in code highlighted with AI_KIT_CODE_THEME |
| `code-number` | color | code | yes | `bg` | Numbers, booleans and constants in code highlighted with AI_KIT_CODE_THEME |
| `code-string` | color | code | yes | `bg` | Strings in code highlighted with AI_KIT_CODE_THEME |
| `column-inset` | length | spacing | no |  | Horizontal padding of the chat column: MessageList, the welcome screen and the composer row |
| `column-pad-x` | length | spacing | no |  | Horizontal padding of inspector panels and of the SettingsLayout content |
| `column-pad-y` | length | spacing | no |  | Vertical padding of a content column; reserved, no kit component reads it yet |
| `context-padding` | length | spacing | no |  | Padding of the attachments strip in the composer; the attachment radius derives from it |
| `control-gap` | length | spacing | no |  | Gap between neighbouring controls, as in the actions of SetupGuide |
| `control-height-md` | length | size | no |  | Height of medium controls: composer buttons, selectors and menu rows; follows the density setting |
| `control-height-sm` | length | size | no |  | Height of small controls: approval buttons, schema toggles and question options; follows the density setting |
| `control-height-xs` | length | size | no |  | Height of the smallest controls: badges, counters and key hints; follows the density setting |
| `control-radius` | length | radius | no |  | Corner radius of buttons, inputs and other controls |
| `danger` | color | status | yes |  | Error text, icons and markers: failed tools, validation errors and destructive actions |
| `danger-fill` | color | status | no |  | Fill of a filled destructive button, under white text |
| `detail-pad` | length | spacing | no |  | Padding of a settings detail or editor pane: AgentDetail, AgentEditor, SkillDetail, SkillEditor and the detail of McpSettingsPanel in Modern |
| `diff-added-bg` | color | diff | yes |  | Background of an added line in a diff |
| `diff-added-border` | color | diff | yes |  | Gutter stripe of an added line in the inline diff of EditTool |
| `diff-added-highlight` | color | diff | yes |  | Highlight of the changed words inside an added line |
| `diff-added-line` | color | diff | yes |  | Added lines in charts and bars: the diff stat meter and DiffTimeline |
| `diff-added-text` | color | diff | yes | `bg` | Text of added-line counts and plus markers |
| `diff-removed-bg` | color | diff | yes |  | Background of a removed line in a diff |
| `diff-removed-border` | color | diff | yes |  | Gutter stripe of a removed line in the inline diff of EditTool |
| `diff-removed-highlight` | color | diff | yes |  | Highlight of the changed words inside a removed line |
| `diff-removed-line` | color | diff | yes |  | Removed lines in charts and bars: the diff stat meter and DiffTimeline |
| `diff-removed-text` | color | diff | yes | `bg` | Text of removed-line counts and minus markers |
| `duration-unfold` | duration | motion | no |  | How long the collapsible composer and the SetupGuide panel take to unfold |
| `ease` | easing | motion | no |  | The one easing curve of the kit: disclosures, dropdowns, copy and approval transitions |
| `error-bg` | color | status | yes |  | Fill of an error card and of the error alert |
| `error-border` | color | status | no |  | Border of an error card and of an attachment that failed to upload |
| `fade-in-duration` | duration | motion | no |  | How long a new word of a streaming answer takes to fade in |
| `fg` | color | text | yes | `bg` | Main text and icons |
| `fg-muted` | color | text | yes | `bg` | Secondary text: labels, descriptions and timestamps |
| `fg-subtle` | color | text | yes | `bg` | Least emphasized text that still reads at 4.5:1: hints, counters and idle step labels; idle icons take icon-idle |
| `field-danger-edge` | color | status | yes |  | Outline of an invalid field in the Modern style |
| `field-shadow` | shadow | shadow | yes |  | Shadow that outlines inputs and choice cards in the Modern style, in place of a border |
| `field-shadow-focus` | shadow | shadow | yes |  | Shadow of a focused field in the Modern style |
| `field-shadow-hover` | shadow | shadow | yes |  | Shadow of a field under the pointer in the Modern style |
| `focus` | color | action | yes |  | Focus ring of the components that draw their own ring, and of every control in the Modern style |
| `font-mono` | font | typography | no |  | Monospace font family: code, commands, diffs and tool arguments |
| `font-size-2xs` | length | typography | no |  | Smallest text, 10px: badges on attachments and launcher counters |
| `font-size-md` | length | typography | no |  | Largest body text: Markdown lead text and large inputs |
| `font-size-sm` | length | typography | no |  | Body text of messages, Markdown and most components |
| `font-size-xs` | length | typography | no |  | Small text: tool rows, labels, captions and menus |
| `font-size-xxs` | length | typography | no |  | Very small text, 11px: line numbers of EditTool and small badges |
| `glow-1` | color | glow | no |  | First color of the glow under the composer |
| `glow-2` | color | glow | no |  | Second color of the glow under the composer |
| `glow-3` | color | glow | no |  | Third color of the glow under the composer |
| `glow-4` | color | glow | no |  | Fourth color of the glow under the composer |
| `hover` | color | action | yes |  | Fill of a row or a ghost button under the pointer: message actions, tool rows and composer buttons |
| `icon-idle` | color | text | yes |  | Idle icons and chevrons that carry no text, lighter than fg-subtle: composer buttons at rest, row chevrons and tile glyphs |
| `info` | color | status | yes |  | Informational accents: the stripe of a plan note and a segment of the context breakdown |
| `input-bg` | color | surface | yes |  | Surface of the composer |
| `input-border` | color | border | yes |  | Border color of the composer; reserved, the kit outlines the composer with --ae-input-shadow and does not read this token |
| `input-color` | color | text | yes |  | Text color of the composer; reserved, the kit uses --ae-fg there and does not read this token |
| `input-focus-outline` | color | action | no |  | Outline of the focused composer; transparent by default, so the composer shows no ring |
| `input-placeholder` | color | text | yes |  | Placeholder of the composer and of every input inside AiKitProvider |
| `input-radius` | length | radius | no |  | Corner radius of the composer, the notice bar above it and the drop zone |
| `input-radius-collapsed` | length | radius | no |  | Corner radius of the composer folded to one line |
| `input-shadow` | shadow | shadow | yes |  | Shadow that outlines the composer |
| `inset-bubble-x` | length | spacing | no |  | Horizontal inset of a message bubble; reserved, no kit component reads it yet |
| `inset-tool-x` | length | spacing | no |  | Horizontal inset inside tool cards: approval rows and the headers of SetupGuide and ProgressTracker |
| `line-height-sm` | length | typography | no |  | Line height of body text; also the gap between blocks of a transcript in rows presentation |
| `line-height-xs` | length | typography | no |  | Line height of small text: tool rows, labels and captions |
| `max-width` | length | size | no |  | Widest the chat column, the composer and onboarding cards grow |
| `message-radius` | length | radius | no |  | Corner radius of the user message bubble |
| `message-radius-inner` | length | radius | no |  | Corner radius of an image inside the user message bubble |
| `message-radius-inner-offset` | length | radius | no |  | How much smaller the inner radius of a bubble is than the bubble radius |
| `muted` | color | surface | yes |  | Quiet fill: attachment tiles, the drop zone and the disabled send button |
| `neutral-tint-fg` | color | text | yes |  | Text and initials on a gray tint: light Badge, Avatar, ThemeIcon and buttons in gray; unset by default, where it is the muted text color. The Default look sets a shade that reads at 4.5:1 on the tint in light and dark |
| `notice-radius` | length | radius | no |  | Corner radius of notices: error cards, alerts and the agent status card; equals the tool radius in the Modern style |
| `panel-header-height` | length | size | no |  | Height of the header shared by the chat, artifact, diff and task panels; unset by default, each panel falls back to 48px |
| `popover-bg` | color | surface | yes |  | Surface of menus, popovers, comboboxes and modals inside AiKitProvider |
| `popover-border` | color | border | no |  | Border of menus, popovers and modals inside AiKitProvider; transparent in the Modern style |
| `popover-shadow` | shadow | shadow | yes |  | Shadow of menus, popovers and modals inside AiKitProvider |
| `primary` | color | action | no |  | The primary fill: main buttons, selected options, the launcher and progress; near-black ink in the Modern style |
| `primary-contrast` | color | action | no | `primary` | Text and icons on the primary fill |
| `primary-hover` | color | action | no |  | Hover shade of the primary fill; reserved, kit buttons take their hover from the Mantine theme |
| `radius` | length | radius | no |  | Base surface radius, set by the radius setting; the message and composer radii derive from it |
| `row-gap` | length | spacing | no |  | Gap between rows of a list; reserved, no kit component reads it yet |
| `row-height` | length | size | no |  | Height of a tool row and of list rows; follows the density setting |
| `row-radius` | length | radius | no |  | Corner radius of rows, menu items, chips and small buttons |
| `rows-block-gap` | length | spacing | no |  | Gap between blocks of a transcript in rows presentation |
| `rows-gutter-width` | length | size | no |  | Width of the gutter beside a row in rows presentation |
| `rows-marker-width` | length | size | no |  | Width of the marker column in front of a call line in rows presentation |
| `scrim` | color | surface | yes |  | Backdrop behind ConfirmDialog |
| `segmented-bg` | color | surface | no |  | Fill behind the options of a SegmentedControl; unset in both built-in styles, where it is transparent |
| `segmented-indicator-bg` | color | surface | yes |  | Fill of the selected SegmentedControl option; unset by default, where it is a 6% tint of the text color |
| `segmented-indicator-radius` | length | radius | no |  | Corner radius of every SegmentedControl option and of the indicator under the selected one; the control radius in the Modern style |
| `segmented-indicator-shadow` | shadow | shadow | no |  | Shadow of the indicator under the selected SegmentedControl option; unset in both built-in styles |
| `segmented-padding` | length | spacing | no |  | Space between the edge of a SegmentedControl and its options; none in both built-in styles |
| `segmented-radius` | length | radius | no |  | Corner radius of the SegmentedControl itself; the row radius by default, the control radius in the Modern style |
| `send-button-bg` | color | action | no |  | Fill of the send button |
| `send-button-color` | color | action | no | `send-button-bg` | Icon of the send button and text on other primary fills, such as approval buttons and the launcher |
| `shimmer-highlight` | color | text | yes |  | The bright band that runs across TextShimmer |
| `space-2xl` | length | spacing | no |  | Spacing step, 32px |
| `space-2xs` | length | spacing | no |  | Spacing step, 4px |
| `space-3xs` | length | spacing | no |  | Spacing step, 2px |
| `space-lg` | length | spacing | no |  | Spacing step, 16px |
| `space-md` | length | spacing | no |  | Spacing step, 12px |
| `space-sm` | length | spacing | no |  | Spacing step, 8px |
| `space-xl` | length | spacing | no |  | Spacing step, 24px |
| `space-xs` | length | spacing | no |  | Spacing step, 6px |
| `status-row-height` | length | size | no |  | Least height of the agent status row and of the working row in MessageList |
| `success` | color | status | yes | `bg` | Success text and marks: the copied check, approved tools and finished tasks |
| `surface-pad` | length | spacing | no |  | Horizontal padding of the artifact, diff review and background task panels |
| `terminal-prompt` | color | code | yes | `bg` | The prompt sign in front of a BashTool command |
| `tool-bg` | color | surface | yes |  | Surface of tool cards, code blocks, inline code and onboarding cards |
| `tool-border` | color | border | yes |  | Dividers inside tool cards and the default color of the card border |
| `tool-color` | color | text | yes | `tool-bg` | Main text inside tool cards, questions and plans |
| `tool-color-muted` | color | text | yes |  | Secondary text inside tool cards: descriptions, paths and counters |
| `tool-radius` | length | radius | no |  | Corner radius of tool and code cards, menus and modals |
| `top-fade-size` | length | size | no |  | Height of the fade at the top of a scrolled MessageList |
| `turn-gap` | length | spacing | no |  | Gap between the parts of one turn; reserved, no kit component reads it yet |
| `user-message-bg` | color | surface | yes |  | Bubble of the user message |
| `user-message-text` | color | text | yes | `user-message-bg` | Text of the user message |
| `user-message-x` | length | spacing | no |  | Horizontal padding of the user message bubble; follows the density setting |
| `user-message-y` | length | spacing | no |  | Vertical padding of the user message bubble; follows the density setting |
| `accent-text` | color | action | no | `bg` | Accent used as a text color, such as the number of the current Wizard step; unset by default, where text reads the accent itself, and a darker accent in the Modern style |
| `modern-accent` | color | action | yes |  | Accent of the Modern style: checked marks, step bars and progress; the accent setting replaces it |
| `modern-accent-text` | color | action | yes |  | Accent of the Modern style when it colors text |
| `modern-on-accent` | color | action | yes |  | Color of a glyph drawn on the Modern accent |
| `fg-faint` | color | text | yes |  | Decorative marks that carry no text, such as an axis or a separator dot; unset by default, where they read the subtle text color |
| `divider` | color | border | yes |  | Hairline between rows and sections inside a card; unset by default, where it reads the border color |
| `divider-width` | length | border | no |  | Thickness of the hairline between rows and sections: 1px by default, half a pixel in the Modern style |
| `field-radius` | length | radius | no |  | Corner radius of text inputs and selects; unset by default, where fields read the row radius |
| `menu-item-radius` | length | radius | no |  | Corner radius of menu items and combobox options; unset by default, where they read the row radius |
| `field-label-font-size` | length | typography | no |  | Font size of the label above a field; unset by default, where it is the extra small size |
| `field-label-line-height` | length | typography | no |  | Line height of the label above a field |
| `field-label-gap` | length | spacing | no |  | Space between the label of a field and the field; none by default |
| `form-gap` | length | spacing | no |  | Space between the fields of a form – Wizard steps, agent fields, skill editor; unset by default, where it is the medium spacing |
| `dialog-radius` | length | radius | no |  | Corner radius of Modal and Drawer panels; unset by default, where they read the card radius |
| `dialog-shadow` | shadow | shadow | yes |  | Shadow of Modal and Drawer panels; unset by default, where they read the dropdown shadow |
| `skeleton-bg` | color | surface | yes |  | Fill of a Skeleton placeholder, drawn over the surface it sits on; unset by default, where it is a 10% tint of the text color |
| `eyebrow-color` | color | text | no |  | Color of a small group caption above a list; unset by default, where each reader keeps its own fallback, and the muted text color in the Modern style |
| `eyebrow-font-size` | length | typography | no |  | Font size of a small group caption above a list: extra small by default, 10px in the Modern style |
| `eyebrow-letter-spacing` | length | typography | no |  | Letter spacing of a small group caption; none by default |
| `eyebrow-transform` | other | typography | no |  | Text transform of a small group caption: none by default, uppercase in the Modern style |
| `tile-bg` | color | surface | no |  | Fill of the tile behind an entity icon (ThemeIcon variant tile); transparent by default |
| `tile-icon-size` | length | size | no |  | Size of the icon inside an icon tile |
| `tile-radius` | length | radius | no |  | Corner radius of an icon tile |
| `tile-shadow` | shadow | shadow | yes |  | Hairline shadow that draws the edge of an icon tile; none by default |
| `tile-size` | length | size | no |  | Size of the tile behind an entity icon; the icon size by default, where the tile is invisible |
| `empty-tile-size` | length | size | no |  | Side of the tile under the icon of an empty state; not set by default, where the icon has no tile |
| `empty-tile-radius` | length | radius | no |  | Corner radius of the empty state tile |
| `empty-tile-bg` | color | surface | no |  | Fill of the tile under the empty state icon |
| `empty-icon-size` | length | size | no |  | Size of the icon of an empty state |
| `empty-icon-gap` | length | spacing | no |  | Space between the icon of an empty state and its title |
| `empty-text-gap` | length | spacing | no |  | Space between the title of an empty state and its description |
| `empty-action-gap` | length | spacing | no |  | Extra space above the actions of an empty state |
| `empty-description-max-width` | length | size | no |  | Widest the description of an empty state gets before it wraps |
| `empty-description-font-size` | length | typography | no |  | Text size of the description of an empty state |
| `empty-description-line-height` | length | typography | no |  | Line height of the description of an empty state |
| `empty-description-wrap` | other | typography | no |  | How the description of an empty state breaks into lines, balance or pretty |
| `icon-stroke` | number | size | no |  | Stroke width of Tabler icons in the Modern style |
| `chart-1` | color | status | yes |  | First color of a data series, such as the largest part of the context |
| `chart-2` | color | status | yes |  | Second color of a data series |
| `chart-3` | color | status | yes |  | Third color of a data series |
| `chart-4` | color | status | yes |  | Fourth color of a data series |
| `chart-5` | color | status | yes |  | Fifth color of a data series |
| `chart-6` | color | status | yes |  | Sixth color of a data series, the neutral one in the Modern style |
| `control-surface-bg` | color | surface | no |  | Fill of a Button or ActionIcon of the default variant; unset by default, where the button is transparent |
| `control-surface-shadow` | shadow | shadow | no |  | Shadow that raises a Button or ActionIcon of the default variant; none by default |
| `control-surface-shadow-hover` | shadow | shadow | no |  | Shadow of a raised default Button or ActionIcon under the pointer |
| `empty-action-border` | other | action | no |  | Border of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `empty-action-bg` | color | action | no |  | Background of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `empty-action-color` | color | action | no |  | Text color of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `empty-action-hover-bg` | color | action | no |  | Background under the pointer of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `empty-action-shadow` | shadow | action | no |  | Shadow of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `empty-action-shadow-hover` | shadow | action | no |  | Shadow under the pointer of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `empty-action-font-weight` | number | action | no |  | Font weight of a filled button in the actions of an empty state; Modern draws it as a secondary button |
| `control-ease` | easing | motion | no |  | Easing of the colour and shadow change of a Button or ActionIcon; ease by default, --ae-ease in the Modern style |
| `button-quiet-font-weight` | number | typography | no |  | Font weight of default, subtle and light buttons |
| `button-disabled-bg` | color | surface | no |  | Fill of a disabled filled Button; unset by default, where Mantine draws its disabled gray |
| `button-disabled-color` | color | text | no |  | Text color of a disabled filled Button; unset by default, where Mantine uses its disabled text color |
| `button-fill` | color | action | no |  | Fill of a filled primary Button; unset by default, where it is the primary fill. In the Default look the kit sets a darker primary shade here when white text on the host shade is under 4.5:1 |
| `button-fill-hover` | color | action | no |  | Hover fill of a filled primary Button; unset by default, where it is the primary hover fill |
| `button-padding-x-sm` | length | size | no |  | Inline padding of a Button of size sm; unset by default, where it is 8px |
| `tint-hover-mix` | length | action | no |  | Share of the text color mixed into a tinted or destructive button under the pointer; 0% by default |
| `row-hover-bg` | color | surface | no |  | Fill of a NavLink row under the pointer; unset by default, where it is a 6% tint of the text color |
| `row-selected-bg` | color | surface | yes |  | Fill of the active NavLink row; unset by default, where it is a 6% tint of the text color |
| `badge-font-size` | length | typography | no |  | Font size of a Badge; unset by default, where it is the extra small size |
| `badge-font-size-xs` | length | typography | no |  | Font size of a Badge of size xs; unset by default, where it follows the regular Badge |
| `badge-height` | length | size | no |  | Height of a Badge; unset by default, where it is the smallest control height |
| `badge-height-xs` | length | size | no |  | Height of a Badge of size xs; unset by default, where it follows the regular Badge |
| `badge-radius` | length | radius | no |  | Corner radius of a Badge; unset by default, where it reads the control radius |
| `badge-radius-xs` | length | radius | no |  | Corner radius of a Badge of size xs; unset by default, where it follows the regular Badge |
| `progress-fill` | color | action | no |  | Fill of a Progress section that gets no color of its own; unset by default, where it is the primary color, and the accent in the Modern style |
| `progress-radius` | length | radius | no |  | Corner radius of a Progress bar |
| `progress-size` | length | size | no |  | Thickness of a Progress bar; 4px when unset |
| `progress-track` | color | surface | yes |  | Track of a Progress bar under its sections; unset by default, where it is a 10% tint of the text color in light and 8% in dark |
| `field-description-line-height` | length | typography | no |  | Line height of the description under a field, switch or checkbox; unset by default, where it is 1.2 of the font size |
| `nav-link-color` | color | text | no |  | Color of the NavLink name; unset by default, where the row inherits its color, and the main text color in the Modern style |
| `nav-link-description-color` | color | text | no |  | Color of the second line of a NavLink; unset by default, where it is a 40% tint of the text |
| `nav-link-description-line-height` | length | typography | no |  | Line height of the second line of a NavLink; unset by default, where it is inherited |
| `nav-link-font-size` | length | typography | no |  | Font size of the NavLink name; unset by default, where it is the extra small size |
| `nav-link-font-weight` | number | typography | no |  | Font weight of a NavLink name that is not selected; a selected row always reads 500 |
| `nav-link-icon-color` | color | text | no |  | Color of the left icon of a NavLink row that is not selected; unset by default, where it is the row text color |
| `nav-link-line-height` | length | typography | no |  | Line height of the NavLink name; unset by default, where it is the extra small line height |
| `nav-link-min-height` | length | size | no |  | Least height of a NavLink row; unset by default, where the content sets it, and the medium control height in the Modern style |
| `nav-link-padding` | other | spacing | no |  | Padding of a NavLink row, such as a settings navigation item; 6px 8px when unset |
| `switch-checked-bg` | color | action | no |  | Track of a Switch that is on; unset by default, where it is the primary color, and the accent in the Modern style |
| `switch-checked-thumb-bg` | color | surface | no |  | Thumb of a Switch that is on; unset by default, where it follows the thumb color; lets a look give the on state its own thumb, such as a dark thumb on a light ink track |
| `switch-height` | length | size | no |  | Track height of a Switch of the default size; unset by default, where Mantine sets it |
| `switch-height-xs` | length | size | no |  | Track height of a compact Switch of size xs; unset by default, where Mantine sets it |
| `switch-radius-xs` | length | radius | no |  | Corner radius of the track of a compact Switch; unset by default, where the track is a pill |
| `switch-thumb-bg` | color | surface | no |  | Thumb of a Switch in both states; unset by default, where it is muted when off and the primary contrast color when on |
| `switch-thumb-indicator-display` | other | size | no |  | Display of the dot inside the Switch thumb: shown by default, hidden in the Modern style |
| `switch-thumb-radius-xs` | length | radius | no |  | Corner radius of the thumb of a compact Switch; unset by default, where it follows the track |
| `switch-thumb-shadow` | shadow | shadow | yes |  | Shadow that lifts the Switch thumb off its track; none by default |
| `switch-thumb-size` | length | size | no |  | Thumb size of a Switch of the default size; unset by default, where Mantine sets it |
| `switch-thumb-size-xs` | length | size | no |  | Thumb size of a compact Switch of size xs; unset by default, where Mantine sets it |
| `switch-track-bg` | color | surface | yes |  | Track of a Switch that is off; unset by default, where it is a tint of the text |
| `switch-track-padding` | length | spacing | no |  | Space between the Switch thumb and the end of its track; unset by default, where Mantine sets it |
| `switch-width` | length | size | no |  | Track width of a Switch of the default size; unset by default, where Mantine sets it |
| `switch-width-xs` | length | size | no |  | Track width of a compact Switch of size xs; unset by default, where Mantine sets it |
| `kbd-bg` | color | surface | no |  | Fill of a key cap; unset by default, where it is a tint of the text around it |
| `kbd-color` | color | text | no |  | Text color of a key cap; unset by default, where it is the text color |
| `kbd-display` | other | size | no |  | Display of a key cap: inline by default, inline-block in the Modern style so the cap keeps its height |
| `kbd-font` | font | typography | no |  | Font family of a key cap; monospace when unset |
| `kbd-font-size` | length | typography | no |  | Font size of a key cap |
| `kbd-line-height` | length | typography | no |  | Line height of a key cap, which sets its height in the Modern style |
| `kbd-min-size` | length | size | no |  | Smallest width of a key cap, so a single letter stays square |
| `kbd-padding` | other | spacing | no |  | Padding of a key cap |
| `kbd-radius` | length | radius | no |  | Corner radius of a key cap; unset by default, where it reads the control radius |
| `kbd-shadow` | shadow | shadow | yes |  | Inset hairline that draws the edge of a key cap in the Modern style; none by default |
| `tooltip-bg` | color | surface | yes |  | Fill of a Tooltip; unset by default, where Mantine draws it; the popover surface in the Modern style |
| `tooltip-color` | color | text | yes | `tooltip-bg` | Text color of a Tooltip |
| `tooltip-padding` | other | spacing | no |  | Padding of a Tooltip |
| `tooltip-radius` | length | radius | no |  | Corner radius of a Tooltip |
| `tooltip-shadow` | shadow | shadow | yes |  | Shadow under a Tooltip; none by default |
| `tooltip-line-height` | length | typography | no |  | Line height of a Tooltip; the extra small line height when unset |
| `tooltip-font-weight` | number | typography | no |  | Font weight of a Tooltip; 400 by default, 500 in the Modern style |
| `tooltip-arrow-display` | other | size | no |  | Display of the Tooltip arrow: shown by default, none in the Modern style |
| `segmented-font-size` | length | typography | no |  | Font size of a SegmentedControl option; unset by default, where it is the extra small size |
| `segmented-gap` | length | spacing | no |  | Space between the options of a SegmentedControl; none by default, 8px in the Modern style, where every option is its own pill |
| `segmented-hover-bg` | color | surface | no |  | Fill of an unselected SegmentedControl option under the pointer; none by default |
| `segmented-item-shadow` | shadow | shadow | yes |  | Inset hairline around every SegmentedControl option in the Modern style; none by default |
| `segmented-label-line-height` | length | typography | no |  | Line height of a SegmentedControl option, which with its padding sets the height of the pill |
| `segmented-label-padding` | other | spacing | no |  | Padding of a SegmentedControl option; 4px 8px when unset |
| `warning` | color | status | yes | `bg` | Warning text, icons and stripes: rejected hooks, MCP warnings and validation notes |
| `warning-bg` | color | status | yes |  | Fill of a warning card and of the warning alert |
| `warning-border` | color | status | no |  | Border of a warning card |
| `warning-mark` | color | status | yes |  | Color of a warning glyph that is not text, such as the waiting mark of a decision; the warning color when unset |
| `diff-file-view-path-font` | font | DiffFileView | no |  | Font of the file path in the header of a file diff |
| `diff-file-view-path-font-size` | length | DiffFileView | no |  | Text size of the file path in the header of a file diff |
| `diff-stats-bar-gap` | length | DiffStats | no |  | Space between the added and the removed part of the bar of line counts |
| `diff-stats-bar-height` | length | DiffStats | no |  | Height of the bar of line counts |
| `diff-stats-bar-radius` | length | DiffStats | no |  | Corner radius of the whole bar of line counts |
| `diff-stats-count-font` | font | DiffStats | no |  | Font of the added and removed line counts |
| `diff-stats-count-font-weight` | number | DiffStats | no |  | Font weight of the added and removed line counts |
| `diff-stats-segment-radius` | length | DiffStats | no |  | Corner radius of the added and the removed part of the bar of line counts |
| `diff-stats-zero-color` | color | DiffStats | no |  | Color of a line count that is zero |
| `error-message-row-bg` | color | ErrorMessage | no |  | Background of an error shown as one row |
| `error-message-row-border-color` | color | ErrorMessage | no |  | Color of the outline of an error shown as one row |
| `error-message-row-border-width` | length | ErrorMessage | no |  | Width of the outline of an error shown as one row |
| `error-message-row-color` | color | ErrorMessage | no |  | Color of the message of an error shown as one row |
| `error-message-row-control-bg` | color | ErrorMessage | no |  | Background of the retry button of an error shown as one row, at rest |
| `error-message-row-control-height` | length | ErrorMessage | no |  | Height of the retry button of an error shown as one row, under a mouse pointer |
| `error-message-row-control-shadow` | shadow | ErrorMessage | no |  | Shadow of the retry button of an error shown as one row |
| `error-message-row-edge-width` | length | ErrorMessage | no |  | Width of the hairline drawn inside an error shown as one row, in place of its border |
| `error-message-row-font-size` | length | ErrorMessage | no |  | Font size of the message of an error shown as one row |
| `error-message-row-mark-offset` | length | ErrorMessage | no |  | Space above the status mark that centers it on the first line of an error shown as one row |
| `error-message-row-radius` | length | ErrorMessage | no |  | Corner radius of an error shown as one row |
| `error-message-row-text-padding` | length | ErrorMessage | no |  | Space above and below the message that centers one line of it against the retry button |
| `tool-call-body-bg` | color | ToolCallCard | no |  | Background of the expanded body of a tool call card |
| `tool-call-body-border-top` | other | ToolCallCard | no |  | Line between the header and the body of a tool call card, as a border shorthand |
| `tool-call-body-gap` | length | ToolCallCard | no |  | Space between the blocks inside the expanded body of a tool call card |
| `tool-call-body-padding` | length | ToolCallCard | no |  | Padding of the expanded body of a tool call card |
| `tool-call-body-padding-narrow` | length | ToolCallCard | no |  | Padding of the expanded body when the card is narrower than 360px |
| `tool-call-body-shadow` | shadow | ToolCallCard | no |  | Shadow of the body of a tool call card, used to draw the hairline under the header |
| `tool-call-error-fill` | color | ToolCallCard | no |  | Fill of the circle of the mark of a failed call |
| `tool-call-error-mark-color` | color | ToolCallCard | no |  | Color of the exclamation sign inside the mark of a failed call |
| `tool-call-group-font-size` | length | ToolCallCard | no |  | Font size of the header of a group of tool calls |
| `tool-call-group-label-color` | color | ToolCallCard | no |  | Color of the label of a group once none of its calls runs |
| `tool-call-group-min-height` | length | ToolCallCard | no |  | Smallest height of the header of a group of tool calls under a mouse pointer |
| `tool-call-group-offset` | length | ToolCallCard | no |  | Negative left margin that lines the icons of a group header up with the cards under it |
| `tool-call-group-padding` | length | ToolCallCard | no |  | Padding of the header of a group of tool calls |
| `tool-call-group-radius` | length | ToolCallCard | no |  | Corner radius of the header of a group of tool calls |
| `tool-call-group-time-color` | color | ToolCallCard | no |  | Color of the total time in the header of a group |
| `tool-call-header-font-size` | length | ToolCallCard | no |  | Text size of the header row of a tool call card |
| `tool-call-header-gap` | length | ToolCallCard | no |  | Space between the icon, the name and the status in the header of a tool call card |
| `tool-call-header-gap-narrow` | length | ToolCallCard | no |  | Space between the header parts when the card is narrower than 360px |
| `tool-call-header-hover-bg` | color | ToolCallCard | no |  | Background of the header of a tool call card under the pointer |
| `tool-call-header-line-height` | length | ToolCallCard | no |  | Line height of the header row of a tool call card |
| `tool-call-header-min-height` | length | ToolCallCard | no |  | Smallest height of the header row of a tool call card |
| `tool-call-header-min-height-touch` | length | ToolCallCard | no |  | Smallest height of the header row of a tool call card on a touch screen |
| `tool-call-header-padding` | length | ToolCallCard | no |  | Padding of the header row of a tool call card |
| `tool-call-header-padding-narrow` | length | ToolCallCard | no |  | Padding of the header row when the card is narrower than 360px |
| `tool-call-icon-color` | color | ToolCallCard | no |  | Color of the tool icon in the header of a tool call card |
| `tool-call-icon-size` | length | ToolCallCard | no |  | Size the tool icon is drawn at in the header, whatever size it was passed with |
| `tool-call-icon-stroke` | number | ToolCallCard | no |  | Stroke width of the tool icon in the header, in units of its own view box |
| `tool-call-spinner-arc` | other | ToolCallCard | no |  | Dash pattern that sets the length of the moving arc, on a ring 37.7 units long |
| `tool-call-spinner-color` | color | ToolCallCard | no |  | Color of the moving arc of the spinner |
| `tool-call-spinner-duration` | duration | ToolCallCard | no |  | Time of one turn of the spinner of a running call |
| `tool-call-spinner-size` | length | ToolCallCard | no |  | Size of the spinner of a running call |
| `tool-call-spinner-stroke` | number | ToolCallCard | no |  | Stroke width of the spinner, in units of its 16 unit view box |
| `tool-call-spinner-track` | color | ToolCallCard | no |  | Color of the ring under the moving arc of the spinner |
| `tool-call-stack-icon-size` | length | ToolCallCard | no |  | Size a tool icon is drawn at inside its tile in the header of a group |
| `tool-call-stack-icon-stroke` | number | ToolCallCard | no |  | Stroke width of a tool icon inside its tile, in units of its own view box |
| `tool-call-stack-radius` | length | ToolCallCard | no |  | Corner radius of one icon tile in the header of a group |
| `tool-call-stack-size` | length | ToolCallCard | no |  | Width and height of one icon tile in the header of a group |
| `tool-call-status-appear-duration` | duration | ToolCallCard | no |  | How long the status of a call takes to appear when it changes |
| `tool-call-status-gap` | length | ToolCallCard | no |  | Space between the status mark and the time or the failed label |
| `tool-call-success-check-scale` | number | ToolCallCard | no |  | Scale of the check mark inside its 14px box, 1 fills the box |
| `tool-call-success-check-width` | number | ToolCallCard | no |  | Stroke width of the check mark before it is scaled, in units of its 24 unit view box |
| `tool-call-success-color` | color | ToolCallCard | no |  | Color of the check mark of a finished call |
| `tool-call-success-fill` | color | ToolCallCard | no |  | Fill of the disc behind the check mark of a finished call |
| `tool-call-success-pop-duration` | duration | ToolCallCard | no |  | How long the mark of a finished call takes to grow in, 0s shows it at once |
| `tool-call-summary-font-size` | length | ToolCallCard | no |  | Font size of the summary after the tool name |
| `entity-list-gap` | length | EntityList | no |  | Space between rows of the entity list, and between its groups |
| `entity-list-group-gap` | length | EntityList | no |  | Space between a group header of the entity list and the rows under it |
| `entity-list-group-label-padding` | length | EntityList | no |  | Padding around a group header of the entity list |
| `entity-list-group-label-line-height` | length | EntityList | no |  | Line height of a group header of the entity list |
| `entity-list-row-min-height` | length | EntityList | no |  | Smallest height of an entity row, which a one-line row takes |
| `entity-list-row-min-height-touch` | length | EntityList | no |  | Smallest height of an entity row on a touch screen |
| `entity-list-row-padding` | length | EntityList | no |  | Padding inside an entity row |
| `entity-list-row-gap` | length | EntityList | no |  | Space between the icon of an entity row and its text |
| `entity-list-row-transition-duration` | duration | EntityList | no |  | Time the background of an entity row takes to change under the pointer |
| `entity-list-icon-tile-size` | length | EntityList | no |  | Side of the tile under the icon of an entity row with `iconTile` |
| `entity-list-icon-tile-radius` | length | EntityList | no |  | Corner radius of the tile under the icon of an entity row |
| `entity-list-icon-tile-bg` | color | EntityList | no |  | Fill of the tile under the icon of an entity row |
| `entity-list-icon-tile-color` | color | EntityList | no |  | Color of the icon on the look tile of a row with `iconTile="look"`, the row text color by default |
| `entity-list-create-border` | other | EntityList | no |  | Border of the create button of a list (`EntityListCreateButton`: Add server, New skill, New agent, Add hook), the Mantine `light` variant border by default |
| `entity-list-create-bg` | color | EntityList | no |  | Background of the create button of a list |
| `entity-list-create-color` | color | EntityList | no |  | Text and icon color of the create button of a list |
| `entity-list-create-hover-bg` | color | EntityList | no |  | Background of the create button of a list under the mouse pointer |
| `entity-list-create-shadow` | shadow | EntityList | no |  | Shadow of the create button of a list, none by default |
| `entity-list-create-shadow-hover` | shadow | EntityList | no |  | Shadow of the create button of a list under the mouse pointer |
| `entity-list-title-color` | color | EntityList | no |  | Colour of the main line of an entity row, selected or not |
| `entity-list-title-font-weight` | number | EntityList | no |  | Weight of the main line of an entity row |
| `entity-list-description-line-height` | length | EntityList | no |  | Line height of the secondary text of an entity row |
| `entity-list-clear-display` | other | EntityList | no |  | Whether the button that clears the query shows under the no results text, `none` hides it |
| `entity-list-label-wrap` | other | EntityList | no |  | Whether the status and badges may move under the title in a narrow row, `nowrap` keeps them beside it |
| `entity-list-description-lines` | number | EntityList | no |  | Most lines of the secondary text of a row that clamps it, the prop value by default |
| `entity-list-idle-actions-display` | other | EntityList | no |  | Display of the actions button of a row that is neither hovered, focused nor selected, on a device with hover; `none` hides it |
| `status-badge-dot-label-color` | color | StatusBadge | no |  | Color of the label next to the status dot |
| `status-badge-dot-label-warning` | color | StatusBadge | no |  | Color of the label next to the dot of a warning status |
| `status-badge-dot-label-danger` | color | StatusBadge | no |  | Color of the label next to the dot of a failed status |
| `status-badge-sign-padding` | length | StatusBadge | no |  | Padding of the badge on the side where the sign of the status stands |
| `status-badge-gap` | length | StatusBadge | no |  | Space between the sign of the status and the label inside the badge |
| `status-badge-badge-dot-display` | other | StatusBadge | no |  | Display of the dot of the badge variant, falls back to status-badge-dot-display; Modern hides it and draws the status mark instead |
| `status-badge-badge-glyph-display` | other | StatusBadge | no |  | Display of the icon or loader of the badge variant, falls back to status-badge-glyph-display; Modern hides it and draws the status mark instead |
| `status-badge-mark-display` | other | StatusBadge | no |  | Display of the status mark (ring while running, check when done, clock while waiting) in the badge variant, none by default and inline-flex in Modern like the pills of AgentTree |
| `status-badge-unsigned-padding` | length | StatusBadge | no |  | Start padding of a badge whose status has no sign in the look, such as success and error in Modern before the mark; the badge padding by default |
| `status-badge-glyph-display` | other | StatusBadge | no |  | Display of the icon or loader of a status that a look shows as a dot or a bare word |
| `status-badge-dot-display` | other | StatusBadge | no |  | Display of the dot that replaces the icon or loader of a status |
| `status-badge-dot-size` | length | StatusBadge | no |  | Diameter of the status dot at sizes xs and sm |
| `status-badge-icon-size-xs` | length | StatusBadge | no |  | Size of the status icon inside a badge of size xs |
| `status-badge-success-bg` | color | StatusBadge | no |  | Background of the badge of a successful status |
| `status-badge-success-color` | color | StatusBadge | no |  | Text color of the badge of a successful status |
| `status-badge-info-bg` | color | StatusBadge | no |  | Background of the badge of a running status |
| `status-badge-info-color` | color | StatusBadge | no |  | Text color of the badge of a running status |
| `status-badge-danger-bg` | color | StatusBadge | no |  | Background of the badge of a failed status |
| `status-badge-dot-neutral` | color | StatusBadge | no |  | Color of the still dot of a pending status inside the badge |
| `status-badge-warning-color` | color | StatusBadge | no |  | Text color of the badge of a status that waits for a person |
| `status-badge-text-font-size` | length | StatusBadge | no |  | Font size of the label of the dot variant at size sm |
| `status-badge-text-font-size-xs` | length | StatusBadge | no |  | Font size of the label of the dot variant at size xs |
| `status-badge-text-line-height` | length | StatusBadge | no |  | Line height of the label of the dot variant at sizes xs and sm |
| `status-badge-sign-neutral` | color | StatusBadge | no |  | Color of the dot of an idle, pending or disabled status in the dot variant |
| `status-badge-sign-info` | color | StatusBadge | no |  | Color of the dot or loader of a running status in the dot variant |
| `status-badge-sign-success` | color | StatusBadge | no |  | Color of the dot of a successful status in the dot variant |
| `status-badge-sign-warning` | color | StatusBadge | no |  | Color of the dot of a warning or needs-auth status in the dot variant |
| `status-badge-sign-danger` | color | StatusBadge | no |  | Color of the dot of a failed status in the dot variant |
| `status-mark-gap` | length | StatusMark | no |  | Space between the mark and the word after it |
| `status-mark-running-color` | color | StatusMark | no |  | Color of the ring of a running mark |
| `status-mark-success-fill` | color | StatusMark | no |  | Fill of the disc under the check of a done mark |
| `status-mark-success-color` | color | StatusMark | no |  | Color of the check of a done mark |
| `status-mark-success-check-scale` | number | StatusMark | no |  | Scale of the check inside the done mark, below 1 when it sits on a disc |
| `status-mark-success-check-width` | number | StatusMark | no |  | Stroke width of the check of a done mark |
| `status-mark-success-pop-duration` | duration | StatusMark | no |  | Duration of the pop of a mark that has just become done |
| `status-mark-error-fill` | color | StatusMark | no |  | Fill of the disc of a failed mark |
| `status-mark-error-sign-color` | color | StatusMark | no |  | Color of the exclamation sign inside a failed mark |
| `shortcut-hint-height` | length | ShortcutHint | no |  | Smallest height and width of the chip that holds one shortcut, at the `xs` size |
| `shortcut-hint-height-step` | length | ShortcutHint | no |  | Height added to the chip of a shortcut for each size above `xs` |
| `shortcut-hint-font-size` | length | ShortcutHint | no |  | Text size of the keys of a shortcut at the `xs` size |
| `shortcut-hint-font-size-step` | length | ShortcutHint | no |  | Text size added to the keys of a shortcut for each size above `xs` |
| `shortcut-hint-font` | font | ShortcutHint | no |  | Font family of the keys of a shortcut |
| `shortcut-hint-letter-spacing` | length | ShortcutHint | no |  | Letter spacing of the keys of a shortcut |
| `shortcut-hint-glyph-scale` | number | ShortcutHint | no |  | How much larger a symbol key such as ⌘ or ↵ is drawn than a letter key |
| `shortcut-hint-padding` | length | ShortcutHint | no |  | Space inside the chip that holds one shortcut |
| `shortcut-hint-radius` | length | ShortcutHint | no |  | Corner radius of the chip that holds one shortcut |
| `shortcut-hint-gap` | length | ShortcutHint | no |  | Space between the keys of a shortcut on macOS |
| `shortcut-hint-gap-other` | length | ShortcutHint | no |  | Space between the keys of a shortcut on Windows and Linux |
| `shortcut-hint-bg` | color | ShortcutHint | no |  | Background of the chip that holds one shortcut |
| `shortcut-hint-shadow` | shadow | ShortcutHint | no |  | Shadow of the chip that holds one shortcut, used to draw its hairline edge |
| `shortcut-hint-color` | color | ShortcutHint | no |  | Text color of the chip that holds one shortcut |
| `shortcut-hint-user-select` | other | ShortcutHint | no |  | Whether the keys of a shortcut can be selected as text |
| `shortcut-hint-separator-display` | other | ShortcutHint | no |  | Display of the plus sign between the keys of a shortcut on Windows and Linux |
| `shortcut-hint-outline-width` | length | ShortcutHint | no |  | Width of the outline of the shortcut chip in forced colors |
| `shortcut-hint-label-color` | color | ShortcutHint | no |  | Color of the label before a shortcut and of the plus sign between its keys |
| `shortcut-hint-key-bg` | color | ShortcutHint | no |  | Background of a single key of a shortcut |
| `shortcut-hint-key-shadow` | shadow | ShortcutHint | no |  | Shadow of a single key of a shortcut |
| `shortcut-hint-key-color` | color | ShortcutHint | no |  | Text color of a single key of a shortcut |
| `shortcut-hint-key-radius` | length | ShortcutHint | no |  | Corner radius of a single key of a shortcut |
| `shortcut-hint-key-font-size` | length | ShortcutHint | no |  | Text size of a single key of a shortcut, the size of the chip text by default |
| `shortcut-hint-key-line-height` | length | ShortcutHint | no |  | Line height of a single key of a shortcut |
| `shortcut-hint-key-min-size` | length | ShortcutHint | no |  | Smallest width of a single key of a shortcut |
| `shortcut-hint-key-padding` | length | ShortcutHint | no |  | Space inside a single key of a shortcut |
| `shortcut-hint-key-outline-width` | length | ShortcutHint | no |  | Width of the outline of a single key of a shortcut in forced colors |
| `spinner-color` | color | Spinner | no |  | Color of the ring and its arc, the text color around the spinner when unset |
| `spinner-stroke` | number | Spinner | no |  | Stroke width of the ring in units of its 16-unit box |
| `spinner-duration` | duration | Spinner | no |  | Time of one full turn of the spinner |
| `spinner-track-opacity` | number | Spinner | no |  | Opacity of the full circle under the arc of the spinner |
| `spinner-arc` | other | Spinner | no |  | Dash pattern of the turning arc on a circle 37.7 units long: arc then gap |
| `spinner-arc-start` | other | Spinner | no |  | Angle where the arc starts on a still frame, -90deg is the top |
| `spinner-thin-stroke` | number | Spinner | no |  | Stroke width of the thin spinner icon in a shell tool header |
| `spinner-thin-duration` | duration | Spinner | no |  | Time of one full turn of the thin spinner icon |
| `spinner-thin-track-opacity` | number | Spinner | no |  | Opacity of the full circle under the arc of the thin spinner icon |
| `spinner-thin-arc` | other | Spinner | no |  | Dash pattern of the arc of the thin spinner icon: arc then gap |
| `spinner-thin-start` | other | Spinner | no |  | Angle where the arc of the thin spinner icon starts on a still frame |
| `spinner-bold-stroke` | number | Spinner | no |  | Stroke width of the bold spinner icon in a plan header, before its scale |
| `spinner-bold-duration` | duration | Spinner | no |  | Time of one full turn of the bold spinner icon |
| `spinner-bold-scale` | number | Spinner | no |  | Scale of the ring of the bold spinner icon inside its box |
| `spinner-bold-track-opacity` | number | Spinner | no |  | Opacity of the full circle under the arc of the bold spinner icon |
| `spinner-bold-start` | other | Spinner | no |  | Angle where the arc of the bold spinner icon starts on a still frame |
| `spiral-color` | color | SpiralLoader | no |  | Color of the squiggle of the spiral loader |
| `spiral-opacity` | number | SpiralLoader | no |  | Opacity of the whole spiral loader |
| `spiral-stroke` | number | SpiralLoader | no |  | Stroke width of the squiggle in units of its 16-unit box |
| `copy-state-copied-color` | color | CopyStateIcon | no |  | Color of the check a copy button shows after copying |
| `task-list-row-bg` | color | TaskList | no |  | Fill of a task row, `transparent` leaves the row without a surface |
| `task-list-row-shadow` | shadow | TaskList | no |  | Shadow and edge of a task row at rest |
| `task-list-row-hover-shadow` | shadow | TaskList | no |  | Shadow and edge of a task row under the pointer |
| `task-list-row-selected-shadow` | shadow | TaskList | no |  | Shadow and edge of the selected task row |
| `task-list-row-focus-shadow` | shadow | TaskList | no |  | Shadow and focus ring of the task row that has keyboard focus, drawn on the row so its fill does not hide the ring |
| `task-list-mark-success-fill` | color | TaskList | no |  | Fill of the completed status mark in the status line of a task row |
| `task-list-mark-success-color` | color | TaskList | no |  | Color of the check in the completed status mark of a task row |
| `task-list-failed-label-color` | color | TaskList | no |  | Color of the status word and time of a failed task; the mark itself stays in the danger color |
| `task-list-row-outline-width` | length | TaskList | no |  | Width of the outline a task row gets in forced colors, where its shadow is not drawn |
| `task-list-row-radius` | length | TaskList | no |  | Corner radius of a task row and of its focus ring |
| `task-list-row-padding` | length | TaskList | no |  | Padding inside a task row |
| `task-list-row-gap` | length | TaskList | no |  | Space between task rows of one group, and between the group header and its first row |
| `task-list-group-gap` | length | TaskList | no |  | Space between the groups of the task list |
| `task-list-group-bg` | color | TaskList | no |  | Fill of the lane behind a group of task rows |
| `task-list-group-radius` | length | TaskList | no |  | Corner radius of the lane behind a group of task rows |
| `task-list-group-padding` | length | TaskList | no |  | Padding between the lane of a task group and its rows |
| `task-list-group-label-padding` | length | TaskList | no |  | Padding around the header of a task group |
| `task-list-group-count-display` | other | TaskList | no |  | Whether a task group header shows the number of its tasks, `none` hides it |
| `task-list-group-count-bg` | color | TaskList | no |  | Fill of the number of tasks in a group header |
| `task-list-group-count-color` | color | TaskList | no |  | Text color of the number of tasks in a group header |
| `task-list-lane-min-width` | length | TaskList | no |  | Narrowest lane of the board layout before the lanes wrap under each other: 300px in Default, where a row keeps its tile, time and menu on the title line, 220px in Modern |
| `task-list-lane-label-justify` | other | TaskList | no |  | Alignment of the group header inside a lane of the board layout, `center` centres it |
| `task-list-lane-mark-display` | other | TaskList | no |  | Whether a four-pointed star is drawn before the header of a lane of the board layout: `inline-block` draws it, `none` hides it; screen readers skip it |
| `task-list-lane-mark-color` | color | TaskList | no |  | Color of the mark before the header of a lane of the board layout |
| `task-list-lane-edge-margin` | other | TaskList | no |  | Margin that pushes the lane mark to the start and the task count to the end of a board lane header, `auto` keeps the label centred between them; set it only together with `task-list-lane-mark-display` |
| `task-list-title-font-weight` | number | TaskList | no |  | Weight of the title of a task row |
| `task-list-tile-display` | other | TaskList | no |  | Whether a task row shows the kind icon on a tile to the left of the text, `none` hides it |
| `task-list-kind-display` | other | TaskList | no |  | Whether the title of a task row starts with the kind icon in the color of the status, `none` hides it |
| `task-list-actions-position` | other | TaskList | no |  | Whether the actions menu of a task row sits in the row (`static`) or in its top corner (`absolute`) |
| `task-list-actions-top` | length | TaskList | no |  | Distance from the top of a task row to its actions menu when it sits in the corner |
| `task-list-actions-end` | length | TaskList | no |  | Distance from the far edge of a task row to its actions menu when it sits in the corner |
| `task-list-title-inset-end` | length | TaskList | no |  | Room the title of a task row leaves for the actions menu in the corner |
| `task-list-badge-display` | other | TaskList | no |  | Whether a finished task shows its status as a badge next to the title, `none` hides it |
| `task-list-meta-display` | other | TaskList | no |  | Whether a task row shows subtasks, time and progress to the right of the text, `none` hides them |
| `task-list-status-row-display` | other | TaskList | no |  | Whether a task row ends with a line of status mark, word, time and counters, `none` hides it |
| `task-list-description-display` | other | TaskList | no |  | Box model of the second line of a task row: `block` for one line cut by width, `-webkit-box` to clamp lines |
| `task-list-description-wrap` | other | TaskList | no |  | Whether the second line of a task row wraps: `nowrap` or `normal` |
| `task-list-description-lines` | number | TaskList | no |  | Lines the second line of a task row may take when it wraps |
| `task-list-description-gap` | length | TaskList | no |  | Space between the title of a task row and its second line |
| `task-list-text-inset` | length | TaskList | no |  | Indent of the second line and the status line of a task row, so they start under the title text; ignored when the row is narrower than 20rem |
| `task-list-description-font-size` | length | TaskList | no |  | Font size of the second line of a task row |
| `task-list-description-line-height` | length | TaskList | no |  | Line height of the second line of a task row |
| `task-list-rows-min-height` | length | TaskList | no |  | Minimum height of a line of the `rows` layout |
| `task-list-rows-idle-tone` | color | TaskList | no |  | Ring color of a queued or cancelled task in the `rows` layout; its track is the same color at 28% |
| `task-detail-padding` | length | TaskDetail | no |  | Padding around the whole task detail |
| `task-detail-gap` | length | TaskDetail | no |  | Space between the summary, the instruction field, the errors and the tabs |
| `task-detail-summary-gap` | length | TaskDetail | no |  | Space between the header, description, current activity and progress of the summary |
| `task-detail-tile-size` | length | TaskDetail | no |  | Size of the tile with the task kind icon in the header |
| `task-detail-tile-radius` | length | TaskDetail | no |  | Corner radius of the task kind tile in the header |
| `task-detail-tile-bg` | color | TaskDetail | no |  | Fill of the task kind tile in the header |
| `task-detail-tile-color` | color | TaskDetail | no |  | Color of the task kind icon in the header tile |
| `task-detail-tile-shadow` | shadow | TaskDetail | no |  | Shadow and edge of the task kind tile in the header |
| `task-detail-tile-icon-size` | length | TaskDetail | no |  | Size of the task kind icon inside its header tile |
| `task-detail-title-line-height` | length | TaskDetail | no |  | Line height of the task title |
| `task-detail-title-color` | color | TaskDetail | no |  | Color of the task title |
| `task-detail-separator-color` | color | TaskDetail | no |  | Color of the dot between the kind, time, tokens and tool uses of the stats line |
| `task-detail-compact-narrow-header-display` | other | TaskDetail | no |  | Display of the compact header when the card is narrower than 24rem: grid puts the cost under the status badge, flex keeps them on one row and cuts the subtitle (Modern) |
| `task-detail-compact-narrow-meta-align` | other | TaskDetail | no |  | Vertical alignment of the cost in a compact header narrower than 24rem, start under the badge by default and center on one row in Modern |
| `task-detail-compact-narrow-status-align` | other | TaskDetail | no |  | Vertical alignment of the status badge next to the cost in a compact header narrower than 24rem, end above the cost by default and center in Modern |
| `task-detail-separator-width` | length | TaskDetail | no |  | Width of the dot between the items of the stats line |
| `task-detail-separator-content` | other | TaskDetail | no |  | Text of the separator between the items of the stats line, a quoted string |
| `task-detail-separator-align` | other | TaskDetail | no |  | Alignment of the separator text inside its width, `end` keeps it next to the item |
| `task-detail-stat-font-size` | length | TaskDetail | no |  | Font size of the stats line under the title |
| `task-detail-stat-line-height` | length | TaskDetail | no |  | Line height of the stats line under the title |
| `task-detail-action-bg` | color | TaskDetail | no |  | Fill of the Stop and Retry buttons |
| `task-detail-action-color` | color | TaskDetail | no |  | Text and icon color of the Stop and Retry buttons |
| `task-detail-action-hover-bg` | color | TaskDetail | no |  | Fill of the Stop and Retry buttons on hover or press |
| `task-detail-action-hover-color` | color | TaskDetail | no |  | Text and icon color of the Stop and Retry buttons on hover or press |
| `task-detail-action-coarse-min-height` | length | TaskDetail | no |  | Minimum visible height of the Stop and Retry buttons on a touch screen, the hit area stays 40px either way |
| `task-detail-narrow-action-shift` | length | TaskDetail | no |  | Inline start shift of the first action when the actions wrap under the title, aligns the button with the stats line |
| `task-detail-progress-fill` | color | TaskDetail | no |  | Fill of the progress bar while the task is not failed |
| `task-detail-stat-time-display` | other | TaskDetail | no |  | Display of the elapsed time in the stats line while the current activity line shows it, `none` moves the time into that line |
| `task-detail-progress-order` | number | TaskDetail | no |  | Flex order of the progress bar in the summary, `1` puts it below the current activity |
| `task-detail-progress-failed-fill` | color | TaskDetail | no |  | Fill of the progress bar of a failed task |
| `task-detail-activity-min-height` | length | TaskDetail | no |  | Minimum height of the current activity line |
| `task-detail-activity-padding` | length | TaskDetail | no |  | Padding inside the current activity line |
| `task-detail-activity-radius` | length | TaskDetail | no |  | Corner radius of the current activity line |
| `task-detail-activity-bg` | color | TaskDetail | no |  | Fill of the current activity line, `transparent` leaves it as plain text |
| `task-detail-activity-outline-width` | length | TaskDetail | no |  | Width of the outline the current activity line gets in forced colors, where its fill is not drawn |
| `task-detail-activity-color` | color | TaskDetail | no |  | Text color of the current activity or of the blockers of a queued task |
| `task-detail-activity-font-weight` | number | TaskDetail | no |  | Font weight of the current activity text |
| `task-detail-activity-wrap` | other | TaskDetail | no |  | White space of the current activity text, `nowrap` keeps it on one line with an ellipsis |
| `task-detail-activity-time-display` | other | TaskDetail | no |  | Display of the elapsed time at the end of the current activity line, `none` hides it |
| `task-detail-segment-height` | length | TaskDetail | no |  | Height of the bar of steps in the compact card |
| `task-detail-segment-gap` | length | TaskDetail | no |  | Space between the steps of the bar in the compact card |
| `task-detail-segment-track` | color | TaskDetail | no |  | Fill of a step of the bar in the compact card that has not started |
| `task-detail-segment-done-fill` | color | TaskDetail | no |  | Fill of a completed or cancelled step of the bar in the compact card |
| `task-detail-segment-running-fill` | color | TaskDetail | no |  | Fill of the running step of the bar in the compact card |
| `shell-output-panel-radius` | length | ShellOutput | no |  | Corner radius of the tinted panel behind the output log |
| `shell-output-panel-bg` | color | ShellOutput | no |  | Fill of the tinted panel behind the output log inside the kit |
| `shell-output-log-bg` | color | ShellOutput | no |  | Fill of the log block inside the tinted panel, `transparent` leaves only the panel |
| `shell-output-log-radius` | length | ShellOutput | no |  | Corner radius of the log block inside the tinted panel |
| `shell-output-panel-shadow` | shadow | ShellOutput | no |  | Edge of the tinted panel behind the output log inside the kit |
| `task-status-pill-height` | length | TaskStatusPill | no |  | Height of the task status pill, as a button and as a badge |
| `task-status-pill-padding-start` | length | TaskStatusPill | no |  | Padding before the first mark or count of the task status pill |
| `task-status-pill-padding-end` | length | TaskStatusPill | no |  | Padding after the last word of the task status pill |
| `task-status-pill-chevron-padding-end` | length | TaskStatusPill | no |  | Padding after the chevron of a task status pill that controls an open list |
| `task-status-pill-radius` | length | TaskStatusPill | no |  | Corner radius of the task status pill |
| `task-status-pill-bg` | color | TaskStatusPill | no |  | Fill of the task status pill at rest |
| `task-status-pill-hover-bg` | color | TaskStatusPill | no |  | Fill of the task status pill button under the pointer |
| `task-status-pill-badge-bg` | color | TaskStatusPill | no |  | Fill of the task status pill without `onOpen`, the status badge that is not a control |
| `task-status-pill-badge-shadow` | shadow | TaskStatusPill | no |  | Shadow of the task status badge, `none` keeps it flat so it does not read as a button |
| `task-status-pill-touch-height` | length | TaskStatusPill | no |  | Smallest visible height of the button on a coarse pointer, `0` keeps the resting height; the touch area grows to 44px either way |
| `task-status-pill-shadow` | shadow | TaskStatusPill | no |  | Shadow and edge of the task status pill |
| `task-status-pill-color` | color | TaskStatusPill | no |  | Color of the words and separators of the task status pill |
| `task-status-pill-font-weight` | number | TaskStatusPill | no |  | Font weight of the words of the task status pill |
| `task-status-pill-line-height` | length | TaskStatusPill | no |  | Line height of the text of the task status pill |
| `task-status-pill-loader-display` | other | TaskStatusPill | no |  | Display of the spinning loader before the counts, `none` hides it |
| `task-status-pill-parts-display` | other | TaskStatusPill | no |  | Display of the row of parts, `inline-flex` spaces them with the part gap |
| `task-status-pill-gap` | length | TaskStatusPill | no |  | Space between the parts, the separators and the chevron of the task status pill |
| `task-status-pill-part-display` | other | TaskStatusPill | no |  | Display of one part, `inline-flex` sets its mark, count and word apart |
| `task-status-pill-part-gap` | length | TaskStatusPill | no |  | Space between the mark, the count and the word of one part |
| `task-status-pill-needs-you-color` | color | TaskStatusPill | no |  | Text color of the count of tasks waiting for the person in the task status pill |
| `task-status-pill-needs-you-mark` | color | TaskStatusPill | no |  | Fill of the dot before the count of tasks waiting for the person |
| `task-status-pill-failed-color` | color | TaskStatusPill | no |  | Color of the failed word and count, the muted text color leaves the warning to its dot |
| `task-status-pill-count-color` | color | TaskStatusPill | no |  | Color of the number in each part of the task status pill |
| `task-status-pill-count-font-weight` | number | TaskStatusPill | no |  | Font weight of the number in each part of the task status pill |
| `task-status-pill-count-numeric` | other | TaskStatusPill | no |  | Digit style of the numbers, `tabular-nums` keeps the width steady as they change |
| `task-status-pill-roll-duration` | duration | TaskStatusPill | no |  | How long a changed number takes to roll: the old one up and out, the new one in from below; `0ms` swaps it at once |
| `task-status-pill-roll-out-display` | other | TaskStatusPill | no |  | Display of the old number that rolls up and out as the new one rolls in, `none` drops it |
| `task-status-pill-separator-color` | color | TaskStatusPill | no |  | Color of the dot between the parts of the task status pill |
| `task-status-pill-mark-display` | other | TaskStatusPill | no |  | Display of the ring or dot before running, queued and failed counts |
| `task-status-pill-chevron-display` | other | TaskStatusPill | no |  | Display of the chevron of a task status pill that has `opened` set |
| `task-status-pill-chevron-gap` | length | TaskStatusPill | no |  | Space between the last word and the chevron of the task status pill |
| `agent-tree-indent` | length | AgentTree | no |  | Shift of every level of the agent tree from its parent |
| `agent-tree-container-type` | other | AgentTree | no |  | Whether the agent tree is a size container, as container-type: normal or inline-size; inline-size lets the first level stand in a row from 560px |
| `agent-tree-indent-min` | length | AgentTree | no |  | Smallest shift of a level when the agent tree is too narrow for the full shift |
| `agent-tree-offset-outside` | number | AgentTree | no |  | Where the shift of a level goes: 0 inside the node padding, so the highlight spans the row, or 1 outside the node, so it moves as a card |
| `agent-tree-gap` | length | AgentTree | no |  | Space between two nodes of the agent tree, and between a node and its children |
| `agent-tree-header-gap` | length | AgentTree | no |  | Space between the heading with the totals and the agent tree |
| `agent-tree-focus-color` | color | AgentTree | no |  | Color of the focus ring around a node of the agent tree |
| `agent-tree-enter-duration` | duration | AgentTree | no |  | Duration of the rise of children when a node is expanded, 0ms for none |
| `agent-tree-status-ink` | other | AgentTree | no |  | Share of the status color in the status text of the agent tree, the rest is the text color, as a percentage; the numbers of a full token meter use agent-tree-meter-full-ink instead |
| `agent-tree-name-color` | color | AgentTree | no |  | Color of the name of a node of the agent tree |
| `agent-tree-link-display` | other | AgentTree | no |  | Whether the lines from a parent to its children are drawn: block or none |
| `agent-tree-link-width` | length | AgentTree | no |  | Thickness of the lines from a parent to its children |
| `agent-tree-link-color` | color | AgentTree | no |  | Color of the lines from a parent to its children; the line to a node that has not started (queued without tokens, tool uses or a start time) or was cancelled uses the border color instead |
| `agent-tree-node-columns` | other | AgentTree | no |  | Columns of the grid inside a node of the agent tree, as grid-template-columns |
| `agent-tree-node-areas` | other | AgentTree | no |  | Places of the parts inside a node, as grid-template-areas: fold, icon, name, owner, status, task, line, meter, error, time |
| `agent-tree-node-gap` | length | AgentTree | no |  | Space between the columns inside a node of the agent tree |
| `agent-tree-node-max-width` | length | AgentTree | no |  | Largest width of a node of the agent tree |
| `agent-tree-node-width` | length | AgentTree | no |  | Width of a node of the agent tree; a deeper node keeps it while the tree has room |
| `agent-tree-chart-node-width` | length | AgentTree | no |  | Width of a node when the agent tree is wide enough to stand as an org chart (560px and more, with container-type inline-size); without it the chart keeps the node width |
| `agent-tree-meta-after-color` | color | AgentTree | no |  | Color of the elapsed time when metaPosition is start and the cost or other meta stands before it |
| `agent-tree-node-padding` | length | AgentTree | no |  | Padding inside a node of the agent tree |
| `agent-tree-node-padding-start` | length | AgentTree | no |  | Padding at the start of a node of the agent tree, added to the shift of its level |
| `agent-tree-node-radius` | length | AgentTree | no |  | Corner radius of a node of the agent tree |
| `agent-tree-node-bg` | color | AgentTree | no |  | Background of a node of the agent tree at rest |
| `agent-tree-node-shadow` | shadow | AgentTree | no |  | Shadow of a node of the agent tree at rest, used to draw the edge of a card |
| `agent-tree-node-fade-duration` | duration | AgentTree | no |  | Duration of the fade of the background and shadow of a node under the pointer, 0ms for none |
| `agent-tree-node-hover-bg` | color | AgentTree | no |  | Background of a node of the agent tree under the pointer |
| `agent-tree-node-hover-shadow` | shadow | AgentTree | no |  | Shadow of a node of the agent tree under the pointer |
| `agent-tree-node-selected-bg` | color | AgentTree | no |  | Background of the selected node of the agent tree |
| `agent-tree-node-selected-shadow` | shadow | AgentTree | no |  | Shadow of the selected node of the agent tree, used to draw a ring |
| `agent-tree-inactive-color` | color | AgentTree | no |  | Color of the name of a node that has not started (queued without tokens, tool uses or a start time) or was cancelled |
| `agent-tree-inactive-icon-opacity` | number | AgentTree | no |  | Opacity of the icon of a node that has not started (queued without tokens, tool uses or a start time) or was cancelled |
| `agent-tree-fold-align` | other | AgentTree | no |  | Vertical place of the expand button in its grid cell, as align-self |
| `agent-tree-fold-width` | length | AgentTree | no |  | Width of the expand button of a node; auto lets it grow with the number of children |
| `agent-tree-fold-height` | length | AgentTree | no |  | Height of the expand button of a node |
| `agent-tree-fold-padding` | length | AgentTree | no |  | Padding inside the expand button of a node |
| `agent-tree-fold-leaf-display` | other | AgentTree | no |  | Whether a node without children keeps the empty place of the expand button: inline-flex or none |
| `agent-tree-fold-count-display` | other | AgentTree | no |  | Whether the expand button shows the number of children: inline or none |
| `agent-tree-fold-icon-size` | length | AgentTree | no |  | Size of the chevron in the expand button of a node |
| `agent-tree-meta-gap` | length | AgentTree | no |  | Space above the row with the elapsed time and the expand button |
| `agent-tree-meta-min-height` | length | AgentTree | no |  | Smallest height of the elapsed time of a node |
| `agent-tree-name-line-height` | length | AgentTree | no |  | Line height of the name of a node |
| `agent-tree-name-solo-row-end` | other | AgentTree | no |  | Where the name of a node without an owner ends, as grid-row-end: span 2 centers it next to the icon |
| `agent-tree-owner-display` | other | AgentTree | no |  | Whether the owner of a task is shown under its name: block or none |
| `agent-tree-time-offset` | length | AgentTree | no |  | Space before the elapsed time of a node |
| `agent-tree-time-color` | color | AgentTree | no |  | Color of the elapsed time of a node |
| `agent-tree-time-font-size` | length | AgentTree | no |  | Font size of the elapsed time and the counters of a node |
| `agent-tree-time-font-weight` | number | AgentTree | no |  | Font weight of the elapsed time of a node |
| `agent-tree-counts-display` | other | AgentTree | no |  | Whether tokens and tool uses are shown after the elapsed time: block or none |
| `agent-tree-line-display` | other | AgentTree | no |  | How the status and the last activity are laid out: flex keeps them in one line, contents places them in the grid of the node |
| `agent-tree-dot-display` | other | AgentTree | no |  | Whether the status is shown as a dot with a word: flex or none |
| `agent-tree-pill-display` | other | AgentTree | no |  | Whether the status is shown as a tinted pill with a sign: inline-flex or none |
| `agent-tree-task-display` | other | AgentTree | no |  | Box of the last activity: block for one line, -webkit-box to clamp several lines |
| `agent-tree-task-lines` | number | AgentTree | no |  | Number of lines of the last activity before it is cut |
| `agent-tree-task-gap` | length | AgentTree | no |  | Space above the last activity of a node |
| `agent-tree-task-line-height` | length | AgentTree | no |  | Line height of the last activity of a node |
| `agent-tree-task-white-space` | other | AgentTree | no |  | Wrapping of the last activity: nowrap or normal |
| `agent-tree-task-prefix` | other | AgentTree | no |  | Text before the last activity, a quoted string |
| `agent-tree-meter-color` | color | AgentTree | no |  | Fill of the token meter of a node when neither its owner nor a parent owner has a color; the meter shows with tokenLimit |
| `agent-tree-meter-full-color` | color | AgentTree | no |  | Fill of the token meter once a node reaches its token limit; its numbers mix this color with the text color |
| `agent-tree-meter-full-ink` | other | AgentTree | no |  | Share of the full meter color in the numbers of a token meter at its limit, the rest is the text color, as a percentage |
| `agent-tree-meter-gap` | length | AgentTree | no |  | Space between the token meter bar and its numbers, such as 44k / 200k |
| `agent-tree-meter-bar-max-width` | length | AgentTree | no |  | Widest the bar of the token meter grows; none lets it fill the card, a length keeps it short in a wide row |
| `agent-tree-meter-offset` | length | AgentTree | no |  | Space above the token meter of a node |
| `agent-tree-meter-font-size` | length | AgentTree | no |  | Font size of the numbers of the token meter |
| `agent-tree-meter-duration` | duration | AgentTree | no |  | How long the token meter takes to slide to a new value, 0ms for a jump; under reduced motion it always jumps |
| `agent-message-width` | other | AgentMessage | no |  | Width of a message on its own surface (`withSurface`): auto spans the row, fit-content makes a bubble as wide as its text |
| `agent-message-max-width` | length | AgentMessage | no |  | Largest width of a message between agents |
| `agent-message-padding` | length | AgentMessage | no |  | Padding inside a message on its own surface (`withSurface`) |
| `agent-message-radius` | length | AgentMessage | no |  | Corner radius of a message between agents |
| `agent-message-bg` | color | AgentMessage | no |  | Background of a message on its own surface (`withSurface`) |
| `agent-message-shadow` | shadow | AgentMessage | no |  | Shadow of a message between agents, used to draw the edge of a bubble |
| `agent-message-shadow-hover` | shadow | AgentMessage | no |  | Shadow of a message on its own surface under the pointer, on devices with hover |
| `agent-message-gap` | length | AgentMessage | no |  | Space between the header, the summary and the content of a message |
| `agent-message-header-display` | other | AgentMessage | no |  | How the header is laid out: flex keeps sender, recipient and time in one wrapping row, grid places them by the header areas |
| `agent-message-header-areas` | other | AgentMessage | no |  | Places of the parts of the header when it is a grid, as grid-template-areas: sender, to, time |
| `agent-message-header-columns` | other | AgentMessage | no |  | Columns of the header when it is a grid, as grid-template-columns |
| `agent-message-header-gap` | length | AgentMessage | no |  | Space between the parts of the header of a message |
| `agent-message-route-display` | other | AgentMessage | no |  | Box of the sender and the recipient: flex keeps them together, contents hands them to the header grid |
| `agent-message-to-display` | other | AgentMessage | no |  | Box of the arrow and the recipient: contents keeps them in the row after the sender, inline-flex makes a chip of them |
| `agent-message-to-padding` | length | AgentMessage | no |  | Padding inside the recipient chip |
| `agent-message-quoted-padding` | length | AgentMessage | no |  | Padding inside the recipient chip when it also quotes the message being answered (`quote`) |
| `agent-message-quote-color` | color | AgentMessage | no |  | Text color of the quoted message under the recipient (`quote`) |
| `agent-message-to-radius` | length | AgentMessage | no |  | Corner radius of the recipient chip |
| `agent-message-to-bg` | color | AgentMessage | no |  | Background of the recipient chip |
| `agent-message-name-padding` | length | AgentMessage | no |  | Padding at the sides of the name of the sender and of the recipient |
| `agent-message-name-bg` | color | AgentMessage | no |  | Background of the name of the sender and of the recipient |
| `agent-message-sender-color` | color | AgentMessage | no |  | Color of the name of the sender |
| `agent-message-sender-font-size` | length | AgentMessage | no |  | Font size of the name of the sender |
| `agent-message-recipient-color` | color | AgentMessage | no |  | Color of the name of the recipient |
| `agent-message-arrow-color` | color | AgentMessage | no |  | Color of the arrow between the sender and the recipient |
| `agent-message-summary-color` | color | AgentMessage | no |  | Color of the summary of a message |
| `agent-message-toggle-shift` | number | AgentMessage | no |  | Shift of the show message button to the start by its own padding: 0 for none, 1 lines its text up with the summary |
| `mcp-server-list-summary-padding` | length | McpServerList | no |  | Padding around the line under the server list that counts connected servers |
| `mcp-server-list-summary-border-width` | length | McpServerList | no |  | Width of the line that separates the count of connected servers from the list |
| `mcp-server-list-add-border` | other | McpServerList | no |  | Deprecated alias of `--ae-entity-list-create-border` for the Add server button; set the shared token instead |
| `mcp-server-list-add-bg` | color | McpServerList | no |  | Deprecated alias of `--ae-entity-list-create-bg` for the Add server button; set the shared token instead |
| `mcp-server-list-add-color` | color | McpServerList | no |  | Deprecated alias of `--ae-entity-list-create-color` for the Add server button; set the shared token instead |
| `mcp-server-list-add-hover-bg` | color | McpServerList | no |  | Deprecated alias of `--ae-entity-list-create-hover-bg` for the Add server button; set the shared token instead |
| `mcp-server-list-add-shadow` | shadow | McpServerList | no |  | Deprecated alias of `--ae-entity-list-create-shadow` for the Add server button; set the shared token instead |
| `mcp-server-list-add-shadow-hover` | shadow | McpServerList | no |  | Deprecated alias of `--ae-entity-list-create-shadow-hover` for the Add server button; set the shared token instead |
| `mcp-server-list-icon-color` | color | McpServerList | no |  | Deprecated alias of `--ae-entity-list-icon-tile-color` for the transport icon of a server row; set the shared token instead |
| `usage-panel-padding` | length | UsagePanel | no |  | Padding between the surface of the usage panel and its content |
| `usage-panel-radius` | length | UsagePanel | no |  | Corner radius of the surface of the usage panel |
| `usage-panel-bg` | color | UsagePanel | no |  | Background of the surface of the usage panel |
| `usage-panel-shadow` | shadow | UsagePanel | no |  | Shadow that draws the edge of the usage panel |
| `usage-panel-forced-border-width` | length | UsagePanel | no |  | Width of the outline the usage panel gets in forced colors |
| `usage-panel-gap` | length | UsagePanel | no |  | Space between the header and the blocks of the usage panel |
| `usage-panel-title-font-size` | length | UsagePanel | no |  | Font size of the heading of the usage panel |
| `usage-panel-title-line-height` | length | UsagePanel | no |  | Line height of the heading of the usage panel |
| `usage-panel-title-color` | color | UsagePanel | no |  | Color of the heading of the usage panel |
| `usage-panel-section-title-font-size` | length | UsagePanel | no |  | Font size of a block heading inside the usage panel |
| `usage-panel-section-title-letter-spacing` | length | UsagePanel | no |  | Letter spacing of a block heading (By model, By day, Limits); the kit eyebrow spacing by default, `normal` in Modern |
| `usage-panel-section-title-transform` | other | UsagePanel | no |  | Text transform of a block heading; the kit eyebrow transform by default, `none` in Modern so headings read in sentence case |
| `usage-panel-summary-display` | other | UsagePanel | no |  | Layout of the totals of the usage panel: `grid` for tiles, `flex` for one line |
| `usage-panel-summary-align` | other | UsagePanel | no |  | Vertical alignment of the totals of the usage panel |
| `usage-panel-summary-gap` | length | UsagePanel | no |  | Space between the totals of the usage panel |
| `usage-panel-stat-direction` | other | UsagePanel | no |  | Order of the label and the value inside one total of the usage panel |
| `usage-panel-stat-align` | other | UsagePanel | no |  | Alignment of the label against the value inside one total of the usage panel |
| `usage-panel-stat-gap` | length | UsagePanel | no |  | Space between the label and the value of one total of the usage panel |
| `usage-panel-stat-label-transform` | other | UsagePanel | no |  | Letter case of the labels of the totals of the usage panel |
| `usage-panel-stat-value-color` | color | UsagePanel | no |  | Color of the numbers of the totals of the usage panel |
| `usage-panel-stat-value-font-size` | length | UsagePanel | no |  | Font size of the cost and the request count of the usage panel |
| `usage-panel-stat-value-line-height` | length | UsagePanel | no |  | Line height of the cost and the request count of the usage panel |
| `usage-panel-total-font-size` | length | UsagePanel | no |  | Font size of the token total of the usage panel |
| `usage-panel-total-line-height` | length | UsagePanel | no |  | Line height of the token total of the usage panel |
| `usage-panel-total-letter-spacing` | length | UsagePanel | no |  | Letter spacing of the token total of the usage panel |
| `usage-panel-limits-order` | number | UsagePanel | no |  | Place of the plan limits among the blocks of the usage panel: `0` after the totals, `1` after the charts |
| `usage-panel-rule-width` | length | UsagePanel | no |  | Width of the line above the plan limits and the footer of the usage panel |
| `usage-panel-rule-gap` | length | UsagePanel | no |  | Space between the line above the plan limits of the usage panel and their heading |
| `usage-panel-limit-columns` | other | UsagePanel | no |  | Grid columns the plan limits of the usage panel are laid out in |
| `usage-panel-limit-gap` | length | UsagePanel | no |  | Space between the plan limits of the usage panel |
| `usage-panel-limit-head-direction` | other | UsagePanel | no |  | Whether the numbers of a plan limit sit beside its name or under it |
| `usage-panel-limit-head-align` | other | UsagePanel | no |  | Alignment of the name of a plan limit against its numbers |
| `usage-panel-limit-head-gap` | length | UsagePanel | no |  | Space between the name of a plan limit and its numbers |
| `usage-panel-limit-value-align` | other | UsagePanel | no |  | Alignment of the numbers of a plan limit: `end` next to the name, `start` under it |
| `usage-panel-limit-value-white-space` | other | UsagePanel | no |  | Whether the numbers of a plan limit may wrap: `nowrap` or `normal` |
| `usage-panel-limit-label-font-size` | length | UsagePanel | no |  | Font size of the name of a plan limit |
| `usage-panel-limit-label-line-height` | length | UsagePanel | no |  | Line height of the name of a plan limit |
| `usage-panel-limit-label-color` | color | UsagePanel | no |  | Color of the name of a plan limit |
| `usage-panel-limit-used-font-size` | length | UsagePanel | no |  | Font size of the used amount of a plan limit |
| `usage-panel-limit-used-font-weight` | number | UsagePanel | no |  | Weight of the used amount of a plan limit |
| `usage-panel-limit-used-color` | color | UsagePanel | no |  | Color of the used amount of a plan limit |
| `usage-panel-limit-bar-size` | length | UsagePanel | no |  | Thickness of the bar of a plan limit |
| `usage-panel-normal-color` | color | UsagePanel | no |  | Fill of the bar of a plan limit below the warning threshold |
| `usage-panel-warning-color` | color | UsagePanel | no |  | Fill of the bar and the mark of a plan limit past the warning threshold |
| `usage-panel-danger-color` | color | UsagePanel | no |  | Fill of the bar and the mark of a plan limit past the danger threshold |
| `usage-panel-detail-display` | other | UsagePanel | no |  | Shows the model table and the list of days of the usage panel: `block` or `none` |
| `usage-panel-chart-display` | other | UsagePanel | no |  | Shows the stacked bar with a legend and the daily columns of the usage panel: `block` or `none` |
| `usage-panel-breakdown-bar-size` | length | UsagePanel | no |  | Thickness of the stacked bar that splits usage by model |
| `usage-panel-legend-row-height` | length | UsagePanel | no |  | Smallest height of a row of the model legend of the usage panel |
| `usage-panel-day-bar-height` | length | UsagePanel | no |  | Height of the tallest daily column of the usage panel |
| `usage-panel-day-bar-width` | length | UsagePanel | no |  | Widest drawn width of a daily column of the usage panel; the column stays tappable across its slot |
| `usage-panel-container-type` | other | UsagePanel | no |  | Container type of the body of the usage panel; `inline-size` turns on the narrow layout of limits and legend at 368 px and below |
| `usage-panel-footer-min-height` | length | UsagePanel | no |  | Smallest height of the footer of the usage panel |
| `usage-panel-footer-touch-min-height` | length | UsagePanel | no |  | Smallest height of the footer of the usage panel on a touch screen |
| `usage-panel-header-narrow-direction` | other | UsagePanel | no |  | Direction of the header of a usage panel narrower than 420 px: `column` puts the period switch under the heading |
| `usage-panel-header-narrow-align` | other | UsagePanel | no |  | Alignment of the heading and the period switch in a narrow usage panel |
| `usage-panel-period-narrow-width` | length | UsagePanel | no |  | Width of the period switch in a narrow usage panel |
| `tool-approval-padding` | length | ToolApprovalCard | no |  | Space between the edge of the approval card and its content |
| `tool-approval-padding-narrow` | length | ToolApprovalCard | no |  | Space between the edge of the approval card and its content when the card is narrower than 340px |
| `tool-approval-gap` | length | ToolApprovalCard | no |  | Space between the header, the arguments and the answers of the approval card |
| `tool-approval-header-align` | other | ToolApprovalCard | no |  | How the icon tile, the sentence and the chevron line up in the header of the approval card, as an align-items value |
| `tool-approval-header-gap` | length | ToolApprovalCard | no |  | Space between the icon tile, the sentence and the chevron of the approval card |
| `tool-approval-tile-display` | other | ToolApprovalCard | no |  | Display of the icon tile before the sentence of the approval card; none leaves the icons inside the names |
| `tool-approval-tile-size` | length | ToolApprovalCard | no |  | Width and height of the icon tile of the approval card |
| `tool-approval-tile-radius` | length | ToolApprovalCard | no |  | Corner radius of the icon tile of the approval card |
| `tool-approval-tile-icon-size` | length | ToolApprovalCard | no |  | Size of the icon inside the tile of the approval card |
| `tool-approval-sentence-display` | other | ToolApprovalCard | no |  | Display of the request sentence of the approval card: flex lays the names out as chips, block as running text |
| `tool-approval-sentence-font-size` | length | ToolApprovalCard | no |  | Font size of the request sentence of the approval card |
| `tool-approval-sentence-line-height` | length | ToolApprovalCard | no |  | Line height of the request sentence of the approval card |
| `tool-approval-sentence-color` | color | ToolApprovalCard | no |  | Color of the words of the request sentence around the names |
| `tool-approval-sentence-font-weight` | number | ToolApprovalCard | no |  | Font weight of the words of the request sentence around the names |
| `tool-approval-description-color` | color | ToolApprovalCard | no |  | Color of the reason shown under the request sentence of the approval card |
| `tool-approval-name-font-weight` | number | ToolApprovalCard | no |  | Font weight of the agent, tool and server names in the request sentence |
| `tool-approval-chip-display` | other | ToolApprovalCard | no |  | Display of the tool and server names in the request sentence |
| `tool-approval-chip-padding` | length | ToolApprovalCard | no |  | Space inside the tool and server names of the request sentence |
| `tool-approval-chip-bg` | color | ToolApprovalCard | no |  | Background of the tool and server names of the request sentence |
| `tool-approval-chip-icon-display` | other | ToolApprovalCard | no |  | Display of the icon before a tool or server name inside the request sentence |
| `tool-approval-params-max-height` | length | ToolApprovalCard | no |  | Height after which the arguments of the approval card scroll |
| `tool-approval-params-padding` | length | ToolApprovalCard | no |  | Space inside the block with the arguments of the approval card |
| `tool-approval-params-border-top` | other | ToolApprovalCard | no |  | Line above the arguments of the approval card, as a border shorthand |
| `tool-approval-params-radius` | length | ToolApprovalCard | no |  | Corner radius of the block with the arguments of the approval card |
| `tool-approval-params-bg` | color | ToolApprovalCard | no |  | Background of the block with the arguments of the approval card |
| `tool-approval-params-font-size` | length | ToolApprovalCard | no |  | Text size of the arguments of the approval card |
| `tool-approval-params-line-height` | length | ToolApprovalCard | no |  | Line height of the arguments of the approval card |
| `tool-approval-actions-gap` | length | ToolApprovalCard | no |  | Space between the answer buttons of the approval card |
| `tool-approval-actions-padding-top` | length | ToolApprovalCard | no |  | Space between the line above the answer buttons and the buttons |
| `tool-approval-actions-border-top` | other | ToolApprovalCard | no |  | Line above the answer buttons of the approval card, as a border shorthand |
| `tool-approval-button-gap` | length | ToolApprovalCard | no |  | Space between the label of an answer button and its shortcut |
| `tool-approval-button-height` | length | ToolApprovalCard | no |  | Height of an answer button of the approval card |
| `tool-approval-button-padding-end` | length | ToolApprovalCard | no |  | Space after the shortcut inside an answer button |
| `tool-approval-button-font-size` | length | ToolApprovalCard | no |  | Text size of an answer button of the approval card |
| `tool-approval-button-line-height` | length | ToolApprovalCard | no |  | Line height of an answer button of the approval card |
| `tool-approval-button-bg` | color | ToolApprovalCard | no |  | Background of the quiet answer buttons of the approval card |
| `tool-approval-button-shadow` | shadow | ToolApprovalCard | no |  | Shadow of the quiet answer buttons of the approval card, used to draw their edge |
| `tool-approval-button-hover-bg` | color | ToolApprovalCard | no |  | Background of a quiet answer button of the approval card under the pointer |
| `tool-approval-chosen-color` | color | ToolApprovalCard | no |  | Text color of the allow button that was chosen, once the card is answered |
| `tool-approval-risk-tone-share` | other | ToolApprovalCard | no |  | Share of the risk color in the text of the risk badge, as a percentage mixed with the text color; lower values darken the text in light and lighten it in dark |
| `tool-approval-keys-opacity` | number | ToolApprovalCard | no |  | Opacity of the shortcut keys inside the answer buttons of the approval card |
| `tool-approval-outcome-mark-fill` | color | ToolApprovalCard | no |  | Fill of the disc behind the check in the outcome line of an allowed call |
| `tool-approval-outcome-mark-color` | color | ToolApprovalCard | no |  | Color of the check in the outcome line of an allowed call |
| `tool-approval-outcome-display` | other | ToolApprovalCard | no |  | Display of the one-line outcome shown after the answer; none keeps the whole card instead |
| `tool-approval-decided-rows` | other | ToolApprovalCard | no |  | Height of the request after the answer, as a grid track: 1fr keeps it open, 0fr folds it away |
| `tool-approval-decided-visibility` | other | ToolApprovalCard | no |  | Visibility of the request after the answer; hidden takes the folded request out of the tab order |
| `tool-approval-title-color` | color | ToolApprovalCard | no |  | Text color of a heading passed in `title`, in place of the sentence |
| `tool-approval-title-font-weight` | number | ToolApprovalCard | no |  | Font weight of a heading passed in `title` |
| `tool-approval-subtitle-font-size` | length | ToolApprovalCard | no |  | Font size of the muted line under the heading (`subtitle`) |
| `tool-approval-subtitle-line-height` | length | ToolApprovalCard | no |  | Line height of the muted line under the heading (`subtitle`) |
| `question-tool-radius` | length | QuestionTool | no |  | Corner radius of the question card |
| `question-tool-shadow` | shadow | QuestionTool | no |  | Shadow that lifts the question card off the page |
| `question-tool-body-bg` | color | QuestionTool | no |  | Background of the steps, the review and the answers under the header of the question card |
| `question-tool-summary-display` | other | QuestionTool | no |  | Layout of the answers the card folds into: block for one line, grid for a row per question |
| `question-tool-summary-padding` | length | QuestionTool | no |  | Padding around the answers the question card folds into |
| `question-tool-summary-row-display` | other | QuestionTool | no |  | Layout of one answered question in the folded card: inline or grid |
| `question-tool-summary-inline-display` | other | QuestionTool | no |  | Whether the folded card shows the numbers and the bullets that join the answers in one line |
| `question-tool-summary-question-display` | other | QuestionTool | no |  | Whether the folded card shows the question above its answer |
| `question-tool-summary-answer-color` | color | QuestionTool | no |  | Text color of an answer in the folded question card |
| `question-tool-summary-answer-font-size` | length | QuestionTool | no |  | Text size of an answer in the folded question card |
| `question-tool-summary-answer-line-height` | length | QuestionTool | no |  | Line height of an answer in the folded question card |
| `question-gap` | length | QuestionPrompt | no |  | Space between the question, its answer controls and the buttons |
| `question-padding` | length | QuestionPrompt | no |  | Padding around the question form |
| `question-bg` | color | QuestionPrompt | no |  | Background of the question form |
| `question-title-padding` | length | QuestionPrompt | no |  | Padding around the text of the question |
| `question-title-font-size` | length | QuestionPrompt | no |  | Text size of the question |
| `question-title-weight` | number | QuestionPrompt | no |  | Font weight of the question |
| `question-index-display` | other | QuestionPrompt | no |  | Whether the number of the question is shown before its text |
| `question-options-gap` | length | QuestionPrompt | no |  | Space between two answer options |
| `question-option-gap` | length | QuestionPrompt | no |  | Space between the key of an option and its label |
| `question-option-min-height` | length | QuestionPrompt | no |  | Smallest height of an answer option |
| `question-option-bleed` | length | QuestionPrompt | no |  | How far an answer option reaches past the text column on each side |
| `question-option-padding` | length | QuestionPrompt | no |  | Padding inside an answer option |
| `question-option-radius` | length | QuestionPrompt | no |  | Corner radius of an answer option and of the row with the custom answer |
| `question-option-hover-bg` | color | QuestionPrompt | no |  | Background of an answer option under the pointer |
| `question-option-checked-bg` | color | QuestionPrompt | no |  | Background of a chosen answer option |
| `question-key-size` | length | QuestionPrompt | no |  | Height and smallest width of the key with the letter of an option |
| `question-key-border-color` | color | QuestionPrompt | no |  | Border color of the key of an option |
| `question-key-bg` | color | QuestionPrompt | no |  | Background of the key of an option |
| `question-key-font-size` | length | QuestionPrompt | no |  | Text size of the letter on the key of an option |
| `question-key-hover-bg` | color | QuestionPrompt | no |  | Background of the key while its option is under the pointer |
| `question-key-hover-shadow` | shadow | QuestionPrompt | no |  | Shadow of the key while its option is under the pointer |
| `question-key-checked-bg` | color | QuestionPrompt | no |  | Background and border of the key of a chosen option |
| `question-key-checked-color` | color | QuestionPrompt | no |  | Color of the letter on the key of a chosen option |
| `question-label-weight` | number | QuestionPrompt | no |  | Font weight of the label of an answer option |
| `question-label-display` | other | QuestionPrompt | no |  | Layout of the option label: inline, or -webkit-box to cut it after a number of lines |
| `question-label-lines` | number | QuestionPrompt | no |  | How many lines an option label shows before it is cut, none for all |
| `question-description-display` | other | QuestionPrompt | no |  | Whether the description of an option continues its label (inline) or takes its own line (block) |
| `question-description-font-size` | length | QuestionPrompt | no |  | Text size of the description of an answer option |
| `question-description-line-height` | length | QuestionPrompt | no |  | Line height of the description of an answer option |
| `question-description-white-space` | other | QuestionPrompt | no |  | Whether the description of an option wraps (normal) or is cut to one line (nowrap) |
| `question-custom-min-height` | length | QuestionPrompt | no |  | Smallest height of the row with the custom answer |
| `question-custom-padding` | length | QuestionPrompt | no |  | Padding of the row with the custom answer |
| `question-custom-height` | length | QuestionPrompt | no |  | Height of the field of the custom answer |
| `question-custom-input-padding` | length | QuestionPrompt | no |  | Padding inside the field of the custom answer |
| `question-custom-border-color` | color | QuestionPrompt | no |  | Border color of the field of the custom answer |
| `question-custom-bg` | color | QuestionPrompt | no |  | Background of the field of the custom answer |
| `question-custom-focus-bg` | color | QuestionPrompt | no |  | Background of the row with the custom answer while its field has focus |
| `question-custom-focus-shadow` | shadow | QuestionPrompt | no |  | Shadow of the row with the custom answer while its field has focus, used to draw the focus line |
| `question-custom-focus-outline` | other | QuestionPrompt | no |  | Focus outline of the field of the custom answer, as an outline shorthand |
| `question-custom-placeholder-color` | color | QuestionPrompt | no |  | Placeholder color of the custom answer field |
| `question-narrow-recommended-row` | other | QuestionPrompt | no |  | Grid row of the Recommended chip in a form narrower than 280px; auto puts it under the option label, 1 / span 2 keeps it on the label line |
| `question-narrow-recommended-column` | other | QuestionPrompt | no |  | Grid column of the Recommended chip in a form narrower than 280px; 2 puts it under the option label, 3 keeps it at the end of the row |
| `question-recommended-color` | color | QuestionPrompt | no |  | Text color of the Recommended chip of an option |
| `question-field-placeholder-color` | color | QuestionPrompt | no |  | Placeholder color of the free-text answer and of the notes field |
| `question-field-border-color` | color | QuestionPrompt | no |  | Border color of the free-text answer and of the notes field |
| `question-field-radius` | length | QuestionPrompt | no |  | Corner radius of the free-text answer and of the notes field |
| `question-field-bg` | color | QuestionPrompt | no |  | Background of the free-text answer and of the notes field |
| `question-field-shadow` | shadow | QuestionPrompt | no |  | Shadow of the free-text answer and of the notes field, used to draw their outline |
| `question-footer-padding` | length | QuestionPrompt | no |  | Padding around the row with the Skip and Send buttons |
| `question-header-padding` | length | QuestionPrompt | no |  | Padding of the header above the question |
| `question-header-border` | other | QuestionPrompt | no |  | Line under the header of the question, as a border shorthand |
| `question-header-bg` | color | QuestionPrompt | no |  | Background of the header above the question |
| `question-caption-height` | length | QuestionPrompt | no |  | Height of the caption in the header of the question |
| `question-caption-padding` | length | QuestionPrompt | no |  | Padding of the caption in the header of the question |
| `question-caption-radius` | length | QuestionPrompt | no |  | Corner radius of the caption in the header of the question |
| `question-caption-bg` | color | QuestionPrompt | no |  | Background of the caption in the header of the question |
| `question-caption-font-size` | length | QuestionPrompt | no |  | Text size of the caption in the header of the question |
| `question-caption-weight` | number | QuestionPrompt | no |  | Font weight of the caption in the header of the question |
| `question-caption-icon-display` | other | QuestionPrompt | no |  | Whether the icon is shown before the caption in the header of the question |
| `question-nav-size` | length | QuestionPrompt | no |  | Size of the previous and next buttons in the header of the question |
| `question-nav-icon-size` | length | QuestionPrompt | no |  | Size of the arrows in the previous and next buttons of the header |
| `question-nav-icon-rotate` | other | QuestionPrompt | no |  | Turn of the arrows in the header pager: none for up and down, -90deg for left and right |
| `question-state-transition` | other | QuestionPrompt | no |  | Color transition of option rows, keys and pager buttons on hover and selection |
| `question-tile-min-width` | length | QuestionPrompt | no |  | Narrowest width of a picture tile before the grid of the tiles layout drops a column |
| `question-tiles-gap` | length | QuestionPrompt | no |  | Space between the picture tiles of the tiles layout |
| `question-tile-padding` | length | QuestionPrompt | no |  | Padding of a picture tile around its picture and its label |
| `question-tile-hover-border-color` | color | QuestionPrompt | no |  | Border of the picture of a tile under the pointer |
| `question-tile-aspect-ratio` | other | QuestionPrompt | no |  | Aspect ratio of the picture of a tile, 3 / 2 by default |
| `question-tile-media-radius` | length | QuestionPrompt | no |  | Corner radius of the picture of a tile |
| `question-tile-media-bg` | color | QuestionPrompt | no |  | Background behind the picture of a tile, seen around a picture that does not fill it |
| `question-tiles-stretch` | number | QuestionPrompt | no |  | Whether picture tiles share a wide row between them: 0 keeps them at the smallest tile width and leaves empty columns, 1 makes them as wide as the row divided by the number of options |
| `question-tile-recommended-bg` | color | QuestionPrompt | no |  | Background of the Recommended tag in the top corner of a tile picture; the Badge background by default |
| `question-tile-recommended-shadow` | shadow | QuestionPrompt | no |  | Shadow of the Recommended tag in the top corner of a tile picture |
| `todo-tool-gap` | length | TodoTool | no |  | Space between the rows of the to-do list, and between the list, its header and the Show all row |
| `todo-tool-padding` | length | TodoTool | no |  | Padding between the edge of the to-do list and its content |
| `todo-tool-border-width` | length | TodoTool | no |  | Width of the outline around the to-do list |
| `todo-tool-radius` | length | TodoTool | no |  | Corner radius of the to-do list surface |
| `todo-tool-bg` | color | TodoTool | no |  | Background of the to-do list surface |
| `todo-tool-shadow` | shadow | TodoTool | no |  | Shadow of the to-do list surface |
| `todo-tool-placeholder-padding` | length | TodoTool | no |  | Padding around the line shown while the to-do list is being written |
| `todo-tool-header-height` | length | TodoTool | no |  | Smallest height of the to-do list header with the title and the counter |
| `todo-tool-header-padding` | length | TodoTool | no |  | Padding inside the to-do list header |
| `todo-tool-list-padding-top` | length | TodoTool | no |  | Space above the first to-do |
| `todo-tool-row-padding-block` | length | TodoTool | no |  | Padding above and below the text of a to-do |
| `todo-tool-row-padding-block-touch` | length | TodoTool | no |  | Padding above and below the text of a to-do on a touch screen |
| `todo-tool-row-padding-inline` | length | TodoTool | no |  | Padding to the left and right of a to-do |
| `todo-tool-mark-size` | length | TodoTool | no |  | Diameter of the status mark of a to-do |
| `todo-tool-mark-gap` | length | TodoTool | no |  | Space between the status mark of a to-do and its text |
| `todo-tool-mark-border-width` | length | TodoTool | no |  | Width of the ring of a status mark |
| `todo-tool-pending-ring-color` | color | TodoTool | no |  | Color of the ring of a to-do that has not started |
| `todo-tool-pending-bg` | color | TodoTool | no |  | Fill of the mark of a to-do that has not started |
| `todo-tool-done-ring-color` | color | TodoTool | no |  | Color of the ring of a finished to-do |
| `todo-tool-done-bg` | color | TodoTool | no |  | Fill of the mark of a finished to-do |
| `todo-tool-done-glyph-color` | color | TodoTool | no |  | Color of the check of a finished to-do |
| `todo-tool-glyph-size` | length | TodoTool | no |  | Size of the check inside the mark of a finished to-do |
| `todo-tool-check-stroke` | number | TodoTool | no |  | Stroke width of the check of a finished to-do, in units of its 24 unit box |
| `todo-tool-running-ring-color` | color | TodoTool | no |  | Color of the ring of the to-do in progress |
| `todo-tool-running-color` | color | TodoTool | no |  | Color of the spinner of the to-do in progress |
| `todo-tool-arrow-display` | other | TodoTool | no |  | Whether the to-do in progress shows an arrow in its ring, `none` hides it |
| `todo-tool-spinner-display` | other | TodoTool | no |  | Whether the to-do in progress shows a spinner, `none` hides it |
| `todo-tool-rail-width` | length | TodoTool | no |  | Width of the line that joins the status marks |
| `todo-tool-rail-color` | color | TodoTool | no |  | Color of the line that joins the status marks |
| `todo-tool-rail-done-color` | color | TodoTool | no |  | Color of the line under a finished to-do |
| `todo-tool-text-color` | color | TodoTool | no |  | Text color of the to-do in progress |
| `todo-tool-dimmed-color` | color | TodoTool | no |  | Text color of finished and not started to-dos |
| `todo-tool-done-decoration` | other | TodoTool | no |  | Text decoration of a finished to-do, `none` removes the strike |
| `todo-tool-activity-color` | color | TodoTool | no |  | Color of the present-tense status next to the to-do in progress |
| `todo-tool-count-color` | color | TodoTool | no |  | Color of the `2/5` counter of finished todos in the header |
| `todo-tool-owner-height` | length | TodoTool | no |  | Height of the chip with the name of the agent working on a to-do |
| `todo-tool-owner-margin-block` | length | TodoTool | no |  | Margin above and below the owner chip, a negative value keeps a taller chip inside the line |
| `todo-tool-owner-padding-inline` | length | TodoTool | no |  | Padding to the left and right of the owner chip |
| `todo-tool-owner-border-color` | color | TodoTool | no |  | Color of the outline of the owner chip |
| `todo-tool-owner-radius` | length | TodoTool | no |  | Corner radius of the owner chip |
| `todo-tool-owner-bg` | color | TodoTool | no |  | Background of the owner chip |
| `todo-tool-owner-color` | color | TodoTool | no |  | Text color of the owner chip |
| `todo-tool-owner-font-size` | length | TodoTool | no |  | Font size of the owner chip |
| `todo-tool-owner-line-height` | length | TodoTool | no |  | Line height of the owner chip |
| `todo-tool-blocked-color` | color | TodoTool | no |  | Text color of the note that names the todos a to-do waits for |
| `todo-tool-footer-padding-top` | length | TodoTool | no |  | Space above the error or the interrupted note under the to-do list |
| `todo-tool-note-color` | color | TodoTool | no |  | Text color of the note that says the to-do update was interrupted |
| `todo-tool-toggle-inset` | length | TodoTool | no |  | Space before the summary of hidden to-dos and the Show all button |
| `todo-tool-toggle-dot-display` | other | TodoTool | no |  | Whether the Show all row has a dot under the status marks, `none` hides it |
| `todo-tool-agent-height` | length | TodoTool | no |  | Height of the agent chip in the header |
| `todo-tool-agent-padding-inline` | length | TodoTool | no |  | Inline padding of the agent chip in the header, start and end |
| `todo-tool-agent-radius` | length | TodoTool | no |  | Corner radius of the agent chip in the header |
| `todo-tool-agent-bg` | color | TodoTool | no |  | Background of the agent chip in the header |
| `todo-tool-agent-color` | color | TodoTool | no |  | Text color of the agent chip in the header |
| `todo-tool-icon-size` | length | TodoTool | no |  | Size of the tile that holds the icon before a to-do |
| `todo-tool-icon-offset` | length | TodoTool | no |  | Shift of the icon tile from the top of the to-do row |
| `todo-tool-icon-bg` | color | TodoTool | no |  | Background of the tile behind the icon of a to-do |
| `todo-tool-icon-shadow` | shadow | TodoTool | no |  | Shadow of the tile behind the icon of a to-do |
| `todo-tool-icon-glyph-size` | length | TodoTool | no |  | Size of an svg or img icon inside its tile |
| `todo-tool-approval-ring-color` | color | TodoTool | no |  | Color of the dashed ring of a to-do that waits for approval |
| `todo-tool-approval-height` | length | TodoTool | no |  | Height of the Approval badge of a to-do |
| `todo-tool-approval-radius` | length | TodoTool | no |  | Corner radius of the Approval badge of a to-do |
| `todo-tool-approval-bg` | color | TodoTool | no |  | Background of the Approval badge of a to-do |
| `todo-tool-approval-color` | color | TodoTool | no |  | Text color of the Approval badge of a to-do |
| `todo-tool-description-color` | color | TodoTool | no |  | Text color of the second line under a to-do |
| `todo-tool-duration-color` | color | TodoTool | no |  | Text color of the duration on the right of a to-do |
| `todo-tool-substeps-margin-top` | length | TodoTool | no |  | Space between a to-do and the list of its sub-steps |
| `todo-tool-substep-height` | length | TodoTool | no |  | Minimum height of a sub-step row |
| `todo-tool-substep-gap` | length | TodoTool | no |  | Space between the dot of a sub-step and its text |
| `todo-tool-substep-dot-color` | color | TodoTool | no |  | Color of the dot of a finished or pending sub-step |
| `todo-tool-substep-active-color` | color | TodoTool | no |  | Color of the dot of the sub-step in progress |
| `todo-tool-substep-color` | color | TodoTool | no |  | Text color of finished and pending sub-steps |
| `todo-tool-substep-meta-font-size` | length | TodoTool | no |  | Font size of the fact on the right of a sub-step |
| `input-collapsed-width` | length | InputBar | no |  | Width of the folded one-line composer, set by the collapsedWidth prop |
| `input-tray-bg` | color | InputBar | no |  | Background of the tray that holds the queue or the info bar together with the field |
| `input-tray-padding` | length | InputBar | no |  | Space between the edge of the queue tray and the field inside it |
| `input-queue-padding` | length | InputBar | no |  | Padding around the list of queued messages |
| `input-queue-heading-display` | other | InputBar | no |  | Display of the heading above the queued messages; none hides it |
| `input-queue-gap` | length | InputBar | no |  | Space between two queued messages |
| `input-queue-max-height` | length | InputBar | no |  | Tallest the list of queued messages grows before it scrolls |
| `input-queue-row-height` | length | InputBar | no |  | Minimum height of a row of a queued message |
| `input-queue-row-gap` | length | InputBar | no |  | Space between the icon, the text, the next mark and the remove button of a queued row |
| `input-queue-row-padding` | length | InputBar | no |  | Padding inside a row of a queued message |
| `input-queue-icon-display` | other | InputBar | no |  | Display of the icon in front of a queued message; none hides it |
| `input-queue-font-size` | length | InputBar | no |  | Type size of the text of a queued message |
| `input-queue-line-height` | length | InputBar | no |  | Line height of the text of a queued message |
| `input-queue-text-color` | color | InputBar | no |  | Text color of a queued message |
| `input-queue-next-display` | other | InputBar | no |  | Display of the mark on the queued message that is sent next; none hides it |
| `input-queue-remove-size` | length | InputBar | no |  | Size of the remove button of a queued message |
| `input-queue-remove-radius` | length | InputBar | no |  | Corner radius of the remove button of a queued message |
| `input-text-padding` | length | InputBar | no |  | Padding around the text of the composer |
| `input-text-font-size` | length | InputBar | no |  | Font size of the text and the placeholder of the composer |
| `input-collapsed-line-height` | length | InputBar | no |  | Line height of the text of a collapsed one-line composer, used to centre it on the send button |
| `input-text-line-height` | length | InputBar | no |  | Line height of the text typed in the composer |
| `input-text-min-height` | length | InputBar | no |  | Smallest height of the text area of the composer |
| `input-text-max-height` | length | InputBar | no |  | Tallest the text area of the composer grows before it scrolls |
| `input-toolbar-padding` | length | InputBar | no |  | Padding of the toolbar under the text, its top is the gap to the text |
| `input-toolbar-gap` | length | InputBar | no |  | Space between the left and the right group of the toolbar |
| `input-caret-color` | color | InputBar | no |  | Color of the text caret in the composer |
| `input-control-size` | length | InputBar | no |  | Size of the attach and send buttons |
| `input-press-scale` | number | InputBar | no |  | Scale of the attach and send buttons while pressed; 1 keeps them still |
| `input-queue-in-duration` | duration | InputBar | no |  | Length of the rise of a newly queued message; 0ms shows it at once |
| `input-stop-in-duration` | duration | InputBar | no |  | Length of the pop of the Stop square when the agent starts; 0ms shows it at once |
| `input-send-radius` | length | InputBar | no |  | Corner radius of Send in the toolbar; the folded line keeps a round button |
| `input-control-radius` | length | InputBar | no |  | Corner radius of the attach button |
| `input-control-hover-color` | color | InputBar | no |  | Icon color of the attach button under the pointer |
| `input-focus-ring` | other | InputBar | no |  | Ring drawn around the field while it has focus, a box-shadow layer; a transparent one keeps the resting edge |
| `input-footer-height` | length | InputBar | no |  | Height of the tray under the field that holds the footer prop |
| `input-footer-font-size` | length | InputBar | no |  | Type size of the footer tray under the field |
| `input-footer-line-height` | length | InputBar | no |  | Line height of the footer tray under the field |
| `input-footer-color` | color | InputBar | no |  | Text color of the footer tray under the field |
| `input-send-idle-bg` | color | InputBar | no |  | Background of the send button while there is nothing to send |
| `input-send-idle-color` | color | InputBar | no |  | Arrow color of the send button while there is nothing to send |
| `effort-selector-control-width` | other | EffortSelector | no |  | Width of the segmented levels: `auto` stretches them across the component, `fit-content` sizes them by their labels |
| `effort-selector-segment-flex` | other | EffortSelector | no |  | Flex of each level in the segmented control: `1` makes equal columns, `0 0 auto` sizes each level by its label |
| `effort-selector-menu-width` | other | EffortSelector | no |  | Width of the inline menu, `260px` by default; `max-content` keeps each level description on one line, capped by the viewport |
| `effort-selector-description-gap` | length | EffortSelector | no |  | Space between the levels and the description of the selected level |
| `effort-selector-description-line-height` | length | EffortSelector | no |  | Line height of the description of the selected level |
| `effort-selector-section-gap` | length | EffortSelector | no |  | Space between the levels with their description and the Extended thinking switch, `--ae-space-md` by default |
| `effort-selector-trigger-height` | length | EffortSelector | no |  | Height of the inline effort button in a composer toolbar |
| `effort-selector-trigger-padding-x` | length | EffortSelector | no |  | Inline padding of the inline effort button |
| `effort-selector-trigger-radius` | length | EffortSelector | no |  | Corner radius of the inline effort button |
| `effort-selector-trigger-font-size` | length | EffortSelector | no |  | Text size of the inline effort button |
| `effort-selector-trigger-font-weight` | other | EffortSelector | no |  | Text weight of the inline effort button, `500` by default |
| `effort-selector-trigger-line-height` | length | EffortSelector | no |  | Line height of the inline effort button |
| `effort-selector-trigger-text-display` | other | EffortSelector | no |  | Display of the level name in the inline effort button; `none` leaves the icon and the chevron, as InputBar does below 36em |
| `effort-selector-chevron-size` | length | EffortSelector | no |  | Width and height of the chevron of the inline effort button |
| `plan-tool-action-font-size` | length | PlanTool | no |  | Font size of the buttons in the footer of a plan card |
| `plan-tool-action-height` | length | PlanTool | no |  | Height of the buttons and of the approved mark in the footer of a plan card |
| `plan-tool-action-padding-x` | length | PlanTool | no |  | Horizontal padding inside the buttons of a plan card, without their border |
| `plan-tool-body-bg` | color | PlanTool | no |  | Background of the plan text and of the fade over a collapsed summary |
| `plan-tool-body-border-top` | other | PlanTool | no |  | Line between the header and the plan text, as a border shorthand |
| `plan-tool-body-padding-top` | length | PlanTool | no |  | Space between the header of a plan card and the plan title |
| `plan-tool-body-shadow` | shadow | PlanTool | no |  | Shadow of the plan text block, used to draw the line above it |
| `plan-tool-collapsed-height` | length | PlanTool | no |  | Height the plan summary is cut to until it is expanded |
| `plan-tool-content-padding` | length | PlanTool | no |  | Padding of the plan title and of the summary |
| `plan-tool-content-padding-bottom` | length | PlanTool | no |  | Space between the plan text and the footer of a plan card |
| `plan-tool-fade-height` | length | PlanTool | no |  | Height of the fade over the last lines of a collapsed summary |
| `plan-tool-fade-stop` | other | PlanTool | no |  | Point of the fade, as a percentage, where the summary is fully covered |
| `plan-tool-file-name-color` | color | PlanTool | no |  | Color of the file name in the header of a plan card |
| `plan-tool-fits-fade-opacity` | number | PlanTool | no |  | Opacity of the fade when the whole summary fits without expanding |
| `plan-tool-floating-footer-border-top` | other | PlanTool | no |  | Line above the footer while the summary is collapsed, as a border shorthand |
| `plan-tool-floating-footer-padding` | length | PlanTool | no |  | Padding of the footer while the summary is collapsed |
| `plan-tool-floating-footer-position` | other | PlanTool | no |  | Position of the footer while the summary is collapsed: absolute lays it over the fade, static keeps it below |
| `plan-tool-footer-border-top` | other | PlanTool | no |  | Line above the footer of an expanded plan, as a border shorthand |
| `plan-tool-footer-gap` | length | PlanTool | no |  | Space between the buttons in the footer of a plan card |
| `plan-tool-footer-margin-top` | length | PlanTool | no |  | Space between the expanded summary and the footer |
| `plan-tool-footer-min-height` | length | PlanTool | no |  | Smallest height of the footer of a plan card |
| `plan-tool-footer-padding` | length | PlanTool | no |  | Padding of the footer of an expanded plan |
| `plan-tool-header-gap` | length | PlanTool | no |  | Space between the file icon and the file name |
| `plan-tool-header-height` | length | PlanTool | no |  | Height of the header of a plan card; auto lets it grow from its content |
| `plan-tool-header-padding` | length | PlanTool | no |  | Padding of the header of a plan card |
| `plan-tool-icon-size` | length | PlanTool | no |  | Size of the file icon in the header of a plan card |
| `plan-tool-quiet-color` | color | PlanTool | no |  | Text color of the Read detailed plan button |
| `plan-tool-quiet-hover-bg` | color | PlanTool | no |  | Background of the Read detailed plan button under the pointer |
| `plan-tool-quiet-offset` | length | PlanTool | no |  | Horizontal margin of the Read detailed plan button; a negative value lines its text up with the plan text |
| `plan-tool-title-font-size` | length | PlanTool | no |  | Font size of the plan title in a plan card |
| `plan-tool-title-font-weight` | number | PlanTool | no |  | Font weight of the plan title in a plan card |
| `plan-tool-title-line-height` | length | PlanTool | no |  | Line height of the plan title in a plan card |
| `plan-tool-toggle-hover-bg` | color | PlanTool | no |  | Background of the expand toggle in the header under the pointer |
| `plan-approval-action-font-size` | length | PlanApproval | no |  | Font size of the buttons in the footer of a plan review card |
| `plan-approval-action-height` | length | PlanApproval | no |  | Height of the buttons in the footer of a plan review card |
| `plan-approval-action-padding-x` | length | PlanApproval | no |  | Horizontal padding inside the buttons of a plan review card, without their border |
| `plan-approval-actions-mid-align` | other | PlanApproval | no |  | Cross-axis alignment of the three review actions in a footer narrower than 24rem; stretch makes them full width |
| `plan-approval-actions-mid-direction` | other | PlanApproval | no |  | Direction of the three review actions in a footer narrower than 24rem: row keeps them in a line, column stacks them |
| `plan-approval-split-mid-direction` | other | PlanApproval | no |  | Direction of the review actions with a split approve button in a footer narrower than 27rem: row keeps them in a line, column stacks them |
| `plan-approval-split-mid-align` | other | PlanApproval | no |  | Cross-axis alignment of the review actions with a split approve button in a footer narrower than 27rem; stretch makes them full width |
| `plan-approval-split-mid-offset` | length | PlanApproval | no |  | Inline start offset of the review actions with a split approve button in a footer narrower than 27rem |
| `plan-approval-split-mid-grow` | number | PlanApproval | no |  | Grow factor of the approve part of a split approve button in a footer narrower than 27rem; 1 makes it fill the row |
| `plan-approval-actions-offset` | length | PlanApproval | no |  | Start margin of the three review actions; a negative value gives the row more room next to the footer padding |
| `plan-approval-actions-gap` | length | PlanApproval | no |  | Space between the buttons of a plan review card |
| `plan-approval-bg` | color | PlanApproval | no |  | Background of a plan review card and of the fade over a collapsed plan |
| `plan-approval-body-padding` | length | PlanApproval | no |  | Padding around the plan text of a plan review card |
| `plan-approval-footer-border-top` | other | PlanApproval | no |  | Line above the footer of a plan review card, as a border shorthand |
| `plan-approval-footer-padding` | length | PlanApproval | no |  | Padding of the footer of a plan review card |
| `plan-approval-header-padding` | length | PlanApproval | no |  | Padding of the header with the file name and the plan title |
| `plan-approval-icon-size` | length | PlanApproval | no |  | Size of the file icon in the header of a plan review card |
| `plan-approval-meta-font-family` | font | PlanApproval | no |  | Font of the file name in the header of a plan review card |
| `plan-approval-quiet-color` | color | PlanApproval | no |  | Text color of the secondary buttons of a plan review card |
| `plan-approval-quiet-hover-bg` | color | PlanApproval | no |  | Background of the secondary buttons of a plan review card under the pointer |
| `plan-approval-title-font-size` | length | PlanApproval | no |  | Font size of the plan title in a plan review card |
| `plan-approval-title-line-height` | length | PlanApproval | no |  | Line height of the plan title in a plan review card |
| `plan-approval-toggle-color` | color | PlanApproval | no |  | Color of the control that shows the full plan |
| `plan-approval-toggle-font-size` | length | PlanApproval | no |  | Font size of the control that shows the full plan |
| `plan-tool-steps-padding` | other | PlanTool | no |  | Padding around the list of steps in the step view of a plan card or a plan review card |
| `plan-tool-step-marker-size` | length | PlanTool | no |  | Size of the numbered circle that marks each step in the step view |
| `plan-tool-step-padding-top` | length | PlanTool | no |  | Space above and below each step row in the step view |
| `plan-tool-step-padding-x` | length | PlanTool | no |  | Horizontal padding of each step row in the step view |
| `plan-tool-step-gap` | length | PlanTool | no |  | Space between the step marker, the step text and its time |
| `plan-tool-step-name-font-weight` | number | PlanTool | no |  | Font weight of the step title in the step view |
| `plan-tool-step-name-line-height` | length | PlanTool | no |  | Line height of the step title; the marker is centered on its first line |
| `plan-tool-step-ring-color` | color | PlanTool | no |  | Color of the hairline ring around the number of a pending step |
| `plan-tool-step-done-fill` | color | PlanTool | no |  | Fill of the marker of a finished step behind its check |
| `plan-tool-step-pending-color` | color | PlanTool | no |  | Color of the title of a step that has not started yet |
| `plan-tool-step-rail-color` | color | PlanTool | no |  | Color of the vertical line that joins the markers of the steps |
| `plan-tool-step-rail-idle-color` | color | PlanTool | no |  | Color of the vertical line between steps while none has started; transparent hides it until the run begins |
| `plan-tool-step-rail-done-color` | color | PlanTool | no |  | Color of the vertical line below a finished step |
| `plan-tool-run-font-size` | length | PlanTool | no |  | Font size of the run status in the footer of the step view |
| `plan-tool-estimate-gap` | length | PlanTool | no |  | Space between the clock and the time estimate on the right of a plan header, in PlanTool and PlanApproval |
| `plan-tool-estimate-font-size` | length | PlanTool | no |  | Font size of the time estimate on the right of a plan header, in PlanTool and PlanApproval |
| `plan-tool-estimate-color` | color | PlanTool | no |  | Color of the time estimate and its clock on the right of a plan header, in PlanTool and PlanApproval |
| `plan-tool-estimate-icon-size` | length | PlanTool | no |  | Size of the clock before the time estimate of a plan |
| `tool-row-base-detail-color` | color | ToolRowBase | no |  | Color of the detail text after the label of a tool row |
| `tool-row-base-label-font-weight` | number | ToolRowBase | no |  | Font weight of the label of a tool row when no parent sets its own |
| `tool-row-base-min-height` | length | ToolRowBase | no |  | Minimum height of the visible row that the focus ring follows |
| `tool-row-base-padding-inline` | length | ToolRowBase | no |  | Horizontal padding inside the visible row of a tool row |
| `tool-row-base-gap` | length | ToolRowBase | no |  | Space between the icon, the label, the detail and the trailing content of a tool row |
| `tool-row-base-icon-size` | length | ToolRowBase | no |  | Side of the icon slot before the label of a tool row |
| `tool-row-base-chevron-size` | length | ToolRowBase | no |  | Side of the chevron of an expandable tool row |
| `tool-row-base-chevron-stroke` | number | ToolRowBase | no |  | Stroke width of the chevron of an expandable tool row |
| `tool-row-base-trigger-width` | length | ToolRowBase | no |  | Width of the button of an expandable tool row, fit-content keeps clicks and hover to the visible row |
| `tool-row-base-chevron-color` | color | ToolRowBase | no |  | Color of the chevron of an expandable tool row at rest |
| `tool-row-base-chevron-hover-color` | color | ToolRowBase | no |  | Color of the chevron while the pointer is over an expandable tool row |
| `tool-row-base-chevron-opacity` | number | ToolRowBase | no |  | Opacity of the chevron at rest; hover, keyboard focus and touch screens always show it |
| `tool-row-base-label-hover-opacity` | number | ToolRowBase | no |  | Opacity of the label while the pointer is over an expandable tool row |
| `tool-row-base-content-grow` | number | ToolRowBase | no |  | Flex grow of the label, detail and trailing content of a tool row; 1 pushes the trailing content to the right edge |
| `tool-row-base-body-gap` | length | ToolRowBase | no |  | Space between the row and its collapsible body, kept even while the body is closed; Modern sets 0 so every row is the same height |
| `tool-row-base-body-offset` | length | ToolRowBase | no |  | Space above the opened body of an expandable tool row, inside the part that unfolds |
| `tool-row-base-row-grow` | number | ToolRowBase | no |  | Flex grow of the row inside the toggle of an expandable tool row; 1 lets the row and its chevron span the whole card |
| `tool-row-base-chevron-rotate` | other | ToolRowBase | no |  | Extra rotation of the chevron of a closed expandable tool row, added to the built-in turn; 0deg points it right |
| `tool-row-base-chevron-open-rotate` | other | ToolRowBase | no |  | Extra rotation of the chevron of an open expandable tool row, added to the built-in 90deg turn |
| `tool-activity-font-size` | length | ToolActivity | no |  | Font size of the elapsed time and progress at the end of a tool row |
| `tool-activity-color` | color | ToolActivity | no |  | Color of the elapsed time and progress at the end of a tool row |
| `thinking-tool-inset` | length | ThinkingTool | no |  | Start padding of the opened steps, so the timeline sits under the mark of a padded row |
| `thinking-tool-steps-padding` | length | ThinkingTool | no |  | Padding around the list of reasoning steps under the row; its bottom is the space above the finished line |
| `thinking-tool-mark-size` | length | ThinkingTool | no |  | Side of the box of the nine-square mark before the label |
| `thinking-tool-mark-inset` | length | ThinkingTool | no |  | Padding inside the box of the mark around its grid of squares |
| `thinking-tool-mark-spread` | length | ThinkingTool | no |  | Extra space added between the squares of the mark on top of their 1px gap |
| `thinking-tool-single-indent` | length | ThinkingTool | no |  | Start padding of a thought that is a single paragraph |
| `thinking-tool-line-draw-duration` | duration | ThinkingTool | no |  | How long the timeline of a new step takes to draw down, 0ms keeps it static |
| `thinking-tool-finished-mark-size` | length | ThinkingTool | no |  | Side of the check disc of the finished line |
| `thinking-tool-step-gap` | length | ThinkingTool | no |  | Space between two reasoning steps |
| `thinking-tool-step-indent` | length | ThinkingTool | no |  | Start padding of a reasoning step, the width of the timeline column |
| `thinking-tool-step-line-height` | length | ThinkingTool | no |  | Line height of the text of a reasoning step |
| `thinking-tool-step-color` | color | ThinkingTool | no |  | Color of the text of a reasoning step, its bold lead included |
| `thinking-tool-step-active-color` | color | ThinkingTool | no |  | Color of the text of the step the model is writing now |
| `thinking-tool-node-center` | length | ThinkingTool | no |  | Distance from the start edge to the center of the dots and the timeline |
| `thinking-tool-dot-size` | length | ThinkingTool | no |  | Side of the dot of a finished reasoning step |
| `thinking-tool-dot-color` | color | ThinkingTool | no |  | Color of the dot of a finished reasoning step |
| `thinking-tool-dot-active-size` | length | ThinkingTool | no |  | Side of the accent mark of the step the model is writing now |
| `thinking-tool-dot-active-radius` | length | ThinkingTool | no |  | Corner radius of the accent mark of the step the model is writing now |
| `thinking-tool-line-top` | length | ThinkingTool | no |  | Offset from the top of a step to the start of the timeline below its dot |
| `thinking-tool-line-bottom` | length | ThinkingTool | no |  | Offset from the bottom of a step to the end of the timeline, negative to reach the next dot |
| `thinking-tool-line-color` | color | ThinkingTool | no |  | Color of the timeline between reasoning steps |
| `thinking-tool-finished-display` | other | ThinkingTool | no |  | Display of the finished line with a check under the last step, none hides it |
| `thinking-tool-source-mark-size` | length | ThinkingTool | no |  | Size of the search icon in front of the Searched step |
| `thinking-tool-source-height` | length | ThinkingTool | no |  | Height of a source chip of the Searched step on a mouse screen |
| `thinking-tool-source-bg` | color | ThinkingTool | no |  | Background of a source chip of the Searched step |
| `thinking-tool-source-gap` | length | ThinkingTool | no |  | Space between the source chips of the Searched step |
| `model-picker-trigger-height` | length | ModelPicker | no |  | Height of the toolbar button of the model and mode pickers and of the model badge |
| `model-picker-trigger-gap` | length | ModelPicker | no |  | Space between the tile, the name and the chevron of the model button |
| `model-picker-trigger-padding` | length | ModelPicker | no |  | Padding inside the toolbar button of the model and mode pickers |
| `model-picker-trigger-hover-bg` | color | ModelPicker | no |  | Background of the picker button under the pointer |
| `model-picker-trigger-color` | color | ModelPicker | no |  | Text color of the model button and of the model badge at rest |
| `model-picker-version-color` | color | ModelPicker | no |  | Color of the version after the model name on the button and the badge; currentColor keeps it the color of the name |
| `model-picker-version-hover-color` | color | ModelPicker | no |  | Color of the version on the model button under the pointer and while its menu is open |
| `model-picker-trigger-hover-color` | color | ModelPicker | no |  | Text color of the picker button under the pointer and while its menu is open |
| `model-picker-trigger-open-bg` | color | ModelPicker | no |  | Background of the picker button while its menu is open |
| `model-picker-trigger-tile-size` | length | ModelPicker | no |  | Size of the tile with the mark of the model on the button |
| `model-picker-radius` | length | ModelPicker | no |  | Corner radius of the picker button and of a row in its menu |
| `model-picker-font-size` | length | ModelPicker | no |  | Type size of the picker button and of the names in its menu |
| `model-picker-line-height` | length | ModelPicker | no |  | Line height of the picker button and of the names in its menu |
| `model-picker-trigger-text-display` | other | ModelPicker | no |  | Display of the name on a toolbar button that has a picture: the model name next to its tile and the ModeSelector mode name next to its icon; none leaves the picture and the chevron, the name stays in the accessible label. A mode without an icon and a single static mode keep their name |
| `model-picker-chevron-size` | length | ModelPicker | no |  | Size of the chevron on the picker button |
| `model-picker-glyph-display` | other | ModelPicker | no |  | Display of the tile with the first letter of a model that has no icon; none hides it |
| `model-picker-menu-width` | length | ModelPicker | no |  | Width of the model menu with descriptions or ratings and the widest a plain menu grows |
| `model-picker-row-tile-size` | length | ModelPicker | no |  | Size of the tile with the mark of the model in a row of the menu |
| `model-picker-row-gap` | length | ModelPicker | no |  | Space between the tile, the text and the ratings in a row of the model menu |
| `model-picker-row-selected-bg` | color | ModelPicker | no |  | Background of the row of the selected model or mode |
| `model-picker-name-flex` | other | ModelPicker | no |  | Flex of the model name in its row: 1 1 0% pushes the check to the end, 0 1 auto keeps the check next to the name |
| `model-picker-name-weight` | number | ModelPicker | no |  | Font weight of the model name in a row of the menu |
| `model-picker-check-size` | length | ModelPicker | no |  | Size of the check of the selected model or mode |
| `model-picker-check-color` | color | ModelPicker | no |  | Color of the check of the selected model or mode |
| `model-picker-muted-color` | color | ModelPicker | no |  | Color of the secondary text of the model picker: the button, versions, descriptions, column names and the footer |
| `model-picker-row-pointed-bg` | color | ModelPicker | no |  | Background of the row of the model menu under the pointer or the keyboard focus; unset keeps the hover and selected backgrounds |
| `model-picker-row-dim-opacity` | number | ModelPicker | no |  | Opacity of the tile, check and rating meters of the other rows of the model menu while one row is under the pointer or the keyboard focus; their text keeps full contrast |
| `model-picker-segment-hover-color` | color | ModelPicker | no |  | Color of the filled rating segments of the row under the pointer or the keyboard focus |
| `model-picker-segment-unpointed-color` | color | ModelPicker | no |  | Color of the filled rating segments of the selected model while another row is pointed |
| `model-picker-segment-radius` | length | ModelPicker | no |  | Corner radius of a segment of the rating bars |
| `markdown-text-color` | color | Markdown | no |  | Color of paragraphs and list items in rendered Markdown |
| `markdown-line-height` | other | Markdown | no |  | Line height of a paragraph in rendered Markdown, a number or a length |
| `markdown-block-gap` | length | Markdown | no |  | Space under a paragraph, a list and a quote in rendered Markdown |
| `markdown-th-bg` | color | Markdown | no |  | Background of the header row of a table |
| `markdown-th-color` | color | Markdown | no |  | Text color of the header row of a table |
| `markdown-th-font-size` | length | Markdown | no |  | Font size of the header row of a table |
| `markdown-th-line-height` | length | Markdown | no |  | Line height of the header row of a table |
| `markdown-cell-padding` | other | Markdown | no |  | Padding of a table cell, header cells included |
| `markdown-cell-line-height` | length | Markdown | no |  | Line height of a table body cell |
| `markdown-h1-font-size` | length | Markdown | no |  | Font size of a first-level heading in rendered Markdown |
| `markdown-h2-font-size` | length | Markdown | no |  | Font size of a second-level heading in rendered Markdown |
| `markdown-h3-font-size` | length | Markdown | no |  | Font size of a third-level heading in rendered Markdown |
| `markdown-heading-font-weight` | number | Markdown | no |  | Font weight of first- to third-level headings in rendered Markdown |
| `markdown-strong-weight` | number | Markdown | no |  | Font weight of bold text in rendered Markdown |
| `markdown-link-color` | color | Markdown | no |  | Color of a link in rendered Markdown |
| `markdown-link-decoration` | other | Markdown | no |  | Text decoration line of a link at rest, none or underline |
| `markdown-link-decoration-color` | color | Markdown | no |  | Color of the underline of a link at rest; on hover it takes the link color |
| `markdown-caret-color` | color | Markdown | no |  | Color of the caret after the growing text of a streamed answer |
| `markdown-caret-height` | length | Markdown | no |  | Height of the caret after the growing text of a streamed answer |
| `markdown-caret-radius` | length | Markdown | no |  | Corner radius of the caret after the growing text of a streamed answer |
| `markdown-caret-shadow` | shadow | Markdown | no |  | Glow around the caret after the growing text of a streamed answer |
| `markdown-caret-motion` | other | Markdown | no |  | Animation shorthand of the caret: keyframes name, duration, easing and repeat |
| `markdown-fresh-motion` | other | Markdown | no |  | Animation shorthand that brings in the words a streamed answer has just received |
| `wizard-back-border-color` | color | Wizard | no |  | Border color of the Back button of a wizard |
| `wizard-back-icon-color` | color | Wizard | no |  | Color of the arrow on the Back button of a wizard |
| `wizard-card-bg` | color | Wizard | no |  | Background of the card that holds the current step of a wizard |
| `wizard-card-border` | other | Wizard | no |  | Border of the card that holds the current step of a wizard |
| `wizard-card-gap` | length | Wizard | no |  | Space between the step content and the footer of a wizard |
| `wizard-card-padding` | length | Wizard | no |  | Padding of the card that holds the current step of a wizard |
| `wizard-card-padding-bottom-done` | length | Wizard | no |  | Bottom padding of the wizard card on the success screen, which has no footer |
| `wizard-card-radius` | length | Wizard | no |  | Corner radius of the card that holds the current step of a wizard |
| `wizard-card-shadow` | shadow | Wizard | no |  | Shadow of the card that holds the current step of a wizard |
| `wizard-choice-badge-bg` | color | Wizard | no |  | Background of the badge on a choice card of a wizard |
| `wizard-choice-badge-color` | color | Wizard | no |  | Text color of the badge on a choice card of a wizard |
| `wizard-choice-bg` | color | Wizard | no |  | Background of the highlight behind the selected choice card of a wizard |
| `wizard-choice-border-color` | color | Wizard | no |  | Border color of the highlight behind the selected choice card of a wizard |
| `wizard-choice-padding` | length | Wizard | no |  | Padding of a choice card of a wizard |
| `wizard-choice-radio-size` | length | Wizard | no |  | Size of the radio circle on a choice card of a wizard |
| `wizard-choice-radius` | length | Wizard | no |  | Corner radius of a choice card of a wizard and of the highlight behind the selected one |
| `wizard-choice-shadow` | shadow | Wizard | no |  | Ring around the highlight behind the selected choice card of a wizard |
| `wizard-compact-bar-height` | length | Wizard | no |  | Height of the step bars in the compact layout of a wizard |
| `wizard-compact-counter-weight` | number | Wizard | no |  | Font weight of the "Step 2 of 4" counter in the compact layout of a wizard |
| `wizard-compact-direction` | other | Wizard | no |  | Order of the counter and the step bars in the compact layout of a wizard: column puts the bars under the counter, column-reverse above it |
| `wizard-compact-font-size` | length | Wizard | no |  | Text size of the counter and the step name in the compact layout of a wizard |
| `wizard-compact-header-padding` | length | Wizard | no |  | Padding of the step counter above the card in the compact layout of a wizard |
| `wizard-compact-letter-spacing` | length | Wizard | no |  | Letter spacing of the counter and the step name in the compact layout of a wizard |
| `wizard-compact-line-height` | length | Wizard | no |  | Line height of the counter and the step name in the compact layout of a wizard |
| `wizard-compact-text-transform` | other | Wizard | no |  | Letter case of the counter and the step name in the compact layout of a wizard: none or uppercase |
| `wizard-content-gap` | length | Wizard | no |  | Space between the step heading and the fields, and between the fields of a wizard |
| `wizard-description-line-height` | length | Wizard | no |  | Line height of the description under the step heading of a wizard |
| `wizard-description-size` | length | Wizard | no |  | Text size of the description under the step heading of a wizard |
| `wizard-enter-distance` | length | Wizard | no |  | How far a new step of a wizard slides in from the side |
| `wizard-enter-duration` | duration | Wizard | no |  | Duration of the slide and fade of a new step of a wizard |
| `wizard-footer-border` | other | Wizard | no |  | Line above the footer with the Back and Next buttons of a wizard |
| `wizard-footer-gap` | length | Wizard | no |  | Space between the buttons in the footer of a wizard |
| `wizard-footer-margin-inline` | length | Wizard | no |  | Side margin of the wizard footer, negative to reach the edges of the card |
| `wizard-footer-min-height` | length | Wizard | no |  | Minimum height of the footer with the Back and Next buttons of a wizard |
| `wizard-footer-padding` | length | Wizard | no |  | Padding of the footer with the Back and Next buttons of a wizard |
| `wizard-footer-rule-display` | other | Wizard | no |  | CSS display of the line above the footer of a wizard; none hides the line |
| `wizard-frame-bg` | color | Wizard | no |  | Background of the frame around the step list and the card of a wizard |
| `wizard-frame-border` | other | Wizard | no |  | Border of the frame around the step list and the card of a wizard |
| `wizard-frame-padding` | length | Wizard | no |  | Space between the frame of a wizard and the card inside it |
| `wizard-frame-radius` | length | Wizard | no |  | Corner radius of the frame around the step list and the card of a wizard |
| `wizard-frame-shadow` | shadow | Wizard | no |  | Shadow of the frame around the step list and the card of a wizard |
| `wizard-heading-line-height` | length | Wizard | no |  | Line height of the step heading of a wizard |
| `wizard-heading-size` | length | Wizard | no |  | Text size of the step heading of a wizard |
| `wizard-heading-weight` | number | Wizard | no |  | Font weight of the step heading of a wizard |
| `wizard-height-duration` | duration | Wizard | no |  | Duration of the height change of a wizard when the step changes |
| `wizard-modal-frame-bg` | color | Wizard | no |  | Background of the frame of a wizard inside WizardModal |
| `wizard-modal-frame-border` | other | Wizard | no |  | Border of the frame of a wizard inside WizardModal |
| `wizard-modal-frame-shadow` | shadow | Wizard | no |  | Shadow of the frame of a wizard inside WizardModal |
| `wizard-modal-header-min-height` | length | Wizard | no |  | Minimum height of the title row of WizardModal |
| `wizard-modal-header-padding` | length | Wizard | no |  | Padding of the title row of WizardModal, so the title starts on the edge of the steps below it |
| `wizard-modal-title-font-size` | length | Wizard | no |  | Font size of the title of WizardModal |
| `wizard-modal-title-line-height` | length | Wizard | no |  | Line height of the title of WizardModal |
| `wizard-modal-title-letter-spacing` | length | Wizard | no |  | Letter spacing of the title of WizardModal |
| `wizard-modal-body-padding-inline` | length | Wizard | no |  | Side padding of the body of WizardModal around the wizard |
| `wizard-modal-body-padding-bottom` | length | Wizard | no |  | Bottom padding of the body of WizardModal under the wizard buttons |
| `wizard-modal-footer-padding` | length | Wizard | no |  | Padding of the button row of a wizard inside WizardModal, so the last button ends on the right edge of the fields |
| `wizard-modal-scroll-gutter` | length | Wizard | no |  | Room for the scrollbar of the step content inside WizardModal, taken from the card padding so the fields keep the right edge of the steps |
| `wizard-progress-color` | color | Wizard | no |  | Color of the reached part of the step bars of a wizard |
| `wizard-progress-track-color` | color | Wizard | no |  | Color of the part of the step bars of a wizard that is not reached yet |
| `wizard-review-bg` | color | Wizard | no |  | Background of the summary of answers on the review step of a wizard |
| `wizard-review-border` | other | Wizard | no |  | Border of the summary of answers on the review step of a wizard |
| `wizard-review-columns` | other | Wizard | no |  | Grid columns of a row of the review summary of a wizard: label, value and the Edit button |
| `wizard-review-edit-color` | color | Wizard | no |  | Text color of the Edit buttons in the review summary of a wizard |
| `wizard-review-edit-margin-inline` | length | Wizard | no |  | Inline margin of the Edit buttons in the review summary of a wizard; negative keeps the column as narrow as the label |
| `wizard-review-edit-size` | length | Wizard | no |  | Text size of the Edit buttons in the review summary of a wizard |
| `wizard-review-gap` | length | Wizard | no |  | Space between the columns of a row of the review summary of a wizard |
| `wizard-review-label-line-height` | length | Wizard | no |  | Line height of the labels in the review summary of a wizard |
| `wizard-review-label-size` | length | Wizard | no |  | Text size of the labels in the review summary of a wizard |
| `wizard-review-radius` | length | Wizard | no |  | Corner radius of the review summary of a wizard |
| `wizard-review-row-padding` | length | Wizard | no |  | Padding of a row of the review summary of a wizard |
| `wizard-review-shadow` | shadow | Wizard | no |  | Shadow of the review summary of a wizard |
| `wizard-ring-width` | length | Wizard | no |  | Room kept around the step content of a wizard for the focus ring of its fields |
| `wizard-secondary-bg` | color | Wizard | no |  | Background of the Back, Cancel and Skip buttons of a wizard |
| `wizard-secondary-color` | color | Wizard | no |  | Text color of the Back, Cancel and Skip buttons of a wizard |
| `wizard-secondary-hover-bg` | color | Wizard | no |  | Background of the Back, Cancel and Skip buttons of a wizard on hover |
| `wizard-secondary-shadow` | shadow | Wizard | no |  | Shadow of the Back, Cancel and Skip buttons of a wizard |
| `wizard-secondary-shadow-hover` | shadow | Wizard | no |  | Shadow of the Back, Cancel and Skip buttons of a wizard on hover |
| `wizard-step-active-color` | color | Wizard | no |  | Text color of the current step in the step list of a wizard |
| `wizard-step-bar-display` | other | Wizard | no |  | CSS display of the progress bar above a step label; none hides the bar |
| `wizard-step-bar-height` | length | Wizard | no |  | Height of the progress bar above a step label, in looks that show it |
| `wizard-step-dot-display` | other | Wizard | no |  | CSS display of the dot after a step number; none hides the dot |
| `wizard-step-focus-offset` | length | Wizard | no |  | Distance between a step in the step list of a wizard and its focus outline |
| `wizard-step-font-size` | length | Wizard | no |  | Text size of a step in the step list of a wizard |
| `wizard-step-gap` | length | Wizard | no |  | Space between the progress bar and the label of a step of a wizard |
| `wizard-step-idle-color` | color | Wizard | no |  | Text color of a step of a wizard that is not reached yet |
| `wizard-step-justify` | other | Wizard | no |  | Placement of the marker and the label inside a step of a wizard: center or flex-start |
| `wizard-step-letter-spacing` | length | Wizard | no |  | Letter spacing of a step label in the step list of a wizard |
| `wizard-step-line-height` | length | Wizard | no |  | Line height of a step in the step list of a wizard |
| `wizard-step-marker-active-color` | color | Wizard | no |  | Color of the number or the check mark of the current and the completed steps of a wizard |
| `wizard-step-marker-color` | color | Wizard | no |  | Color of the number of a step of a wizard that is neither current nor completed |
| `wizard-step-marker-width` | length | Wizard | no |  | Minimum width of the number or the check mark of a step of a wizard |
| `wizard-step-padding` | length | Wizard | no |  | Padding of a step in the step list of a wizard |
| `wizard-step-text-align` | other | Wizard | no |  | Alignment of a step label in the step list of a wizard: center or start |
| `wizard-step-text-gap` | length | Wizard | no |  | Space between the marker and the label of a step of a wizard |
| `wizard-step-text-transform` | other | Wizard | no |  | Letter case of a step label in the step list of a wizard: none or uppercase |
| `wizard-step-weight` | number | Wizard | no |  | Font weight of a step in the step list of a wizard that is not current |
| `wizard-steps-gap` | length | Wizard | no |  | Space between the steps in the step list of a wizard |
| `wizard-steps-padding` | length | Wizard | no |  | Padding of the step list above the card of a wizard |
| `wizard-steps-padding-vertical` | length | Wizard | no |  | Padding of the step list beside the card in the vertical layout of a wizard |
| `wizard-success-icon-bg` | color | Wizard | no |  | Background of the check circle on the success view of a wizard |
| `wizard-success-icon-color` | color | Wizard | no |  | Color of the check on the success view of a wizard |
| `wizard-success-icon-size` | length | Wizard | no |  | Size of the check circle on the success view of a wizard |
| `wizard-success-title-line-height` | length | Wizard | no |  | Line height of the title of the success view of a wizard |
| `wizard-success-title-size` | length | Wizard | no |  | Text size of the title of the success view of a wizard |
| `wizard-back-pending-opacity` | number | Wizard | no |  | Opacity of the Back button of a wizard while its step is being submitted |
| `wizard-primary-pending-opacity` | number | Wizard | no |  | Opacity of the main button of a wizard while its step is being submitted |
| `wizard-choice-detail-column` | other | Wizard | no |  | Grid columns taken by the badge, aside and description of a choice card of a wizard |
| `wizard-choice-radio-bg` | color | Wizard | no |  | Background of an unselected radio circle on a choice card of a wizard |
| `wizard-compact-gap` | length | Wizard | no |  | Space between the progress bars and the counter in the compact header of a wizard |
| `wizard-field-label-gap` | length | Wizard | no |  | Space between a field label and its field inside a wizard step |
| `wizard-header-gap` | length | Wizard | no |  | Space between the heading and the description of a wizard step |
| `wizard-primary-spinner-size` | length | Wizard | no |  | Size of the spinner in the main button of a wizard while it submits |
| `wizard-success-title-color` | color | Wizard | no |  | Text color of the title of the success view of a wizard |
| `suggestion-diff-added-bg` | color | SuggestionDiff | no |  | Tint behind the new words of a pending suggestion; unset uses --ae-diff-added-bg |
| `suggestion-diff-added-bg-active` | color | SuggestionDiff | no |  | Tint behind the new words of the suggestion under the popover; unset uses --ae-diff-added-highlight |
| `suggestion-diff-added-color` | color | SuggestionDiff | no |  | Text colour of the new words of a pending suggestion |
| `suggestion-diff-body-padding` | length | SuggestionDiff | no |  | Padding of the text area of a suggestion diff, around the header and the paragraph |
| `suggestion-diff-count-gap` | length | SuggestionDiff | no |  | Space between the count chip and the word suggestions in the footer |
| `suggestion-diff-count-font-size` | length | SuggestionDiff | no |  | Font size of the number in the count chip of a suggestion diff; the Badge xs size when unset |
| `suggestion-diff-count-size` | length | SuggestionDiff | no |  | Height and minimum width of the count chip of a suggestion diff; the Badge xs height when unset |
| `suggestion-diff-footer-min-height` | length | SuggestionDiff | no |  | Minimum height of the footer with the count and the actions of a suggestion diff |
| `suggestion-diff-footer-padding` | length | SuggestionDiff | no |  | Padding of the footer with the count and the actions of a suggestion diff |
| `suggestion-diff-icon-size` | length | SuggestionDiff | no |  | Size of the sparkle, check, chevron and button icons of a suggestion diff |
| `suggestion-diff-label-gap` | length | SuggestionDiff | no |  | Space between the sparkle and the header text of a suggestion diff |
| `suggestion-diff-label-margin` | length | SuggestionDiff | no |  | Space between the header and the paragraph of a suggestion diff |
| `suggestion-diff-mark-radius` | length | SuggestionDiff | no |  | Corner radius of the tinted removed and added words of a suggestion diff |
| `suggestion-diff-removed-bg` | color | SuggestionDiff | no |  | Tint behind the struck words of a pending suggestion; unset uses --ae-diff-removed-bg |
| `suggestion-diff-removed-bg-active` | color | SuggestionDiff | no |  | Tint behind the struck words of the suggestion under the popover; unset uses --ae-diff-removed-highlight |
| `suggestion-diff-removed-color` | color | SuggestionDiff | no |  | Text colour of the struck words of a pending suggestion |
| `suggestion-diff-sparkle-color` | color | SuggestionDiff | no |  | Colour of the sparkle before the header of a suggestion diff |
| `suggestion-diff-strike-color` | color | SuggestionDiff | no |  | Colour of the line through the removed words of a pending suggestion |
| `suggestion-diff-text-line-height` | length | SuggestionDiff | no |  | Line height of the paragraph of a suggestion diff, room for the word tints |
| `delegate-board-body-bg` | color | DelegateBoard | no |  | Background of the pile and agents area under the bar of a delegate board |
| `delegate-board-bar-height` | length | DelegateBoard | no |  | Minimum height of the bar with the title, hint and Auto switch of a delegate board |
| `delegate-board-bar-padding` | length | DelegateBoard | no |  | Padding of the bar of a delegate board |
| `delegate-board-bar-gap` | length | DelegateBoard | no |  | Gap between the glyph, title, hint and Auto switch in the bar of a delegate board |
| `delegate-board-spark-color` | color | DelegateBoard | no |  | Colour of the spark glyph in front of the title of a delegate board |
| `delegate-board-pile-width` | length | DelegateBoard | no |  | Width of the Unassigned column next to the agents of a delegate board |
| `delegate-board-pile-bg` | color | DelegateBoard | no |  | Background of the Unassigned well of a delegate board |
| `delegate-board-pile-ring` | shadow | DelegateBoard | no |  | Inset ring around the Unassigned well of a delegate board |
| `delegate-board-zone-ring` | shadow | DelegateBoard | no |  | Ring every drop zone (agent rows, Unassigned) gets while a task is dragged in a delegate board |
| `delegate-board-head-font-weight` | number | DelegateBoard | no |  | Font weight of the Unassigned and Agents headings of a delegate board |
| `delegate-board-task-radius` | length | DelegateBoard | no |  | Corner radius of an unassigned task card of a delegate board |
| `delegate-board-task-bg` | color | DelegateBoard | no |  | Background of an unassigned task card of a delegate board |
| `delegate-board-task-shadow` | shadow | DelegateBoard | no |  | Ring or shadow of an unassigned task card of a delegate board |
| `delegate-board-task-hover-shadow` | shadow | DelegateBoard | no |  | Ring or shadow of a task card or queued chip under the mouse in a delegate board |
| `delegate-board-row-radius` | length | DelegateBoard | no |  | Corner radius of an agent row and its drop target in a delegate board |
| `delegate-board-tile-size` | length | DelegateBoard | no |  | Size of the tile with the model mark or avatar of an agent in a delegate board |
| `delegate-board-tile-radius` | length | DelegateBoard | no |  | Corner radius of the agent tile of a delegate board |
| `delegate-board-tile-icon-size` | length | DelegateBoard | no |  | Size of the model mark or avatar glyph inside the agent tile of a delegate board |
| `delegate-board-preview-bg` | color | DelegateBoard | no |  | Background of the hand-off preview tag (+20m until 00:18) of a delegate board |
| `delegate-board-preview-shadow` | shadow | DelegateBoard | no |  | Ring or shadow of the hand-off preview tag of a delegate board |
| `delegate-board-chip-height` | length | DelegateBoard | no |  | Height of a task chip in the queue of an agent in a delegate board |
| `delegate-board-chip-bg` | color | DelegateBoard | no |  | Background of a queued task chip in a delegate board |
| `delegate-board-chip-shadow` | shadow | DelegateBoard | no |  | Ring or shadow of a queued task chip in a delegate board |
| `delegate-board-running-bg` | color | DelegateBoard | no |  | Background of the running task chip, the first in a queue, of a delegate board |
| `delegate-board-running-color` | color | DelegateBoard | no |  | Text and spinner colour of the running task chip of a delegate board |
| `delegate-board-count-height` | length | DelegateBoard | no |  | Height and minimum width of the count chip next to the Unassigned heading of a delegate board |
| `delegate-board-count-padding` | length | DelegateBoard | no |  | Inline padding of the Unassigned count chip of a delegate board |
| `delegate-board-count-bg` | color | DelegateBoard | no |  | Background of the Unassigned count chip of a delegate board |
| `delegate-board-count-shadow` | shadow | DelegateBoard | no |  | Ring or shadow of the Unassigned count chip of a delegate board |
| `delegate-board-count-font-size` | length | DelegateBoard | no |  | Font size of the Unassigned count chip of a delegate board |
| `delegate-board-count-color` | color | DelegateBoard | no |  | Text colour of the Unassigned count chip of a delegate board |
| `delegate-board-tool-size` | length | DelegateBoard | no |  | Size of the tool marks before the estimate of a task card or queued chip of a delegate board |
| `delegate-board-task-meta-height` | length | DelegateBoard | no |  | Minimum height of the line with the tool marks and estimate under a task title of a delegate board |
| `comment-avatar-shadow` | shadow | AgentCommentThread | no |  | Ring around the 20px avatars of comment threads and comments panels |
| `comment-indent` | length | AgentCommentThread | no |  | Indent of comment text, details and actions under the author name, zero in narrow containers |
| `comment-text-gap` | length | AgentCommentThread | no |  | Space between the author line and the text of a comment in a thread |
| `comment-mention-color` | color | AgentCommentThread | no |  | Text colour of an @mention inside a comment, the text colour by default |
| `comment-mention-font-weight` | number | AgentCommentThread | no |  | Font weight of an @mention inside a comment, 500 by default |
| `comment-muted-avatar-opacity` | number | AgentCommentThread | no |  | Opacity of the avatar of a resolved comment in a comments panel |
| `comment-send-idle-bg` | color | AgentCommentThread | no |  | Fill of the send button while the field is empty |
| `comment-send-idle-color` | color | AgentCommentThread | no |  | Arrow colour of the send button while the field is empty |
| `comment-report-success-fill` | color | AgentCommentThread | no |  | Disc behind the check of a successful report line, transparent by default |
| `comment-report-mark-size` | length | AgentCommentThread | no |  | Size of the status mark of a report line |
| `comment-caret-color` | color | AgentCommentThread | no |  | Caret colour of the reply and comment fields of threads and panels |
| `comment-send-radius` | length | AgentCommentThread | no |  | Corner radius of the send button of the reply and comment fields |
| `comment-thread-max-width` | length | AgentCommentThread | no |  | Widest a comment thread card grows inside its container |
| `comment-thread-height` | length | AgentCommentThread | no |  | Fixed height of a thread card with messages; the messages scroll inside and the field stays at the bottom, content height by default |
| `comment-thread-head-height` | length | AgentCommentThread | no |  | Least height of the header with the title, the count and the close button |
| `comment-thread-head-padding` | other | AgentCommentThread | no |  | Padding of the header of a comment thread |
| `comment-thread-title-color` | color | AgentCommentThread | no |  | Text colour of the title of a comment thread |
| `comment-thread-title-font-size` | length | AgentCommentThread | no |  | Text size of the title of a comment thread |
| `comment-thread-title-line-height` | length | AgentCommentThread | no |  | Line height of the title of a comment thread |
| `comment-thread-composer-rule-display` | other | AgentCommentThread | no |  | Whether a line separates the messages from the reply field, block or none |
| `comment-thread-body-bg` | color | AgentCommentThread | no |  | Fill behind the messages of a comment thread |
| `comment-thread-body-max-height` | length | AgentCommentThread | no |  | Height after which the messages of a thread scroll |
| `comment-thread-gap` | length | AgentCommentThread | no |  | Space between two messages of a comment thread |
| `comment-thread-body-padding` | other | AgentCommentThread | no |  | Padding around the messages and the states of a comment thread |
| `comment-thread-footer-padding` | other | AgentCommentThread | no |  | Padding around the reply field of a comment thread |
| `comments-panel-max-width` | length | CommentsPanel | no |  | Widest a comments panel grows inside its container, none by default |
| `comments-panel-head-height` | length | CommentsPanel | no |  | Least height of the header with the title and the close button of a comments panel |
| `comments-panel-head-padding` | other | CommentsPanel | no |  | Padding of the header of a comments panel |
| `comments-panel-title-color` | color | CommentsPanel | no |  | Text colour of the title of a comments panel |
| `comments-panel-title-font-size` | length | CommentsPanel | no |  | Text size of the title of a comments panel |
| `comments-panel-title-line-height` | length | CommentsPanel | no |  | Line height of the title of a comments panel |
| `comments-panel-bar-padding` | other | CommentsPanel | no |  | Padding of the row with the filters and the sort button |
| `comments-panel-body-bg` | color | CommentsPanel | no |  | Fill behind the list of comments |
| `comments-panel-list-max-height` | length | CommentsPanel | no |  | Height after which the list of comments scrolls, 360px by default and 260px in Modern |
| `comments-panel-item-padding` | other | CommentsPanel | no |  | Padding of each comment and of the empty, loading and error states |
| `comments-panel-text-gap` | length | CommentsPanel | no |  | Space between the author line and the text of a comment in a panel |
| `comments-panel-resolved-bg` | color | CommentsPanel | no |  | Fill of the resolve button of a resolved comment |
| `comments-panel-actions-gap` | length | CommentsPanel | no |  | Space above the edit actions and between Run edit, Edit applied and Undo |
| `comments-panel-applied-padding` | other | CommentsPanel | no |  | Padding of the Edit applied mark |
| `comments-panel-applied-bg` | color | CommentsPanel | no |  | Fill of the Edit applied mark, transparent by default |
| `comments-panel-count-active-bg` | color | CommentsPanel | no |  | Fill of the edits count chip inside the selected filter, the chip fill by default |
| `comments-panel-send-idle-bg` | color | CommentsPanel | no |  | Fill of the send button of a comments panel while its field is empty, the thread value by default |
| `comments-panel-send-idle-color` | color | CommentsPanel | no |  | Arrow colour of the send button of a comments panel while its field is empty, the thread value by default |
| `comments-panel-run-offset` | length | CommentsPanel | no |  | Start margin of Run edit; negative by default so its label lines up with the comment text |
| `comments-panel-footer-padding` | other | CommentsPanel | no |  | Padding around the comment field of a comments panel |
| `scheduled-runs-aim-chip-radius` | length | ScheduledRuns | no |  | Corner radius of the chip that says why the aimed session cannot take the held card |
| `scheduled-runs-aim-chip-shadow` | shadow | ScheduledRuns | no |  | Edge or shadow of the chip that says why the aimed session cannot take the held card |
| `scheduled-runs-blocked-hatch` | color | ScheduledRuns | no |  | Color of the thin diagonal lines on sessions that cannot take the held card |
| `scheduled-runs-count-bg` | color | ScheduledRuns | no |  | Background of the count chip in the To schedule head |
| `scheduled-runs-count-color` | color | ScheduledRuns | no |  | Text color of the count chip in the To schedule head |
| `scheduled-runs-stack-shadow` | shadow | ScheduledRuns | no |  | Inner edge of the To schedule stack |
| `scheduled-runs-card-bg` | color | ScheduledRuns | no |  | Background of a task card in scheduled runs |
| `scheduled-runs-card-height` | length | ScheduledRuns | no |  | Height of a task card in the stack and in a session |
| `scheduled-runs-card-padding` | length | ScheduledRuns | no |  | Padding of a task card in scheduled runs |
| `scheduled-runs-card-radius` | length | ScheduledRuns | no |  | Corner radius of a task card in scheduled runs |
| `scheduled-runs-card-shadow` | shadow | ScheduledRuns | no |  | Edge or shadow of a task card in scheduled runs |
| `scheduled-runs-card-shadow-hover` | shadow | ScheduledRuns | no |  | Edge or shadow of a task card under the mouse |
| `scheduled-runs-cell-bg` | color | ScheduledRuns | no |  | Background of one session of the week |
| `scheduled-runs-cell-radius` | length | ScheduledRuns | no |  | Corner radius of one session of the week |
| `scheduled-runs-cell-shadow` | shadow | ScheduledRuns | no |  | Inner edge of one session of the week |
| `scheduled-runs-crew-overlap` | length | ScheduledRuns | no |  | How far the agent toggles in the header overlap each other |
| `scheduled-runs-dim-opacity` | number | ScheduledRuns | no |  | Opacity of the cards of other agents while one agent is picked |
| `scheduled-runs-head-bg` | color | ScheduledRuns | no |  | Background of a day head of the week |
| `scheduled-runs-head-height` | length | ScheduledRuns | no |  | Height of a day head of the week |
| `scheduled-runs-head-padding` | length | ScheduledRuns | no |  | Padding of a day head of the week |
| `scheduled-runs-head-radius` | length | ScheduledRuns | no |  | Corner radius of a day head of the week |
| `scheduled-runs-head-shadow` | shadow | ScheduledRuns | no |  | Inner edge of a day head of the week |
| `scheduled-runs-mark-size` | length | ScheduledRuns | no |  | Size of the logo tile on a task card |
| `scheduled-runs-meter-color` | color | ScheduledRuns | no |  | Fill of the bar at the foot of a session that shows how much of its limit is booked |
| `scheduled-runs-now-color` | color | ScheduledRuns | no |  | Color of the line and dot that mark the session running now |
| `scheduled-runs-past-opacity` | number | ScheduledRuns | no |  | Opacity of the logo and stat icons of a card in a session that is over |
| `scheduled-runs-stack-bg` | color | ScheduledRuns | no |  | Background of the To schedule stack |
| `scheduled-runs-stack-gap` | length | ScheduledRuns | no |  | Space between the cards of the To schedule stack |
| `scheduled-runs-stack-padding` | length | ScheduledRuns | no |  | Padding of the To schedule stack |
| `scheduled-runs-stack-radius` | length | ScheduledRuns | no |  | Corner radius of the To schedule stack |
| `scheduled-runs-stack-width` | length | ScheduledRuns | no |  | Width of the To schedule stack next to the week |
| `scheduled-runs-title-font-size` | length | ScheduledRuns | no |  | Text size of the heading of scheduled runs and of the title in the details |
| `scheduled-runs-title-line-height` | length | ScheduledRuns | no |  | Line height of the heading of scheduled runs and of the title in the details |
| `job-queue-body-bg` | color | JobQueue | no |  | Background of the stats, flow and chart under the header of a job queue |
| `job-queue-header-height` | length | JobQueue | no |  | Minimum height of the header with the title, status, Pause and the worker stepper of a job queue |
| `job-queue-header-padding` | length | JobQueue | no |  | Padding of the header row of a job queue |
| `job-queue-icon-color` | color | JobQueue | no |  | Colour of the stack glyph in front of the title of a job queue |
| `job-queue-title-font-size` | length | JobQueue | no |  | Font size of the title and the queue name in the header of a job queue |
| `job-queue-title-line-height` | length | JobQueue | no |  | Line height of the title and the queue name in the header of a job queue |
| `job-queue-stepper-shadow` | shadow | JobQueue | no |  | Ring or shadow around the worker stepper (− N +) of a job queue; none by default |
| `job-queue-resume-color` | color | JobQueue | no |  | Text colour of the Resume button while a job queue is paused |
| `job-queue-stats-padding` | length | JobQueue | no |  | Padding of the band with Waiting, Running, Throughput and Wait p95 of a job queue |
| `job-queue-stat-padding` | length | JobQueue | no |  | Padding of one number in the stats band of a job queue |
| `job-queue-stat-font-size` | length | JobQueue | no |  | Font size of the numbers in the stats band of a job queue |
| `job-queue-stat-line-height` | length | JobQueue | no |  | Line height of the numbers in the stats band of a job queue |
| `job-queue-well-bg` | color | JobQueue | no |  | Background of the wells (worker slots, Done and Failed bins, the overflow of the queue) of a job queue |
| `job-queue-well-ring` | shadow | JobQueue | no |  | Inset ring of the wells of a job queue |
| `job-queue-well-radius` | length | JobQueue | no |  | Corner radius of the overflow well and of the fact list in a job card of a job queue |
| `job-queue-flow-padding` | length | JobQueue | no |  | Padding of the flow with the queue, the workers and the bins of a job queue |
| `job-queue-flow-gap` | length | JobQueue | no |  | Gap between the queue, workers and bins columns of a job queue |
| `job-queue-queue-width` | other | JobQueue | no |  | Grid track of the queue column next to the 2fr workers column of a job queue |
| `job-queue-nothing-height` | length | JobQueue | no |  | Minimum height of the Nothing waiting message in the queue column of a job queue |
| `job-queue-nothing-height-narrow` | length | JobQueue | no |  | Minimum height of the Nothing waiting message when the job queue is 600px wide or less |
| `job-queue-row-gap` | length | JobQueue | no |  | Gap between queued jobs and between worker slots of a job queue |
| `job-queue-job-height` | length | JobQueue | no |  | Height of a job button, queued or running, of a job queue |
| `job-queue-job-radius` | length | JobQueue | no |  | Corner radius of a job button and of the rail it runs on in a job queue |
| `job-queue-job-bg` | color | JobQueue | no |  | Background of a job button of a job queue |
| `job-queue-job-shadow` | shadow | JobQueue | no |  | Ring or shadow of a job button of a job queue |
| `job-queue-job-hover-shadow` | shadow | JobQueue | no |  | Ring or shadow of a job button under the mouse of a job queue |
| `job-queue-job-open-shadow` | shadow | JobQueue | no |  | Ring or shadow of the job button whose card is open in a job queue |
| `job-queue-kind-size` | length | JobQueue | no |  | Size of the tinted mark of the job kind (LLM, tool, sub-agent, human) of a job queue |
| `job-queue-kind-radius` | length | JobQueue | no |  | Corner radius of the kind mark and of the bin icons of a job queue |
| `job-queue-mark-size` | length | JobQueue | no |  | Size of the small square for each queued job beyond the visible ones in a job queue |
| `job-queue-mark-radius` | length | JobQueue | no |  | Corner radius of the small squares of the queue overflow of a job queue |
| `job-queue-overflow-height` | length | JobQueue | no |  | Minimum height of the overflow well under the visible queued jobs of a job queue |
| `job-queue-slot-height` | length | JobQueue | no |  | Minimum height of a worker slot of a job queue |
| `job-queue-slot-radius` | length | JobQueue | no |  | Corner radius of a worker slot of a job queue |
| `job-queue-who-width` | other | JobQueue | no |  | Share of a worker slot taken by the model tile and name of a job queue |
| `job-queue-model-tile-size` | length | JobQueue | no |  | Size of the model tile in a worker slot of a job queue |
| `job-queue-model-tile-radius` | length | JobQueue | no |  | Corner radius of the model tile in a worker slot of a job queue |
| `job-queue-model-icon-size` | length | JobQueue | no |  | Size of the model icon on its tile in a worker slot of a job queue |
| `job-queue-model-tile-shadow` | shadow | JobQueue | no |  | Ring or shadow of the model tile in a worker slot of a job queue |
| `job-queue-rail-ring` | shadow | JobQueue | no |  | Inset ring of the rail a running job sits on in a worker slot of a job queue |
| `job-queue-bin-width` | length | JobQueue | no |  | Width of the Done and Failed column of a job queue |
| `job-queue-bins-offset` | length | JobQueue | no |  | Space above the Done and Failed bins that lines them up with the worker slots of a job queue |
| `job-queue-bin-padding` | length | JobQueue | no |  | Padding of the Done and Failed bins of a job queue |
| `job-queue-bin-radius` | length | JobQueue | no |  | Corner radius of the Done and Failed bins of a job queue |
| `job-queue-bin-icon-size` | length | JobQueue | no |  | Size of the tinted check and cross icons of the Done and Failed bins of a job queue |
| `job-queue-count-font-size` | length | JobQueue | no |  | Font size of the Done and Failed counts of a job queue |
| `job-queue-count-line-height` | length | JobQueue | no |  | Line height of the Done and Failed counts of a job queue |
| `job-queue-count-letter-spacing` | length | JobQueue | no |  | Letter spacing of the Done and Failed counts of a job queue |
| `job-queue-chart-padding` | length | JobQueue | no |  | Padding of the queue depth chart of a job queue |
| `job-queue-plot-height` | length | JobQueue | no |  | Height of the plot of the queue depth chart of a job queue |
| `job-queue-line-color` | color | JobQueue | no |  | Colour of the depth line, its area and its end dot in the chart of a job queue |
| `job-queue-line-width` | length | JobQueue | no |  | Stroke width of the depth line in the chart of a job queue |
| `job-queue-area-opacity` | number | JobQueue | no |  | Opacity of the area under the depth line at its top in the chart of a job queue, from 0 to 1 |
| `job-queue-area-fade-opacity` | number | JobQueue | no |  | Opacity of the area under the depth line at the baseline in the chart of a job queue; lower than the top fades it out |
| `job-queue-band-fill` | color | JobQueue | no |  | Fill of the rate-limited stretches behind the depth chart of a job queue |
| `job-queue-facts-bg` | color | JobQueue | no |  | Background of the fact list (Waited, Running, Worker, Priority, Attempt) in a job card of a job queue |
| `job-queue-facts-ring` | shadow | JobQueue | no |  | Inset ring of the fact list in a job card of a job queue |
| `agent-lanes-agent-gap` | length | AgentLanes | no |  | Space between the tile of an agent and its name in the column of agent lanes |
| `agent-lanes-agent-padding` | length | AgentLanes | no |  | Padding of the name of an agent in the column of agent lanes |
| `agent-lanes-avatar-size` | length | AgentLanes | no |  | Size of the tile or avatar of an agent in agent lanes |
| `agent-lanes-axis-height` | length | AgentLanes | no |  | Height kept above the lanes for the time labels and the now mark |
| `agent-lanes-block-height` | length | AgentLanes | no |  | Height of a task block in agent lanes |
| `agent-lanes-block-min-width` | length | AgentLanes | no |  | Smallest width of a task block, so a task that just started can still be clicked |
| `agent-lanes-block-padding` | length | AgentLanes | no |  | Padding of a task block in agent lanes |
| `agent-lanes-body-padding-bottom` | length | AgentLanes | no |  | Space under the last lane of agent lanes |
| `agent-lanes-body-padding-end` | length | AgentLanes | no |  | Space between the now edge of the lanes and the side of the card |
| `agent-lanes-body-bg` | color | AgentLanes | no |  | Background of the lanes under the header of agent lanes |
| `agent-lanes-curve-color` | color | AgentLanes | no |  | Color of the dashed hand-off curve between two task blocks |
| `agent-lanes-done-bg` | color | AgentLanes | no |  | Background of a done or cancelled task block |
| `agent-lanes-flag-bg` | color | AgentLanes | no |  | Background of the Needs you flag on a waiting task block |
| `agent-lanes-flag-shadow` | shadow | AgentLanes | no |  | Ring or shadow of the Needs you flag on a waiting task block |
| `agent-lanes-grid-color` | color | AgentLanes | no |  | Color of the vertical time lines behind the lanes |
| `agent-lanes-grid-style` | other | AgentLanes | no |  | Line style of the vertical time lines behind the lanes: solid or dashed |
| `agent-lanes-grid-width` | length | AgentLanes | no |  | Width of the vertical time lines behind the lanes |
| `agent-lanes-header-font-size` | length | AgentLanes | no |  | Text size of the header of agent lanes |
| `agent-lanes-header-gap` | length | AgentLanes | no |  | Space between the parts of the header of agent lanes |
| `agent-lanes-header-height` | length | AgentLanes | no |  | Smallest height of the header of agent lanes |
| `agent-lanes-header-line-height` | length | AgentLanes | no |  | Line height of the header of agent lanes |
| `agent-lanes-header-padding` | length | AgentLanes | no |  | Padding of the header of agent lanes |
| `agent-lanes-mark-color` | color | AgentLanes | no |  | Color of the mark before the heading of agent lanes |
| `agent-lanes-names-width` | length | AgentLanes | no |  | Width of the column of agent names; under 520px of container it shrinks to the tiles |
| `agent-lanes-now-bg` | color | AgentLanes | no |  | Background of the now mark at the right edge of the lanes |
| `agent-lanes-now-color` | color | AgentLanes | no |  | Text color of the now mark at the right edge of the lanes |
| `agent-lanes-radius` | length | AgentLanes | no |  | Corner radius of the card of agent lanes |
| `agent-lanes-row-height` | length | AgentLanes | no |  | Height of the lane of one agent |
| `agent-lanes-rule-color` | color | AgentLanes | no |  | Color of the line under each lane |
| `agent-lanes-running-color` | color | AgentLanes | no |  | Text color of a running task block |
| `agent-lanes-running-tint` | color | AgentLanes | no |  | Color a running task block and the running dot in the header are tinted with |
| `agent-lanes-tick-color` | color | AgentLanes | no |  | Color of the time labels above the lanes |
| `agent-lanes-tick-font-size` | length | AgentLanes | no |  | Text size of the time labels and the now mark above the lanes |
| `agent-lanes-title-color` | color | AgentLanes | no |  | Color of the heading of agent lanes |
| `source-map-tone-1` | color | ExtractionSourceMap | no |  | Colour number 1 that pairs words and fields of a source map, blue by default |
| `source-map-tone-2` | color | ExtractionSourceMap | no |  | Colour number 2 that pairs words and fields of a source map, violet by default |
| `source-map-tone-3` | color | ExtractionSourceMap | no |  | Colour number 3 that pairs words and fields of a source map, teal by default |
| `source-map-tone-4` | color | ExtractionSourceMap | no |  | Colour number 4 that pairs words and fields of a source map, orange by default |
| `source-map-tone-5` | color | ExtractionSourceMap | no |  | Colour number 5 that pairs words and fields of a source map, pink by default |
| `source-map-gutter` | length | ExtractionSourceMap | no |  | Space between the input card and the fields card where the lines run |
| `source-map-card-bg` | color | ExtractionSourceMap | no |  | Surface of the input and fields cards of a source map and the fill of line ends |
| `source-map-card-padding` | length | ExtractionSourceMap | no |  | Padding of the input and fields cards around their header and body |
| `source-map-head-height` | length | ExtractionSourceMap | no |  | Least height of the header of each source map card |
| `source-map-head-padding` | other | ExtractionSourceMap | no |  | Padding of the header with the icon, the name and the summary |
| `source-map-head-gap` | length | ExtractionSourceMap | no |  | Space between the icon tile, the name and the summary in a card header |
| `source-map-who-direction` | other | ExtractionSourceMap | no |  | Whether the name and its description sit in a row or stack in a card header |
| `source-map-who-align` | other | ExtractionSourceMap | no |  | Alignment of the name and its description in a card header |
| `source-map-who-gap` | length | ExtractionSourceMap | no |  | Space between the name and its description in a card header |
| `source-map-name-font-size` | length | ExtractionSourceMap | no |  | Text size of the source and extractor names in the card headers |
| `source-map-summary-bg` | color | ExtractionSourceMap | no |  | Fill of the summary tag that counts the fields found in the input |
| `source-map-summary-color` | color | ExtractionSourceMap | no |  | Text colour of the summary tag that counts the fields found in the input |
| `source-map-well-bg` | color | ExtractionSourceMap | no |  | Fill behind the input text and behind the list of fields |
| `source-map-well-border-top` | other | ExtractionSourceMap | no |  | Line between a card header and its body, as a border shorthand |
| `source-map-well-radius` | length | ExtractionSourceMap | no |  | Corner radius of the body that holds the text or the fields |
| `source-map-well-shadow` | shadow | ExtractionSourceMap | no |  | Inner ring of the body that holds the text or the fields |
| `source-map-text-max-height` | length | ExtractionSourceMap | no |  | Tallest the input text grows before it scrolls inside its card |
| `source-map-text-padding` | other | ExtractionSourceMap | no |  | Padding around the title, the meta line and the input text |
| `source-map-text-color` | color | ExtractionSourceMap | no |  | Colour of the input text outside the marked words |
| `source-map-text-font-size` | length | ExtractionSourceMap | no |  | Text size of the input text |
| `source-map-doc-title-font-size` | length | ExtractionSourceMap | no |  | Text size of the title above the input text |
| `source-map-doc-title-line-height` | length | ExtractionSourceMap | no |  | Line height of the title above the input text |
| `source-map-doc-meta-font-size` | length | ExtractionSourceMap | no |  | Text size of the meta line under the title of the input |
| `source-map-mark-radius` | length | ExtractionSourceMap | no |  | Corner radius of the marked words a field came from |
| `source-map-fields-padding` | length | ExtractionSourceMap | no |  | Padding around the list of extracted fields |
| `source-map-fields-gap` | length | ExtractionSourceMap | no |  | Space between the rows of extracted fields |
| `source-map-row-height` | length | ExtractionSourceMap | no |  | Height of a field row under a mouse pointer |
| `source-map-row-lit-bg` | color | ExtractionSourceMap | no |  | Fill of the field row that is pointed at or focused |
| `source-map-row-lit-shadow` | shadow | ExtractionSourceMap | no |  | Shadow of the field row that is pointed at or focused |
| `source-map-row-selected-bg` | color | ExtractionSourceMap | no |  | Fill of the pinned field row |
| `source-map-row-selected-shadow` | shadow | ExtractionSourceMap | no |  | Shadow of the pinned field row, which also shows a 2px bar in the colour of its words |
| `source-map-key-radius` | length | ExtractionSourceMap | no |  | Corner radius of the key chip of a field |
| `source-map-value-font-size` | length | ExtractionSourceMap | no |  | Text size of an extracted value |
| `source-map-chip-bg` | color | ExtractionSourceMap | no |  | Fill of the chip that says where a value came from or that it is not in the input |
| `source-map-chip-shadow` | shadow | ExtractionSourceMap | no |  | Ring of the chip that says where a value came from or that it is not in the input |
| `source-map-chip-radius` | length | ExtractionSourceMap | no |  | Corner radius of the origin chip and the Not in input chip |
| `source-map-wire-width` | number | ExtractionSourceMap | no |  | Stroke width of a line from the words to their field at rest |
| `conflict-matrix-body-bg` | color | ConflictMatrix | no |  | Background under the matrix and the ways, below the header of a conflict matrix |
| `conflict-matrix-header-height` | length | ConflictMatrix | no |  | Height of the header with the title and the status or Merge button of a conflict matrix |
| `conflict-matrix-header-padding` | length | ConflictMatrix | no |  | Padding of the header row of a conflict matrix |
| `conflict-matrix-header-gap` | length | ConflictMatrix | no |  | Gap between the radar glyph, the title and the status in the header of a conflict matrix |
| `conflict-matrix-icon-color` | color | ConflictMatrix | no |  | Colour of the radar glyph in front of the title of a conflict matrix |
| `conflict-matrix-title-font-size` | length | ConflictMatrix | no |  | Font size of the title of a conflict matrix |
| `conflict-matrix-title-line-height` | length | ConflictMatrix | no |  | Line height of the title of a conflict matrix |
| `conflict-matrix-title-color` | color | ConflictMatrix | no |  | Colour of the title of a conflict matrix |
| `conflict-matrix-status-height` | length | ConflictMatrix | no |  | Height of the status pill that stands in for Merge until it can be used of a conflict matrix |
| `conflict-matrix-status-padding` | length | ConflictMatrix | no |  | Padding of the status pill of a conflict matrix |
| `conflict-matrix-status-radius` | length | ConflictMatrix | no |  | Corner radius of the status pill of a conflict matrix |
| `conflict-matrix-status-shadow` | shadow | ConflictMatrix | no |  | Ring that draws the edge of the status pill of a conflict matrix |
| `conflict-matrix-head-height` | length | ConflictMatrix | no |  | Height of the head row with the legend and the agent columns of a conflict matrix |
| `conflict-matrix-row-height` | length | ConflictMatrix | no |  | Height of a file row of a conflict matrix |
| `conflict-matrix-file-width` | length | ConflictMatrix | no |  | Width of the file column on containers wider than 440px of a conflict matrix |
| `conflict-matrix-file-padding` | length | ConflictMatrix | no |  | Padding of the file column, the legend and the placeholder rows of a conflict matrix |
| `conflict-matrix-file-gap` | length | ConflictMatrix | no |  | Gap between the state dot and the path in a file row of a conflict matrix |
| `conflict-matrix-file-font-size` | length | ConflictMatrix | no |  | Font size of the file paths of a conflict matrix |
| `conflict-matrix-file-line-height` | length | ConflictMatrix | no |  | Line height of the file paths of a conflict matrix |
| `conflict-matrix-grid-color` | color | ConflictMatrix | no |  | Colour of the lines between rows and columns of the matrix of a conflict matrix |
| `conflict-matrix-tile-size` | length | ConflictMatrix | no |  | Size of the agent tile in the column heads, the ways and the hover card of a conflict matrix |
| `conflict-matrix-tile-radius` | length | ConflictMatrix | no |  | Corner radius of the agent tile of a conflict matrix |
| `conflict-matrix-tile-icon-size` | length | ConflictMatrix | no |  | Size of the model logo inside the agent tile of a conflict matrix |
| `conflict-matrix-mark-width` | length | ConflictMatrix | no |  | Width of the bar that marks a changed, conflicting or kept file in a cell of a conflict matrix |
| `conflict-matrix-mark-height` | length | ConflictMatrix | no |  | Height of the bar in a cell of a conflict matrix |
| `conflict-matrix-mark-radius` | length | ConflictMatrix | no |  | Corner radius of the bar in a cell and of the legend swatches of a conflict matrix |
| `conflict-matrix-mark-fill` | other | ConflictMatrix | no |  | Share of the state colour in the fill of a bar, a percentage of a conflict matrix |
| `conflict-matrix-mark-ring` | other | ConflictMatrix | no |  | Share of the state colour in the hairline ring of a bar, a percentage of a conflict matrix |
| `conflict-matrix-conflict-row-bg` | color | ConflictMatrix | no |  | Background of the open conflict whose ways are shown of a conflict matrix |
| `conflict-matrix-active-row-bg` | color | ConflictMatrix | no |  | Background of the settled conflict whose ways are shown of a conflict matrix |
| `conflict-matrix-card-padding` | length | ConflictMatrix | no |  | Padding inside the hover card of an agent, added to the dropdown padding of a conflict matrix |
| `conflict-matrix-tip-padding` | length | ConflictMatrix | no |  | Padding inside the hover card of a cell, added to the dropdown padding of a conflict matrix |
| `conflict-matrix-pick-padding` | length | ConflictMatrix | no |  | Padding around the heading and the ways of a conflict of a conflict matrix |
| `conflict-matrix-pick-title-font-size` | length | ConflictMatrix | no |  | Font size of Pick a way and Settled of a conflict matrix |
| `conflict-matrix-pick-title-line-height` | length | ConflictMatrix | no |  | Line height of Pick a way and Settled of a conflict matrix |
| `conflict-matrix-ways-padding` | length | ConflictMatrix | no |  | Padding around the grid of ways of a conflict matrix |
| `conflict-matrix-way-padding` | length | ConflictMatrix | no |  | Padding inside one way of a conflict matrix |
| `conflict-matrix-way-gap` | length | ConflictMatrix | no |  | Gap between the agent line and the sentence of a way of a conflict matrix |
| `conflict-matrix-way-radius` | length | ConflictMatrix | no |  | Corner radius of one way of a conflict matrix |
| `conflict-matrix-way-name-font-size` | length | ConflictMatrix | no |  | Font size of the agent name in a way of a conflict matrix |
| `conflict-matrix-way-name-line-height` | length | ConflictMatrix | no |  | Line height of the agent name in a way of a conflict matrix |
| `conflict-matrix-way-summary-line-height` | length | ConflictMatrix | no |  | Line height of the sentence of a way of a conflict matrix |
| `conflict-matrix-calm-height` | length | ConflictMatrix | no |  | Least height of the line shown while there is nothing to settle, so the card keeps its size of a conflict matrix |
| `conflict-matrix-calm-font-size` | length | ConflictMatrix | no |  | Font size of the line shown while there is nothing to settle of a conflict matrix |
| `conflict-matrix-calm-line-height` | length | ConflictMatrix | no |  | Line height of the line shown while there is nothing to settle of a conflict matrix |
| `conflict-matrix-row-stripe-bg` | color | ConflictMatrix | no |  | Background of every other file row, the zebra of a conflict matrix |
| `conflict-matrix-tile-shadow` | shadow | ConflictMatrix | no |  | Ring and shadow of the agent tiles in the column heads and the ways of a conflict matrix |
| `conflict-matrix-mark-ring-width` | length | ConflictMatrix | no |  | Width of the ring around a bar of a conflict matrix |
| `conflict-matrix-dropped-fill` | other | ConflictMatrix | no |  | Share of the text colour in the fill of the short bar of an edit that was not kept, a percentage of a conflict matrix |
| `conflict-matrix-dropped-ring` | other | ConflictMatrix | no |  | Share of the text colour in the ring of the short bar of an edit that was not kept, a percentage of a conflict matrix |
| `conflict-matrix-dropped-tile-opacity` | number | ConflictMatrix | no |  | Opacity of the agent tile in a way that was not kept of a conflict matrix |
| `conflict-matrix-way-bg` | color | ConflictMatrix | no |  | Background of a way that is not kept of a conflict matrix |
| `conflict-matrix-way-shadow` | shadow | ConflictMatrix | no |  | Ring and shadow of a way that is not kept of a conflict matrix |
| `conflict-matrix-way-hover-shadow` | shadow | ConflictMatrix | no |  | Ring and shadow of a way under the pointer of a conflict matrix |
| `conflict-matrix-way-checked-border` | color | ConflictMatrix | no |  | Border colour of the kept way of a conflict matrix |
| `conflict-matrix-way-checked-bg` | color | ConflictMatrix | no |  | Background of the kept way of a conflict matrix |
| `conflict-matrix-way-checked-shadow` | shadow | ConflictMatrix | no |  | Ring and shadow of the kept way of a conflict matrix |
| `conflict-matrix-kept-summary-color` | color | ConflictMatrix | no |  | Colour of the sentence of the kept way of a conflict matrix |
| `conflict-matrix-narrow-agent-width` | length | ConflictMatrix | no |  | Width of an agent column when the matrix is 440px wide or less of a conflict matrix |
| `conflict-matrix-narrow-mark-width` | length | ConflictMatrix | no |  | Width of a bar when the matrix is 440px wide or less of a conflict matrix |
| `issue-stack-card-padding` | length | IssueStack | no |  | Padding of an issue card |
| `issue-stack-card-radius` | length | IssueStack | no |  | Corner radius of an issue card, of its loading placeholder and of the focus ring of the stack; the strips of the cycle keep the tool radius |
| `issue-stack-depth` | number | IssueStack | no |  | How many cards peek out behind the front one in the stack, up to 3 |
| `issue-stack-diff-added-color` | color | IssueStack | no |  | Color of the added lines count in the foot of an issue card; the diff added color by default, the muted text color in Modern |
| `issue-stack-diff-removed-color` | color | IssueStack | no |  | Color of the removed lines count in the foot of an issue card; the diff removed color by default, the muted text color in Modern |
| `issue-stack-foot-gap` | length | IssueStack | no |  | Space between the text of an issue card and its line of priority, users and agent |
| `issue-stack-front-shadow` | shadow | IssueStack | no |  | Shadow of the issue card in front; the cards behind keep the card shadow |
| `issue-stack-gap` | length | IssueStack | no |  | Space between the stack and the Previous and Next buttons under it |
| `issue-stack-head-gap` | length | IssueStack | no |  | Space between the head of an issue card (tile, ref, time) and its title |
| `issue-stack-max-width` | length | IssueStack | no |  | Largest width of an issue stack |
| `issue-stack-meta-gap` | length | IssueStack | no |  | Space between the marks in the bottom line of an issue card |
| `issue-stack-move-duration` | duration | IssueStack | no |  | How long the cards of an issue stack take to move to their new place |
| `issue-stack-peek` | length | IssueStack | no |  | How far each card behind peeks out above the one in front of it |
| `issue-stack-peek-1-opacity` | number | IssueStack | no |  | Opacity of the first card behind the front one |
| `issue-stack-peek-2-opacity` | number | IssueStack | no |  | Opacity of the second card behind the front one |
| `issue-stack-peek-3-opacity` | number | IssueStack | no |  | Opacity of the third card behind the front one, 0 hides it |
| `issue-stack-peek-scale` | number | IssueStack | no |  | How much smaller each card behind gets, as a share of the front card |
| `issue-stack-skeleton-height` | length | IssueStack | no |  | Height of the loading placeholder and of the empty state of an issue stack |
| `issue-stack-strip-gap` | length | IssueStack | no |  | Space between a strip and the open card in the cycle |
| `issue-stack-strip-height` | length | IssueStack | no |  | Height of the strip of the next or the previous issue in the cycle |
| `issue-stack-strip-inset` | length | IssueStack | no |  | How much narrower a strip is than the open card on each side in the cycle |
| `issue-stack-strip-padding` | length | IssueStack | no |  | Padding of the strip of the next or the previous issue in the cycle |
| `issue-stack-strip-tile-size` | length | IssueStack | no |  | Size of the tile of the kind of work on a strip in the cycle |
| `issue-stack-text-font-size` | length | IssueStack | no |  | Font size of the text under the title of an issue card |
| `issue-stack-text-line-height` | length | IssueStack | no |  | Line height of the text under the title of an issue card; the card keeps two lines of it |
| `issue-stack-tile-icon-size` | length | IssueStack | no |  | Size of the glyph of the kind of work on its tile |
| `issue-stack-tile-radius` | length | IssueStack | no |  | Corner radius of the tile of the kind of work |
| `issue-stack-tile-size` | length | IssueStack | no |  | Size of the tile of the kind of work in the head of an issue card |
| `draft-review-max-width` | length | DraftReviewCard | no |  | Widest a draft card grows; none fills its container |
| `draft-review-header-padding` | other | DraftReviewCard | no |  | Padding of the header with the title, tag, value and subtitle |
| `draft-review-title-font-size` | length | DraftReviewCard | no |  | Text size of the title and the value in the header |
| `draft-review-title-line-height` | length | DraftReviewCard | no |  | Line height of the title and the value in the header |
| `draft-review-body-bg` | color | DraftReviewCard | no |  | Fill behind the recipient row, the text and the receipt |
| `draft-review-meta-padding` | other | DraftReviewCard | no |  | Padding of the row with the recipient and the attachment |
| `draft-review-meta-gap` | length | DraftReviewCard | no |  | Gap between the recipient and the attachment in their row |
| `draft-review-recipient-padding` | other | DraftReviewCard | no |  | Padding of the recipient button |
| `draft-review-recipient-gap` | length | DraftReviewCard | no |  | Gap between the name, the address and the chevron in the recipient button |
| `draft-review-file-gap` | length | DraftReviewCard | no |  | Gap between the clip, the file name and the remove button |
| `draft-review-icon-size` | length | DraftReviewCard | no |  | Size of the chevron, the clip and the plus in the recipient row |
| `draft-review-recipient-shadow` | shadow | DraftReviewCard | no |  | Ring of the recipient button |
| `draft-review-menu-width` | length | DraftReviewCard | no |  | Width of the list of recipients |
| `draft-review-check-color` | color | DraftReviewCard | no |  | Check next to the picked recipient in the list |
| `draft-review-avatar-size` | length | DraftReviewCard | no |  | Size of the photo or initials in the list of recipients |
| `draft-review-avatar-radius` | length | DraftReviewCard | no |  | Corner radius of the photo or initials in the list of recipients |
| `draft-review-avatar-bg` | color | DraftReviewCard | no |  | Fill behind the initials in the list of recipients |
| `draft-review-avatar-color` | color | DraftReviewCard | no |  | Colour of the initials; keep it at 4.5:1 on the avatar fill |
| `draft-review-body-padding` | other | DraftReviewCard | no |  | Padding around the text of the draft |
| `draft-review-link-color` | color | DraftReviewCard | no |  | Colour of the link after the text; keep it at 4.5:1 on the card |
| `draft-review-link-decoration` | other | DraftReviewCard | no |  | Underline of the link after the text at rest, for example underline or none |
| `draft-review-editor-bg` | color | DraftReviewCard | no |  | Fill of the field the text turns into while it is edited |
| `draft-review-editor-shadow` | shadow | DraftReviewCard | no |  | Ring of the edit field |
| `draft-review-editor-shadow-focus` | shadow | DraftReviewCard | no |  | Ring of the edit field while it has focus |
| `draft-review-tune-padding` | other | DraftReviewCard | no |  | Padding of the row with the tones, the edit button and the shortcut hint |
| `draft-review-receipt-padding` | other | DraftReviewCard | no |  | Padding of the one-line receipt after Send or Discard |
| `draft-review-footer-height` | length | DraftReviewCard | no |  | Least height of the footer, so it keeps its size when the buttons leave after Send or Discard |
| `draft-review-footer-padding` | other | DraftReviewCard | no |  | Padding of the footer with the author, the status and the buttons |
| `tips-panel-max-width` | length | TipsPanel | no |  | Widest the card of a tips panel grows |
| `tips-panel-head-padding` | length | TipsPanel | no |  | Padding of the head row with the title and the done counter of a tips panel |
| `tips-panel-title-font-size` | length | TipsPanel | no |  | Font size of the title of a tips panel |
| `tips-panel-title-line-height` | length | TipsPanel | no |  | Line height of the title of a tips panel |
| `tips-panel-grid-padding` | length | TipsPanel | no |  | Padding around the grid of tips and around the empty and error states of a tips panel |
| `tips-panel-tip-padding` | length | TipsPanel | no |  | Padding inside one tip of a tips panel |
| `tips-panel-tip-radius` | length | TipsPanel | no |  | Corner radius of one tip and of its loading placeholder in a tips panel |
| `tips-panel-tip-shadow` | shadow | TipsPanel | no |  | Inset ring that draws the edge of one tip of a tips panel |
| `tips-panel-done-bg` | color | TipsPanel | no |  | Background of a tip of a tips panel once its action is taken |
| `tips-panel-text-margin` | length | TipsPanel | no |  | Margin around the description of a tip, the space to the title above and the action below |
| `tips-panel-text-font-size` | length | TipsPanel | no |  | Font size of the description of a tip of a tips panel |
| `tips-panel-text-line-height` | length | TipsPanel | no |  | Line height of the description of a tip of a tips panel |
| `tips-panel-foot-padding` | length | TipsPanel | no |  | Padding of the foot row with the Close button of a tips panel |
| `tips-panel-action-bg` | color | TipsPanel | no |  | Fill of the quiet action button of a tip, the one that is not primary |
| `tips-panel-action-hover` | color | TipsPanel | no |  | Fill of the quiet action button of a tip under the pointer |
| `recommendation-card-max-width` | length | RecommendationCard | no |  | Widest a recommendation card grows; none fills its container |
| `recommendation-card-header-height` | length | RecommendationCard | no |  | Height of the header button with the icon, title and chevron |
| `recommendation-card-header-padding` | other | RecommendationCard | no |  | Padding of the header button |
| `recommendation-card-icon-color` | color | RecommendationCard | no |  | Colour of the icon before the title |
| `recommendation-card-icon-fill` | color | RecommendationCard | no |  | Fill of the default sparkle: none draws it outlined, currentColor solid; icons passed through `icon` keep their own |
| `recommendation-card-head-rule-display` | other | RecommendationCard | no |  | Display of the line under the header: block draws it, none drops it |
| `recommendation-card-body-bg` | color | RecommendationCard | no |  | Fill behind the reason between the header and the footer |
| `recommendation-card-body-padding` | other | RecommendationCard | no |  | Padding around the reason |
| `recommendation-card-footer-padding` | other | RecommendationCard | no |  | Padding of the footer with the signal and the actions |
| `recommendation-card-signal-color` | color | RecommendationCard | no |  | Filled bars of the signal in the footer; the Modern look uses the track, so the word carries the level |
| `recommendation-card-signal-track` | color | RecommendationCard | no |  | Empty bars of the signal |
| `recommendation-card-accepted-bg` | color | RecommendationCard | no |  | Fill of the accepted status in the footer; keep the success text at 4.5:1 on it |
| `recommendation-card-accepted-padding` | other | RecommendationCard | no |  | Padding of the accepted status in the footer |
| `recommendation-card-menu-width` | length | RecommendationCard | no |  | Width of the list of alternatives |
| `recommendation-card-option-selected-bg` | color | RecommendationCard | no |  | Fill of the picked option in the list of alternatives |
| `recommendation-card-option-selected-shadow` | shadow | RecommendationCard | no |  | Ring of the picked option in the list of alternatives |
| `recommendation-card-check-display` | other | RecommendationCard | no |  | Display of the check before the picked option: inline-flex shows it, none leaves the fill and ring alone |
| `recommendation-card-tag-bg` | color | RecommendationCard | no |  | Fill of the Recommended tag in the list of alternatives |
| `recommendation-card-tag-color` | color | RecommendationCard | no |  | Text of the Recommended tag; keep it at 4.5:1 on the tag fill |
| `recommendation-card-pill-height` | length | RecommendationCard | no |  | Height of the Alternative tag next to the title |
| `recommendation-card-pill-font-size` | length | RecommendationCard | no |  | Text size of the Alternative tag next to the title |
| `recommendation-card-pill-bg` | color | RecommendationCard | no |  | Fill of the Alternative tag next to the title |
| `recommendation-card-pill-color` | color | RecommendationCard | no |  | Text of the Alternative tag; keep it at 4.5:1 on the tag fill in both schemes |
| `recommendation-card-option-height` | length | RecommendationCard | no |  | Height of an option in the list of alternatives; touch screens keep 40px |
| `recommendation-card-option-padding` | other | RecommendationCard | no |  | Padding of an option in the list of alternatives |
| `recommendation-card-option-font-size` | length | RecommendationCard | no |  | Text size of an option in the list of alternatives |
| `recommendation-card-option-line-height` | length | RecommendationCard | no |  | Line height of an option in the list of alternatives |
| `recommendation-card-option-signal-color` | color | RecommendationCard | no |  | Filled signal bars of an option in the list of alternatives |
| `recommendation-card-option-signal-strong` | color | RecommendationCard | no |  | Filled signal bars of an option with a strong signal (3) |
| `recommendation-card-option-signal-weak` | color | RecommendationCard | no |  | Filled signal bars of an option with a weak or medium signal (1, 2) |
| `rerank-list-bar-edge` | color | RerankList | no |  | Hairline edge of a similarity bar before the reranker scored the chunk, and of a left-out chunk |
| `rerank-list-bar-edge-scored` | color | RerankList | no |  | Hairline edge of a relevance bar of a scored chunk that is not left out |
| `rerank-list-bar-fill` | color | RerankList | no |  | Fill of a similarity bar before the reranker scored the chunk, and of a left-out chunk |
| `rerank-list-bar-fill-scored` | color | RerankList | no |  | Fill of a relevance bar of a scored chunk that is not left out |
| `rerank-list-bar-height` | length | RerankList | no |  | Height of the score bar of a chunk |
| `rerank-list-bar-radius` | length | RerankList | no |  | Corner radius of the score bar of a chunk |
| `rerank-list-bar-track` | color | RerankList | no |  | Track behind the score bar of a chunk |
| `rerank-list-bar-width` | length | RerankList | no |  | Width of the score bar column |
| `rerank-list-cols-padding` | length | RerankList | no |  | Padding around the line with the chunk count and the score column header |
| `rerank-list-cut-height` | length | RerankList | no |  | Height of the line that cuts off what goes into the prompt |
| `rerank-list-cut-label-padding` | length | RerankList | no |  | Space between the label of the cut line and its two lines |
| `rerank-list-cut-mark-size` | length | RerankList | no |  | Size of the small squares at both ends of the cut label; 0 hides them |
| `rerank-list-cut-mark-width` | length | RerankList | no |  | Border width of the small squares at both ends of the cut label |
| `rerank-list-favicon-size` | length | RerankList | no |  | Size of the source logo inside its tile |
| `rerank-list-gap` | length | RerankList | no |  | Space between the head, the question and the list |
| `rerank-list-head-gap` | length | RerankList | no |  | Space between the reranker mark, its name and the tag |
| `rerank-list-head-padding` | length | RerankList | no |  | Padding around the head with the reranker |
| `rerank-list-dropped-opacity` | number | RerankList | no |  | Opacity of the logo, bar and move arrow of a chunk the reranker left out; its text keeps full contrast |
| `rerank-list-favicon-bg` | color | RerankList | no |  | Background behind the letter that stands for a source without a logo |
| `rerank-list-kept-bg` | color | RerankList | no |  | Background of a chunk that goes into the prompt |
| `rerank-list-kept-shadow` | shadow | RerankList | no |  | Shadow of a chunk that goes into the prompt, also kept under the ring of a selected chunk |
| `rerank-list-logo-size` | length | RerankList | no |  | Size of the tile with the source logo of a chunk |
| `rerank-list-model-color` | color | RerankList | no |  | Color of the reranker mark in the head |
| `rerank-list-model-radius` | length | RerankList | no |  | Corner radius of the tile with the reranker mark |
| `rerank-list-model-size` | length | RerankList | no |  | Size of the tile with the reranker mark |
| `rerank-list-move-width` | length | RerankList | no |  | Width of the column that says how many places a chunk moved |
| `rerank-list-name-line-height` | length | RerankList | no |  | Line height of the reranker name in the head |
| `rerank-list-padding` | length | RerankList | no |  | Padding inside the card of the rerank list |
| `rerank-list-panel-bg` | color | RerankList | no |  | Background of the panel that holds the chunks |
| `rerank-list-panel-padding` | length | RerankList | no |  | Padding inside the panel that holds the chunks |
| `rerank-list-panel-radius` | length | RerankList | no |  | Corner radius of the panel that holds the chunks |
| `rerank-list-panel-shadow` | shadow | RerankList | no |  | Edge of the panel that holds the chunks |
| `rerank-list-query-bg` | color | RerankList | no |  | Background of the question line |
| `rerank-list-query-height` | length | RerankList | no |  | Minimum height of the question line |
| `rerank-list-query-padding-x` | length | RerankList | no |  | Side padding of the question line |
| `rerank-list-query-radius` | length | RerankList | no |  | Corner radius of the question line |
| `rerank-list-query-shadow` | shadow | RerankList | no |  | Edge of the question line |
| `rerank-list-rank-width` | length | RerankList | no |  | Width of the rank column |
| `rerank-list-row-gap-x` | length | RerankList | no |  | Space between the columns of a chunk row |
| `rerank-list-row-height` | length | RerankList | no |  | Height of a chunk row; every row keeps it |
| `rerank-list-row-padding-x` | length | RerankList | no |  | Side padding of a chunk row |
| `rerank-list-score-width` | length | RerankList | no |  | Width of the score column |
| `rerank-list-small-size` | length | RerankList | no |  | Font size of the rank, the move, the score, the column headers and the cut label |
| `rerank-list-snippet-size` | length | RerankList | no |  | Font size of the one-line snippet under a chunk title |
| `fan-out-grid-cell-gap` | length | FanOutGrid | no |  | Space between the cells of a fan-out grid |
| `fan-out-grid-cell-gap-narrow` | length | FanOutGrid | no |  | Space between the cells of a fan-out grid narrower than 520px |
| `fan-out-grid-cell-radius` | length | FanOutGrid | no |  | Corner radius of a cell of a fan-out grid; the legend swatches follow it |
| `fan-out-grid-cell-size` | length | FanOutGrid | no |  | Width and height of a cell of a fan-out grid |
| `fan-out-grid-cell-size-narrow` | length | FanOutGrid | no |  | Width and height of a cell of a fan-out grid narrower than 520px |
| `fan-out-grid-details-padding` | length | FanOutGrid | no |  | Padding inside the details window of a cell, added to the padding of the dropdown |
| `fan-out-grid-dim-opacity` | number | FanOutGrid | no |  | Opacity of the cells the legend filter leaves out |
| `fan-out-grid-foot-pull` | length | FanOutGrid | no |  | How far the legend keys and Retry failed reach into the space above and below them, so the legend row is shorter than its keys; 0 on touch screens |
| `fan-out-grid-header-gap` | length | FanOutGrid | no |  | Space between the header of a fan-out grid and its panel |
| `fan-out-grid-mark-color` | color | FanOutGrid | no |  | Color of the mark before the title of a fan-out grid |
| `fan-out-grid-panel-gap` | length | FanOutGrid | no |  | Space between the cells and the legend of a fan-out grid |
| `fan-out-grid-panel-padding` | length | FanOutGrid | no |  | Padding of the panel that holds the cells and the legend |
| `fan-out-grid-panel-padding-narrow` | length | FanOutGrid | no |  | Padding of the panel of a fan-out grid narrower than 520px |
| `fan-out-grid-summary-gap` | length | FanOutGrid | no |  | Space between the progress, the cost and the time in the header of a fan-out grid |
| `fan-out-grid-shine` | color | FanOutGrid | no |  | Color of the light that sweeps across a running cell, weaker in dark so the stripes do not glare |
| `fan-out-grid-queued-bg` | color | FanOutGrid | no |  | Fill of a queued cell and its legend swatch in a fan-out grid |
| `fan-out-grid-queued-edge` | color | FanOutGrid | no |  | Hairline edge of a queued cell and its legend swatch in a fan-out grid |
| `fan-out-grid-running-bg` | color | FanOutGrid | no |  | Fill of a running cell and its legend swatch in a fan-out grid |
| `fan-out-grid-running-edge` | color | FanOutGrid | no |  | Hairline edge of a running cell and its legend swatch in a fan-out grid |
| `fan-out-grid-retrying-bg` | color | FanOutGrid | no |  | Fill of a retrying cell and its legend swatch in a fan-out grid |
| `fan-out-grid-retrying-edge` | color | FanOutGrid | no |  | Hairline edge of a retrying cell and its legend swatch in a fan-out grid |
| `fan-out-grid-completed-bg` | color | FanOutGrid | no |  | Fill of a completed cell and its legend swatch in a fan-out grid |
| `fan-out-grid-completed-edge` | color | FanOutGrid | no |  | Hairline edge of a completed cell and its legend swatch in a fan-out grid |
| `fan-out-grid-failed-bg` | color | FanOutGrid | no |  | Fill of a failed cell and its legend swatch in a fan-out grid |
| `fan-out-grid-failed-edge` | color | FanOutGrid | no |  | Hairline edge of a failed cell and its legend swatch in a fan-out grid |
| `fan-out-grid-cancelled-bg` | color | FanOutGrid | no |  | Fill of a cancelled cell and its legend swatch in a fan-out grid |
| `fan-out-grid-cancelled-edge` | color | FanOutGrid | no |  | Hairline edge of a cancelled cell and its legend swatch in a fan-out grid |
| `agent-loop-radius` | length | AgentLoop | no |  | Corner radius of the card an agent loop draws around itself |
| `agent-loop-padding` | other | AgentLoop | no |  | Padding inside the card of an agent loop |
| `agent-loop-gap` | length | AgentLoop | no |  | Space between the header, the row of steps and the slot under it |
| `agent-loop-numbers-gap` | length | AgentLoop | no |  | Space between the iteration, the time and the tokens in the header |
| `agent-loop-tile-size` | length | AgentLoop | no |  | Size of the tiles that hold the logos of models, tools and the subtitle |
| `agent-loop-tile-radius` | length | AgentLoop | no |  | Corner radius of the logo tiles |
| `agent-loop-step-bg` | color | AgentLoop | no |  | Fill of a step card |
| `agent-loop-step-height` | length | AgentLoop | no |  | Fixed height of a step card; the arcs of the stacked layout are placed from it, so keep it in step with the content |
| `agent-loop-step-padding` | other | AgentLoop | no |  | Padding inside a step card |
| `agent-loop-step-gap` | length | AgentLoop | no |  | Space between two step cards, where the arrow between them sits |
| `agent-loop-step-radius` | length | AgentLoop | no |  | Corner radius of a step card |
| `agent-loop-name-line-height` | length | AgentLoop | no |  | Line height of the first line of a step card: the label, the model tile and the status |
| `agent-loop-summary-line-height` | length | AgentLoop | no |  | Line height of the one-line summary of a step |
| `agent-loop-meta-font-size` | length | AgentLoop | no |  | Font size of the tokens line of a step card |
| `agent-loop-queued-bg` | color | AgentLoop | no |  | Fill of a step card that has not started yet |
| `agent-loop-queued-shadow` | shadow | AgentLoop | no |  | Shadow of a step card that has not started yet |
| `agent-loop-running-bg` | other | AgentLoop | no |  | Background of the running step card, a colour or a gradient; a faint wash of the accent by default |
| `agent-loop-done-fill` | color | AgentLoop | no |  | Disc behind the check of a finished step; transparent by default |
| `agent-loop-done-color` | color | AgentLoop | no |  | Check of a finished step; keep it apart from the accent, which marks the running step |
| `agent-loop-running-shadow` | shadow | AgentLoop | no |  | Raised shadow of the running step card |
| `agent-loop-hover-bg` | color | AgentLoop | no |  | Fill of a step card under the mouse |
| `agent-loop-hover-shadow` | shadow | AgentLoop | no |  | Shadow of a step card or a loop count under the mouse or with its card open |
| `agent-loop-arc-width` | length | AgentLoop | no |  | Stroke width of the arcs drawn for every way the run went back |
| `agent-loop-arc-color` | color | AgentLoop | no |  | Colour of a way back the run never took and of the arrows between steps; keep it opaque, the arcs cross |
| `agent-loop-never-color` | color | AgentLoop | no |  | Colour of the arc of a way back the run never took; keep it opaque |
| `agent-loop-never-style` | other | AgentLoop | no |  | Border style of the arc of a way back the run never took: dashed in Default, solid in Modern |
| `agent-loop-tool-gap` | length | AgentLoop | no |  | Space between the tool tiles of a step; a negative value overlaps them, for tiles with a ring of their own |
| `agent-loop-lane-gap` | length | AgentLoop | no |  | Vertical space between two nested arcs under the row of steps |
| `agent-loop-count-height` | length | AgentLoop | no |  | Height of the count chip on an arc |
| `agent-loop-count-radius` | length | AgentLoop | no |  | Corner radius of the count chip on an arc |
| `agent-loop-count-border` | other | AgentLoop | no |  | Border of the count chip on an arc |
| `agent-loop-count-shadow` | shadow | AgentLoop | no |  | Shadow of the count chip on an arc |
| `agent-loop-count-font-size` | length | AgentLoop | no |  | Font size of the trigger and the count on an arc |
| `agent-loop-card-width` | length | AgentLoop | no |  | Width of the card that opens from a step or a loop count |
| `agent-loop-card-padding` | other | AgentLoop | no |  | Padding inside the card that opens from a step or a loop count, on top of the popover padding |
| `agent-loop-artifacts-divider-space` | length | AgentLoop | no |  | Space between the divider and the Artifacts heading under the loop |
| `agent-loop-artifact-min-width` | length | AgentLoop | no |  | Narrowest an artifact tile gets before the grid drops a column |
| `agent-loop-artifact-gap` | length | AgentLoop | no |  | Space between the artifact tiles under the loop |
| `agent-loop-artifact-padding` | other | AgentLoop | no |  | Padding inside an artifact tile around its preview and caption |
| `agent-loop-artifact-ratio` | other | AgentLoop | no |  | Aspect ratio of the preview surface of an artifact tile |
| `agent-loop-artifact-bg` | color | AgentLoop | no |  | Background of the preview surface of an artifact tile without a thumbnail |
| `handoff-trail-agent-radius` | length | HandoffTrail | no |  | Corner radius of an agent card in a handoff trail |
| `handoff-trail-agent-padding` | other | HandoffTrail | no |  | Padding inside an agent card of a handoff trail |
| `handoff-trail-agent-gap` | length | HandoffTrail | no |  | Space between the header, the description and the current task of an agent card |
| `handoff-trail-face-size` | length | HandoffTrail | no |  | Size of the tile that holds the logo or initial of an agent |
| `handoff-trail-face-radius` | length | HandoffTrail | no |  | Corner radius of the tile that holds the logo or initial of an agent |
| `handoff-trail-column-face-radius` | length | HandoffTrail | no |  | Corner radius of the small agent tiles in the header of a handoff column |
| `handoff-trail-meta-font-size` | length | HandoffTrail | no |  | Font size of the model and the cost in the header of an agent card |
| `handoff-trail-meta-line-height` | length | HandoffTrail | no |  | Line height of the model and the cost in the header of an agent card |
| `handoff-trail-description-font-size` | length | HandoffTrail | no |  | Font size of the two-line description of an agent |
| `handoff-trail-description-line-height` | length | HandoffTrail | no |  | Line height of the two-line description of an agent |
| `handoff-trail-now-bg` | color | HandoffTrail | no |  | Fill of the box that shows the task an agent holds or the next one in its queue |
| `handoff-trail-link-height` | length | HandoffTrail | no |  | Height of the row of lines between the agent cards and the handoff columns |
| `handoff-trail-link-color` | color | HandoffTrail | no |  | Color of the lines and port dots that join an agent to its handoff columns; keep it opaque, the lines of one agent overlap |
| `handoff-trail-column-bg` | color | HandoffTrail | no |  | Fill of the tray that holds the handoffs between two agents, none by default |
| `handoff-trail-column-padding` | length | HandoffTrail | no |  | Padding inside the tray of handoffs between two agents |
| `handoff-trail-column-radius` | length | HandoffTrail | no |  | Corner radius of the tray of handoffs between two agents |
| `handoff-trail-card-padding` | other | HandoffTrail | no |  | Padding of the clickable part of a handoff card |
| `handoff-trail-card-gap` | length | HandoffTrail | no |  | Space between the handoff cards of one column |
| `handoff-trail-title-line-height` | length | HandoffTrail | no |  | Line height of the task title of a handoff card |
| `handoff-trail-item-bg` | color | HandoffTrail | no |  | Fill of a context item that went along with a handoff |
| `handoff-trail-lost-bg` | color | HandoffTrail | no |  | Fill of a context item that a handoff dropped |
| `handoff-trail-lost-edge` | shadow | HandoffTrail | no |  | Inset edge drawn around a context item that a handoff dropped |
| `handoff-trail-line-width` | length | HandoffTrail | no |  | Width of the lines and port rings that link an agent card to its handoff column |
| `handoff-trail-foot-font-size` | length | HandoffTrail | no |  | Font size of the status word in the footer of a handoff card, the same as its dropped count |
| `handoff-trail-lost-color` | color | HandoffTrail | no |  | Text color of an item that was dropped in a handoff |
| `agent-fleet-branch-indent` | length | AgentFleet | no |  | Indent of the tree that opens under its card in a narrow fleet |
| `agent-fleet-card-gap` | length | AgentFleet | no |  | Space between the lead agent cards of a fleet |
| `agent-fleet-card-height` | length | AgentFleet | no |  | Height of a lead agent card, auto in Default so its lines set it |
| `agent-fleet-card-hover-bg` | color | AgentFleet | no |  | Background of a lead agent card under the pointer |
| `agent-fleet-card-hover-shadow` | shadow | AgentFleet | no |  | Shadow of a lead agent card under the pointer |
| `agent-fleet-card-open-border` | color | AgentFleet | no |  | Border color of the lead agent card whose tree is open |
| `agent-fleet-card-padding` | length | AgentFleet | no |  | Padding of a lead agent card |
| `agent-fleet-card-row-gap` | length | AgentFleet | no |  | Space between the lines of a lead agent card |
| `agent-fleet-column-gap` | length | AgentFleet | no |  | Space between the column of lead agent cards and the open tree |
| `agent-fleet-column-width` | length | AgentFleet | no |  | Width of the column of lead agent cards when the tree opens beside it |
| `agent-fleet-dim-name-color` | color | AgentFleet | no |  | Name and cost color of lead agents that are not open while one is; keep it a text color that reads at 4.5:1 such as `var(--ae-fg-muted)` |
| `agent-fleet-dim-opacity` | number | AgentFleet | no |  | Opacity of the tile, status sign and ring of lead agents that are not open while one is; the text keeps its color, so it stays at 4.5:1. `1` in Default, `0.6` in Modern |
| `agent-fleet-inactive-opacity` | number | AgentFleet | no |  | Opacity of the tile, status sign and ring of a queued or cancelled lead agent; `agent-fleet-dim-opacity` when unset. It replaces the dim of a card that is not open, it does not multiply with it |
| `agent-fleet-foot-font-size` | length | AgentFleet | no |  | Font size of the phrase, cost and time at the bottom of a lead agent card |
| `agent-fleet-header-gap` | length | AgentFleet | no |  | Space between the header and the cards of an agent fleet |
| `agent-fleet-link-display` | other | AgentFleet | no |  | Display of the connector from the open card to its sub-agents, none hides it |
| `agent-fleet-mark-color` | color | AgentFleet | no |  | Color of the mark before the heading of an agent fleet |
| `agent-fleet-model-font-size` | length | AgentFleet | no |  | Font size of the model under the name of a lead agent |
| `agent-fleet-model-line-height` | length | AgentFleet | no |  | Line height of the model under the name of a lead agent |
| `agent-fleet-name-line-height` | length | AgentFleet | no |  | Line height of the name of a lead agent |
| `agent-fleet-phrase-color` | color | AgentFleet | no |  | Text color the Needs you and failed phrases of an agent fleet start from before the status tint |
| `agent-fleet-phrase-font-weight` | number | AgentFleet | no |  | Font weight of the sub-agent phrase at the bottom of a lead agent card |
| `agent-fleet-phrase-tint` | other | AgentFleet | no |  | Share of the status color in the Needs you and failed phrases of an agent fleet, a percentage; 0% keeps them gray |
| `agent-fleet-pill-display` | other | AgentFleet | no |  | Display of the TaskStatusPill in the header of an agent fleet, none in Modern where a plain running count stands instead |
| `agent-fleet-ring-track` | color | AgentFleet | no |  | Track color of the small ring that shows how many sub-agents are through |
| `agent-fleet-running-display` | other | AgentFleet | no |  | Display of the plain running count in the header of an agent fleet, none in Default where the TaskStatusPill says it |
| `agent-fleet-title-color` | color | AgentFleet | no |  | Text color of the heading of an agent fleet |
| `agent-fleet-title-font-size` | length | AgentFleet | no |  | Font size of the heading of an agent fleet |
| `agent-fleet-title-line-height` | length | AgentFleet | no |  | Line height of the heading of an agent fleet |
| `agent-fleet-tree-width` | length | AgentFleet | no |  | Largest width of the open tree beside the column of an agent fleet |
| `tool-activity-chart-axis-font-size` | length | ToolActivityChart | no |  | Font size of the day labels under the dot field |
| `tool-activity-chart-plot-gap` | length | ToolActivityChart | no |  | Space between the dot field and the day labels |
| `tool-activity-chart-plot-narrow-padding` | length | ToolActivityChart | no |  | Padding of the dot field column in a container up to 400px wide |
| `tool-activity-chart-plot-padding` | length | ToolActivityChart | no |  | Padding of the column that holds the dot field and the day labels |
| `tool-activity-chart-plot-radius` | length | ToolActivityChart | no |  | Corner radius of the dot field column, which its focus ring follows |
| `tool-activity-chart-color-1` | color | ToolActivityChart | no |  | Color of the first tool's dots and of every eighth tool after it: the ninth, the seventeenth |
| `tool-activity-chart-color-2` | color | ToolActivityChart | no |  | Color of the second tool's dots |
| `tool-activity-chart-color-3` | color | ToolActivityChart | no |  | Color of the third tool's dots |
| `tool-activity-chart-color-4` | color | ToolActivityChart | no |  | Color of the fourth tool's dots |
| `tool-activity-chart-color-5` | color | ToolActivityChart | no |  | Color of the fifth tool's dots |
| `tool-activity-chart-color-6` | color | ToolActivityChart | no |  | Color of the sixth tool's dots |
| `tool-activity-chart-color-7` | color | ToolActivityChart | no |  | Color of the seventh tool's dots |
| `tool-activity-chart-color-8` | color | ToolActivityChart | no |  | Color of the eighth tool's dots |
| `tool-activity-chart-dot-narrow-size` | length | ToolActivityChart | no |  | Largest size of a dot in a container up to 400px wide |
| `tool-activity-chart-dot-size` | length | ToolActivityChart | no |  | Largest size of a dot; dots shrink to fit many days or tools |
| `tool-activity-chart-fade` | length | ToolActivityChart | no |  | Width of the fade that hides the oldest days at the left edge of the field; 0 shows them in full |
| `tool-activity-chart-field-height` | length | ToolActivityChart | no |  | Height of the dot field with five or more tools |
| `tool-activity-chart-focus-offset` | length | ToolActivityChart | no |  | Offset of the focus ring around the dot field; negative draws it inside |
| `tool-activity-chart-frame-bg` | color | ToolActivityChart | no |  | Background of the frame that holds the header and the panel; transparent by default |
| `tool-activity-chart-frame-padding` | length | ToolActivityChart | no |  | Space between the frame and the panel |
| `tool-activity-chart-frame-radius` | length | ToolActivityChart | no |  | Corner radius of the frame |
| `tool-activity-chart-frame-shadow` | shadow | ToolActivityChart | no |  | Shadow or inset line around the frame |
| `tool-activity-chart-header-gap` | length | ToolActivityChart | no |  | Space between the icon, the heading and Open in the header |
| `tool-activity-chart-header-height` | length | ToolActivityChart | no |  | Minimum height of the header |
| `tool-activity-chart-header-padding` | length | ToolActivityChart | no |  | Padding of the header |
| `tool-activity-chart-icon-color` | color | ToolActivityChart | no |  | Color of the mark before the heading |
| `tool-activity-chart-icon-glyph-size` | length | ToolActivityChart | no |  | Size of the glyph inside the icon tile |
| `tool-activity-chart-icon-radius` | length | ToolActivityChart | no |  | Corner radius of the tile before the heading |
| `tool-activity-chart-icon-size` | length | ToolActivityChart | no |  | Size of the tile that holds the mark before the heading |
| `tool-activity-chart-icon-stroke` | number | ToolActivityChart | no |  | Stroke width of the glyph inside the icon tile |
| `tool-activity-chart-now-narrow-padding` | length | ToolActivityChart | no |  | Padding of the left column in a container up to 400px wide |
| `tool-activity-chart-now-padding` | length | ToolActivityChart | no |  | Padding of the left column with today, the total and the summary |
| `tool-activity-chart-off` | color | ToolActivityChart | no |  | Color of a dot on a day its tool was not used |
| `tool-activity-chart-panel-bg` | color | ToolActivityChart | no |  | Background of the panel that holds the numbers and the dot field |
| `tool-activity-chart-panel-gap` | length | ToolActivityChart | no |  | Space between the left column and the dot field |
| `tool-activity-chart-panel-height` | length | ToolActivityChart | no |  | Minimum height of the panel |
| `tool-activity-chart-panel-padding` | length | ToolActivityChart | no |  | Padding of the panel |
| `tool-activity-chart-pill-bg` | color | ToolActivityChart | no |  | Background of the Today chip |
| `tool-activity-chart-pill-color` | color | ToolActivityChart | no |  | Text color of the Today chip |
| `tool-activity-chart-pill-gap` | length | ToolActivityChart | no |  | Space between the Today chip and the total |
| `tool-activity-chart-pill-height` | length | ToolActivityChart | no |  | Minimum height of the Today chip |
| `tool-activity-chart-pill-padding` | length | ToolActivityChart | no |  | Padding of the Today chip |
| `tool-activity-chart-pill-radius` | length | ToolActivityChart | no |  | Corner radius of the Today chip |
| `tool-activity-chart-pill-shadow` | shadow | ToolActivityChart | no |  | Shadow of the Today chip |
| `tool-activity-chart-rule-display` | other | ToolActivityChart | no |  | Display of the line between the left column and the dot field: none hides it, block shows it |
| `tool-activity-chart-title-color` | color | ToolActivityChart | no |  | Color of the heading |
| `tool-activity-chart-title-font-size` | length | ToolActivityChart | no |  | Font size of the heading |
| `tool-activity-chart-title-line-height` | length | ToolActivityChart | no |  | Line height of the heading |
| `tool-activity-chart-today-color` | color | ToolActivityChart | no |  | Color of today's count in the Today chip; keep it at 4.5:1 against the panel |
| `tool-activity-chart-total-font-size` | length | ToolActivityChart | no |  | Font size of the total |
| `tool-activity-chart-total-letter-spacing` | length | ToolActivityChart | no |  | Letter spacing of the total |
| `tool-activity-chart-total-line-height` | length | ToolActivityChart | no |  | Line height of the total |
| `tool-activity-chart-total-narrow-font-size` | length | ToolActivityChart | no |  | Font size of the total in a container up to 400px wide |
| `tool-activity-chart-total-narrow-line-height` | length | ToolActivityChart | no |  | Line height of the total in a container up to 400px wide |
| `token-budget-axis-color` | color | TokenBudget | no |  | Color of the zero on the axis of a token budget; the limit on the axis takes the over-limit text color |
| `token-budget-bar-alpha` | other | TokenBudget | no |  | Opacity of the model color in the bars of a token budget as a percentage; the picked run is always solid |
| `token-budget-bar-width` | length | TokenBudget | no |  | Width of one bar of a token budget; bars get thinner when the runs do not fit |
| `token-budget-chart-height` | length | TokenBudget | no |  | Height of the bar chart of a token budget |
| `token-budget-color-1` | color | TokenBudget | no |  | Color of the bars and the legend key of the first model of a token budget |
| `token-budget-color-2` | color | TokenBudget | no |  | Color of the second model of a token budget |
| `token-budget-color-3` | color | TokenBudget | no |  | Color of the third model of a token budget |
| `token-budget-color-4` | color | TokenBudget | no |  | Color of the fourth model of a token budget |
| `token-budget-color-5` | color | TokenBudget | no |  | Color of the fifth model of a token budget; the sixth model starts again from the first color |
| `token-budget-color-unknown` | color | TokenBudget | no |  | Color of the bars of runs without a known model in a token budget |
| `token-budget-dim` | number | TokenBudget | no |  | Opacity of the bars that step back while another run of a token budget is picked |
| `token-budget-fade-size` | length | TokenBudget | no |  | Width of the fade that lets the oldest runs of a token budget disappear at the start edge |
| `token-budget-frame-bg` | color | TokenBudget | no |  | Background of the frame that holds the header and the panel of a token budget; transparent by default |
| `token-budget-frame-padding` | length | TokenBudget | no |  | Space between the frame of a token budget and its panel |
| `token-budget-frame-radius` | length | TokenBudget | no |  | Corner radius of the frame of a token budget |
| `token-budget-frame-shadow` | shadow | TokenBudget | no |  | Shadow or inset line around the frame of a token budget |
| `token-budget-header-gap` | length | TokenBudget | no |  | Space between the icon, the heading and Open in the header of a token budget |
| `token-budget-header-height` | length | TokenBudget | no |  | Minimum height of the header of a token budget |
| `token-budget-header-padding` | length | TokenBudget | no |  | Padding of the header of a token budget |
| `token-budget-icon-color` | color | TokenBudget | no |  | Color of the mark before the heading of a token budget |
| `token-budget-icon-glyph-size` | length | TokenBudget | no |  | Size of the glyph inside the icon tile of a token budget |
| `token-budget-icon-radius` | length | TokenBudget | no |  | Corner radius of the tile before the heading of a token budget |
| `token-budget-icon-size` | length | TokenBudget | no |  | Size of the tile that holds the mark before the heading of a token budget |
| `token-budget-limit-alpha` | other | TokenBudget | no |  | Opacity of the limit line of a token budget as a percentage of the over-limit color |
| `token-budget-over-color` | color | TokenBudget | no |  | Fill of the part of a bar above the limit and of the limit line of a token budget |
| `token-budget-over-text` | color | TokenBudget | no |  | Color of the over-budget count, the limit number and Over by in a token budget; keep it at 4.5:1 on the panel |
| `token-budget-panel-bg` | color | TokenBudget | no |  | Background of the panel with the average, the chart and the legend of a token budget |
| `token-budget-panel-gap` | length | TokenBudget | no |  | Space between the top row, the chart and the legend of a token budget |
| `token-budget-panel-height` | length | TokenBudget | no |  | Minimum height of the panel of a token budget, kept while loading and when empty |
| `token-budget-panel-narrow-padding` | length | TokenBudget | no |  | Padding of the panel of a token budget in a container up to 420px wide |
| `token-budget-panel-padding` | length | TokenBudget | no |  | Padding of the panel of a token budget |
| `token-budget-pill-bg` | color | TokenBudget | no |  | Background of the Limit pill in the top row of a token budget |
| `token-budget-pill-color` | color | TokenBudget | no |  | Color of the word Limit in the pill of a token budget |
| `token-budget-pill-height` | length | TokenBudget | no |  | Height of the Limit pill of a token budget |
| `token-budget-pill-radius` | length | TokenBudget | no |  | Corner radius of the Limit pill of a token budget |
| `token-budget-pill-sep-color` | color | TokenBudget | no |  | Color of the dot between Limit and its number in the pill of a token budget |
| `token-budget-pill-shadow` | shadow | TokenBudget | no |  | Shadow or ring of the Limit pill of a token budget |
| `token-budget-tip-padding` | length | TokenBudget | no |  | Padding of the tip that shows the picked run of a token budget |
| `token-budget-tip-radius` | length | TokenBudget | no |  | Corner radius of the tip that shows the picked run of a token budget |
| `token-budget-title-color` | color | TokenBudget | no |  | Color of the heading of a token budget |
| `token-budget-title-font-size` | length | TokenBudget | no |  | Font size of the heading of a token budget |
| `token-budget-title-line-height` | length | TokenBudget | no |  | Line height of the heading of a token budget |
| `token-budget-value-font-size` | length | TokenBudget | no |  | Font size of the average tokens per run of a token budget |
| `token-budget-value-letter-spacing` | length | TokenBudget | no |  | Letter spacing of the average tokens per run of a token budget |
| `token-budget-value-line-height` | length | TokenBudget | no |  | Line height of the average tokens per run of a token budget |
| `token-budget-value-narrow-font-size` | length | TokenBudget | no |  | Font size of the average tokens per run in a container up to 420px wide |
| `token-budget-value-narrow-line-height` | length | TokenBudget | no |  | Line height of the average tokens per run in a container up to 420px wide |
| `token-budget-way-mask` | other | TokenBudget | no |  | Mask image that fades the ends of the line around the Limit pill of a token budget |
| `time-split-color-1` | color | TimeSplit | no |  | Color of the first part of a time split: its ticks, legend square and line |
| `time-split-color-2` | color | TimeSplit | no |  | Color of the second part of a time split |
| `time-split-color-3` | color | TimeSplit | no |  | Color of the third part of a time split |
| `time-split-color-4` | color | TimeSplit | no |  | Color of the fourth part of a time split |
| `time-split-color-other` | color | TimeSplit | no |  | Color of the Other part that merges the parts past the third largest |
| `time-split-frame-bg` | color | TimeSplit | no |  | Background of the frame that holds the header and the panel of a time split; transparent by default |
| `time-split-frame-padding` | length | TimeSplit | no |  | Space between the frame of a time split and its panel |
| `time-split-frame-radius` | length | TimeSplit | no |  | Corner radius of the frame of a time split |
| `time-split-frame-shadow` | shadow | TimeSplit | no |  | Shadow or inset line around the frame of a time split |
| `time-split-header-gap` | length | TimeSplit | no |  | Space between the icon, the heading and Open in the header of a time split |
| `time-split-header-height` | length | TimeSplit | no |  | Minimum height of the header of a time split |
| `time-split-header-padding` | length | TimeSplit | no |  | Padding of the header of a time split |
| `time-split-icon-color` | color | TimeSplit | no |  | Color of the mark before the heading of a time split |
| `time-split-icon-radius` | length | TimeSplit | no |  | Corner radius of the tile before the heading of a time split |
| `time-split-icon-size` | length | TimeSplit | no |  | Size of the tile that holds the mark before the heading of a time split |
| `time-split-panel-height` | length | TimeSplit | no |  | Minimum height of the panel with the total, the strip and the parts of a time split |
| `time-split-panel-narrow-padding` | length | TimeSplit | no |  | Padding of the panel of a time split in a container up to 420px wide |
| `time-split-panel-padding` | length | TimeSplit | no |  | Padding of the panel of a time split |
| `time-split-share-font-size` | length | TimeSplit | no |  | Font size of the share under the time of every part |
| `time-split-share-line-height` | length | TimeSplit | no |  | Line height of the share under the time of every part |
| `time-split-strip-fill-size` | length | TimeSplit | no |  | Width of the solid layer of the strip: 100% draws one continuous bar per part, 0 leaves only the ticks |
| `time-split-strip-gap` | length | TimeSplit | no |  | Space between the parts of a continuous strip; 0 when the strip is split into ticks |
| `time-split-strip-height` | length | TimeSplit | no |  | Height of the strip of a time split |
| `time-split-strip-radius` | length | TimeSplit | no |  | Corner radius of the ends of the strip of a time split |
| `time-split-tick-gap` | length | TimeSplit | no |  | Space between the ticks of the strip; 0 draws a continuous strip |
| `time-split-time-narrow-font-size` | length | TimeSplit | no |  | Font size of the time of every part in a container up to 420px wide |
| `time-split-title-color` | color | TimeSplit | no |  | Color of the heading of a time split |
| `time-split-title-font-size` | length | TimeSplit | no |  | Font size of the heading of a time split |
| `time-split-title-line-height` | length | TimeSplit | no |  | Line height of the heading of a time split |
| `time-split-total-font-size` | length | TimeSplit | no |  | Font size of the total time of a time split |
| `time-split-total-letter-spacing` | length | TimeSplit | no |  | Letter spacing of the total time of a time split |
| `time-split-total-line-height` | length | TimeSplit | no |  | Line height of the total time of a time split |
| `time-split-total-narrow-font-size` | length | TimeSplit | no |  | Font size of the total time in a container up to 420px wide |
| `time-split-total-narrow-line-height` | length | TimeSplit | no |  | Line height of the total time in a container up to 420px wide |
| `time-split-icon-glyph-size` | length | TimeSplit | no |  | Size of the glyph inside the icon tile of a time split |
| `time-split-icon-stroke` | number | TimeSplit | no |  | Stroke width of the glyph inside the icon tile of a time split |
| `time-split-panel-bg` | color | TimeSplit | no |  | Background of the panel that holds the total, the strip and the parts of a time split |
| `time-split-strip-dim` | number | TimeSplit | no |  | Opacity of the ticks of the parts that step back while another part is highlighted |
| `time-split-tick-narrow-gap` | length | TimeSplit | no |  | Space between two ticks of a time split below 420px of container width |
| `run-recap-action-color` | color | RunRecap | no |  | Text colour of the main action of a card (Approve, Merge, Retry); the button colour on its fill |
| `run-recap-action-fill` | color | RunRecap | no |  | Fill laid over the main action of a card; transparent leaves the raised default button |
| `run-recap-action-fill-hover` | color | RunRecap | no |  | Fill of the main action of a card under the pointer; transparent leaves the default hover |
| `run-recap-away-color` | color | RunRecap | no |  | Text colour of the chip with the time away next to Since 6:40 PM |
| `run-recap-board-offset` | length | RunRecap | no |  | Space between the time labels under the chart and the three lanes of the recap |
| `run-recap-card-bg` | color | RunRecap | no |  | Background of an event card inside a lane of the recap |
| `run-recap-card-hot-shadow` | shadow | RunRecap | no |  | Shadow of the event card that is pointed at, focused or lit from the chart |
| `run-recap-card-hot-tint` | color | RunRecap | no |  | Tint laid over the event card that is pointed at, focused or lit from the chart |
| `run-recap-card-padding` | length | RunRecap | no |  | Padding of an event card in the recap |
| `run-recap-cards-gap` | length | RunRecap | no |  | Space between the event cards of one lane |
| `run-recap-chart-height` | length | RunRecap | no |  | Height of the line chart of the night with one peak per event |
| `run-recap-chart-offset` | length | RunRecap | no |  | Space between the heading of the recap and its chart, empty line or load error |
| `run-recap-dot-size` | length | RunRecap | no |  | Size of the dot on the peak of every event in the chart |
| `run-recap-grid-display` | other | RunRecap | no |  | Display of the faint grid and frame behind the chart, none hides them |
| `run-recap-lane-bg` | color | RunRecap | no |  | Background of the well that holds the cards of one lane |
| `run-recap-lane-head-height` | length | RunRecap | no |  | Height of the lane heading with its mark, name and count |
| `run-recap-lane-head-padding` | length | RunRecap | no |  | Padding of the lane heading with its mark, name and count |
| `run-recap-lane-padding` | length | RunRecap | no |  | Padding of the well around the heading and the cards of one lane |
| `run-recap-lane-radius` | length | RunRecap | no |  | Corner radius of the well that holds one lane |
| `run-recap-lane-shadow` | shadow | RunRecap | no |  | Edge of the well that holds the cards of one lane |
| `run-recap-line-color` | color | RunRecap | no |  | Colour of the line of the chart of the night |
| `run-recap-padding` | length | RunRecap | no |  | Padding of the recap card around its heading, chart and lanes |
| `run-recap-radius` | length | RunRecap | no |  | Corner radius of the recap card |
| `run-recap-title-font-size` | length | RunRecap | no |  | Text size of the recap heading, While you were away |
| `run-recap-title-line-height` | length | RunRecap | no |  | Line height of the recap heading, While you were away |
| `run-recap-tile-resolved-bg` | color | RunRecap | no |  | Background of the mark tile of a card the user has approved or retried, behind the green check |
| `run-recap-tile-resolved-shadow` | shadow | RunRecap | no |  | Shadow of the mark tile of a card the user has approved or retried |
| `checkpoint-trail-mark-color` | color | CheckpointTrail | no |  | Color of the branch icon before the title of a checkpoint trail |
| `checkpoint-trail-title-font-size` | length | CheckpointTrail | no |  | Text size of the title and the task in the header of a checkpoint trail |
| `checkpoint-trail-title-line-height` | length | CheckpointTrail | no |  | Line height of the title and the task in the header of a checkpoint trail |
| `checkpoint-trail-title-color` | color | CheckpointTrail | no |  | Text color of the title of a checkpoint trail |
| `checkpoint-trail-row-height` | length | CheckpointTrail | no |  | Height of a checkpoint row for a mouse; the rail scales with it, touch screens use 40px |
| `checkpoint-trail-icon-size` | length | CheckpointTrail | no |  | Size of the tile that holds the source icon of a checkpoint |
| `checkpoint-trail-icon-radius` | length | CheckpointTrail | no |  | Corner radius of the tile that holds the source icon of a checkpoint |
| `checkpoint-trail-glyph-size` | length | CheckpointTrail | no |  | Size of the source icon inside its tile |
| `checkpoint-trail-line-color` | color | CheckpointTrail | no |  | Color of the rail and the dots on the way to the checkpoint the agent stands on; the dots lay it over the card, so a translucent color stays solid there |
| `checkpoint-trail-head-color` | color | CheckpointTrail | no |  | Color of the dot of the checkpoint the agent stands on, the accent by default |
| `checkpoint-trail-attempt-color` | color | CheckpointTrail | no |  | Text color of the chip that marks the first checkpoint of a new attempt |
| `checkpoint-trail-behind-opacity` | number | CheckpointTrail | no |  | Opacity of the source icon of a checkpoint left behind by a rewind; its text stays readable |
| `commit-trail-header-height` | length | CommitTrail | no |  | Smallest height of the header of a commit trail |
| `commit-trail-header-padding` | length | CommitTrail | no |  | Padding of the header of a commit trail |
| `commit-trail-header-gap` | length | CommitTrail | no |  | Space between the branch and the commit count in the header of a commit trail |
| `commit-trail-header-rule-display` | other | CommitTrail | no |  | Display of the line under the header of a commit trail, none hides it |
| `commit-trail-title-font-size` | length | CommitTrail | no |  | Text size of the branch title of a commit trail |
| `commit-trail-title-line-height` | length | CommitTrail | no |  | Line height of the branch title of a commit trail |
| `commit-trail-title-color` | color | CommitTrail | no |  | Text color of the branch title of a commit trail |
| `commit-trail-chevron-color` | color | CommitTrail | no |  | Color of the chevron of the branch switcher of a commit trail |
| `commit-trail-body-bg` | color | CommitTrail | no |  | Background of the list of commits under the header |
| `commit-trail-empty-padding` | length | CommitTrail | no |  | Padding of the empty state (No commits yet) that takes the place of the list |
| `commit-trail-list-padding` | length | CommitTrail | no |  | Padding around the commit rows of a commit trail |
| `commit-trail-row-height` | length | CommitTrail | no |  | Height of a commit row of a commit trail |
| `commit-trail-sub-height` | length | CommitTrail | no |  | Height of a row of a commit a merge brought in, inside a commit trail |
| `commit-trail-row-padding` | length | CommitTrail | no |  | Side padding of a commit row of a commit trail |
| `commit-trail-row-radius` | length | CommitTrail | no |  | Corner radius of the highlight behind a commit row of a commit trail |
| `commit-trail-marker-gap` | length | CommitTrail | no |  | Space between the marker on the trail and the commit message |
| `commit-trail-line-width` | length | CommitTrail | no |  | Width of the trail line between commit markers |
| `commit-trail-line-color` | color | CommitTrail | no |  | Color of the trail line, the branch line of a merge and its commit dots |
| `commit-trail-line-idle` | color | CommitTrail | no |  | Color of the trail line under a commit that is still being written |
| `commit-trail-branch-offset` | length | CommitTrail | no |  | How far the branch line of an open merge bends away from the trail |
| `commit-trail-marker-bg` | color | CommitTrail | no |  | Fill of the round marker of a landed commit |
| `commit-trail-check-color` | color | CommitTrail | no |  | Color of the check in the marker of a landed commit |
| `commit-trail-check-stroke` | number | CommitTrail | no |  | Stroke width of the check in the marker of a landed commit |
| `commit-trail-pending-color` | color | CommitTrail | no |  | Color of the turning ring of a commit that is still being written |
| `commit-trail-committing-color` | color | CommitTrail | no |  | Text color of the Committing label of a commit that is still being written |
| `commit-trail-message-color` | color | CommitTrail | no |  | Text color of the message of a closed commit row |
| `commit-trail-row-hover-bg` | color | CommitTrail | no |  | Background of a commit row under the mouse pointer |
| `commit-trail-open-bg` | color | CommitTrail | no |  | Background of the row of the open commit |
| `commit-trail-dim-opacity` | number | CommitTrail | no |  | Opacity of the markers and chip icons of the other rows while a commit is open |
| `commit-trail-ref-padding` | length | CommitTrail | no |  | Padding of a file or branch chip in a commit message and of a release tag |
| `commit-trail-ref-radius` | length | CommitTrail | no |  | Corner radius of a file or branch chip in a commit message |
| `commit-trail-ref-bg` | color | CommitTrail | no |  | Background of a file or branch chip in a commit message |
| `commit-trail-ref-edge` | color | CommitTrail | no |  | Color of the thin inner edge of a file or branch chip in a commit message |
| `commit-trail-ref-font-size` | length | CommitTrail | no |  | Text size of a file or branch chip in a commit message |
| `commit-trail-fold-opacity` | number | CommitTrail | no |  | Opacity of the fold chevron of a merge row at rest, before hover or focus |
| `commit-trail-body-line-height` | length | CommitTrail | no |  | Line height of the body of the commit message in an open commit |
| `commit-trail-body-gap` | length | CommitTrail | no |  | Space above the body of the commit message in an open commit |
| `decision-inbox-actions-gap` | length | DecisionInbox | no |  | Space between the two answer buttons of a decision |
| `decision-inbox-actions-offset` | length | DecisionInbox | no |  | Space between the evidence line and the answer buttons of a decision |
| `decision-inbox-detail-font-size` | length | DecisionInbox | no |  | Text size of the evidence line under the question of a decision |
| `decision-inbox-detail-line-height` | length | DecisionInbox | no |  | Line height of the evidence line under the question of a decision |
| `decision-inbox-glyph-size` | length | DecisionInbox | no |  | Size of the status mark in the heading and of the check in the confirmation |
| `decision-inbox-head-gap` | length | DecisionInbox | no |  | Space between the status mark and the text of the decision inbox heading |
| `decision-inbox-head-height` | length | DecisionInbox | no |  | Minimum height of the heading row with the count of open decisions |
| `decision-inbox-inset` | length | DecisionInbox | no |  | Inline padding of the heading, the decisions and the empty line |
| `decision-inbox-inset-narrow` | length | DecisionInbox | no |  | Inline padding of the decision inbox when it is 340px wide or narrower |
| `decision-inbox-item-padding-bottom` | length | DecisionInbox | no |  | Space under the answer buttons of an open decision |
| `decision-inbox-item-padding-top` | length | DecisionInbox | no |  | Space above the question of an open decision, and above and below a folded decision |
| `decision-inbox-max-width` | length | DecisionInbox | no |  | Widest the decision inbox grows in its container |
| `prompt-library-max-width` | length | PromptLibrary | no |  | Widest a prompt library grows inside its container |
| `prompt-library-body-bg` | color | PromptLibrary | no |  | Background of the list and the template of a prompt library inside its card |
| `prompt-library-footer-bg` | color | PromptLibrary | no |  | Background of the footer with the token estimate, Copy and Use |
| `prompt-library-list-width` | length | PromptLibrary | no |  | Width of the list of templates when it stands next to the template |
| `prompt-library-list-padding` | length | PromptLibrary | no |  | Padding around the list column |
| `prompt-library-head-padding` | length | PromptLibrary | no |  | Padding of the row with the list title and count |
| `prompt-library-title-font-size` | length | PromptLibrary | no |  | Text size of the list title |
| `prompt-library-title-line-height` | length | PromptLibrary | no |  | Line height of the list title |
| `prompt-library-title-color` | color | PromptLibrary | no |  | Text color of the list title |
| `prompt-library-search-height` | length | PromptLibrary | no |  | Height of the search field over the list |
| `prompt-library-search-gap` | length | PromptLibrary | no |  | Space between the list title and the search field |
| `prompt-library-list-gap` | length | PromptLibrary | no |  | Space between the search field and the first template |
| `prompt-library-option-height` | length | PromptLibrary | no |  | Height of a template row; touch screens keep at least 40px |
| `prompt-library-option-padding` | length | PromptLibrary | no |  | Padding of a template row |
| `prompt-library-option-hover-bg` | color | PromptLibrary | no |  | Background of a template row under the mouse pointer; the text darkens either way |
| `prompt-library-tag-tint` | other | PromptLibrary | no |  | Share of the category colour in a tag, from 0% (the neutral Badge of the theme) to 100%; a template with its own tone always gets 100% |
| `prompt-library-panel-padding` | length | PromptLibrary | no |  | Padding of the chosen template |
| `prompt-library-sentence-gap` | length | PromptLibrary | no |  | Space between the template title and the sentence with the variable fields |
| `prompt-library-field-radius` | length | PromptLibrary | no |  | Corner radius of a variable field in the sentence |
| `prompt-library-field-bg` | color | PromptLibrary | no |  | Background of an empty variable field |
| `prompt-library-field-edge` | shadow | PromptLibrary | no |  | Inner edge of an empty variable field |
| `prompt-library-field-filled-bg` | color | PromptLibrary | no |  | Background of a filled variable field |
| `prompt-library-field-focus-bg` | color | PromptLibrary | no |  | Background of the variable field being typed in |
| `prompt-library-field-touch-scale` | other | PromptLibrary | no |  | Font size of the sentence divided by 16px: on touch screens a variable field types at 16px, so the page does not zoom on focus, and is drawn at this scale to match the sentence |
| `prompt-library-use-disabled-bg` | color | PromptLibrary | no |  | Background of Use prompt while variables are missing; unset keeps the disabled filled Button of the theme |
| `prompt-library-use-disabled-color` | color | PromptLibrary | no |  | Text color of Use prompt while variables are missing; unset keeps the disabled filled Button of the theme |
| `prompt-library-use-disabled-opacity` | other | PromptLibrary | no |  | Opacity of Use prompt while variables are missing; 0.6 like every disabled Button of the theme |
| `prompt-library-meter-display` | other | PromptLibrary | no |  | Display of the squares before "N of M filled"; `none` leaves only the words |
| `prompt-library-preview-bg` | color | PromptLibrary | no |  | Background of the assembled prompt |
| `prompt-library-preview-edge` | shadow | PromptLibrary | no |  | Inner edge of the assembled prompt |
| `prompt-library-preview-radius` | length | PromptLibrary | no |  | Corner radius of the assembled prompt |
| `prompt-library-preview-color` | color | PromptLibrary | no |  | Text color of the assembled prompt around the filled values and the missing ones |
| `prompt-library-hole-color` | color | PromptLibrary | no |  | Text color of a missing variable in the assembled prompt |
| `prompt-library-footer-height` | length | PromptLibrary | no |  | Least height of the footer |
| `prompt-library-footer-padding` | length | PromptLibrary | no |  | Padding of the footer |
| `voice-session-agent-color` | color | VoiceSession | no |  | Color of the agent voice lane and of its pause marks in a voice session |
| `voice-session-endpoint-color` | color | VoiceSession | no |  | Color of the endpoint stage in the latency bar and legend of a voice session |
| `voice-session-transcribe-color` | color | VoiceSession | no |  | Color of the transcribe stage in the latency bar and legend of a voice session |
| `voice-session-model-color` | color | VoiceSession | no |  | Color of the model stage in the latency bar and legend of a voice session |
| `voice-session-voice-color` | color | VoiceSession | no |  | Color of the voice stage in the latency bar and legend of a voice session |
| `voice-session-network-color` | color | VoiceSession | no |  | Color of the network stage in the latency bar and legend of a voice session |
| `voice-session-speaker-width` | length | VoiceSession | no |  | Width of the speaker column of the transcript and the lanes of a voice session |
| `voice-session-header-gap` | length | VoiceSession | no |  | Space between the agent mark, the title and the topic in the header of a voice session |
| `voice-session-header-height` | length | VoiceSession | no |  | Minimum height of the header row of a voice session |
| `voice-session-header-margin` | length | VoiceSession | no |  | Margin around the header row of a voice session |
| `voice-session-header-margin-narrow` | length | VoiceSession | no |  | Margin around the header row of a voice session narrower than 380px |
| `voice-session-header-padding` | length | VoiceSession | no |  | Padding of the header row of a voice session |
| `voice-session-header-height-coarse` | length | VoiceSession | no |  | Minimum height of the header row of a voice session on touch screens, room for the 40px target of the settings icon |
| `voice-session-header-padding-coarse` | length | VoiceSession | no |  | Padding of the header row of a voice session on touch screens, room for the 40px target of the settings icon |
| `voice-session-header-font-size` | length | VoiceSession | no |  | Text size of the title and the topic of a voice session |
| `voice-session-header-line-height` | length | VoiceSession | no |  | Line height of the title and the topic of a voice session |
| `voice-session-header-rule-display` | other | VoiceSession | no |  | CSS display of the line under the header of a voice session; none hides it |
| `voice-session-panel-bg` | color | VoiceSession | no |  | Background of the turn and the latency panels of a voice session |
| `voice-session-panel-gap` | length | VoiceSession | no |  | Space between the turn row, the transcript and the lanes of a voice session |
| `voice-session-panel-padding` | length | VoiceSession | no |  | Padding of the turn panel of a voice session |
| `voice-session-panel-padding-narrow` | length | VoiceSession | no |  | Padding of the turn panel of a voice session narrower than 380px |
| `voice-session-panel-padding-x` | length | VoiceSession | no |  | Side padding of the connection error line of a voice session |
| `voice-session-panel-padding-x-narrow` | length | VoiceSession | no |  | Side padding of the connection error line of a voice session narrower than 380px |
| `voice-session-words-min-height` | length | VoiceSession | no |  | Minimum height of the transcript lines of a voice session, so the lanes do not move |
| `voice-session-lanes-offset` | length | VoiceSession | no |  | Extra space above the voice lanes of a voice session |
| `voice-session-latency-gap` | length | VoiceSession | no |  | Space between the latency number, the bar and the legend of a voice session |
| `voice-session-latency-padding` | length | VoiceSession | no |  | Padding of the latency panel of a voice session |
| `voice-session-latency-padding-narrow` | length | VoiceSession | no |  | Padding of the latency panel of a voice session narrower than 380px |
| `voice-session-number-font-size` | length | VoiceSession | no |  | Text size of the voice to voice number of a voice session |
| `voice-session-number-line-height` | length | VoiceSession | no |  | Line height of the voice to voice number of a voice session |
| `voice-session-number-letter-spacing` | length | VoiceSession | no |  | Letter spacing of the voice to voice number of a voice session |
| `voice-session-badge-offset` | length | VoiceSession | no |  | Top offset of the budget badge next to the voice to voice number |
| `voice-session-legend-columns` | other | VoiceSession | no |  | CSS grid-template-columns of the latency legend of a voice session wider than 380px; equal columns put each value at the end of its column |
| `voice-session-legend-gap` | length | VoiceSession | no |  | Row and column gap of the latency legend of a voice session |
| `voice-session-legend-gap-narrow` | length | VoiceSession | no |  | Row and column gap of the latency legend of a voice session narrower than 380px |
| `voice-session-legend-icon-gap` | length | VoiceSession | no |  | Gap between the stage icon and its name in the latency legend of a voice session |
| `voice-session-pause-font-size` | length | VoiceSession | no |  | Font size of the pause label between the voices on the lanes of a voice session |
| `voice-session-wave-opacity` | number | VoiceSession | no |  | Opacity of the bars of both voice waves on the lanes of a voice session |
| `voice-session-pause-color` | color | VoiceSession | no |  | Text color of a finished pause label on the lanes of a voice session |
| `voice-session-stat-color` | color | VoiceSession | no |  | Text color of the call time, turns and P50 chips in the footer of a voice session |
| `voice-session-legend-offset` | length | VoiceSession | no |  | Extra space above the latency legend of a voice session |
| `voice-session-footer-height` | length | VoiceSession | no |  | Minimum height of the footer with the call totals and actions of a voice session |
| `voice-session-footer-height-narrow` | length | VoiceSession | no |  | Minimum height of the footer of a voice session narrower than 380px |
| `voice-session-footer-padding` | length | VoiceSession | no |  | Padding of the footer with the call totals and actions of a voice session |
| `voice-session-footer-padding-narrow` | length | VoiceSession | no |  | Padding of the footer of a voice session narrower than 380px |
| `parallel-attempts-header-gap` | length | ParallelAttempts | no |  | Space between the header and the attempt cards of parallel attempts |
| `parallel-attempts-mark-color` | color | ParallelAttempts | no |  | Color of the icon before the title of parallel attempts |
| `parallel-attempts-title-font-size` | length | ParallelAttempts | no |  | Text size of the title, the task and the header row of parallel attempts |
| `parallel-attempts-title-line-height` | length | ParallelAttempts | no |  | Line height of the header row of parallel attempts |
| `parallel-attempts-title-color` | color | ParallelAttempts | no |  | Text color of the title of parallel attempts |
| `parallel-attempts-row-gap` | length | ParallelAttempts | no |  | Space between the attempt cards |
| `parallel-attempts-row-padding` | length | ParallelAttempts | no |  | Padding of an attempt card |
| `parallel-attempts-narrow-row-padding` | length | ParallelAttempts | no |  | Padding of an attempt card when the bar sits under the name, below 560px of width |
| `parallel-attempts-column-gap` | length | ParallelAttempts | no |  | Space between the model tile, the name, the bar and the score of an attempt card |
| `parallel-attempts-icon-size` | length | ParallelAttempts | no |  | Size of the tile with the model logo of an attempt card |
| `parallel-attempts-icon-radius` | length | ParallelAttempts | no |  | Corner radius of the tile with the model logo of an attempt card |
| `parallel-attempts-line-height` | length | ParallelAttempts | no |  | Line height of the step or outcome line and of the time and cost of an attempt card |
| `parallel-attempts-end-width` | length | ParallelAttempts | no |  | Width of the column with the score, the time and cost and Use this one |
| `parallel-attempts-step-color` | color | ParallelAttempts | no |  | Text color of the live step line of a running attempt |
| `parallel-attempts-bar-size` | length | ParallelAttempts | no |  | Height of the bar of an attempt card |
| `parallel-attempts-bar-radius` | length | ParallelAttempts | no |  | Corner radius of the bar of an attempt card |
| `parallel-attempts-fill-strength` | other | ParallelAttempts | no |  | Share of the status color in the bar fill, as a percentage; 100% is a solid fill |
| `parallel-attempts-fill-ring` | other | ParallelAttempts | no |  | Share of the status color in the hairline ring around the bar fill, as a percentage; 0% hides it |
| `parallel-attempts-picked-fill-strength` | other | ParallelAttempts | no |  | Share of the status color in the bar fill of the attempt in use, as a percentage |
| `parallel-attempts-picked-fill-ring` | other | ParallelAttempts | no |  | Share of the status color in the ring around the bar fill of the attempt in use, as a percentage |
| `parallel-attempts-picked-border` | color | ParallelAttempts | no |  | Border color of the card of the attempt in use |
| `parallel-attempts-picked-bg` | color | ParallelAttempts | no |  | Tint laid over the card of the attempt in use |
| `parallel-attempts-picked-shadow` | shadow | ParallelAttempts | no |  | Shadow of the card of the attempt in use; its ring marks the pick |
| `parallel-attempts-quiet-opacity` | number | ParallelAttempts | no |  | Opacity of the model tile and the bar of the attempts that stepped back: not in use, waiting or stopped; their text stays readable |
| `findings-feed-header-padding` | length | FindingsFeed | no |  | Padding of the header row of a findings feed |
| `findings-feed-header-gap` | length | FindingsFeed | no |  | Space between the mark, the title, the checks and the totals in the header of a findings feed |
| `findings-feed-spark-color` | color | FindingsFeed | no |  | Color of the mark before the title of a findings feed |
| `findings-feed-title-font-size` | length | FindingsFeed | no |  | Text size of the title of a findings feed |
| `findings-feed-title-line-height` | length | FindingsFeed | no |  | Line height of the title of a findings feed |
| `findings-feed-title-color` | color | FindingsFeed | no |  | Text color of the title of a findings feed |
| `findings-feed-total-danger-color` | color | FindingsFeed | no |  | Text color of the critical total in the header of a findings feed |
| `findings-feed-total-warning-color` | color | FindingsFeed | no |  | Text color of the warning total in the header of a findings feed |
| `findings-feed-body-bg` | color | FindingsFeed | no |  | Background of the agents and the feed under the header of a findings feed |
| `findings-feed-agents-padding` | length | FindingsFeed | no |  | Padding around the agent rows of a findings feed |
| `findings-feed-agent-height` | length | FindingsFeed | no |  | Fixed height of an agent row of a findings feed |
| `findings-feed-agent-padding` | length | FindingsFeed | no |  | Padding of an agent row of a findings feed |
| `findings-feed-agent-gap` | length | FindingsFeed | no |  | Space between the avatar, the name, the bar and the counts of an agent row |
| `findings-feed-row-radius` | length | FindingsFeed | no |  | Corner radius of the highlight behind an agent row and a finding of a findings feed |
| `findings-feed-row-hover-bg` | color | FindingsFeed | no |  | Background of an agent row or a finding under the mouse pointer |
| `findings-feed-row-selected-bg` | color | FindingsFeed | no |  | Background of the agent row whose findings the feed is filtered to |
| `findings-feed-dim-opacity` | number | FindingsFeed | no |  | Opacity of the bar and severity marks of the other agent rows while the feed is filtered to one agent; their text turns muted instead |
| `findings-feed-name-line-height` | length | FindingsFeed | no |  | Line height of the agent name of an agent row |
| `findings-feed-track-width` | length | FindingsFeed | no |  | Width of the progress bar of an agent row |
| `findings-feed-fill-running` | color | FindingsFeed | no |  | Fill of the progress bar of an agent that is running |
| `findings-feed-fill-running-edge` | shadow | FindingsFeed | no |  | Inner edge of the progress bar of an agent that is running |
| `findings-feed-fill-done` | color | FindingsFeed | no |  | Fill of the progress bar of an agent that is done |
| `findings-feed-fill-done-edge` | shadow | FindingsFeed | no |  | Inner edge of the progress bar of an agent that is done |
| `findings-feed-fill-failed` | color | FindingsFeed | no |  | Fill of the progress bar of an agent that failed |
| `findings-feed-fill-failed-edge` | shadow | FindingsFeed | no |  | Inner edge of the progress bar of an agent that failed |
| `findings-feed-mark-size` | length | FindingsFeed | no |  | Size of the severity mark in the agent counts and before a finding |
| `findings-feed-feed-head-height` | length | FindingsFeed | no |  | Height of the row with the Latest findings title and the agent filter |
| `findings-feed-feed-head-padding` | length | FindingsFeed | no |  | Padding of the row with the Latest findings title and the agent filter |
| `findings-feed-feed-margin` | length | FindingsFeed | no |  | Side margin of the list of findings |
| `findings-feed-feed-padding-bottom` | length | FindingsFeed | no |  | Space under the last finding of the feed |
| `findings-feed-slot-height` | length | FindingsFeed | no |  | Fixed height of a finding row of the feed |
| `findings-feed-finding-padding` | length | FindingsFeed | no |  | Padding of a finding row of the feed |
| `findings-feed-finding-gap` | length | FindingsFeed | no |  | Space between the mark, the text, the agent and the age of a finding row |
| `tool-call-log-radius` | length | ToolCallLog | no |  | Corner radius of the tool call log card |
| `tool-call-log-bg` | color | ToolCallLog | no |  | Background of the tool call log card, its rows and its details pane |
| `tool-call-log-chrome-bg` | color | ToolCallLog | no |  | Background of the toolbar, the overview strip area and the footer of a tool call log |
| `tool-call-log-inline-padding` | length | ToolCallLog | no |  | Side padding of the toolbar, the column heads and the rows of a tool call log |
| `tool-call-log-toolbar-padding` | length | ToolCallLog | no |  | Padding of the toolbar with the filters and the search of a tool call log |
| `tool-call-log-search-width` | length | ToolCallLog | no |  | Preferred width of the search field of a tool call log |
| `tool-call-log-overview-padding` | length | ToolCallLog | no |  | Padding around the overview strip of a tool call log |
| `tool-call-log-strip-height` | length | ToolCallLog | no |  | Height of the overview strip with every call of the run |
| `tool-call-log-strip-radius` | length | ToolCallLog | no |  | Corner radius of the overview strip of a tool call log |
| `tool-call-log-strip-bg` | color | ToolCallLog | no |  | Background of the overview strip of a tool call log |
| `tool-call-log-row-height` | length | ToolCallLog | no |  | Height of a call row of a tool call log under a mouse pointer |
| `tool-call-log-row-radius` | length | ToolCallLog | no |  | Corner radius of the highlight behind a call row of a tool call log |
| `tool-call-log-head-height` | length | ToolCallLog | no |  | Height of the row of column heads of a tool call log |
| `tool-call-log-icon-size` | length | ToolCallLog | no |  | Size of the tile with the logo of the model or tool on a call row |
| `tool-call-log-icon-radius` | length | ToolCallLog | no |  | Corner radius of the tile with the logo of the model or tool on a call row |
| `tool-call-log-bar-height` | length | ToolCallLog | no |  | Height of a waterfall bar of a tool call log |
| `tool-call-log-bar-radius` | length | ToolCallLog | no |  | Corner radius of a waterfall bar of a tool call log |
| `tool-call-log-bar-fill` | other | ToolCallLog | no |  | Share of the call colour in the fill of a waterfall bar, a percentage |
| `tool-call-log-bar-ring` | other | ToolCallLog | no |  | Share of the call colour in the hairline around a waterfall bar, a percentage; 0% hides it |
| `tool-call-log-tool-color` | color | ToolCallLog | no |  | Colour of tool calls in the overview strip, the waterfall bars and the timing phases of a tool call log |
| `tool-call-log-foot-height` | length | ToolCallLog | no |  | Minimum height of the footer with the totals of a tool call log |
| `tool-call-log-foot-padding` | length | ToolCallLog | no |  | Padding of the footer with the totals of a tool call log |
| `tool-call-log-tabs-line-color` | color | ToolCallLog | no |  | Colour of the line under the detail tabs of a tool call log; transparent hides it |
| `tool-call-log-tabs-align` | other | ToolCallLog | no |  | Alignment of the detail tab list of a tool call log: stretch for a full-width line, flex-start for a tray |
| `tool-call-log-tabs-gap` | length | ToolCallLog | no |  | Gap between the detail tabs of a tool call log |
| `tool-call-log-tabs-margin` | length | ToolCallLog | no |  | Side margin of the detail tab list of a tool call log |
| `tool-call-log-tabs-padding` | length | ToolCallLog | no |  | Padding of the detail tab list of a tool call log |
| `tool-call-log-tabs-radius` | length | ToolCallLog | no |  | Corner radius of the detail tab list of a tool call log |
| `tool-call-log-tabs-bg` | color | ToolCallLog | no |  | Background of the detail tab list of a tool call log |
| `tool-call-log-tab-height` | length | ToolCallLog | no |  | Height of a detail tab of a tool call log under a mouse pointer |
| `tool-call-log-tab-padding` | length | ToolCallLog | no |  | Side padding of a detail tab of a tool call log |
| `tool-call-log-tab-radius` | length | ToolCallLog | no |  | Corner radius of a detail tab of a tool call log |
| `tool-call-log-tab-line-color` | color | ToolCallLog | no |  | Colour of the line under the active detail tab of a tool call log |
| `tool-call-log-tab-active-bg` | color | ToolCallLog | no |  | Background of the active detail tab of a tool call log |
| `tool-call-log-tab-active-shadow` | shadow | ToolCallLog | no |  | Shadow that raises the active detail tab of a tool call log |
| `trace-waterfall-radius` | length | TraceWaterfall | no |  | Corner radius of the card of a trace waterfall |
| `trace-waterfall-header-height` | length | TraceWaterfall | no |  | Minimum height of the header row of a trace waterfall |
| `trace-waterfall-header-padding` | length | TraceWaterfall | no |  | Padding of the header row with the title and the run status of a trace waterfall |
| `trace-waterfall-header-font-size` | length | TraceWaterfall | no |  | Text size of the title and the task in the header of a trace waterfall |
| `trace-waterfall-header-line-height` | length | TraceWaterfall | no |  | Line height of the title and the task in the header of a trace waterfall |
| `trace-waterfall-title-color` | color | TraceWaterfall | no |  | Text color of the title of a trace waterfall |
| `trace-waterfall-mark-color` | color | TraceWaterfall | no |  | Color of the chart icon before the title of a trace waterfall |
| `trace-waterfall-body-bg` | color | TraceWaterfall | no |  | Background of the totals and the spans under the header of a trace waterfall |
| `trace-waterfall-stats-padding` | length | TraceWaterfall | no |  | Vertical padding of the row of run totals of a trace waterfall |
| `trace-waterfall-stat-padding` | length | TraceWaterfall | no |  | Padding of one run total, such as Duration or Cost, of a trace waterfall |
| `trace-waterfall-stat-gap` | length | TraceWaterfall | no |  | Space between the label and the number of one run total of a trace waterfall |
| `trace-waterfall-stat-font-size` | length | TraceWaterfall | no |  | Text size of the numbers of the run totals of a trace waterfall |
| `trace-waterfall-stat-line-height` | length | TraceWaterfall | no |  | Line height of the numbers of the run totals of a trace waterfall |
| `trace-waterfall-axis-height` | length | TraceWaterfall | no |  | Height of the axis row with the Span label and the ticks of a trace waterfall |
| `trace-waterfall-row-height` | length | TraceWaterfall | no |  | Height of a span row of a trace waterfall in the wide layout |
| `trace-waterfall-row-padding-start` | length | TraceWaterfall | no |  | Inline start padding of the span rows and the axis of a trace waterfall |
| `trace-waterfall-row-padding-end` | length | TraceWaterfall | no |  | Inline end padding of the span rows and the axis of a trace waterfall |
| `trace-waterfall-name-width` | length | TraceWaterfall | no |  | Width of the column of span names left of the timeline of a trace waterfall |
| `trace-waterfall-column-gap` | length | TraceWaterfall | no |  | Space between the column of span names and the timeline of a trace waterfall |
| `trace-waterfall-icon-size` | length | TraceWaterfall | no |  | Size of the tile with the logo or the kind glyph of a span row |
| `trace-waterfall-icon-radius` | length | TraceWaterfall | no |  | Corner radius of the tile with the logo or the kind glyph of a span row |
| `trace-waterfall-icon-gap` | length | TraceWaterfall | no |  | Space between the tile and the name of a span row of a trace waterfall |
| `trace-waterfall-bar-height` | length | TraceWaterfall | no |  | Height of the bar of a span on the timeline of a trace waterfall |
| `trace-waterfall-bar-radius` | length | TraceWaterfall | no |  | Corner radius of the bar of a span on the timeline of a trace waterfall |
| `trace-waterfall-bar-fill` | other | TraceWaterfall | no |  | Share of the kind color in the fill of a span bar, a percentage such as 10% |
| `trace-waterfall-bar-edge` | other | TraceWaterfall | no |  | Share of the kind color in the hairline edge of a span bar, a percentage such as 30% |
| `trace-waterfall-rule-color` | color | TraceWaterfall | no |  | Color of the tick lines and the tree guides of a trace waterfall |
| `trace-waterfall-tool-color` | color | TraceWaterfall | no |  | Color the bars and glyphs of tool calls are tinted with in a trace waterfall |
| `trace-waterfall-stat-padding-narrow` | length | TraceWaterfall | no |  | Padding of one run total when a narrow trace waterfall shows the totals in three columns |
| `trace-waterfall-icon-tint` | other | TraceWaterfall | no |  | Share of the kind color in the glyph of a span tile, a percentage: 0% keeps it muted, 100% takes the kind color |
| `trace-waterfall-title-weight` | other | TraceWaterfall | no |  | Font weight of the name of a model or tool call row of a trace waterfall |
| `trace-waterfall-parent-title-weight` | other | TraceWaterfall | no |  | Font weight of the name of an agent or sub-agent row of a trace waterfall |
| `trace-waterfall-slow-height` | length | TraceWaterfall | no |  | Height of the Slowest tag after the duration of the slowest call |
| `trace-waterfall-slow-padding` | length | TraceWaterfall | no |  | Inline padding of the Slowest tag of a trace waterfall |
| `trace-waterfall-slow-font-size` | length | TraceWaterfall | no |  | Text size of the Slowest tag of a trace waterfall |
| `trace-waterfall-slow-letter-spacing` | length | TraceWaterfall | no |  | Letter spacing of the Slowest tag of a trace waterfall |
| `trace-waterfall-bar-fill-dark` | other | TraceWaterfall | no |  | Share of the kind color in the fill of a span bar in the dark scheme, a percentage; the light value by default |
| `trace-waterfall-bar-edge-dark` | other | TraceWaterfall | no |  | Share of the kind color in the hairline edge of a span bar in the dark scheme, a percentage; the light value by default |
| `trace-waterfall-failed-mark-mix` | other | TraceWaterfall | no |  | Share of the danger color in the mark of a failed call on a folded bar of a trace waterfall, a percentage |
| `trace-waterfall-failed-mark-base` | color | TraceWaterfall | no |  | Color the danger color is mixed into for the mark of a failed call on a folded bar; transparent by default, a surface makes it opaque |
| `trace-waterfall-open-bg` | color | TraceWaterfall | no |  | Background of the row whose details are open in a trace waterfall |
| `trace-waterfall-value-font-size` | length | TraceWaterfall | no |  | Text size of the duration and cost label of a span bar of a trace waterfall |
| `trace-waterfall-value-line-height` | length | TraceWaterfall | no |  | Line height of the duration and cost label of a span bar of a trace waterfall |
| `trace-waterfall-body-padding-end` | length | TraceWaterfall | no |  | Space under the last span row of a trace waterfall, where the tree guides stop |
| `trace-waterfall-step-row-height` | length | TraceWaterfall | no |  | Height of a step row in `view="cost"` and `view="plan"` of a trace waterfall; the span row height by default |
| `trace-waterfall-number-width` | length | TraceWaterfall | no |  | Width of one number column (In, Out, Cost, Time) in `view="cost"` of a trace waterfall |
| `trace-waterfall-number-gap` | length | TraceWaterfall | no |  | Space between the number columns in `view="cost"` of a trace waterfall |
| `trace-waterfall-out-fill` | other | TraceWaterfall | no |  | Share of the kind color in the output-token part of a bar on the tokens axis of a trace waterfall, a percentage such as 20% |
| `trace-waterfall-over-fill` | other | TraceWaterfall | no |  | Share of the warning color in the part of a step bar past its plan in `view="plan"` of a trace waterfall, a percentage; the bar fill by default |
| `trace-waterfall-actual-color` | color | TraceWaterfall | no |  | Color of the bars of what really ran in `view="plan"` of a trace waterfall |
| `trace-waterfall-expected-bg` | color | TraceWaterfall | no |  | Fill of the expected bar of a queued step in `view="plan"` of a trace waterfall |
| `trace-waterfall-ghost-color` | color | TraceWaterfall | no |  | Color of the dashed planned bar, the planned finish line and the plan swatch in `view="plan"` of a trace waterfall |
| `trace-waterfall-plan-value-color` | color | TraceWaterfall | no |  | Text color of the duration next to a started step in `view="plan"` of a trace waterfall |
| `trace-waterfall-plan-stats-gap` | length | TraceWaterfall | no |  | Space between Time and Cost in the header of `view="plan"` of a trace waterfall |
| `trace-waterfall-gap-fill` | other | TraceWaterfall | no |  | Share of the warning or success color in the band between the planned and the expected finish in `view="plan"` of a trace waterfall, a percentage such as 7% |
| `trace-waterfall-foot-height` | length | TraceWaterfall | no |  | Minimum height of the footer with the legend and the finish chips in `view="plan"` of a trace waterfall |
| `trace-waterfall-step-done-color` | color | TraceWaterfall | no |  | Color of the check before a finished step in `view="plan"` of a trace waterfall; the success color by default |
| `trace-waterfall-delta-font-size` | length | TraceWaterfall | no |  | Text size of the `+12s` / `−4s` tag next to a step bar in `view="plan"` of a trace waterfall |
| `trace-waterfall-early-color` | color | TraceWaterfall | no |  | Text color of what finished ahead of plan – the `−4s` tag, the ahead verdict and an early ETA chip – in `view="plan"` of a trace waterfall |
| `review-queue-actions-padding` | length | ReviewQueue | no |  | Padding of the review queue footer with Approve, Edit, Reject and Skip |
| `review-queue-age-lift` | length | ReviewQueue | no |  | Space under the waiting time of a queue row; one line lifts it onto the title line |
| `review-queue-ask-gap` | length | ReviewQueue | no |  | Space between the title and the Why line in the review queue detail |
| `review-queue-body-line-height` | length | ReviewQueue | no |  | Line height of a text proposal in the review queue detail |
| `review-queue-chip-line-height` | length | ReviewQueue | no |  | Line height of the source chips and the note source of the review queue |
| `review-queue-detail-gap` | length | ReviewQueue | no |  | Space between the agent line, the ask, the proposal and the sources of the review queue detail |
| `review-queue-detail-padding` | length | ReviewQueue | no |  | Padding of the item open in the review queue detail |
| `review-queue-diff-padding-y` | length | ReviewQueue | no |  | Space above and below the diff lines of a file in the review queue; the diff sits flush in the file card |
| `review-queue-file-head-height` | length | ReviewQueue | no |  | Height of a file head of a code change in the review queue |
| `review-queue-file-head-padding` | length | ReviewQueue | no |  | Padding of a file head of a code change in the review queue |
| `review-queue-files-radius` | length | ReviewQueue | no |  | Corner radius of the card with the files of a code change in the review queue |
| `review-queue-filter-gap` | length | ReviewQueue | no |  | Space between the filter pills above the rows of the review queue |
| `review-queue-filter-indicator-bg` | color | ReviewQueue | no |  | Fill of the selected filter pill of the review queue |
| `review-queue-filter-indicator-shadow` | shadow | ReviewQueue | no |  | Edge and lift of the selected filter pill of the review queue |
| `review-queue-filter-item-shadow` | shadow | ReviewQueue | no |  | Edge of every filter pill of the review queue |
| `review-queue-filter-padding` | length | ReviewQueue | no |  | Padding of a filter pill of the review queue on a mouse; touch keeps the 40px target |
| `review-queue-flag-radius` | length | ReviewQueue | no |  | Corner radius of a flagged span the agent is unsure about in the review queue |
| `review-queue-head-gap` | length | ReviewQueue | no |  | Space between the title, the progress and the last decision in the review queue head |
| `review-queue-head-min-height` | length | ReviewQueue | no |  | Minimum height of the review queue head |
| `review-queue-head-padding` | length | ReviewQueue | no |  | Padding of the review queue head |
| `review-queue-height` | length | ReviewQueue | no |  | Height of the review queue workspace while the queue sits beside the item |
| `review-queue-keys-display` | other | ReviewQueue | no |  | Display of the key hints inside the review queue buttons; none hides them |
| `review-queue-list-padding` | length | ReviewQueue | no |  | Padding around the rows of the review queue |
| `review-queue-narrow-list-height` | length | ReviewQueue | no |  | Height of the rows area of the review queue stacked above the detail on a narrow screen; none lets the rail height decide |
| `review-queue-note-padding` | length | ReviewQueue | no |  | Padding of the agent's note on a flagged span of the review queue, inside the 4px of the popover |
| `review-queue-note-width` | length | ReviewQueue | no |  | Maximum width of the agent's note on a flagged span of the review queue |
| `review-queue-progress-fill` | color | ReviewQueue | no |  | Fill of the reviewed part of the progress track in the review queue head |
| `review-queue-progress-fill-edge` | shadow | ReviewQueue | no |  | Inset edge of the reviewed part of the progress track in the review queue head |
| `review-queue-quote-gap` | length | ReviewQueue | no |  | Space between the rule and the text of a text proposal in the review queue |
| `review-queue-radius` | length | ReviewQueue | no |  | Corner radius of the review queue workspace |
| `review-queue-rail-bg` | color | ReviewQueue | no |  | Background of the queue column of the review queue |
| `review-queue-rail-head-bg` | color | ReviewQueue | no |  | Background of the filters above the rows of the review queue |
| `review-queue-rail-head-padding` | length | ReviewQueue | no |  | Padding around the filters of the review queue |
| `review-queue-rail-narrow-height` | length | ReviewQueue | no |  | Maximum height of the queue above the item when the review queue is narrow |
| `review-queue-rail-width` | length | ReviewQueue | no |  | Width of the queue column of the review queue |
| `review-queue-row-inset` | length | ReviewQueue | no |  | Space around each row of the review queue |
| `review-queue-row-min-height` | length | ReviewQueue | no |  | Minimum height of a row of the review queue |
| `review-queue-row-min-height-touch` | length | ReviewQueue | no |  | Minimum height of a row of the review queue on touch screens |
| `review-queue-row-radius` | length | ReviewQueue | no |  | Corner radius of a row of the review queue |
| `review-queue-row-selected-bg` | color | ReviewQueue | no |  | Background of the open row of the review queue |
| `review-queue-row-selected-shadow` | shadow | ReviewQueue | no |  | Edge of the open row of the review queue |
| `review-queue-sources-gap` | length | ReviewQueue | no |  | Space between the source chips of a review queue item |
| `review-queue-title-font-size` | length | ReviewQueue | no |  | Font size of the title of the item open in the review queue |
| `review-queue-title-line-height` | length | ReviewQueue | no |  | Line height of the title of the item open in the review queue |
| `review-queue-track-height` | length | ReviewQueue | no |  | Height of the progress track in the review queue head |
| `review-queue-track-width` | length | ReviewQueue | no |  | Width of the progress track in the review queue head |
| `review-queue-who-gap` | length | ReviewQueue | no |  | Space between the agent avatar and its name in the review queue detail |
| `change-ledger-header-gap` | length | ChangeLedger | no |  | Space between the header and the card of a change ledger |
| `change-ledger-mark-color` | color | ChangeLedger | no |  | Color of the ledger icon before the title of a change ledger |
| `change-ledger-title-font-size` | length | ChangeLedger | no |  | Text size of the title, the agent and the header row of a change ledger |
| `change-ledger-title-line-height` | length | ChangeLedger | no |  | Line height of the header row of a change ledger |
| `change-ledger-title-color` | color | ChangeLedger | no |  | Text color of the title of a change ledger |
| `change-ledger-row-height` | length | ChangeLedger | no |  | Fixed height of a change row of a change ledger |
| `change-ledger-row-padding` | length | ChangeLedger | no |  | Padding of a change row of a change ledger |
| `change-ledger-row-gap` | length | ChangeLedger | no |  | Space between the icon, the text and the time of a change row |
| `change-ledger-row-radius` | length | ChangeLedger | no |  | Corner radius of the highlight behind a change row of a change ledger |
| `change-ledger-row-hover-bg` | color | ChangeLedger | no |  | Background of a change row under the mouse pointer |
| `change-ledger-icon-size` | length | ChangeLedger | no |  | Size of the tile with the logo of the system on a change row |
| `change-ledger-icon-radius` | length | ChangeLedger | no |  | Corner radius of the tile with the logo of the system on a change row |
| `change-ledger-rule-display` | other | ChangeLedger | no |  | CSS display of the hairline between change rows; none hides the lines |
| `change-ledger-end-min-width` | length | ChangeLedger | no |  | Minimum width of the slot that holds the time, Undo and the flags of a change row |
| `approval-queue-after-padding` | length | ApprovalQueue | no |  | Space above the line with the held steps and the pager under the approval stack |
| `approval-queue-bar-padding` | length | ApprovalQueue | no |  | Padding of the heading row of the approval queue summary |
| `approval-queue-empty-bg` | color | ApprovalQueue | no |  | Background of the approval queue area when nothing is open |
| `approval-queue-empty-icon-gap` | length | ApprovalQueue | no |  | Space between the mark and the text of the approval queue area when nothing is open |
| `approval-queue-empty-icon-size` | length | ApprovalQueue | no |  | Size of the mark of the approval queue area when nothing is open |
| `approval-queue-empty-min-height` | length | ApprovalQueue | no |  | Minimum height of the approval queue area when nothing is open |
| `approval-queue-empty-tile-bg` | color | ApprovalQueue | no |  | Background of the tile behind the mark of the approval queue area when nothing is open |
| `approval-queue-empty-tile-size` | length | ApprovalQueue | no |  | Size of the tile behind the mark of the approval queue area when nothing is open |
| `approval-queue-mark-success-color` | color | ApprovalQueue | no |  | Colour of the check of an allowed request in the decided list of an approval queue |
| `approval-queue-mark-success-fill` | color | ApprovalQueue | no |  | Disc behind the check of an allowed request in the decided list of an approval queue |
| `approval-queue-mark-declined-fill` | color | ApprovalQueue | no |  | Disc behind the cross of a declined request in the decided list of an approval queue |
| `approval-queue-mark-declined-scale` | number | ApprovalQueue | no |  | Size of the cross of a declined request against its disc in the decided list of an approval queue |
| `approval-queue-card-title-font-size` | length | ApprovalQueue | no |  | Text size of the title of the request on top of the approval stack |
| `approval-queue-card-title-line-height` | length | ApprovalQueue | no |  | Line height of the title of the request on top of the approval stack |
| `approval-queue-gap` | length | ApprovalQueue | no |  | Space between the summary, the stack and the decided list of an approval queue |
| `approval-queue-mark-display` | other | ApprovalQueue | no |  | Whether the stack icon before the approval queue heading is shown |
| `approval-queue-max-width` | length | ApprovalQueue | no |  | Widest the approval queue grows in its container |
| `approval-queue-peek` | length | ApprovalQueue | no |  | How far each waiting card behind the top one peeks out of the approval stack |
| `approval-queue-peek-inset` | length | ApprovalQueue | no |  | How much narrower each waiting card behind the top one is on either side |
| `approval-queue-row-gap` | length | ApprovalQueue | no |  | Space between the rows of decided requests in an approval queue |
| `approval-queue-row-height` | length | ApprovalQueue | no |  | Minimum height of a decided request row in an approval queue |
| `approval-queue-row-indent` | length | ApprovalQueue | no |  | Left padding of the opened details of a decided request, aligned with its title |
| `approval-queue-row-padding` | length | ApprovalQueue | no |  | Padding of the head of a decided request row in an approval queue |
| `approval-queue-row-title-weight` | number | ApprovalQueue | no |  | Font weight of the title of a decided request row in an approval queue |
| `approval-queue-decided-offset` | length | ApprovalQueue | no |  | Extra offset above the Decided list of an approval queue, negative to pull it closer to the stack |
| `approval-queue-stats-padding` | length | ApprovalQueue | no |  | Padding of the counters row of the approval queue summary |
| `approval-queue-well-bg` | color | ApprovalQueue | no |  | Background of the arguments well of a decided request |
| `approval-queue-well-shadow` | shadow | ApprovalQueue | no |  | Inner edge of the arguments well of a decided request |
| `research-progress-bg` | color | ResearchProgress | no |  | Surface of the research card, also the ring around cite tiles and the fill of the wire ports |
| `research-progress-body-padding` | length | ResearchProgress | no |  | Padding around the two columns of the research card |
| `research-progress-cite-overlap` | length | ResearchProgress | no |  | Space between the cite tiles of a section; a negative value stacks them |
| `research-progress-column-gap` | length | ResearchProgress | no |  | Space between the source column and the report column, where the wire runs |
| `research-progress-column-head-inline` | length | ResearchProgress | no |  | Side padding of the Sources and Report heads |
| `research-progress-columns` | other | ResearchProgress | no |  | Grid columns of the source and report columns on a wide card |
| `research-progress-done-check-size` | length | ResearchProgress | no |  | Size of the check of a written section |
| `research-progress-done-check-stroke` | number | ResearchProgress | no |  | Stroke width of the check of a written section |
| `research-progress-done-mark-color` | color | ResearchProgress | no |  | Color of the check of a written section |
| `research-progress-done-mark-fill` | color | ResearchProgress | no |  | Fill of the disc behind the check of a written section |
| `research-progress-done-mark-size` | length | ResearchProgress | no |  | Side of the disc that holds the check of a written section |
| `research-progress-done-time-display` | other | ResearchProgress | no |  | CSS display of the elapsed time once the run is done; none hides it |
| `research-progress-foot-height` | length | ResearchProgress | no |  | Minimum height of the footer with the counters |
| `research-progress-foot-padding` | length | ResearchProgress | no |  | Padding of the footer with the counters |
| `research-progress-head-height` | length | ResearchProgress | no |  | Minimum height of the header with the agent, the time and Stop |
| `research-progress-head-padding` | length | ResearchProgress | no |  | Padding of the header with the agent, the time and Stop |
| `research-progress-inline` | length | ResearchProgress | no |  | Side padding of the error row under the header |
| `research-progress-mark-bg` | color | ResearchProgress | no |  | Background of the highlighted words in the quoted passage of the source card |
| `research-progress-mark-color` | color | ResearchProgress | no |  | Text color of the highlighted words in the quoted passage |
| `research-progress-mark-padding` | length | ResearchProgress | no |  | Padding around the highlighted words in the quoted passage |
| `research-progress-mark-radius` | length | ResearchProgress | no |  | Corner radius of the highlighted words in the quoted passage |
| `research-progress-model-bg` | color | ResearchProgress | no |  | Background of the model chip after the agent name |
| `research-progress-model-radius` | length | ResearchProgress | no |  | Corner radius of the model chip after the agent name |
| `research-progress-number-color` | color | ResearchProgress | no |  | Color of the numbers in the footer counters |
| `research-progress-queued-opacity` | number | ResearchProgress | no |  | Opacity of the logo tile of queued and skipped sources |
| `research-progress-quote-radius` | length | ResearchProgress | no |  | Corner radius of the quoted passage in the source card |
| `research-progress-quote-shadow` | shadow | ResearchProgress | no |  | Edge of the quoted passage in the source card |
| `research-progress-radius` | length | ResearchProgress | no |  | Corner radius of the research card |
| `research-progress-ring-color` | color | ResearchProgress | no |  | Color of the written part of the sections ring in the footer |
| `research-progress-ring-track` | color | ResearchProgress | no |  | Color of the track of the sections ring in the footer |
| `research-progress-section-active-bg` | color | ResearchProgress | no |  | Background of the section being written |
| `research-progress-section-active-shadow` | shadow | ResearchProgress | no |  | Edge of the section being written |
| `research-progress-section-bg` | color | ResearchProgress | no |  | Background of a report section |
| `research-progress-section-border` | other | ResearchProgress | no |  | Border of a report section |
| `research-progress-section-gap` | length | ResearchProgress | no |  | Space between the report sections |
| `research-progress-section-padding` | length | ResearchProgress | no |  | Padding of a report section |
| `research-progress-section-queued-bg` | color | ResearchProgress | no |  | Background of a section waiting for sources |
| `research-progress-section-queued-shadow` | shadow | ResearchProgress | no |  | Edge of a section waiting for sources |
| `research-progress-section-radius` | length | ResearchProgress | no |  | Corner radius of a report section |
| `research-progress-section-shadow` | shadow | ResearchProgress | no |  | Edge of a report section |
| `research-progress-section-text-gap` | length | ResearchProgress | no |  | Space between the state mark and the text of a report section |
| `research-progress-source-active-bg` | color | ResearchProgress | no |  | Background of the source being read |
| `research-progress-source-gap` | length | ResearchProgress | no |  | Space between the logo, the text and the state of a source row |
| `research-progress-source-height` | length | ResearchProgress | no |  | Height of a source row; the source list is a whole number of rows tall |
| `research-progress-source-hover-bg` | color | ResearchProgress | no |  | Background of a source row under the pointer |
| `research-progress-source-line-height` | length | ResearchProgress | no |  | Line height of the source title |
| `research-progress-source-open-bg` | color | ResearchProgress | no |  | Background of the source row whose card is open |
| `research-progress-source-open-shadow` | shadow | ResearchProgress | no |  | Edge of the source row whose card is open |
| `research-progress-source-padding` | length | ResearchProgress | no |  | Padding of a source row |
| `research-progress-source-radius` | length | ResearchProgress | no |  | Corner radius of a source row |
| `research-progress-spinner-color` | color | ResearchProgress | no |  | Color of the ring of the source being read and the mark of the section being written |
| `research-progress-stat-gap` | length | ResearchProgress | no |  | Space between the counters in the footer |
| `research-progress-wire-color` | color | ResearchProgress | no |  | Color of the wire from the source being read to the section being written |
| `research-progress-wire-display` | other | ResearchProgress | no |  | CSS display of the wire between the columns; none hides it |
| `source-list-card-bg` | color | SourceList | no |  | Background of a source card in a source list |
| `source-list-card-radius` | length | SourceList | no |  | Corner radius of a source card and of the +N tile in a source list |
| `source-list-card-padding` | length | SourceList | no |  | Padding of a source card and of the +N tile in a source list |
| `source-list-card-active-bg` | color | SourceList | no |  | Background of a source card that is pointed at or lit by its citation |
| `source-list-card-active-shadow` | shadow | SourceList | no |  | Shadow of a source card that is pointed at or lit by its citation |
| `source-list-number-color` | color | SourceList | no |  | Color of the number in the corner of a source card |
| `source-list-number-font-size` | length | SourceList | no |  | Text size of the number in the corner of a source card |
| `source-list-number-active-color` | color | SourceList | no |  | Color of the number of a source card that is pointed at or lit by its citation |
| `source-list-number-letter-spacing` | length | SourceList | no |  | Letter spacing of the number in the corner of a source card |
| `source-list-tile-width` | length | SourceList | no |  | Width of the +N tile that holds the sources which do not fit the row |
| `source-list-chip-height` | length | SourceList | no |  | Height of a source chip in the chips layout |
| `source-list-chip-border` | color | SourceList | no |  | Border color of a source chip in the chips layout |
| `source-list-chip-shadow` | shadow | SourceList | no |  | Inset edge of a source chip in the chips layout |
| `source-list-chip-radius` | length | SourceList | no |  | Corner radius of a source chip in the chips layout |
| `source-list-chip-active-bg` | color | SourceList | no |  | Background of a source chip that is pointed at or lit by its citation |
| `source-list-chip-more-caption-display` | other | SourceList | no |  | Display of the word "more" after +N in the chips layout; none leaves only +N |
| `source-list-dim-opacity` | number | SourceList | no |  | Opacity of the favicon of a source that is not lit while another one is |
| `source-list-summary-overlap` | length | SourceList | no |  | Space between the icons of the summary head; a negative value stacks them |
| `source-list-summary-ring` | length | SourceList | no |  | Width of the surface ring that separates stacked icons in the summary head |
| `citation-chip-bg` | color | CitationChip | no |  | Background of an inline citation chip at rest |
| `citation-chip-shadow` | shadow | CitationChip | no |  | Inset edge of an inline citation chip |
| `citation-chip-radius` | length | CitationChip | no |  | Corner radius of an inline citation chip |
| `citation-chip-number-size` | length | CitationChip | no |  | Height and minimum width of a numbered citation marker |
| `citation-chip-number-font-size` | length | CitationChip | no |  | Text size of the number in a numbered citation marker |
| `citation-chip-number-color` | color | CitationChip | no |  | Color of the source number in a citation preview |
| `citation-chip-dim-bg` | color | CitationChip | no |  | Background of a citation chip whose sources are not lit while another source is |
| `cited-text-gap` | length | CitedText | no |  | Space between the cited answer, its head line and its source cards |
| `cited-text-line-height` | length | CitedText | no |  | Line height of the text of a cited answer |
| `cited-text-tint` | color | CitedText | no |  | Tint behind a sentence whose citation or source is pointed at |
| `context-compaction-padding` | length | ContextCompaction | no |  | Padding inside the card of the context compaction panel |
| `context-compaction-header-gap` | length | ContextCompaction | no |  | Space between the header and the usage bar of the context compaction panel |
| `context-compaction-bar-size` | length | ContextCompaction | no |  | Height of the segmented usage bar of the context compaction panel |
| `context-compaction-meta-gap` | length | ContextCompaction | no |  | Space between the line with the token counts and the list of entries of the context compaction panel |
| `context-compaction-row-height` | length | ContextCompaction | no |  | Height of an entry row of the context compaction panel |
| `context-compaction-icon-size` | length | ContextCompaction | no |  | Size of the kind icon in an entry row of the context compaction panel |
| `context-compaction-footer-padding` | length | ContextCompaction | no |  | Padding of the footer with the colors and the Compact now button of the context compaction panel |
| `context-compaction-swatch-radius` | length | ContextCompaction | no |  | Corner radius of the color squares in the legend of the context compaction panel |
| `context-compaction-swatch-size` | length | ContextCompaction | no |  | Size of the color squares in the legend of the context compaction panel |
| `context-compaction-bar-gap` | length | ContextCompaction | no |  | Gap between the slices of the usage bar of the context compaction panel |
| `context-compaction-user-icon-color` | color | ContextCompaction | no |  | Color of the icon of the person's messages in the list of the context compaction panel, the color of the person's messages by default |
| `context-compaction-system-color` | color | ContextCompaction | no |  | Color of system prompt entries in the bar, the icons and the legend of the context compaction panel |
| `context-compaction-tools-color` | color | ContextCompaction | no |  | Color of tool definition entries in the bar and the icons of the context compaction panel |
| `context-compaction-user-color` | color | ContextCompaction | no |  | Color of the person's messages in the bar, the icons and the legend of the context compaction panel |
| `context-compaction-assistant-color` | color | ContextCompaction | no |  | Color of the agent's messages in the bar, the icons and the legend of the context compaction panel |
| `context-compaction-tool-color` | color | ContextCompaction | no |  | Color of tool results in the bar, the icons and the legend of the context compaction panel |
| `context-compaction-file-color` | color | ContextCompaction | no |  | Color of files in the bar, the icons and the legend of the context compaction panel |
| `context-compaction-summary-color` | color | ContextCompaction | no |  | Color of summaries in the bar, the icons and the legend of the context compaction panel |
| `reasoning-summary-block-padding` | length | ReasoningSummary | no |  | Padding of each section of a reasoning summary card |
| `reasoning-summary-block-gap` | length | ReasoningSummary | no |  | Space between the header, the bar and the kinds of a reasoning summary |
| `reasoning-summary-title-font-size` | length | ReasoningSummary | no |  | Font size of the header and the total time of a reasoning summary |
| `reasoning-summary-title-line-height` | length | ReasoningSummary | no |  | Line height of the header and the total time of a reasoning summary |
| `reasoning-summary-bar-height` | length | ReasoningSummary | no |  | Height of the bar with one segment per step of a reasoning summary |
| `reasoning-summary-rest-bg` | color | ReasoningSummary | no |  | Track at the end of the bar that shows the time likely left while it reasons |
| `reasoning-summary-swatch-display` | other | ReasoningSummary | no |  | Display of the small colour square in front of a kind of step |
| `reasoning-summary-kind-icon-display` | other | ReasoningSummary | no |  | Display of the tinted icon tile in front of a kind of step |
| `reasoning-summary-models-padding` | length | ReasoningSummary | no |  | Padding of the list of models in a reasoning summary |
| `reasoning-summary-model-height` | length | ReasoningSummary | no |  | Minimum height of a model row in a reasoning summary |
| `reasoning-summary-effort-off` | color | ReasoningSummary | no |  | Colour of the unlit bars of the effort meter of a model |
| `reasoning-summary-footer-padding` | length | ReasoningSummary | no |  | Padding of the footer with the sources and the Steps toggle |
| `reasoning-summary-stack-offset` | length | ReasoningSummary | no |  | Offset between the stacked source logos in the footer, negative to overlap |
| `reasoning-summary-list-padding` | length | ReasoningSummary | no |  | Padding of the Sources and Steps lists under the footer |
| `reasoning-summary-row-height` | length | ReasoningSummary | no |  | Minimum height of a row in the Sources and Steps lists |
| `reasoning-summary-details-indent` | length | ReasoningSummary | no |  | Start padding of the details under a model row, so they line up under its name |
| `reasoning-summary-mark-color` | color | ReasoningSummary | no |  | Colour of the mark in front of the header of a finished reasoning summary |
| `reasoning-summary-search-color` | color | ReasoningSummary | no |  | Colour of search steps in the bar, the kinds and the lists |
| `reasoning-summary-read-color` | color | ReasoningSummary | no |  | Colour of read steps in the bar, the kinds and the lists |
| `reasoning-summary-analyze-color` | color | ReasoningSummary | no |  | Colour of analyze steps in the bar, the kinds and the lists |
| `reasoning-summary-plan-color` | color | ReasoningSummary | no |  | Colour of plan steps in the bar, the kinds and the lists |
| `reasoning-summary-code-color` | color | ReasoningSummary | no |  | Colour of code steps in the bar, the kinds and the lists |
| `reasoning-summary-test-color` | color | ReasoningSummary | no |  | Colour of test steps in the bar, the kinds and the lists |
| `reasoning-summary-other-color` | color | ReasoningSummary | no |  | Colour of steps of a kind without a colour of its own |
| `commands-help-body-align` | other | CommandsHelp | no |  | Vertical alignment of the command usage and its shortcut in a command row |
| `commands-help-body-column-gap` | length | CommandsHelp | no |  | Space between the command usage and its shortcut when the shortcut sits on the right |
| `commands-help-body-display` | other | CommandsHelp | no |  | Layout of a command row, grid to put the shortcut in its own right column |
| `commands-help-count-color` | color | CommandsHelp | no |  | Color of the counter after a tab label |
| `commands-help-count-font-weight` | other | CommandsHelp | no |  | Font weight of the counter after a tab label |
| `commands-help-count-offset` | length | CommandsHelp | no |  | Gap between a tab label and its counter |
| `commands-help-count-paren-display` | other | CommandsHelp | no |  | Display of the parentheses around the counter of a tab, none to show a bare number |
| `commands-help-count-variant` | other | CommandsHelp | no |  | Numeric glyphs of the counter after a tab label, tabular-nums to align digits |
| `commands-help-description-font-size` | length | CommandsHelp | no |  | Font size of the description under a command |
| `commands-help-description-line-height` | length | CommandsHelp | no |  | Line height of the description under a command |
| `commands-help-group-color` | color | CommandsHelp | no |  | Text color of a group title in the commands and shortcuts lists |
| `commands-help-group-font-size` | length | CommandsHelp | no |  | Font size of a group title in the commands and shortcuts lists |
| `commands-help-group-letter-spacing` | length | CommandsHelp | no |  | Letter spacing of a group title, widened for an uppercase eyebrow |
| `commands-help-group-line-height` | length | CommandsHelp | no |  | Line height of a group title in the commands and shortcuts lists |
| `commands-help-group-padding` | length | CommandsHelp | no |  | Padding around a group title in the commands and shortcuts lists |
| `commands-help-group-transform` | other | CommandsHelp | no |  | Text transform of a group title, uppercase for an eyebrow |
| `commands-help-groups-gap` | length | CommandsHelp | no |  | Space between the groups of the commands and shortcuts lists |
| `commands-help-head-display` | other | CommandsHelp | no |  | Display of the wrapper around the usage and the shortcut, contents to lay them out in the row grid |
| `commands-help-hint-display` | other | CommandsHelp | no |  | Display of the shortcut next to a command, none to hide it on touch screens |
| `commands-help-row-padding` | length | CommandsHelp | no |  | Padding of a command or shortcut row that is not clickable |
| `commands-help-shortcut-font-size` | length | CommandsHelp | no |  | Font size of the description of a keyboard shortcut |
| `commands-help-shortcut-line-height` | length | CommandsHelp | no |  | Line height of the description of a keyboard shortcut |
| `commands-help-usage-bg` | color | CommandsHelp | no |  | Background of the command usage, transparent to drop the code chip |
| `commands-help-usage-color` | color | CommandsHelp | no |  | Text color of the command usage such as /review <path> |
| `commands-help-usage-font-size` | length | CommandsHelp | no |  | Font size of the command usage such as /review <path> |
| `commands-help-usage-line-height` | length | CommandsHelp | no |  | Line height of the command usage such as /review <path> |
| `commands-help-usage-padding` | length | CommandsHelp | no |  | Padding of the command usage, zero when it is plain text |
| `commands-help-usage-wrap` | other | CommandsHelp | no |  | How a long command usage breaks, anywhere to wrap inside a narrow row |
| `memory-file-detail-icon-color` | color | MemoryFileDetail | no |  | Color of the file icon next to the memory file name |
| `memory-file-detail-icon-size` | length | MemoryFileDetail | no |  | Size of the file icon next to the memory file name |
| `memory-file-detail-padding` | length | MemoryFileDetail | no |  | Padding around the memory file view |
| `memory-file-detail-tile-bg` | color | MemoryFileDetail | no |  | Background of the tile behind the memory file icon |
| `memory-file-detail-tile-display` | other | MemoryFileDetail | no |  | Display of the tile behind the memory file icon, contents when there is no tile |
| `memory-file-detail-tile-radius` | length | MemoryFileDetail | no |  | Corner radius of the tile behind the memory file icon |
| `memory-file-detail-tile-shadow` | shadow | MemoryFileDetail | no |  | Shadow ring of the tile behind the memory file icon |
| `memory-file-detail-tile-size` | length | MemoryFileDetail | no |  | Size of the tile behind the memory file icon |
| `memory-file-detail-title-color` | color | MemoryFileDetail | no |  | Text color of the memory file name |
| `memory-file-detail-title-font-size` | length | MemoryFileDetail | no |  | Font size of the memory file name |
| `memory-file-detail-title-font-weight` | number | MemoryFileDetail | no |  | Font weight of the memory file name |
| `memory-file-detail-title-overflow` | other | MemoryFileDetail | no |  | Overflow of the file name, hidden to cut a long name with an ellipsis |
| `memory-file-detail-title-white-space` | other | MemoryFileDetail | no |  | Wrapping of the file name, nowrap to keep it on one line |
| `memory-file-detail-title-line-height` | length | MemoryFileDetail | no |  | Line height of the memory file name |
| `memory-panel-fact-font-weight` | number | MemoryPanel | no |  | Font weight of the remembered sentence in facts mode |
| `memory-panel-fact-paused-color` | color | MemoryPanel | no |  | Text color of the sentence of a paused fact in facts mode; keep it at 4.5:1 or more against the panel |
| `memory-panel-fact-add-height` | length | MemoryPanel | no |  | Minimum height of the New memory row at the bottom of facts mode |
| `memory-panel-fact-add-color` | color | MemoryPanel | no |  | Text color of the New memory row at the bottom of facts mode |
| `memory-panel-create-bg` | color | MemoryPanel | no |  | Deprecated alias of `--ae-entity-list-create-bg` for the New file button; set the shared token instead |
| `memory-panel-create-color` | color | MemoryPanel | no |  | Deprecated alias of `--ae-entity-list-create-color` for the New file button; set the shared token instead |
| `memory-panel-create-hover-bg` | color | MemoryPanel | no |  | Deprecated alias of `--ae-entity-list-create-hover-bg` for the New file button; set the shared token instead |
| `output-style-picker-card-padding` | length | OutputStylePicker | no |  | Padding of an output style card |
| `output-style-picker-example-bg` | color | OutputStylePicker | no |  | Background of the sample answer on an output style card |
| `output-style-picker-example-color` | color | OutputStylePicker | no |  | Text color of the sample answer on an output style card |
| `output-style-picker-example-edge` | other | OutputStylePicker | no |  | Border on the start side of the sample answer, a quote line in Default |
| `output-style-picker-example-font-style` | other | OutputStylePicker | no |  | Font style of the sample answer, italic in Default |
| `output-style-picker-example-gap` | length | OutputStylePicker | no |  | Extra space above the sample answer on an output style card |
| `output-style-picker-example-line-height` | length | OutputStylePicker | no |  | Line height of the sample answer on an output style card |
| `output-style-picker-example-padding-block` | length | OutputStylePicker | no |  | Top and bottom padding of the sample answer on an output style card |
| `output-style-picker-example-padding-inline` | length | OutputStylePicker | no |  | Start and end padding of the sample answer on an output style card |
| `output-style-picker-example-radius` | length | OutputStylePicker | no |  | Corner radius of the sample answer on an output style card |
| `output-style-picker-example-shadow` | shadow | OutputStylePicker | no |  | Inset ring of the sample answer on an output style card |
| `status-panel-code-bg` | color | StatusPanel | no |  | Background of the version and paths in the status summary, transparent to drop the chip |
| `status-panel-code-font-size` | length | StatusPanel | no |  | Font size of the version and paths in the status summary |
| `status-panel-code-padding` | length | StatusPanel | no |  | Padding of the version and paths in the status summary |
| `status-panel-number-variant` | other | StatusPanel | no |  | Numeric glyphs of token counts in the status summary, tabular-nums to align digits |
| `status-panel-title-color` | color | StatusPanel | no |  | Text color of the Status heading |
| `status-panel-title-font-size` | length | StatusPanel | no |  | Font size of the Status heading |
| `status-panel-title-line-height` | length | StatusPanel | no |  | Line height of the Status heading |
| `theme-customizer-label-font-size` | length | AiKitThemeCustomizer | no |  | Font size of a section label such as Color or Radius in the theme customizer |
| `theme-customizer-label-font-weight` | number | AiKitThemeCustomizer | no |  | Font weight of a section label in the theme customizer |
| `theme-customizer-label-line-height` | length | AiKitThemeCustomizer | no |  | Line height of a section label in the theme customizer |
| `theme-customizer-option-font-size` | length | AiKitThemeCustomizer | no |  | Font size of an option pill in the theme customizer |
| `theme-customizer-option-height` | length | AiKitThemeCustomizer | no |  | Height of an option pill in the theme customizer |
| `theme-customizer-option-hover-bg` | color | AiKitThemeCustomizer | no |  | Background of an option pill under the pointer |
| `theme-customizer-option-radius` | length | AiKitThemeCustomizer | no |  | Corner radius of an option pill in the theme customizer |
| `theme-customizer-option-selected-bg` | color | AiKitThemeCustomizer | no |  | Background of the selected option pill in the theme customizer |
| `theme-customizer-option-shadow` | shadow | AiKitThemeCustomizer | no |  | Ring around every option pill in the theme customizer |
| `theme-customizer-options-offset` | length | AiKitThemeCustomizer | no |  | Start margin of a row of option pills, negative to align the labels with the text above |
| `theme-customizer-title-font-size` | length | AiKitThemeCustomizer | no |  | Font size of the theme customizer heading |
| `theme-customizer-title-line-height` | length | AiKitThemeCustomizer | no |  | Line height of the theme customizer heading |
| `chat-launcher-control-ease` | other | ChatLauncher | no |  | Timing function of the launcher button press and of its icon giving way to the close mark |
| `chat-launcher-panel-ease` | other | ChatLauncher | no |  | Timing function of the chat panel opening and closing from its corner |
| `chat-launcher-panel-radius` | length | ChatLauncher | no |  | Corner radius of the floating chat panel |
| `chat-launcher-panel-shadow` | shadow | ChatLauncher | no |  | Shadow of the floating chat panel in light and dark |
| `chat-launcher-title-font-size` | length | ChatLauncher | no |  | Font size of the chat panel title |
| `memory-file-detail-markdown-h1-font-size` | length | MemoryFileDetail | no |  | Font size of a first-level heading in the file content, kept below the file title |
| `memory-file-detail-markdown-h2-font-size` | length | MemoryFileDetail | no |  | Font size of a second-level heading in the file content |
| `memory-file-detail-markdown-h3-font-size` | length | MemoryFileDetail | no |  | Font size of a third-level heading in the file content |
| `memory-file-detail-markdown-heading-font-weight` | number | MemoryFileDetail | no |  | Font weight of first- to third-level headings in the file content |
| `memory-file-detail-repeated-path-display` | other | MemoryFileDetail | no |  | Display of the path line when the path is just the file name already shown as the title, none to hide it |
| `status-panel-header-rule-display` | other | StatusPanel | no |  | Display of the divider under the panel title, block to show it |
| `status-panel-row-gap` | length | StatusPanel | no |  | Space between two summary rows |
| `status-panel-row-padding-block` | length | StatusPanel | no |  | Vertical padding of a summary row |
| `status-panel-row-rule-style` | other | StatusPanel | no |  | Style of the DataList line between two summary rows, solid to show it |
| `status-panel-value-line-min-height` | length | StatusPanel | no |  | Minimum height of one line of a list value, such as a memory file, so its first line sits level with the label |
| `status-panel-context-offset` | length | StatusPanel | no |  | Block margin of the context usage control, negative to keep its row as tall as the others |
| `status-panel-context-offset-touch` | length | StatusPanel | no |  | Block margin of the context usage control on coarse pointers |
| `status-panel-footer-min-height` | length | StatusPanel | no |  | Minimum height of the actions footer |
| `status-panel-footer-min-height-touch` | length | StatusPanel | no |  | Minimum height of the actions footer on coarse pointers |
| `status-panel-footer-justify` | other | StatusPanel | no |  | Horizontal alignment of the actions in the footer, flex-end to put them on the right |
| `status-panel-footer-rule-display` | other | StatusPanel | no |  | Display of the divider above the actions footer, block to show it |
| `output-style-picker-example-checked-bg` | color | OutputStylePicker | no |  | Background of the sample well on the selected card |
| `output-style-picker-disabled-opacity` | number | OutputStylePicker | no |  | Opacity of a card while the picker is disabled |
| `output-style-picker-disabled-cursor` | other | OutputStylePicker | no |  | Pointer over a card while the picker is disabled |
| `chat-launcher-press-overshoot` | number | ChatLauncher | no |  | Scale the button springs to after a press, 1 for a press without overshoot |
| `chat-launcher-press-scale` | number | ChatLauncher | no |  | Deepest scale of the button press that opens or closes the actions |
| `chat-launcher-press-duration` | duration | ChatLauncher | no |  | Duration of the button press that opens or closes the actions |
| `chat-launcher-active-scale` | number | ChatLauncher | no |  | Scale of the launcher button while it is held down |
| `chat-launcher-fade-ease` | other | ChatLauncher | no |  | Timing function of the button background and the icon fade |
| `chat-launcher-title-line-height` | length | ChatLauncher | no |  | Line height of the chat panel title |
| `diff-file-view-bg` | color | DiffFileView | no |  | Background of the card of a file diff |
| `diff-file-view-border-color` | color | DiffFileView | no |  | Color of the border of the card of a file diff |
| `diff-file-view-radius` | length | DiffFileView | no |  | Corner radius of the card of a file diff |
| `diff-file-view-shadow` | shadow | DiffFileView | no |  | Shadow of the card of a file diff |
| `diff-file-view-header-min-height` | length | DiffFileView | no |  | Minimum height of the header with the path of a file diff |
| `diff-file-view-header-padding` | length | DiffFileView | no |  | Padding of the header with the path of a file diff |
| `diff-file-view-title-basis` | length | DiffFileView | no |  | Width the icon, status and path of a file diff header keep before the counts and actions wrap to a second row |
| `diff-file-view-body-padding-block` | length | DiffFileView | no |  | Space above and below the rows of code of a file diff |
| `diff-file-view-line-height` | length | DiffFileView | no |  | Line height of a row of code of a file diff |
| `diff-file-view-number-color` | color | DiffFileView | no |  | Color of every line number of a file diff; unset colors added and removed numbers by kind |
| `diff-file-view-split-border-color` | color | DiffFileView | no |  | Color of the line between the old and the new side of a split file diff |
| `diff-file-view-split-border-width` | length | DiffFileView | no |  | Width of the line between the old and the new side of a split file diff |
| `diff-file-view-empty-bg` | color | DiffFileView | no |  | Background of the empty half of a row of a split file diff |
| `diff-file-view-word-radius` | length | DiffFileView | no |  | Corner radius of the highlight of a changed word inside a row of a file diff |
| `diff-file-view-gap-bg` | color | DiffFileView | no |  | Background of the row that expands collapsed unchanged lines of a file diff |
| `diff-file-view-gap-font` | font | DiffFileView | no |  | Font of the button that expands collapsed unchanged lines of a file diff |
| `diff-review-toolbar-min-height` | length | DiffReview | no |  | Minimum height of the toolbar of a review when it is not compact |
| `diff-review-meter-direction` | other | DiffReview | no |  | Flex direction of the viewed count and its bar in a review: column puts the bar under the count, row-reverse before it |
| `diff-review-meter-align` | other | DiffReview | no |  | Cross-axis alignment of the viewed count and its bar in a review |
| `diff-review-meter-gap` | length | DiffReview | no |  | Space between the viewed count and its bar in a review |
| `diff-review-progress-width` | length | DiffReview | no |  | Width of the bar of viewed files in the toolbar of a review |
| `diff-review-progress-width-compact` | length | DiffReview | no |  | Width of the bar of viewed files in the toolbar of a compact review |
| `diff-review-decision-bg` | color | DiffReview | no |  | Background of the Accept and Reject buttons of the open file while no decision is made; the tinted button background when unset |
| `diff-review-decision-color` | color | DiffReview | no |  | Text color of the Accept and Reject buttons of the open file while no decision is made |
| `diff-review-decision-border` | other | DiffReview | no |  | Border of the Accept and Reject buttons of the open file while no decision is made |
| `diff-review-decision-shadow` | shadow | DiffReview | no |  | Shadow of the Accept and Reject buttons of the open file while no decision is made |
| `diff-review-decision-hover-bg` | color | DiffReview | no |  | Hover background of the Accept and Reject buttons of the open file |
| `diff-review-decision-hover-shadow` | shadow | DiffReview | no |  | Hover shadow of the Accept and Reject buttons of the open file |
| `diff-review-compact-primary-bg` | color | DiffReview | no |  | Background of Accept all in a compact review; the light accent background when unset |
| `diff-review-compact-primary-color` | color | DiffReview | no |  | Text color of Accept all in a compact review |
| `diff-review-compact-primary-hover-bg` | color | DiffReview | no |  | Hover background of Accept all in a compact review |
| `session-list-pin-color` | color | SessionList | no |  | Color of the pin glyph next to the title of a pinned session |
| `session-list-grouped-pin-display` | other | SessionList | no |  | Display of the pin glyph inside the Pinned date group, none hides the repeat of the group label |
| `session-list-actions-duration` | duration | SessionList | no |  | Fade-in time of the row actions button on hover or focus, 0ms shows it at once |
| `session-preview-padding` | length | SessionPreview | no |  | Padding around the header and the messages of a session preview |
| `session-preview-meta-separator` | other | SessionPreview | no |  | Content drawn between the stats of a session preview, a quoted string such as a middle dot |
| `session-preview-meta-row-gap` | length | SessionPreview | no |  | Gap between wrapped lines of the stats of a session preview |
| `session-preview-meta-icon-display` | other | SessionPreview | no |  | Display of the small icons before the message count and the branch of a session preview |
| `session-preview-meta-numeric` | other | SessionPreview | no |  | Font variant numeric of the stats of a session preview, tabular-nums keeps digits aligned |
| `export-dialog-label-font-size` | length | ExportDialog | no |  | Font size of the Preview label above the export preview |
| `export-dialog-label-line-height` | length | ExportDialog | no |  | Line height of the Preview label above the export preview |
| `export-dialog-preview-radius` | length | ExportDialog | no |  | Corner radius of the scrolling well that holds the export preview |
| `export-dialog-preview-edge` | shadow | ExportDialog | no |  | Inset shadow that draws the edge of the export preview well |
| `export-dialog-narrow-action-flex` | other | ExportDialog | no |  | Flex of the Copy and Download buttons on a screen narrower than 36em, 1 1 0 splits the row between them |
| `permission-rules-title-font-size` | length | PermissionRulesPanel | no |  | Font size of the heading of the permission rules panel |
| `permission-rules-title-line-height` | length | PermissionRulesPanel | no |  | Line height of the heading of the permission rules panel |
| `permission-rules-title-color` | color | PermissionRulesPanel | no |  | Color of the heading of the permission rules panel |
| `permission-rules-count-display` | other | PermissionRulesPanel | no |  | CSS display of the rule count next to the heading of the permission rules panel; none hides it |
| `permission-rules-description-font-size` | length | PermissionRulesPanel | no |  | Font size of the line under the heading of the permission rules panel |
| `permission-rules-description-line-height` | length | PermissionRulesPanel | no |  | Line height of the line under the heading of the permission rules panel |
| `permission-rules-code-padding` | length | PermissionRulesPanel | no |  | Padding around a rule pattern and a denied input in the permission rules panel |
| `permission-rules-code-bg` | color | PermissionRulesPanel | no |  | Background behind a rule pattern and a denied input in the permission rules panel |
| `permission-rules-code-font-size` | length | PermissionRulesPanel | no |  | Font size of a rule pattern and a denied input in the permission rules panel |
| `permission-rules-code-line-height` | length | PermissionRulesPanel | no |  | Line height of a rule pattern and a denied input in the permission rules panel |
| `permission-rules-summary-display` | other | PermissionRulesPanel | no |  | CSS display of the summary line under the lists of the permission rules panel; none hides it |
| `permission-rules-summary-padding` | length | PermissionRulesPanel | no |  | Padding of the summary line under the lists of the permission rules panel |
| `permission-rules-allow-border` | other | PermissionRulesPanel | no |  | Border of the "Allow this" button on a recent denial in the permission rules panel |
| `permission-rules-allow-bg` | color | PermissionRulesPanel | no |  | Background of the "Allow this" button on a recent denial in the permission rules panel |
| `permission-rules-allow-color` | color | PermissionRulesPanel | no |  | Text color of the "Allow this" button on a recent denial in the permission rules panel |
| `permission-rules-allow-hover-bg` | color | PermissionRulesPanel | no |  | Hover background of the "Allow this" button on a recent denial in the permission rules panel |
| `permission-rule-wizard-example-radius` | length | AddPermissionRuleWizard | no |  | Corner radius of the rule example buttons in the add permission rule wizard |
| `permission-rule-input-warning-color` | color | PermissionRuleInput | no |  | Text color of the unknown tool and broad rule warning under the permission rule field |
| `permission-mode-description-line-height` | length | PermissionModeSelector | no |  | Line height of the description of the selected permission mode |
| `permission-mode-pill-gap` | length | PermissionModeSelector | no |  | Gap between the pills of `variant="pills"` |
| `permission-mode-pill-bg` | color | PermissionModeSelector | no |  | Background of the pills of `variant="pills"` that are not selected |
| `permission-mode-pill-shadow` | shadow | PermissionModeSelector | no |  | Shadow or hairline edge of the pills of `variant="pills"` that are not selected |
| `permission-mode-pill-hover-bg` | color | PermissionModeSelector | no |  | Background of a pill of `variant="pills"` under the mouse pointer |
| `permission-mode-pill-selected-bg` | color | PermissionModeSelector | no |  | Background of the selected pill of `variant="pills"` |
| `permission-mode-pill-selected-shadow` | shadow | PermissionModeSelector | no |  | Shadow and hairline edge of the selected pill of `variant="pills"` |
| `permission-mode-pill-danger-bg` | color | PermissionModeSelector | no |  | Background of the selected pill of `variant="pills"` when its mode is `dangerous`; the edge and text take the kit error and danger colors |
| `permission-mode-pill-radius` | length | PermissionModeSelector | no |  | Corner radius of the pills of `variant="pills"` |
| `hooks-panel-add-border` | other | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-create-border` for the Add hook button; set the shared token instead |
| `hooks-panel-add-bg` | color | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-create-bg` for the Add hook button; set the shared token instead |
| `hooks-panel-add-color` | color | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-create-color` for the Add hook button; set the shared token instead |
| `hooks-panel-add-hover-bg` | color | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-create-hover-bg` for the Add hook button; set the shared token instead |
| `hooks-panel-add-shadow` | shadow | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-create-shadow` for the Add hook button; set the shared token instead |
| `hooks-panel-add-shadow-hover` | shadow | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-create-shadow-hover` for the Add hook button; set the shared token instead |
| `hooks-panel-icon-color` | color | HooksPanel | no |  | Deprecated alias of `--ae-entity-list-icon-tile-color` for the icon of a hook row; set the shared token instead |
| `hooks-panel-title-font-size` | length | HooksPanel | no |  | Font size of the heading of the hooks panel |
| `hooks-panel-title-line-height` | length | HooksPanel | no |  | Line height of the heading of the hooks panel |
| `hooks-panel-title-color` | color | HooksPanel | no |  | Color of the heading of the hooks panel |
| `hooks-panel-count-display` | other | HooksPanel | no |  | CSS display of the hook count next to the heading of the hooks panel; none hides it |
| `hooks-panel-description-line-height` | length | HooksPanel | no |  | Line height of the line under the heading of the hooks panel |
| `hooks-panel-code-padding` | length | HooksPanel | no |  | Padding around the tool matcher of a hook in the hooks panel |
| `hooks-panel-code-bg` | color | HooksPanel | no |  | Background behind the tool matcher of a hook in the hooks panel |
| `hooks-panel-code-font-size` | length | HooksPanel | no |  | Font size of the tool matcher of a hook in the hooks panel |
| `hooks-panel-code-line-height` | length | HooksPanel | no |  | Line height of the tool matcher of a hook in the hooks panel |
| `hooks-panel-event-count-empty-color` | color | HooksPanel | no |  | Color of the zero count of an event without hooks in the hooks panel |
| `hooks-panel-event-count-empty-bg` | color | HooksPanel | no |  | Background of the zero count of an event without hooks in the hooks panel |
| `hooks-panel-empty-event-padding` | length | HooksPanel | no |  | Padding of the "No hooks for this event" line in the hooks panel |
| `hooks-panel-empty-event-font-size` | length | HooksPanel | no |  | Font size of the "No hooks for this event" line in the hooks panel |
| `hooks-panel-empty-event-line-height` | length | HooksPanel | no |  | Line height of the "No hooks for this event" line in the hooks panel |
| `hooks-panel-empty-event-align` | other | HooksPanel | no |  | Text alignment of the "No hooks for this event" line in the hooks panel: center or start |
| `hooks-panel-summary-display` | other | HooksPanel | no |  | CSS display of the summary line under the events of the hooks panel; none hides it |
| `hooks-panel-skeleton-slabs-display` | other | HooksPanel | no |  | CSS display of the full-width loading bars of the hooks panel; none hides them |
| `hooks-panel-skeleton-rows-display` | other | HooksPanel | no |  | CSS display of the loading rows with a circle and two lines in the hooks panel; none hides them |
| `hooks-panel-summary-padding` | length | HooksPanel | no |  | Padding of the summary line under the events of the hooks panel |
| `hooks-panel-event-add-color` | color | HooksPanel | no |  | Text color of the Add hook button inside an event of the hooks panel |
| `permission-rule-wizard-review-border-style` | other | AddPermissionRuleWizard | no |  | Border style around the review table of the add permission rule wizard: solid or none |
| `permission-rule-wizard-review-label-bg` | color | AddPermissionRuleWizard | no |  | Background of the label column of the review table of the add permission rule wizard |
| `permission-rule-wizard-review-label-weight` | number | AddPermissionRuleWizard | no |  | Font weight of the label column of the review table of the add permission rule wizard |
| `hook-wizard-review-label-bg` | color | HookWizard | no |  | Background of the label column of the review table of the hook wizard |
| `hook-wizard-review-label-weight` | number | HookWizard | no |  | Font weight of the label column of the review table of the hook wizard |
| `permission-rule-wizard-indicator-color` | color | AddPermissionRuleWizard | no |  | Color of the selected radio in the behavior step of the add permission rule wizard; the behavior color when unset |
| `permission-rule-wizard-indicator-icon-color` | color | AddPermissionRuleWizard | no |  | Color of the dot inside the selected radio in the behavior step of the add permission rule wizard |
| `permission-rule-wizard-intro-display` | other | AddPermissionRuleWizard | no |  | CSS display of the heading and description at the top of each step of the add permission rule wizard; none hides them |
| `permission-rule-wizard-review-radius` | length | AddPermissionRuleWizard | no |  | Corner radius of the review card of the add permission rule wizard |
| `permission-rule-wizard-review-shadow` | shadow | AddPermissionRuleWizard | no |  | Shadow of the review card of the add permission rule wizard |
| `permission-rule-wizard-review-label-width` | length | AddPermissionRuleWizard | no |  | Width of the label column of the review of the add permission rule wizard |
| `permission-rule-wizard-review-cell-padding` | length | AddPermissionRuleWizard | no |  | Padding of the cells of the review of the add permission rule wizard |
| `permission-rule-wizard-code-padding` | length | AddPermissionRuleWizard | no |  | Padding around the rule pattern in the review of the add permission rule wizard |
| `permission-rule-wizard-code-bg` | color | AddPermissionRuleWizard | no |  | Background behind the rule pattern in the review of the add permission rule wizard |
| `permission-rule-wizard-code-font-size` | length | AddPermissionRuleWizard | no |  | Font size of the rule pattern in the review of the add permission rule wizard |
| `permission-rule-wizard-code-line-height` | length | AddPermissionRuleWizard | no |  | Line height of the rule pattern in the review of the add permission rule wizard |
| `hook-wizard-intro-display` | other | HookWizard | no |  | CSS display of the heading and description at the top of each step of the hook wizard; none hides them |
| `hook-wizard-review-radius` | length | HookWizard | no |  | Corner radius of the review card of the hook wizard |
| `hook-wizard-review-shadow` | shadow | HookWizard | no |  | Shadow of the review card of the hook wizard |
| `hook-wizard-review-label-width` | length | HookWizard | no |  | Width of the label column of the review of the hook wizard |
| `hook-wizard-review-cell-padding` | length | HookWizard | no |  | Padding of the cells of the review of the hook wizard |
| `hook-wizard-code-padding` | length | HookWizard | no |  | Padding around the command or prompt in the review of the hook wizard |
| `hook-wizard-code-bg` | color | HookWizard | no |  | Background behind the command or prompt in the review of the hook wizard |
| `hooks-panel-disabled-opacity` | number | HooksPanel | no |  | Opacity of the icon of a switched-off hook row in the hooks panel |
| `hooks-panel-disabled-color` | color | HooksPanel | no |  | Text colour of the matcher or title of a switched-off hook row in the hooks panel |
| `permission-rule-wizard-field-gap` | length | AddPermissionRuleWizard | no |  | Gap between the fields of a step of the add permission rule wizard |
| `permission-rule-wizard-choice-radius` | length | AddPermissionRuleWizard | no |  | Corner radius of the choice cards in the steps of the add permission rule wizard |
| `permission-rule-wizard-review-edit-display` | other | AddPermissionRuleWizard | no |  | CSS display of the Edit column of the review table of the add permission rule wizard: none hides it, table-cell shows it |
| `hook-wizard-field-gap` | length | HookWizard | no |  | Gap between the fields of a step of the hook wizard |
| `hook-wizard-choice-radius` | length | HookWizard | no |  | Corner radius of the choice cards in the steps of the hook wizard |
| `hook-wizard-review-edit-display` | other | HookWizard | no |  | CSS display of the Edit column of the review table of the hook wizard: none hides it, table-cell shows it |
| `mcp-server-detail-settings-divider-inset` | length | McpServerDetail | no |  | Inline margin of the dividers between sections of the `settings` form; a negative value lets them reach the edges of a padded card. The `settingsDividerInset` prop sets it on the form and wins over a look |
| `mcp-server-detail-settings-section-padding-block` | length | McpServerDetail | no |  | Space above and below the fields of each section of the `settings` form |
| `mcp-server-detail-tile-display` | other | McpServerDetail | no |  | Display of the transport tile next to the server name, none to hide it |
| `mcp-server-detail-tile-icon-size` | length | McpServerDetail | no |  | Size of the transport glyph on the tile next to the server name |
| `mcp-server-detail-icon-color` | color | McpServerDetail | no |  | Color of the transport glyph on the tile next to the server name and of the tool, resource and prompt row icons |
| `mcp-server-detail-tile-size` | length | McpServerDetail | no |  | Width and height of the transport tile next to the server name |
| `mcp-server-detail-tile-radius` | length | McpServerDetail | no |  | Corner radius of the transport tile next to the server name |
| `mcp-server-detail-title-font-size` | length | McpServerDetail | no |  | Font size of the server name in the server detail |
| `mcp-server-detail-title-line-height` | length | McpServerDetail | no |  | Line height of the server name in the server detail |
| `mcp-server-detail-transport-glyph-display` | other | McpServerDetail | no |  | Display of the transport glyph inside the transport badge under the server name, none when the tile already shows it |
| `mcp-server-detail-tool-badges-max-width` | length | McpServerDetail | no |  | Maximum width of the annotation badges of a tool row in a row narrower than 20rem; the badges wrap inside it so the tool name keeps the rest, none keeps them on one line |
| `mcp-tool-detail-title-font-size` | length | McpToolDetail | no |  | Font size of the tool name in the tool detail |
| `mcp-tool-detail-title-line-height` | length | McpToolDetail | no |  | Line height of the tool name in the tool detail |
| `mcp-tool-detail-section-font-size` | length | McpToolDetail | no |  | Font size of the Input and Output headings of the tool detail |
| `mcp-tool-detail-section-line-height` | length | McpToolDetail | no |  | Line height of the Input and Output headings of the tool detail |
| `mcp-tool-detail-section-letter-spacing` | length | McpToolDetail | no |  | Letter spacing of the Input and Output headings of the tool detail |
| `mcp-tool-detail-section-transform` | other | McpToolDetail | no |  | Text transform of the Input and Output headings, uppercase for an eyebrow |
| `mcp-tool-detail-try-border` | other | McpToolDetail | no |  | Border of the Try tool button, a surface ring in Modern |
| `mcp-tool-detail-try-bg` | color | McpToolDetail | no |  | Background of the Try tool button |
| `mcp-tool-detail-try-color` | color | McpToolDetail | no |  | Text and icon color of the Try tool button |
| `mcp-tool-detail-try-hover-bg` | color | McpToolDetail | no |  | Background of the Try tool button on hover |
| `mcp-tool-detail-try-shadow` | shadow | McpToolDetail | no |  | Shadow of the Try tool button |
| `mcp-tool-detail-try-shadow-hover` | shadow | McpToolDetail | no |  | Shadow of the Try tool button on hover |
| `mcp-settings-summary-display` | other | McpSettingsPanel | no |  | Display of the connected count under the server list when withSummary is not set, none to hide it |
| `mcp-settings-list-padding` | length | McpSettingsPanel | no |  | Padding around the server list pane of the MCP settings panel |
| `mcp-settings-detail-padding` | length | McpSettingsPanel | no |  | Padding around the server and tool detail pane of the MCP settings panel |
| `mcp-discovered-servers-padding` | length | McpDiscoveredServers | no |  | Padding of the card that asks to approve discovered servers |
| `mcp-discovered-servers-radius` | length | McpDiscoveredServers | no |  | Corner radius of the card that asks to approve discovered servers |
| `mcp-discovered-servers-border-color` | color | McpDiscoveredServers | no |  | Border color of the card that asks to approve discovered servers |
| `mcp-discovered-servers-bg` | color | McpDiscoveredServers | no |  | Background of the card that asks to approve discovered servers |
| `mcp-discovered-servers-shadow` | shadow | McpDiscoveredServers | no |  | Shadow of the card that asks to approve discovered servers |
| `mcp-discovered-servers-gap` | length | McpDiscoveredServers | no |  | Space between the header, list and footer of the discovered servers card |
| `mcp-discovered-servers-head-padding` | length | McpDiscoveredServers | no |  | Padding of the title and warning at the top of the discovered servers card |
| `mcp-discovered-servers-title-font-size` | length | McpDiscoveredServers | no |  | Font size of the title of the discovered servers card |
| `mcp-discovered-servers-title-line-height` | length | McpDiscoveredServers | no |  | Line height of the title of the discovered servers card |
| `mcp-discovered-servers-notice-padding` | length | McpDiscoveredServers | no |  | Padding around the error alert of the discovered servers card |
| `mcp-discovered-servers-list-padding` | length | McpDiscoveredServers | no |  | Padding around Select all and the server rows of the discovered servers card |
| `mcp-discovered-servers-rule-display` | other | McpDiscoveredServers | no |  | Display of the lines under the header and above the footer, none to hide them |
| `mcp-discovered-servers-foot-min-height` | length | McpDiscoveredServers | no |  | Minimum height of the footer with the selection count and the buttons |
| `mcp-discovered-servers-foot-min-height-touch` | length | McpDiscoveredServers | no |  | Minimum height of the footer of the discovered servers card on touch screens |
| `mcp-discovered-servers-foot-padding` | length | McpDiscoveredServers | no |  | Padding of the footer with the selection count and the buttons |
| `mcp-discovered-servers-reject-border` | other | McpDiscoveredServers | no |  | Border of the Reject button |
| `mcp-discovered-servers-reject-bg` | color | McpDiscoveredServers | no |  | Background of the Reject button |
| `mcp-discovered-servers-reject-color` | color | McpDiscoveredServers | no |  | Text and icon color of the Reject button |
| `mcp-discovered-servers-reject-hover-bg` | color | McpDiscoveredServers | no |  | Background of the Reject button on hover and press |
| `mcp-discovered-servers-reject-shadow` | shadow | McpDiscoveredServers | no |  | Shadow of the Reject button |
| `mcp-discovered-servers-reject-shadow-hover` | shadow | McpDiscoveredServers | no |  | Shadow of the Reject button on hover |
| `mcp-config-warnings-title-color` | color | McpConfigWarnings | no |  | Color of the line that counts configuration warnings |
| `mcp-config-warnings-group-padding-block` | length | McpConfigWarnings | no |  | Top and bottom padding of the group of warnings of one file |
| `mcp-config-warnings-group-padding-inline` | length | McpConfigWarnings | no |  | Start and end padding of the group of warnings of one file |
| `mcp-config-warnings-group-border-width` | length | McpConfigWarnings | no |  | Width of the warning-colored edge at the start of a file group |
| `mcp-config-warnings-group-radius` | length | McpConfigWarnings | no |  | Corner radius of the group of warnings of one file |
| `mcp-config-warnings-group-bg` | color | McpConfigWarnings | no |  | Background of the group of warnings of one file |
| `mcp-config-warnings-group-shadow` | shadow | McpConfigWarnings | no |  | Inset ring around the group of warnings of one file |
| `mcp-config-warnings-badge-bg` | color | McpConfigWarnings | no |  | Background of the warning count and warning kind badges |
| `mcp-config-warnings-badge-color` | color | McpConfigWarnings | no |  | Text color of the warning count and warning kind badges |
| `mcp-annotation-read-only-bg` | color | McpToolAnnotationBadges | no |  | Background of the read-only badge of an MCP tool |
| `mcp-annotation-read-only-color` | color | McpToolAnnotationBadges | no |  | Text color of the read-only badge of an MCP tool |
| `mcp-annotation-destructive-bg` | color | McpToolAnnotationBadges | no |  | Background of the destructive badge of an MCP tool |
| `mcp-annotation-destructive-color` | color | McpToolAnnotationBadges | no |  | Text color of the destructive badge of an MCP tool |
| `mcp-annotation-open-world-bg` | color | McpToolAnnotationBadges | no |  | Background of the open world badge of an MCP tool |
| `mcp-annotation-open-world-color` | color | McpToolAnnotationBadges | no |  | Text color of the open world badge of an MCP tool |
| `agent-avatar-bg` | color | AgentAvatar | no |  | Background of an agent avatar behind its initials or icon |
| `agent-avatar-font-weight` | number | AgentAvatar | no |  | Font weight of the initials of an agent avatar |
| `agent-avatar-min-font-size` | length | AgentAvatar | no |  | Smallest font size of the initials, they scale with the avatar above it |
| `agent-avatar-radius` | length | AgentAvatar | no |  | Corner radius of an agent avatar |
| `agent-avatar-radius-lg` | length | AgentAvatar | no |  | Corner radius of the large (`lg`) agent avatar |
| `agent-avatar-radius-xl` | length | AgentAvatar | no |  | Corner radius of the extra large (`xl`) agent avatar |
| `agent-avatar-shadow` | shadow | AgentAvatar | no |  | Shadow ring around an agent avatar |
| `agent-avatar-size-lg` | length | AgentAvatar | no |  | Side of the large (`lg`) agent avatar, used in the agent detail header |
| `agent-avatar-size-md` | length | AgentAvatar | no |  | Side of the medium (`md`) agent avatar, used in agent list rows |
| `agent-avatar-size-sm` | length | AgentAvatar | no |  | Side of the small (`sm`) agent avatar |
| `agent-detail-rule-display` | other | AgentDetail | no |  | Display of the hairlines between the detail sections (header, when to use, configuration, system prompt), `none` hides them |
| `agent-detail-title-font-size` | length | AgentDetail | no |  | Font size of the agent name in the detail header |
| `agent-detail-title-line-height` | length | AgentDetail | no |  | Line height of the agent name in the detail header |
| `agent-list-meta-column-display` | other | AgentList | no |  | Display of the model name in the right column of an agent row, `none` hides it when the model moves into the second line; `inline` by default and `none` on lists up to 24rem wide |
| `agent-list-meta-inline-display` | other | AgentList | no |  | Display of the model name at the start of the second line of an agent row, before a `·` and the description; `none` by default and `inline-block` on lists up to 24rem wide |
| `agent-list-meta-inline-max-width` | length | AgentList | no |  | Widest the model name may grow at the start of the second line before it ends with an ellipsis, so the description keeps room on narrow lists; `none` by default and the full line on lists up to 24rem wide, where the description wraps under it |
| `agent-list-model-line-display` | other | AgentList | no |  | Display of the model name as the whole second line of an agent row without a description; `none` by default, where the model stays in the right column, and `block` on lists up to 24rem wide |
| `agent-list-second-line-display` | other | AgentList | no |  | Display of the second line of an agent row, `block` lets it end with an ellipsis on one line |
| `agent-list-second-line-white-space` | other | AgentList | no |  | White space of the second line of an agent row, `nowrap` keeps the row at two lines |
| `agent-list-create-border` | other | AgentList | no |  | Deprecated alias of `--ae-entity-list-create-border` for the New agent button; set the shared token instead |
| `agent-list-create-bg` | color | AgentList | no |  | Deprecated alias of `--ae-entity-list-create-bg` for the New agent button; set the shared token instead |
| `agent-list-create-color` | color | AgentList | no |  | Deprecated alias of `--ae-entity-list-create-color` for the New agent button; set the shared token instead |
| `agent-list-create-hover-bg` | color | AgentList | no |  | Deprecated alias of `--ae-entity-list-create-hover-bg` for the New agent button; set the shared token instead |
| `agent-list-create-shadow` | shadow | AgentList | no |  | Deprecated alias of `--ae-entity-list-create-shadow` for the New agent button; set the shared token instead |
| `agent-list-create-shadow-hover` | shadow | AgentList | no |  | Deprecated alias of `--ae-entity-list-create-shadow-hover` for the New agent button; set the shared token instead |
| `skill-catalog-create-border` | other | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-create-border` for the New skill button; set the shared token instead |
| `skill-catalog-create-bg` | color | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-create-bg` for the New skill button; set the shared token instead |
| `skill-catalog-create-color` | color | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-create-color` for the New skill button; set the shared token instead |
| `skill-catalog-create-hover-bg` | color | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-create-hover-bg` for the New skill button; set the shared token instead |
| `skill-catalog-create-shadow` | shadow | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-create-shadow` for the New skill button; set the shared token instead |
| `skill-catalog-create-shadow-hover` | shadow | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-create-shadow-hover` for the New skill button; set the shared token instead |
| `skill-catalog-icon-color` | color | SkillCatalog | no |  | Deprecated alias of `--ae-entity-list-icon-tile-color` for the sparkles icon of a skill row; set the shared token instead |
| `skill-card-bg` | color | SkillCatalog | no |  | Background of a skill card in the grid variant |
| `skill-card-border-color` | color | SkillCatalog | no |  | Border color of a skill card in the grid variant |
| `skill-card-description-font-size` | length | SkillCatalog | no |  | Font size of the description on a skill card |
| `skill-card-description-line-height` | length | SkillCatalog | no |  | Line height of the description on a skill card |
| `skill-card-hover-bg` | color | SkillCatalog | no |  | Background of a skill card under the mouse pointer |
| `skill-card-hover-shadow` | shadow | SkillCatalog | no |  | Shadow of a skill card under the mouse pointer |
| `skill-card-radius` | length | SkillCatalog | no |  | Corner radius of a skill card in the grid variant |
| `skill-card-selected-bg` | color | SkillCatalog | no |  | Background of the selected skill card |
| `skill-card-selected-border-color` | color | SkillCatalog | no |  | Border color of the selected skill card |
| `skill-card-selected-shadow` | shadow | SkillCatalog | no |  | Shadow of the selected skill card, the card shadow by default |
| `skill-card-selected-tint` | other | SkillCatalog | no |  | Background image laid over the selected card surface, for example a `linear-gradient` of the selection tint |
| `skill-card-shadow` | shadow | SkillCatalog | no |  | Shadow of a skill card in the grid variant |
| `skill-list-description-lines` | number | SkillCatalog | no |  | Number of description lines in a skill row of the list variant, two by default; `1` keeps rows at the height of agent rows |
| `skill-detail-title-font-size` | length | SkillDetail | no |  | Font size of the skill name in the detail and editor headers |
| `skill-detail-title-line-height` | length | SkillDetail | no |  | Line height of the skill name in the detail and editor headers |
| `settings-layout-eyebrow-font-size` | length | SettingsLayout | no |  | Font size of the settings title and of the navigation group labels |
| `settings-layout-eyebrow-line-height` | length | SettingsLayout | no |  | Line height of the settings title and of the navigation group labels |
| `settings-layout-eyebrow-letter-spacing` | length | SettingsLayout | no |  | Letter spacing of the settings title and of the navigation group labels |
| `settings-layout-eyebrow-transform` | other | SettingsLayout | no |  | Text transform of the settings title and of the navigation group labels |
| `settings-layout-eyebrow-color` | color | SettingsLayout | no |  | Text color of the settings title and of the navigation group labels |
| `settings-layout-section-title-font-size` | length | SettingsLayout | no |  | Font size of the heading of a settings section |
| `settings-layout-section-title-line-height` | length | SettingsLayout | no |  | Line height of the heading of a settings section |
| `settings-layout-section-title-color` | color | SettingsLayout | no |  | Text color of the heading of a settings section that is not marked as danger |
| `settings-layout-section-title-font-weight` | number | SettingsLayout | no |  | Font weight of the heading of a settings section |
| `settings-layout-lone-section-title-font-size` | length | SettingsLayout | no |  | Font size of the heading of a settings section with no other section beside it |
| `settings-layout-lone-section-title-line-height` | length | SettingsLayout | no |  | Line height of the heading of a settings section with no other section beside it |
| `settings-layout-section-description-line-height` | length | SettingsLayout | no |  | Line height of the description under the heading of a settings section |
| `settings-layout-section-row-gap` | length | SettingsLayout | no |  | Space between the rows of a settings section and the dividers between them |
| `settings-layout-row-label-gap` | length | SettingsLayout | no |  | Space between the label of a settings row and its description |
| `settings-layout-section-gap` | length | SettingsLayout | no |  | Extra space above a settings section that follows another section, so its heading starts a new group |
| `settings-layout-modal-title-font-size` | length | SettingsLayout | no |  | Font size of the settings modal title |
| `settings-layout-modal-title-line-height` | length | SettingsLayout | no |  | Line height of the settings modal title |
| `settings-layout-narrow-fill-inset-x` | length | SettingsLayout | no |  | Inline inset of a fill section in the narrow layout, so a panel list with its own padding starts on the edge of the title and the section picker |
| `settings-layout-modal-header-padding-x` | length | SettingsLayout | no |  | Space before the settings modal title, so the title lines up with the navigation and the content below |
| `settings-layout-modal-rule-width` | length | SettingsLayout | no |  | Width of the line between the settings modal header and the layout |
| `settings-layout-modal-rule-color` | color | SettingsLayout | no |  | Color of the line between the settings modal header and the layout |
| `chat-inspector-layout-rule-width` | length | ChatInspectorLayout | no |  | Width of the line under the inspector tabs |
| `chat-inspector-layout-rule-color` | color | ChatInspectorLayout | no |  | Color of the line under the inspector tabs and of the splitter between chat and inspector |
| `chat-inspector-layout-splitter-width` | length | ChatInspectorLayout | no |  | Width of the splitter line between chat and inspector |
| `key-value-editor-padding` | length | KeyValueEditor | no |  | Padding of the area that holds the key and value rows |
| `key-value-editor-row-gap` | length | KeyValueEditor | no |  | Space between key and value rows and before the add button |
| `key-value-editor-radius` | length | KeyValueEditor | no |  | Corner radius of the area that holds the key and value rows |
| `key-value-editor-bg` | color | KeyValueEditor | no |  | Background of the area that holds the key and value rows |
| `key-value-editor-shadow` | shadow | KeyValueEditor | no |  | Inset edge of the area that holds the key and value rows |
| `key-value-editor-add-width` | length | KeyValueEditor | no |  | Width of the button that adds a key and value row |
| `key-value-editor-add-height` | length | KeyValueEditor | no |  | Height of the button that adds a key and value row |
| `key-value-editor-add-padding-x` | length | KeyValueEditor | no |  | Horizontal padding of the button that adds a key and value row |
| `key-value-editor-add-bg` | color | KeyValueEditor | no |  | Background of the button that adds a key and value row |
| `key-value-editor-add-hover-bg` | color | KeyValueEditor | no |  | Background of the add row button under the pointer |
| `key-value-editor-add-font-size` | length | KeyValueEditor | no |  | Font size of the button that adds a key and value row |
| `key-value-editor-add-color` | color | KeyValueEditor | no |  | Text and icon color of the button that adds a key and value row |
| `key-value-editor-add-hover-color` | color | KeyValueEditor | no |  | Text and icon color of the add row button under the pointer |
| `key-value-editor-add-justify` | other | KeyValueEditor | no |  | Alignment of the icon and label inside the add row button |
| `validation-errors-list-group-border` | color | ValidationErrorsList | no |  | Border color of the box that groups the problems of one settings file |
| `validation-errors-list-group-radius` | length | ValidationErrorsList | no |  | Corner radius of the box that groups the problems of one settings file |
| `validation-errors-list-group-bg` | color | ValidationErrorsList | no |  | Background of the box that groups the problems of one settings file |
| `validation-errors-list-group-shadow` | shadow | ValidationErrorsList | no |  | Shadow of the box that groups the problems of one settings file |
| `validation-errors-list-notice-padding` | length | ValidationErrorsList | no |  | Padding of an invalid settings notice |
| `validation-errors-list-notice-stripe` | other | ValidationErrorsList | no |  | Border on the start side of an invalid settings notice |
| `validation-errors-list-notice-radius` | length | ValidationErrorsList | no |  | Corner radius of an invalid settings notice |
| `validation-errors-list-notice-bg` | color | ValidationErrorsList | no |  | Background of an invalid settings notice |
| `validation-errors-list-notice-shadow` | shadow | ValidationErrorsList | no |  | Shadow of an invalid settings notice |
| `validation-errors-list-notice-title-color` | color | ValidationErrorsList | no |  | Title color of an invalid settings notice |
| `validation-errors-list-notice-close-color` | color | ValidationErrorsList | no |  | Icon color of the close button of an invalid settings notice |
| `validation-errors-list-count-bg` | color | ValidationErrorsList | no |  | Background of the problem counter next to a settings file name |
| `validation-errors-list-count-color` | color | ValidationErrorsList | no |  | Text color of the problem counter next to a settings file name |
| `validation-errors-list-action-bg` | color | ValidationErrorsList | no |  | Background of the Open file button of an invalid settings notice |
| `validation-errors-list-action-color` | color | ValidationErrorsList | no |  | Text color of the Open file button of an invalid settings notice |
| `validation-errors-list-action-hover-bg` | color | ValidationErrorsList | no |  | Background of the Open file button of an invalid settings notice under the pointer |
| `mic-button-size` | length | MicButton | no |  | Width and height of the microphone button |
| `mic-button-radius` | length | MicButton | no |  | Corner radius of the microphone button |
| `mic-button-ring-radius` | length | MicButton | no |  | Corner radius of the level ring around the microphone button while it listens |
| `mic-button-ring-bg` | color | MicButton | no |  | Color of the level ring around the microphone button while it listens |
| `mic-button-ring-duration` | duration | MicButton | no |  | Duration of the level ring following a new input level |
| `mic-button-ring-easing` | other | MicButton | no |  | Timing function of the level ring following a new input level |
| `mic-button-ring-scale` | number | MicButton | no |  | How much the level ring grows past the button at full level, as a share of its size |
| `mic-button-pulse-easing` | other | MicButton | no |  | Timing function of the icon pulse while the microphone is requested |
| `mic-button-hover-bg` | color | MicButton | no |  | Background of the idle microphone button on hover |
| `voice-level-user-color` | color | VoiceLevel | no |  | Color of the level bars of the microphone (source user) |
| `voice-level-assistant-color` | color | VoiceLevel | no |  | Color of the level bars of speech the app plays (source assistant) |
| `voice-level-gap` | length | VoiceLevel | no |  | Space between the level bars |
| `voice-level-bar-width` | length | VoiceLevel | no |  | Width of one level bar |
| `voice-level-bar-radius` | length | VoiceLevel | no |  | Corner radius of one level bar |
| `voice-level-floor` | number | VoiceLevel | no |  | Share of the full height a bar keeps at level 0, from 0 to 1 |
| `voice-level-duration` | duration | VoiceLevel | no |  | Duration of a bar following a new level |
| `voice-level-easing` | other | VoiceLevel | no |  | Timing function of a bar following a new level |
| `speaking-indicator-shimmer-display` | other | SpeakingIndicator | no |  | CSS display of the shimmering "Speaking" caption; none hides it |
| `speaking-indicator-caption-display` | other | SpeakingIndicator | no |  | CSS display of the still "Speaking" caption shown instead of the shimmer; none hides it |
| `speaking-indicator-stop-radius` | length | SpeakingIndicator | no |  | Corner radius of the stop button of the speaking indicator |
| `speaking-indicator-stop-color` | color | SpeakingIndicator | no |  | Color of the square on the stop button of the speaking indicator |
| `speaking-indicator-stop-hover-color` | color | SpeakingIndicator | no |  | Color of the square on the stop button of the speaking indicator on hover or press |
| `speaking-indicator-stop-width` | length | SpeakingIndicator | no |  | Width of the stop button of the speaking indicator; auto lets it grow to its caption |
| `speaking-indicator-stop-padding` | length | SpeakingIndicator | no |  | Padding of the stop button of the speaking indicator |
| `speaking-indicator-stop-gap` | length | SpeakingIndicator | no |  | Space between the square and the caption on the stop button of the speaking indicator |
| `speaking-indicator-stop-bg` | color | SpeakingIndicator | no |  | Background of the stop button of the speaking indicator |
| `speaking-indicator-stop-hover-bg` | color | SpeakingIndicator | no |  | Background of the stop button of the speaking indicator on hover or press |
| `speaking-indicator-stop-shadow` | shadow | SpeakingIndicator | no |  | Shadow ring of the stop button of the speaking indicator |
| `speaking-indicator-stop-hover-shadow` | shadow | SpeakingIndicator | no |  | Shadow ring of the stop button of the speaking indicator on hover |
| `speaking-indicator-stop-caption-display` | other | SpeakingIndicator | no |  | CSS display of the visible labels.stopCaption word on the stop button; none leaves only the square |
| `suggestions-height` | length | Suggestions | no |  | Height of a suggestion chip |
| `suggestions-padding` | length | Suggestions | no |  | Inner padding of a suggestion chip |
| `suggestions-border` | other | Suggestions | no |  | Border of a suggestion chip |
| `suggestions-radius` | length | Suggestions | no |  | Corner radius of a suggestion chip |
| `suggestions-ring` | shadow | Suggestions | no |  | Inset ring that outlines a suggestion chip |
| `suggestions-hover-bg` | color | Suggestions | no |  | Background of a suggestion chip under the pointer |
| `chat-drop-zone-overlay-inset` | length | ChatDropZone | no |  | Distance between the edge of the chat and the overlay shown while files are dragged over it |
| `chat-drop-zone-overlay-border` | other | ChatDropZone | no |  | Border of the overlay shown while files are dragged over the chat |
| `chat-drop-zone-overlay-radius` | length | ChatDropZone | no |  | Corner radius of the overlay shown while files are dragged over the chat |
| `chat-drop-zone-overlay-bg` | color | ChatDropZone | no |  | Background of the overlay shown while files are dragged over the chat |
| `chat-drop-zone-content-opacity` | number | ChatDropZone | no |  | Opacity of the chat under the drop overlay while files are dragged over it; 0 with a transparent overlay leaves the host surface showing |
| `chat-drop-zone-overlay-tint` | color | ChatDropZone | no |  | Tint laid over the overlay background, so a translucent accent still leaves the overlay opaque |
| `chat-drop-zone-overlay-duration` | duration | ChatDropZone | no |  | How long the drop overlay takes to fade in; 0ms shows it at once |
| `chat-drop-zone-gap` | length | ChatDropZone | no |  | Space between the upload icon and the text of the drop overlay |
| `chat-drop-zone-text-gap` | length | ChatDropZone | no |  | Space between the heading and the hint of the drop overlay |
| `chat-drop-zone-text-align` | other | ChatDropZone | no |  | Alignment of the lines of the heading and hint of the drop overlay when they wrap |
| `chat-drop-zone-icon-radius` | length | ChatDropZone | no |  | Corner radius of the tile behind the upload icon of the drop overlay |
| `chat-drop-zone-icon-bg` | color | ChatDropZone | no |  | Background of the tile behind the upload icon of the drop overlay |
| `chat-drop-zone-icon-shadow` | shadow | ChatDropZone | no |  | Shadow of the tile behind the upload icon of the drop overlay |
| `chat-drop-zone-icon-color` | color | ChatDropZone | no |  | Color of the upload icon of the drop overlay |
| `chat-drop-zone-icon-stroke` | number | ChatDropZone | no |  | Stroke width of the upload icon of the drop overlay |
| `elicitation-form-bg` | color | ElicitationForm | no |  | Background of the elicitation card and its body |
| `elicitation-form-shadow` | shadow | ElicitationForm | no |  | Shadow of the elicitation card, used to draw its edge without a border |
| `elicitation-form-border-color` | color | ElicitationForm | no |  | Border color of the elicitation card |
| `elicitation-form-bar-bg` | color | ElicitationForm | no |  | Background of the header and the footer of the elicitation card |
| `elicitation-form-header-min-height` | length | ElicitationForm | no |  | Minimum height of the header with the server name |
| `elicitation-form-header-padding` | length | ElicitationForm | no |  | Padding of the header with the server name |
| `elicitation-form-body-padding` | length | ElicitationForm | no |  | Padding around the message and the fields of the elicitation card |
| `elicitation-form-footer-min-height` | length | ElicitationForm | no |  | Minimum height of the footer with the answer buttons |
| `elicitation-form-footer-padding` | length | ElicitationForm | no |  | Padding of the footer with the answer buttons and the decision |
| `elicitation-form-icon-display` | other | ElicitationForm | no |  | Display of the bare icon before the server name, none hides it in favor of the tile |
| `elicitation-form-tile-display` | other | ElicitationForm | no |  | Display of the icon tile before the server name, none by default |
| `elicitation-form-icon-size` | length | ElicitationForm | no |  | Size of the form or link icon before the server name |
| `elicitation-form-icon-color` | color | ElicitationForm | no |  | Color of the form or link icon before the server name |
| `elicitation-form-icon-stroke` | number | ElicitationForm | no |  | Stroke width of the form or link icon before the server name |
| `elicitation-form-title-font-size` | length | ElicitationForm | no |  | Font size of the server name in the header |
| `elicitation-form-title-line-height` | length | ElicitationForm | no |  | Line height of the server name in the header |
| `elicitation-form-title-color` | color | ElicitationForm | no |  | Text color of the server name in the header |
| `elicitation-form-tile-size` | length | ElicitationForm | no |  | Size of the icon tile before the server name |
| `elicitation-form-tile-icon-size` | length | ElicitationForm | no |  | Size of the glyph inside the header tile |
| `elicitation-form-option-font-size` | length | ElicitationForm | no |  | Font size of the radio and checkbox option labels |
| `elicitation-form-option-line-height` | length | ElicitationForm | no |  | Line height of the radio and checkbox option labels |
| `elicitation-form-action-height` | length | ElicitationForm | no |  | Height of the footer buttons: cancel, decline, submit and open link |
| `elicitation-form-action-padding-x` | length | ElicitationForm | no |  | Horizontal padding of the footer buttons |
| `elicitation-form-action-font-size` | length | ElicitationForm | no |  | Font size of the footer buttons |
| `subagent-tool-elapsed-color` | color | SubagentTool | no |  | Color of the elapsed time at the end of the sub-agent row |
| `subagent-tool-list-gap` | length | SubagentTool | no |  | Space between the nested tool rows of a sub-agent |
| `subagent-tool-list-padding` | length | SubagentTool | no |  | Padding around the list of nested tool rows of a sub-agent |
| `subagent-tool-list-padding-stream` | length | SubagentTool | no |  | Padding around the nested tool rows while a long sub-agent run streams |
| `subagent-tool-stream-max-height` | length | SubagentTool | no |  | Height the nested list is held at while more than five tools stream in |
| `subagent-tool-chevron-rotate` | other | SubagentTool | no |  | Extra rotation of the header chevron while the sub-agent is closed; 0deg points it right, Modern sets 90deg so it points down |
| `subagent-tool-chevron-open-rotate` | other | SubagentTool | no |  | Extra rotation of the header chevron while the sub-agent is open, added to the built-in 90deg turn; Modern sets 180deg so it points up |
| `generic-tool-icon-color` | color | GenericTool | no |  | Color of the tool icon before the title of a generic tool row |
| `generic-tool-look-icon-display` | other | GenericTool | no |  | Display of the look-only icon (`lookIcon`) of a row given no icon, none by default and flex in Modern |
| `generic-tool-status-mark-display` | other | GenericTool | no |  | Display of the status mark at the end of a generic tool row, none by default and inline-flex in Modern |
| `generic-tool-icon-size` | length | GenericTool | no |  | Side of the leading icon of a generic tool row |
| `generic-tool-gap` | length | GenericTool | no |  | Gap between the icon, label and detail of a generic tool row |
| `generic-tool-min-height` | length | GenericTool | no |  | Minimum height of a generic tool row, 44px in Modern where the row is a card |
| `generic-tool-padding-inline` | length | GenericTool | no |  | Inline padding of a generic tool row, 14px in Modern |
| `generic-tool-bg` | color | GenericTool | no |  | Background of a generic tool row, transparent by default and the tool surface in Modern |
| `generic-tool-shadow` | shadow | GenericTool | no |  | Shadow of a generic tool row, none by default and the card shadow in Modern |
| `generic-tool-content-grow` | number | GenericTool | no |  | Whether the title, subtitle and status mark of a generic row fill its width, 1 in Modern puts the mark at the end |
| `generic-tool-trail-display` | other | GenericTool | no |  | Display of the cluster of trailing content and status mark, contents by default and inline-flex in Modern |
| `generic-tool-duration-display` | other | GenericTool | no |  | Display of the time a finished call of a generic tool row took, after the status mark; none by default, inline in Modern |
| `generic-tool-duration-offset` | length | GenericTool | no |  | Start margin of the finished time of a generic tool row that brings it closer to the status mark than the row gap, 0 by default |
| `generic-tool-settled-trail-display` | other | GenericTool | no |  | Display of the trailing content of a finished call of a generic tool row whose time is known; contents by default, none in Modern, where the time after the mark replaces it |
| `action-row-icon-color` | color | ActionRow | no |  | Color of the look-only tool icon of an action row |
| `action-row-look-icon-display` | other | ActionRow | no |  | Display of the look-only tool icon of an action row, none by default and flex in Modern |
| `action-row-status-mark-display` | other | ActionRow | no |  | Display of the spinner or check at the end of an action row, none by default and inline-flex in Modern |
| `action-row-icon-size` | length | ActionRow | no |  | Side of the leading icon of an action row |
| `action-row-gap` | length | ActionRow | no |  | Gap between the icon, label and status mark of an action row |
| `action-row-content-grow` | number | ActionRow | no |  | Whether the label and status mark of an action row fill its width, 1 in Modern puts the mark at the end |
| `action-row-min-height` | length | ActionRow | no |  | Minimum height of an action row, 44px in Modern where the row is a card |
| `action-row-padding-inline` | length | ActionRow | no |  | Inline padding of an action row, 14px in Modern |
| `action-row-bg` | color | ActionRow | no |  | Background of an action row, transparent by default and the tool surface in Modern |
| `action-row-shadow` | shadow | ActionRow | no |  | Shadow of an action row, none by default and the card shadow in Modern |
| `mcp-tool-row-icon-display` | other | McpTool | no |  | Display of the server icon before the title of an MCP row, none by default and flex in Modern |
| `mcp-tool-row-icon-color` | color | McpTool | no |  | Color of the server icon before the title of an MCP row |
| `mcp-tool-row-status-mark-display` | other | McpTool | no |  | Display of the status mark at the end of an MCP row, none by default and inline-flex in Modern |
| `mcp-tool-row-icon-size` | length | McpTool | no |  | Side of the leading icon of an MCP row |
| `mcp-tool-row-gap` | length | McpTool | no |  | Gap between the icon, label and detail of an MCP row |
| `mcp-tool-row-min-height` | length | McpTool | no |  | Minimum height of an MCP row, 44px in Modern where the row is a card |
| `mcp-tool-row-padding-inline` | length | McpTool | no |  | Inline padding of the MCP row, 14px in Modern so the whole card is the button |
| `mcp-tool-row-content-grow` | number | McpTool | no |  | Whether the label, detail and status mark of an MCP row fill its width, 1 in Modern puts the mark at the end |
| `mcp-tool-row-row-grow` | number | McpTool | no |  | Whether the clickable row of an expandable MCP call fills the card width, 1 in Modern |
| `mcp-tool-row-chevron-rotate` | other | McpTool | no |  | Extra rotation of the chevron of a closed MCP row, 90deg in Modern so it points down |
| `mcp-tool-row-chevron-open-rotate` | other | McpTool | no |  | Extra rotation of the chevron of an open MCP row, 180deg in Modern so it points up |
| `mcp-tool-row-body-inset` | length | McpTool | no |  | Inline inset of the arguments, output and result lines under an MCP row, 14px in Modern |
| `mcp-tool-row-body-shadow` | shadow | McpTool | no |  | Shadow of the opened body of an MCP row, a hairline at its top in Modern |
| `mcp-tool-row-trail-display` | other | McpTool | no |  | Display of the cluster of elapsed time and status mark, contents by default and inline-flex in Modern |
| `mcp-tool-row-duration-display` | other | McpTool | no |  | Display of the time a finished call of an MCP tool row took, after the status mark; none by default, inline in Modern |
| `mcp-tool-row-duration-offset` | length | McpTool | no |  | Start margin of the finished time of an MCP tool row that brings it closer to the status mark than the row gap, 0 by default |
| `mcp-tool-row-settled-trail-display` | other | McpTool | no |  | Display of the trailing content of a finished call of an MCP tool row whose time is known; contents by default, none in Modern, where the time after the mark replaces it |
| `mcp-tool-row-open-padding-bottom` | length | McpTool | no |  | Bottom padding of an MCP row that is open or shows result lines, 12px in Modern so the panel does not touch the card edge |
| `mcp-tool-row-bg` | color | McpTool | no |  | Background of an MCP row, transparent by default and the tool surface in Modern |
| `mcp-tool-row-shadow` | shadow | McpTool | no |  | Shadow of an MCP row, none by default and the card shadow in Modern |
| `mcp-tool-row-interrupted-display` | other | McpTool | no |  | Display of an interrupted MCP row, inline by default and flex in Modern so its icon lines up |
| `bash-tool-status-mark-display` | other | BashTool | no |  | Display of the status mark (check, or warning on a non-zero exit code) at the right edge of a finished command card header; none hides it, Modern sets inline-flex |
| `bash-tool-trail-display` | other | BashTool | no |  | Display of the cluster of status mark and finished time in a command card header, contents by default and inline-flex in Modern |
| `bash-tool-duration-display` | other | BashTool | no |  | Display of the time a finished command took, after the status mark; none by default, inline in Modern |
| `bash-tool-duration-offset` | length | BashTool | no |  | Start margin of the finished time of a command card that brings it closer to the status mark than the header gap, 0 by default |
| `bash-tool-header-gap` | length | BashTool | no |  | Gap between the terminal icon and the title in the command card header |
| `bash-tool-icon-display` | other | BashTool | no |  | Display of the terminal icon before the title, none by default |
| `bash-tool-icon-size` | length | BashTool | no |  | Size of the terminal icon before the title |
| `bash-tool-icon-color` | color | BashTool | no |  | Color of the terminal icon before the title |
| `bash-tool-title-color` | color | BashTool | no |  | Color of the finished command title, Ran command: ls |
| `bash-tool-title-weight` | number | BashTool | no |  | Font weight of the finished command title |
| `bash-tool-body-bg` | color | BashTool | no |  | Background of the block with the command and its output |
| `bash-tool-body-border-top` | other | BashTool | no |  | Line between the header and the block with the command, as a border shorthand |
| `bash-tool-body-line-height` | length | BashTool | no |  | Line height of the command and its output |
| `bash-tool-body-margin` | length | BashTool | no |  | Space between the edges of the card and the block with the command |
| `bash-tool-body-padding` | length | BashTool | no |  | Padding inside the block with the command and its output |
| `bash-tool-body-radius` | length | BashTool | no |  | Corner radius of the block with the command and its output |
| `bash-tool-body-shadow` | shadow | BashTool | no |  | Shadow of the block with the command, used to draw its outline |
| `bash-tool-header-height` | length | BashTool | no |  | Height of the header of a command card; auto lets it grow from its minimum height |
| `bash-tool-output-max-height` | length | BashTool | no |  | Height after which the plain text output is cut off |
| `bash-tool-prompt-color` | color | BashTool | no |  | Color of the prompt sign before the command |
| `search-tool-header-border-bottom` | other | SearchTool | no |  | Line under the header of the results panel, as a border shorthand |
| `search-tool-header-height` | length | SearchTool | no |  | Height of the header of a search card; auto lets it grow from its minimum height |
| `search-tool-header-shadow` | shadow | SearchTool | no |  | Shadow of the header of a search card, used to draw the line under it |
| `search-tool-item-radius` | length | SearchTool | no |  | Corner radius of one result in the list |
| `search-tool-list-bg` | color | SearchTool | no |  | Background of the list of results |
| `search-tool-icon-color` | color | SearchTool | no |  | Color of the Grep or Glob icon before the row label |
| `search-tool-status-mark-display` | other | SearchTool | no |  | Display of the status mark at the end of a search row, none by default and inline-flex in Modern |
| `search-tool-trail-display` | other | SearchTool | no |  | Display of the cluster of status mark and finished time at the end of a search row, contents by default and inline-flex in Modern |
| `search-tool-duration-display` | other | SearchTool | no |  | Display of the time a finished search took, after the status mark; none by default, inline in Modern |
| `search-tool-duration-offset` | length | SearchTool | no |  | Start margin of the finished time of a search row that brings it closer to the status mark than the row gap, 0 by default |
| `search-tool-icon-size` | length | SearchTool | no |  | Side of the leading icon of a search row |
| `search-tool-gap` | length | SearchTool | no |  | Gap between the icon, label and detail of a search row |
| `search-tool-min-height` | length | SearchTool | no |  | Minimum height of a search row, 44px in Modern where the row is a card |
| `search-tool-padding-inline` | length | SearchTool | no |  | Inline padding of the search row, 14px in Modern so the whole card is the button |
| `search-tool-content-grow` | number | SearchTool | no |  | Whether the label, detail and status mark of a search row fill its width, 1 in Modern puts the mark at the end |
| `search-tool-row-grow` | number | SearchTool | no |  | Whether the clickable row of a search card fills the card width, 1 in Modern |
| `search-tool-chevron-rotate` | other | SearchTool | no |  | Extra rotation of the chevron of a closed search row, 90deg in Modern so it points down |
| `search-tool-chevron-open-rotate` | other | SearchTool | no |  | Extra rotation of the chevron of an open search row, 180deg in Modern so it points up |
| `search-tool-look-icon-display` | other | SearchTool | no |  | Display of the search icon drawn when no icon is passed, none by default and flex in Modern |
| `search-tool-panel-padding` | length | SearchTool | no |  | Padding of the opened results panel, 4px at the top and sides in Modern |
| `search-tool-panel-border` | other | SearchTool | no |  | Border of the opened results panel as a shorthand, 0 in Modern where it is part of the card |
| `search-tool-panel-shadow` | shadow | SearchTool | no |  | Shadow of the opened results panel, a hairline at its top in Modern |
| `search-tool-panel-radius` | length | SearchTool | no |  | Corner radius of the opened results panel, 0 in Modern |
| `search-tool-panel-bg` | color | SearchTool | no |  | Background of the opened results panel, transparent in Modern |
| `search-tool-open-padding-bottom` | length | SearchTool | no |  | Bottom padding of an open search card, 8px in Modern so the list does not touch the card edge |
| `search-tool-bg` | color | SearchTool | no |  | Background of a search row, transparent by default and the tool surface in Modern |
| `search-tool-shadow` | shadow | SearchTool | no |  | Shadow of a search row, none by default and the card shadow in Modern |
| `shell-output-compact-log-bg` | color | ShellOutput | no |  | Fill of the log in the compact variant inside a parent card, `transparent` lets the card surface show through |
| `shell-output-compact-log-radius` | length | ShellOutput | no |  | Corner radius of the log in the compact variant |
| `tool-group-elapsed-color` | color | ToolGroup | no |  | Color of the elapsed time next to the group label |
| `tool-group-list-gap` | length | ToolGroup | no |  | Space between the rows of the group; a length with a unit, it is also used to compute the height of a streaming list |
| `tool-group-list-padding` | length | ToolGroup | no |  | Padding around the rows of the group |
| `tool-group-list-padding-stream` | length | ToolGroup | no |  | Padding around the rows while the group is a scrolling streaming list |
| `tool-group-stream-row-height` | length | ToolGroup | no |  | Height of one row used to compute the height of a streaming list |
| `tool-group-chevron-rotate` | other | ToolGroup | no |  | Extra rotation of the group header chevron while the group is closed; 0deg points it right, Modern sets 90deg so it points down |
| `tool-group-chevron-open-rotate` | other | ToolGroup | no |  | Extra rotation of the group header chevron while the group is open, added to the built-in 90deg turn; Modern sets 180deg so it points up |
| `context-event-row-icon-color` | color | ContextEventRow | no |  | Color of the kind icon before the verb of a context event row |
| `context-event-row-items-flow` | other | ContextEventRow | no |  | Flex flow of the expanded items of a context event row, a column or a wrapping row of chips |
| `context-event-row-items-gap` | length | ContextEventRow | no |  | Space between the expanded items of a context event row |
| `context-event-row-items-padding-block` | length | ContextEventRow | no |  | Space above and below the expanded items of a context event row |
| `context-event-row-items-padding-end` | length | ContextEventRow | no |  | Space after the expanded items of a context event row, keeps the ring of a long chip inside the row |
| `context-event-row-rail-offset` | length | ContextEventRow | no |  | Start margin of the expanded items, puts the rail under the center of the kind icon |
| `context-event-row-rail` | other | ContextEventRow | no |  | Border shorthand of the vertical rail that ties the expanded items to their row, none hides it |
| `context-event-row-items-indent` | length | ContextEventRow | no |  | Indent of the expanded items from the rail, or from the row start without a rail |
| `context-event-row-item-padding` | length | ContextEventRow | no |  | Padding inside one expanded item chip of a context event row |
| `context-event-row-item-font-size` | length | ContextEventRow | no |  | Font size of one expanded item chip of a context event row |
| `context-event-row-item-line-height` | length | ContextEventRow | no |  | Line height of one expanded item chip of a context event row |
| `context-event-row-item-bg` | color | ContextEventRow | no |  | Background of one expanded item chip of a context event row |
| `context-event-row-item-shadow` | shadow | ContextEventRow | no |  | Shadow ring around one expanded item chip of a context event row |
| `context-event-row-item-overflow` | other | ContextEventRow | no |  | Overflow of one item chip, hidden cuts a long item to one line with an ellipsis |
| `context-event-row-item-white-space` | other | ContextEventRow | no |  | White space of one item chip, nowrap keeps a chip on one line; the full item is in its title |
| `context-event-row-item-forced-outline` | other | ContextEventRow | no |  | Outline that replaces the shadow ring of an item chip in forced colors mode |
| `hook-activity-icon-color` | color | HookActivity | no |  | Color of the hook icon of a finished hook activity row |
| `hook-activity-rail-offset` | length | HookActivity | no |  | Start margin of the reason and hook list, puts the rail under the center of the hook icon |
| `hook-activity-rail` | other | HookActivity | no |  | Border shorthand of the vertical rail that ties the reason and hook list to their row, none hides it |
| `hook-activity-details-indent` | length | HookActivity | no |  | Indent of the reason and hook list from the rail, or from the row start without a rail |
| `hook-activity-details-padding-end` | length | HookActivity | no |  | Space under the reason and hook list of an opened hook activity row |
| `hook-activity-duration-numeric` | other | HookActivity | no |  | Numeric glyph variant of the hook duration, tabular figures keep columns even |
| `hook-activity-duration-margin` | length | HookActivity | no |  | Start margin of the hook duration, auto pushes it to the end of the row |
| `user-message-bubble-padding` | length | UserMessage | no |  | Padding of the bubble of a user message |
| `user-message-bubble-radius` | length | UserMessage | no |  | Corner radius of the bubble of a user message |
| `user-message-bubble-shadow` | shadow | UserMessage | no |  | Ring around the bubble of a user message |
| `user-message-image-padding` | length | UserMessage | no |  | Padding of the frame around an image attached to a user message |
| `user-message-image-bg` | color | UserMessage | no |  | Background of the frame around an image attached to a user message |
| `user-message-image-shadow` | shadow | UserMessage | no |  | Edge of the frame around an image attached to a user message |
| `user-message-image-radius` | length | UserMessage | no |  | Corner radius of the frame around an image attached to a user message |
| `user-message-image-inner-radius` | length | UserMessage | no |  | Corner radius of an image inside its frame in a user message |
| `command-chip-height` | length | CommandChip | no |  | Height of the badge of a slash command, sizes xs and sm |
| `command-chip-padding` | length | CommandChip | no |  | Padding of the badge of a slash command |
| `command-chip-radius` | length | CommandChip | no |  | Corner radius of the badge of a slash command |
| `command-chip-bg` | color | CommandChip | no |  | Background of the badge of a slash command |
| `command-chip-color` | color | CommandChip | no |  | Text color of the badge of a slash command |
| `command-chip-font` | font | CommandChip | no |  | Font family of the command name in its badge |
| `command-chip-font-size` | length | CommandChip | no |  | Font size of the command name in its badge, sizes xs and sm |
| `command-chip-line-height` | length | CommandChip | no |  | Line height of the command name in its badge, sizes xs and sm |
| `command-chip-md-height` | length | CommandChip | no |  | Height of the badge of a slash command, size md |
| `command-chip-md-padding` | length | CommandChip | no |  | Padding of the badge of a slash command, size md |
| `command-chip-md-font-size` | length | CommandChip | no |  | Font size of the command name in its badge, size md |
| `command-chip-md-args-font-size` | length | CommandChip | no |  | Font size of the arguments next to a command chip of size md |
| `command-chip-icon-display` | other | CommandChip | no |  | Display of the slash icon of a command badge without its own icon |
| `command-chip-slash-display` | other | CommandChip | no |  | Display of the slash character drawn before the command name |
| `error-message-card-border-width` | length | ErrorMessage | no |  | Border width of the error card |
| `error-message-card-edge-width` | length | ErrorMessage | no |  | Width of the inset edge drawn by a shadow around the error card |
| `error-message-card-edge-color` | color | ErrorMessage | no |  | Color of the inset edge around the error card |
| `error-message-card-bg` | color | ErrorMessage | no |  | Background of the error card in its error tone |
| `error-message-card-padding` | length | ErrorMessage | no |  | Padding of the error card |
| `error-message-card-control-height` | length | ErrorMessage | no |  | Minimum height of the Retry button of the error card |
| `edit-message-composer-padding` | length | EditMessageComposer | no |  | Padding of the inline editor of a sent message |
| `edit-message-composer-radius` | length | EditMessageComposer | no |  | Corner radius of the inline editor of a sent message |
| `edit-message-composer-border-color` | color | EditMessageComposer | no |  | Border color of the inline editor of a sent message |
| `edit-message-composer-bg` | color | EditMessageComposer | no |  | Background of the inline editor of a sent message |
| `edit-message-composer-shadow` | shadow | EditMessageComposer | no |  | Shadow of the inline editor of a sent message |
| `edit-message-composer-action-height` | length | EditMessageComposer | no |  | Height of the Cancel and Save buttons of the inline message editor |
| `edit-message-composer-cancel-border-color` | color | EditMessageComposer | no |  | Border color of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface |
| `edit-message-composer-cancel-bg` | color | EditMessageComposer | no |  | Background of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface |
| `edit-message-composer-cancel-shadow` | shadow | EditMessageComposer | no |  | Ring and lift of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface |
| `edit-message-composer-cancel-color` | color | EditMessageComposer | no |  | Text color of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface |
| `edit-message-composer-cancel-hover-bg` | color | EditMessageComposer | no |  | Background of the Cancel button under the pointer of the inline message editor; Default keeps the quiet text button, Modern a raised surface |
| `edit-message-composer-cancel-hover-shadow` | shadow | EditMessageComposer | no |  | Ring and lift of the Cancel button under the pointer of the inline message editor; Default keeps the quiet text button, Modern a raised surface |
| `edit-message-composer-hint-text-display` | other | EditMessageComposer | no |  | Display of the sentence hint of the edit composer, `block` by default, `none` hides it |
| `edit-message-composer-hint-keys-display` | other | EditMessageComposer | no |  | Display of the single key hint of the edit composer (Enter key, then `labels.hintSend`), `none` by default, `flex` shows it |
| `feedback-form-reason-height` | length | FeedbackForm | no |  | Height of a reason pill of the feedback form |
| `feedback-form-reason-padding` | length | FeedbackForm | no |  | Inline padding of a reason pill of the feedback form |
| `feedback-form-reason-font-size` | length | FeedbackForm | no |  | Font size of a reason pill of the feedback form |
| `feedback-form-reason-font-weight` | number | FeedbackForm | no |  | Font weight of a reason pill of the feedback form |
| `feedback-form-reason-bg` | color | FeedbackForm | no |  | Background of a reason pill that is not picked |
| `feedback-form-reason-shadow` | shadow | FeedbackForm | no |  | Ring of a reason pill that is not picked |
| `feedback-form-reason-color` | color | FeedbackForm | no |  | Text color of a reason pill that is not picked |
| `feedback-form-reason-hover-bg` | color | FeedbackForm | no |  | Background of a reason pill that is not picked, under the pointer |
| `feedback-form-reason-hover-color` | color | FeedbackForm | no |  | Text color of a reason pill that is not picked, under the pointer |
| `feedback-form-reason-checked-border` | other | FeedbackForm | no |  | Border of a picked reason pill |
| `feedback-form-reason-checked-bg` | color | FeedbackForm | no |  | Background of a picked reason pill |
| `feedback-form-reason-checked-color` | color | FeedbackForm | no |  | Text color of a picked reason pill |
| `feedback-form-reason-icon-display` | other | FeedbackForm | no |  | Display of the check mark inside a picked reason pill |
| `feedback-form-reason-transition` | other | FeedbackForm | no |  | Color transition of a reason pill when it is picked or hovered |
| `feedback-form-action-height` | length | FeedbackForm | no |  | Height of the Skip and Send buttons of the feedback form |
| `feedback-form-skip-border-color` | color | FeedbackForm | no |  | Border color of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface |
| `feedback-form-skip-bg` | color | FeedbackForm | no |  | Background of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface |
| `feedback-form-skip-shadow` | shadow | FeedbackForm | no |  | Ring and lift of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface |
| `feedback-form-skip-color` | color | FeedbackForm | no |  | Text color of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface |
| `feedback-form-skip-hover-bg` | color | FeedbackForm | no |  | Background of the Skip button under the pointer of the feedback form; Default keeps the quiet text button, Modern a raised surface |
| `feedback-form-skip-hover-shadow` | shadow | FeedbackForm | no |  | Ring and lift of the Skip button under the pointer of the feedback form; Default keeps the quiet text button, Modern a raised surface |
| `rewind-dialog-header-min-height` | length | RewindDialog | no |  | Minimum height of the header of the rewind dialog |
| `rewind-dialog-header-padding` | length | RewindDialog | no |  | Padding of the header of the rewind dialog |
| `rewind-dialog-title-font-size` | length | RewindDialog | no |  | Font size of the title of the rewind dialog |
| `rewind-dialog-title-line-height` | length | RewindDialog | no |  | Line height of the title of the rewind dialog |
| `rewind-dialog-close-icon-size` | length | RewindDialog | no |  | Size of the cross icon of the close button of the rewind dialog |
| `rewind-dialog-close-color` | color | RewindDialog | no |  | Color of the close button of the rewind dialog |
| `rewind-dialog-close-radius` | length | RewindDialog | no |  | Corner radius of the close button of the rewind dialog |
| `rewind-dialog-close-hover-bg` | color | RewindDialog | no |  | Background of the close button of the rewind dialog under the pointer |
| `rewind-dialog-close-hover-color` | color | RewindDialog | no |  | Color of the close button of the rewind dialog under the pointer |
| `rewind-dialog-close-transition` | other | RewindDialog | no |  | Color and background transition of the close button of the rewind dialog, none by default |
| `rewind-dialog-close-display` | other | RewindDialog | no |  | Display of the close button of the rewind dialog, `inline-flex` by default, `none` hides it and leaves Cancel and Escape |
| `rewind-dialog-body-padding` | length | RewindDialog | no |  | Padding of the body of the rewind dialog |
| `tool-result-notice-note-padding` | length | ToolResultNotice | no |  | Padding of the quoted feedback of a rejected tool call |
| `tool-result-notice-note-edge` | other | ToolResultNotice | no |  | Start border that marks the quoted feedback of a rejected tool call |
| `tool-result-notice-note-radius` | length | ToolResultNotice | no |  | Corner radius of the quoted feedback of a rejected tool call |
| `tool-result-notice-note-bg` | color | ToolResultNotice | no |  | Background of the quoted feedback of a rejected tool call |
| `tool-result-notice-note-shadow` | shadow | ToolResultNotice | no |  | Inset ring of the quoted feedback of a rejected tool call |
| `tool-result-notice-icon-size` | length | ToolResultNotice | no |  | Size of the variant icon of a tool result notice, 12px by default and 16px in Modern like the other tool rows |
| `tool-result-notice-gap` | length | ToolResultNotice | no |  | Space between the icon, label and detail of a tool result notice, 8px by default and 10px in Modern |
| `tool-result-notice-min-height` | length | ToolResultNotice | no |  | Minimum height of the row of a tool result notice, auto by default and 44px in Modern like the other tool cards |
| `tool-result-notice-padding-inline` | length | ToolResultNotice | no |  | Inline padding of the row of a tool result notice, 0 by default and 14px in Modern |
| `tool-result-notice-row-grow` | number | ToolResultNotice | no |  | Flex grow of the row of a tool result notice, 1 in Modern so the chevron sits at the end of the card |
| `tool-result-notice-content-grow` | number | ToolResultNotice | no |  | Flex grow of the label and detail of a tool result notice, 1 in Modern so the chevron is pushed to the end of the card |
| `tool-result-notice-chevron-rotate` | other | ToolResultNotice | no |  | Base rotation of the chevron of a tool result notice, 90deg in Modern so it points down like the other tool cards |
| `tool-result-notice-chevron-open-rotate` | other | ToolResultNotice | no |  | Extra rotation of the chevron of an open tool result notice, 180deg in Modern so it points up |
| `tool-result-notice-bg` | color | ToolResultNotice | no |  | Background of a tool result notice, transparent by default and the tool surface in Modern |
| `tool-result-notice-shadow` | shadow | ToolResultNotice | no |  | Shadow of a tool result notice, none by default and the card shadow in Modern |
| `tool-result-notice-open-padding-bottom` | length | ToolResultNotice | no |  | Space under the details of an open tool result notice, 0 by default and 12px in Modern |
| `tool-result-notice-details-padding-inline` | length | ToolResultNotice | no |  | Inline padding of the details of a tool result notice, 20px at the start by default; in Modern it lines them up with the label inside the card |
| `memory-notice-icon-color` | color | MemoryNotice | no |  | Color of the bookmark icon of a memory notice |
| `memory-notice-title-color` | color | MemoryNotice | no |  | Text color of the title of a memory notice |
| `memory-notice-chevron-transition` | other | MemoryNotice | no |  | Turn of the chevron of a memory notice when it opens or closes |
| `memory-notice-unfold-duration` | duration | MemoryNotice | no |  | Time the saved text of a memory notice takes to unfold or fold |
| `memory-notice-fade-duration` | duration | MemoryNotice | no |  | Time the saved text of a memory notice takes to fade in or out |
| `memory-notice-fade-delay` | duration | MemoryNotice | no |  | Pause before the saved text of a memory notice starts to fade in |
| `memory-notice-chevron-size` | length | MemoryNotice | no |  | Size of the chevron that opens a memory notice |
| `memory-notice-unfold-ease` | other | MemoryNotice | no |  | Easing of the unfold and fade of the saved text of a memory notice |
| `media-part-video-border-color` | color | MediaPart | no |  | Border color of a video in an answer |
| `media-part-video-shadow` | shadow | MediaPart | no |  | Edge shadow of a video in an answer |
| `media-part-file-hover-bg` | color | MediaPart | no |  | Hover background of a file chip in an answer |
| `media-part-focus-color` | color | MediaPart | no |  | Focus ring color of a file chip in an answer |
| `artifact-panel-header-rule-width` | length | ArtifactPanel | no |  | Width of the line under the header of the artifact panel |
| `artifact-panel-header-rule-color` | color | ArtifactPanel | no |  | Color of the line under the header of the artifact panel |
| `artifact-panel-focus-color` | color | ArtifactPanel | no |  | Focus ring color of the title of the artifact panel |
| `message-list-prompt-room` | length | MessageList | no |  | Space under a question that has no toolbar row, so its answer starts as far from the bubble as under a question with one; follows the toolbar height by default |
| `message-list-toolbar-height` | length | MessageList | no |  | Height of the copy and timestamp row under a question |
| `message-list-end-space` | length | MessageList | no |  | Space after the last message, between the transcript and the composer |
| `message-list-end-fade-size` | length | MessageList | no |  | Height of the fade at the bottom edge of the transcript while there is more content below it |
| `chat-welcome-action-hover-bg` | color | ChatWelcome | no |  | Background of a starter action of the chat welcome screen under the pointer |
| `chat-welcome-action-radius` | length | ChatWelcome | no |  | Corner radius of a starter action of the chat welcome screen |
| `chat-welcome-avatar-bg` | color | ChatWelcome | no |  | Background of the avatar circle of the chat welcome screen |
| `chat-welcome-avatar-border-color` | color | ChatWelcome | no |  | Color of the outline of the avatar circle of the chat welcome screen |
| `chat-welcome-avatar-radius` | length | ChatWelcome | no |  | Corner radius of the avatar of the chat welcome screen |
| `chat-welcome-avatar-size` | length | ChatWelcome | no |  | Width and height of the avatar of the chat welcome screen |
| `chat-welcome-avatar-tile-bg` | color | ChatWelcome | no |  | Fill behind the icon or initials inside the avatar of the chat welcome screen |
| `chat-welcome-avatar-shadow` | shadow | ChatWelcome | no |  | Shadow of the avatar circle of the chat welcome screen |
| `chat-welcome-badge-bg` | color | ChatWelcome | no |  | Background of the text badge after a starter action of the chat welcome screen |
| `chat-welcome-badge-color` | color | ChatWelcome | no |  | Text color of the badge after a starter action of the chat welcome screen |
| `chat-welcome-ease` | other | ChatWelcome | no |  | Timing function of the hover fade of a starter action of the chat welcome screen |
| `chat-welcome-focus` | color | ChatWelcome | no |  | Color of the focus outline of a starter action of the chat welcome screen |
| `chat-welcome-icon-color` | color | ChatWelcome | no |  | Color of the icon before a starter action of the chat welcome screen |
| `chat-welcome-icon-size` | length | ChatWelcome | no |  | Size of the icon before a starter action of the chat welcome screen |
| `starter-categories-ease` | other | StarterCategories | no |  | Timing function of the hover and pick fade of a category button |
| `starter-categories-font-size` | length | StarterCategories | no |  | Font size of a category button |
| `starter-categories-height` | length | StarterCategories | no |  | Height of a category button |
| `starter-categories-hover-bg` | color | StarterCategories | no |  | Background of a category button under the pointer |
| `starter-categories-icon-color` | color | StarterCategories | no |  | Color of the icon of a category button that is not picked |
| `starter-categories-line-height` | length | StarterCategories | no |  | Line height of the label of a category button |
| `starter-categories-padding` | length | StarterCategories | no |  | Inner padding of a category button |
| `starter-categories-radius` | length | StarterCategories | no |  | Corner radius of a category button |
| `starter-categories-selected-bg` | color | StarterCategories | no |  | Background of the picked category button |
| `transcript-search-bg` | color | TranscriptSearch | no |  | Background of the transcript find bar |
| `transcript-search-border-color` | color | TranscriptSearch | no |  | Color of the outline of the transcript find bar |
| `transcript-search-caret` | color | TranscriptSearch | no |  | Color of the text caret in the transcript find bar |
| `transcript-search-count-numeric` | other | TranscriptSearch | no |  | Numeric glyph style of the match counter of the transcript find bar |
| `transcript-search-font-size` | length | TranscriptSearch | no |  | Font size of the query typed into the transcript find bar |
| `transcript-search-icon-color` | color | TranscriptSearch | no |  | Color of the magnifier icon of the transcript find bar |
| `transcript-search-padding` | length | TranscriptSearch | no |  | Inner padding of the transcript find bar |
| `transcript-search-radius` | length | TranscriptSearch | no |  | Corner radius of the transcript find bar |
| `transcript-search-shadow` | shadow | TranscriptSearch | no |  | Shadow of the transcript find bar |
| `model-settings-title-font-size` | length | ModelSettingsPanel | no |  | Font size of the heading above the navigation of the settings panel |
| `model-settings-title-letter-spacing` | length | ModelSettingsPanel | no |  | Letter spacing of the heading above the navigation of the settings panel |
| `model-settings-title-transform` | other | ModelSettingsPanel | no |  | Text transform of the heading above the navigation, uppercase for an eyebrow |
| `model-settings-title-color` | color | ModelSettingsPanel | no |  | Color of the heading above the navigation of the settings panel |
| `model-settings-nav-icon-color` | color | ModelSettingsPanel | no |  | Color of the section icons in the navigation and the narrow section picker |
| `model-settings-section-title-font-size` | length | ModelSettingsPanel | no |  | Font size of the heading of the open settings section |
| `model-settings-section-title-line-height` | length | ModelSettingsPanel | no |  | Line height of the heading of the open settings section |
| `model-settings-section-title-color` | color | ModelSettingsPanel | no |  | Color of the heading of the open settings section |
| `model-settings-description-line-height` | length | ModelSettingsPanel | no |  | Line height of the section description and of the explanation under a setting |
| `model-settings-rule-gap` | length | ModelSettingsPanel | no |  | Extra space above and below the lines that separate the settings |
| `model-settings-rule-width` | length | ModelSettingsPanel | no |  | Thickness of the lines that separate the settings and the section header |
| `model-settings-rule-color` | color | ModelSettingsPanel | no |  | Color of the lines that separate the settings and the section header |
| `model-settings-header-rule-display` | other | ModelSettingsPanel | no |  | Shows the line under the section header, `none` hides it |
| `message-action-button-size` | length | MessageActionButton | no |  | Width and height of a message action button under a mouse pointer |
| `message-action-button-radius` | length | MessageActionButton | no |  | Corner radius of a message action button |
| `message-action-button-color` | color | MessageActionButton | no |  | Icon color of a message action button at rest |
| `message-action-button-hover-bg` | color | MessageActionButton | no |  | Background of a message action button under the pointer |
| `message-action-button-pressed-bg` | color | MessageActionButton | no |  | Background of a pressed message action button, such as a vote, or a busy one |
| `message-action-button-pressed-ring` | shadow | MessageActionButton | no |  | Inset ring drawn around a pressed or busy message action button |
| `message-action-button-tooltip-arrow-display` | other | MessageActionButton | no |  | Display of the arrow of the tooltip of a message action button, none hides it |
| `message-action-button-line-display` | other | MessageActionButton | no |  | Display of the outline icon of a toolbar button that also has a solid one, `none` hides it; `inline-flex` in Default |
| `message-action-button-solid-display` | other | MessageActionButton | no |  | Display of the solid icon of a toolbar button, `inline-flex` shows it in place of the outline icon; `none` in Default, `inline-flex` in Modern |
| `message-actions-step-width` | length | MessageActions | no |  | Width of the previous and next version arrows under a mouse pointer |
| `message-actions-step-icon-size` | length | MessageActions | no |  | Size of the chevron icon in the previous and next version arrows |
| `message-actions-count-slash-color` | color | MessageActions | no |  | Color of the slash between the shown and the total version number |
| `message-actions-fold-max-width` | length | MessageActions | no |  | Largest width of the feedback row that unfolds after a thumbs down |
| `message-actions-panel-padding` | length | MessageActions | no |  | Padding of the feedback row around the question, the reasons and the field |
| `message-actions-close-size` | length | MessageActions | no |  | Width and height of the close button of the feedback row |
| `message-actions-close-offset` | length | MessageActions | no |  | Right margin of the close button of the feedback row, negative to align its glyph |
| `message-actions-chip-height` | length | MessageActions | no |  | Height of the reason buttons and of Send in the feedback row under a mouse pointer |
| `message-actions-chip-shadow` | shadow | MessageActions | no |  | Inset ring that outlines a reason button of the feedback row |
| `message-actions-chip-selected-bg` | color | MessageActions | no |  | Background of the picked reason button of the feedback row |
| `message-actions-send-font-size` | length | MessageActions | no |  | Font size of the Send button of the feedback row |
| `message-actions-sent-bg` | color | MessageActions | no |  | Background of the Send button once it says thanks |
| `message-actions-sent-color` | color | MessageActions | no |  | Text and check color of the Send button once it says thanks |
| `message-actions-step-color` | color | MessageActions | no |  | Icon color of the previous and next version arrows at rest |
| `message-actions-step-disabled-opacity` | number | MessageActions | no |  | Opacity of a version arrow that has no version to go to |
| `message-actions-close-radius` | length | MessageActions | no |  | Corner radius of the close button of the feedback row |
| `message-actions-close-color` | color | MessageActions | no |  | Icon color of the close button of the feedback row |
| `message-actions-panel-failure-inset` | length | MessageActions | no |  | Side padding of the error line inside the feedback row |
| `message-actions-send-disabled-bg` | color | MessageActions | no |  | Background of Send in the feedback row while it is off or sending |
| `message-actions-send-disabled-color` | color | MessageActions | no |  | Text color of Send in the feedback row while it is off or sending |
| `message-actions-send-disabled-opacity` | number | MessageActions | no |  | Opacity of Send in the feedback row while it is off |
| `message-actions-send-sending-bg` | color | MessageActions | no |  | Background of Send in the feedback row while the details are being sent |
| `message-actions-send-sending-color` | color | MessageActions | no |  | Text and spinner color of Send in the feedback row while the details are being sent |
| `message-actions-step-stroke` | number | MessageActions | no |  | Stroke width of the chevron in the previous and next version arrows |
| `message-actions-count-line-height` | length | MessageActions | no |  | Line height of the version counter between the arrows |
| `setup-guide-count-color` | color | SetupGuide | no |  | Text color of the done and total counter beside the progress bar of a setup guide |
| `setup-guide-inset-x` | length | SetupGuide | no |  | Side inset of the header, the progress row and the group headers of a setup guide |
| `setup-guide-marker-border-width` | length | SetupGuide | no |  | Border width of the marker circle of a task of a setup guide |
| `setup-guide-padding` | length | SetupGuide | no |  | Padding of the card of a setup guide |
| `setup-guide-tasks-indent` | length | SetupGuide | no |  | Indent of the tasks under a group header of a setup guide |
| `setup-guide-title-font-weight` | number | SetupGuide | no |  | Font weight of the title of a setup guide |
| `setup-guide-track-color` | color | SetupGuide | no |  | Color of the empty part of the progress bar of a setup guide |
| `setup-guide-radius` | length | SetupGuide | no |  | Corner radius of the card of a setup guide |
| `setup-guide-fill-color` | color | SetupGuide | no |  | Color of the filled part of the progress bar of a setup guide |
| `setup-guide-marker-done-color` | color | SetupGuide | no |  | Fill and border of the marker of a finished task in a setup guide |
| `setup-guide-marker-done-icon-color` | color | SetupGuide | no |  | Color of the check icon inside the marker of a finished task in a setup guide |
| `setup-guide-header-padding` | length | SetupGuide | no |  | Padding of the header row with the title and the actions of a setup guide |
| `setup-guide-header-min-height` | length | SetupGuide | no |  | Minimum height of the header row of a setup guide |
| `setup-guide-header-gap` | length | SetupGuide | no |  | Gap between the title and the actions in the header of a setup guide |
| `setup-guide-title-font-size` | length | SetupGuide | no |  | Font size of the title of a setup guide |
| `setup-guide-title-line-height` | length | SetupGuide | no |  | Line height of the title of a setup guide |
| `setup-guide-actions-gap` | length | SetupGuide | no |  | Gap between the Edit link and the icon buttons in the header of a setup guide |
| `setup-guide-edit-font-size` | length | SetupGuide | no |  | Font size of the Edit link in the header of a setup guide |
| `setup-guide-edit-padding-x` | length | SetupGuide | no |  | Side padding of the Edit link in the header of a setup guide |
| `setup-guide-edit-hover-bg` | color | SetupGuide | no |  | Background of the Edit link of a setup guide under the mouse |
| `setup-guide-edit-hover-decoration` | other | SetupGuide | no |  | Text decoration of the Edit link of a setup guide under the mouse |
| `setup-guide-icon-color` | color | SetupGuide | no |  | Color of the header icons and the group chevrons of a setup guide |
| `setup-guide-icon-hover-bg` | color | SetupGuide | no |  | Background of a header icon button of a setup guide under the mouse |
| `setup-guide-fold-chevron-display` | other | SetupGuide | no |  | Display of the turning chevron on the minimize button of a setup guide |
| `setup-guide-fold-icon-display` | other | SetupGuide | no |  | Display of the minimize and expand arrows on the minimize button of a setup guide |
| `setup-guide-progress-padding` | length | SetupGuide | no |  | Padding of the row with the progress bar and the counter of a setup guide |
| `setup-guide-progress-gap` | length | SetupGuide | no |  | Gap between the progress bar and the counter of a setup guide |
| `setup-guide-progress-folded-rows` | other | SetupGuide | no |  | Grid rows of the progress row while a setup guide is minimized, 0fr hides it and 1fr keeps it |
| `setup-guide-progress-folded-visibility` | other | SetupGuide | no |  | Visibility of the progress row while a setup guide is minimized |
| `setup-guide-track-size` | length | SetupGuide | no |  | Height of the progress bar of a setup guide |
| `setup-guide-fill-end-radius` | length | SetupGuide | no |  | Radius of the leading end of the filled part of the progress bar of a setup guide |
| `setup-guide-divider-display` | other | SetupGuide | no |  | Display of the line between the progress row and the groups of a setup guide |
| `setup-guide-groups-padding` | length | SetupGuide | no |  | Padding around the list of groups of a setup guide |
| `setup-guide-group-radius` | length | SetupGuide | no |  | Corner radius of a group and of its header in a setup guide |
| `setup-guide-group-open-bg` | color | SetupGuide | no |  | Background of an open group of a setup guide |
| `setup-guide-group-header-min-height` | length | SetupGuide | no |  | Minimum height of a group header of a setup guide |
| `setup-guide-group-header-padding` | length | SetupGuide | no |  | Padding of a group header of a setup guide |
| `setup-guide-group-header-gap` | length | SetupGuide | no |  | Gap between the group title and its chevron in a setup guide |
| `setup-guide-row-align` | other | SetupGuide | no |  | Vertical alignment of the content of group headers and tasks of a setup guide |
| `setup-guide-row-icon-offset` | length | SetupGuide | no |  | Top offset of the chevron and the task marker so they sit on the first line of a setup guide row |
| `setup-guide-row-hover-bg` | color | SetupGuide | no |  | Background of a group header or an open task of a setup guide under the mouse |
| `setup-guide-open-header-hover-bg` | color | SetupGuide | no |  | Background of the header of an open group of a setup guide under the mouse |
| `setup-guide-label-white-space` | other | SetupGuide | no |  | White space of group titles and task labels of a setup guide, nowrap cuts them and pre-line wraps them |
| `setup-guide-tasks-inset-end` | length | SetupGuide | no |  | End inset of the task list of a group of a setup guide |
| `setup-guide-tasks-padding-bottom` | length | SetupGuide | no |  | Bottom padding of the task list of a group of a setup guide |
| `setup-guide-task-min-height` | length | SetupGuide | no |  | Minimum height of a task row of a setup guide |
| `setup-guide-task-padding` | length | SetupGuide | no |  | Padding of a task row of a setup guide |
| `setup-guide-task-gap` | length | SetupGuide | no |  | Gap between the marker and the label of a task of a setup guide |
| `setup-guide-marker-color` | color | SetupGuide | no |  | Border color of the marker of the open task of a setup guide |
| `setup-guide-marker-hover-color` | color | SetupGuide | no |  | Border color of the marker of the open task of a setup guide under the mouse |
| `setup-guide-done-color` | color | SetupGuide | no |  | Text color of the label of a finished task and the title of a finished group of a setup guide |
| `setup-guide-control-size` | length | SetupGuide | no |  | Width and height of the header icon buttons and height of the Edit link of a setup guide |
| `setup-guide-edit-transition-property` | other | SetupGuide | no |  | Properties of the Edit link of a setup guide that change smoothly on hover, as transition-property |
| `setup-guide-group-transition-property` | other | SetupGuide | no |  | Properties of a group of a setup guide that change smoothly when it opens, as transition-property |
| `setup-guide-group-unfold-duration` | duration | SetupGuide | no |  | Time a group of a setup guide takes to unfold and fold |
| `setup-guide-chevron-duration` | duration | SetupGuide | no |  | Time the chevron of a group of a setup guide takes to turn |
| `context-usage-details-width` | length | ContextUsage | no |  | Width of the details of the context ring when they show a breakdown |
| `context-usage-trigger-radius` | length | ContextUsage | no |  | Corner radius of the context ring button, a circle by default |
| `context-usage-warning-color` | color | ContextUsage | no |  | Color of the ring, its percent and the compact button once usage reaches the warning level |
| `context-usage-danger-color` | color | ContextUsage | no |  | Color of the ring, its percent and the compact button once usage reaches the danger level |
| `context-breakdown-summary-display` | other | ContextBreakdown | no |  | Display of the one-line summary of the context breakdown, none hides it |
| `context-breakdown-figure-display` | other | ContextBreakdown | no |  | Display of the large number with the percent tag in the context breakdown, flex shows it |
| `context-breakdown-bar-display` | other | ContextBreakdown | no |  | Display of the stacked usage bar of the context breakdown, none hides it |
| `context-breakdown-cells-display` | other | ContextBreakdown | no |  | Display of the field of usage cells of the context breakdown, block shows it |
| `context-breakdown-tray-display` | other | ContextBreakdown | no |  | Display of the footer of the context breakdown when it has no action, flex shows it |
| `context-breakdown-track` | color | ContextBreakdown | no |  | Color of a free cell in the field of usage cells of the context breakdown |
| `context-breakdown-swatch-radius` | length | ContextBreakdown | no |  | Corner radius of the color mark of a group and of a usage cell |
| `context-breakdown-row-gap` | length | ContextBreakdown | no |  | Space between the parts of a group row of the context breakdown |
| `context-breakdown-row-min-height` | length | ContextBreakdown | no |  | Smallest height of a group row of the context breakdown |
| `context-breakdown-row-padding` | length | ContextBreakdown | no |  | Padding of a group row of the context breakdown |
| `context-breakdown-row-font-size` | length | ContextBreakdown | no |  | Font size of a group row of the context breakdown |
| `context-breakdown-row-line-height` | length | ContextBreakdown | no |  | Line height of a group row of the context breakdown |
| `context-breakdown-row-hover-bg` | color | ContextBreakdown | no |  | Background of a hovered group row that can be expanded |
| `context-breakdown-row-static-hover-bg` | color | ContextBreakdown | no |  | Background of a hovered group row that has no items |
| `context-breakdown-label-color` | color | ContextBreakdown | no |  | Color of the name of a group in the context breakdown |
| `context-breakdown-saved-color` | color | ContextBreakdown | no |  | Color of the footer line that says how many tokens the last action freed |
| `context-breakdown-dim-opacity` | number | ContextBreakdown | no |  | Opacity of the other groups while one group is hovered or focused |
| `context-breakdown-chevron-size` | length | ContextBreakdown | no |  | Size of the chevron of an expandable group row |
| `context-breakdown-chevron-color` | color | ContextBreakdown | no |  | Color of the chevron of an expandable group row |
| `context-breakdown-chevron-rest` | other | ContextBreakdown | no |  | Rotation of the chevron of a closed group, 0deg points right |
| `context-breakdown-chevron-open` | other | ContextBreakdown | no |  | Rotation of the chevron of an open group, 90deg points down |
| `context-breakdown-value-min-width` | length | ContextBreakdown | no |  | Smallest width of the token count in a group row |
| `context-breakdown-percent-display` | other | ContextBreakdown | no |  | Display of the percent column of a group row, none hides it |
| `context-breakdown-items-padding` | length | ContextBreakdown | no |  | Padding around the items of an open group of the context breakdown |
| `context-breakdown-item-font-size` | length | ContextBreakdown | no |  | Font size of an item inside a group of the context breakdown |
| `context-breakdown-item-line-height` | length | ContextBreakdown | no |  | Line height of an item inside a group of the context breakdown |
| `context-breakdown-item-min-height` | length | ContextBreakdown | no |  | Smallest height of an item inside a group of the context breakdown |
| `context-breakdown-action-height` | length | ContextBreakdown | no |  | Height of the button of a suggestion in the context breakdown |
| `context-breakdown-action-bg` | color | ContextBreakdown | no |  | Background of the button of a suggestion in the context breakdown |
| `context-breakdown-action-shadow` | shadow | ContextBreakdown | no |  | Shadow of the button of a suggestion in the context breakdown |
| `context-breakdown-warning-color` | color | ContextBreakdown | no |  | Color of the percent tag and the footer text once usage reaches the warning level |
| `context-breakdown-danger-color` | color | ContextBreakdown | no |  | Color of the percent tag and the footer text once usage reaches the danger level |
| `context-breakdown-item-padding` | length | ContextBreakdown | no |  | Padding of an item inside a group of the context breakdown |
| `context-breakdown-compact-padding` | length | ContextBreakdown | no |  | Padding of the compact context breakdown inside the details of the context ring |
| `context-breakdown-tray-bleed` | length | ContextBreakdown | no |  | How far the footer rule reaches past the content on each side; set it to the padding of the card so the rule runs edge to edge |
| `context-breakdown-compact-tray-bleed` | length | ContextBreakdown | no |  | How far the footer rule of the compact breakdown reaches past the content, to the edges of the details of the context ring |
| `command-palette-width` | length | CommandPalette | no |  | Width of the command palette dialog outside full screen |
| `command-palette-radius` | length | CommandPalette | no |  | Corner radius of the command palette dialog outside full screen |
| `command-palette-search-section-width` | length | CommandPalette | no |  | Width of the area around the search icon of the command palette |
| `command-palette-search-padding` | length | CommandPalette | no |  | Padding around the search field of the command palette |
| `command-palette-search-height` | length | CommandPalette | no |  | Height of the search field of the command palette |
| `command-palette-search-height-touch` | length | CommandPalette | no |  | Height of the search field of the command palette on a touch screen |
| `command-palette-caret-color` | color | CommandPalette | no |  | Colour of the text caret in the search field of the command palette |
| `command-palette-search-icon-color` | color | CommandPalette | no |  | Colour of the search icon of the command palette |
| `command-palette-enter-display` | other | CommandPalette | no |  | Whether the Enter key hint shows at the end of the search field, `none` hides it |
| `command-palette-enter-section-width` | length | CommandPalette | no |  | Width kept at the end of the search field for the Enter key hint |
| `command-palette-gap` | length | CommandPalette | no |  | Space between rows and between groups of the command palette |
| `command-palette-list-padding` | length | CommandPalette | no |  | Padding around the results list of the command palette |
| `command-palette-footer-color` | color | CommandPalette | no |  | Text color of the footer line under the command palette results |
| `command-palette-footer-line-height` | length | CommandPalette | no |  | Line height of the footer line under the command palette results |
| `command-palette-footer-padding` | length | CommandPalette | no |  | Padding of the footer line under the command palette results |
| `command-palette-group-label-display` | other | CommandPalette | no |  | Display of a group header of the command palette; none hides the headers |
| `command-palette-group-label-padding` | length | CommandPalette | no |  | Padding around a group header of the command palette |
| `command-palette-group-label-line-height` | length | CommandPalette | no |  | Line height of a group header of the command palette |
| `command-palette-option-min-height` | length | CommandPalette | no |  | Smallest height of a command row |
| `command-palette-option-min-height-touch` | length | CommandPalette | no |  | Smallest height of a command row on a touch screen |
| `command-palette-option-padding` | length | CommandPalette | no |  | Padding inside a command row |
| `command-palette-option-transition-duration` | duration | CommandPalette | no |  | Time the highlight of a command row takes to follow the pointer or the arrow keys |
| `command-palette-icon-gap` | length | CommandPalette | no |  | Space between the icon of a command row and its name |
| `command-palette-icon-active-color` | color | CommandPalette | no |  | Colour of the icon of the highlighted command row |
| `command-palette-body-display` | other | CommandPalette | no |  | Layout of the name and description of a command row: `block` stacks them, `flex` puts them on one line |
| `command-palette-body-gap` | length | CommandPalette | no |  | Space between the name and the description of a command row on one line |
| `command-palette-label-white-space` | other | CommandPalette | no |  | Whether a long command name wraps, `nowrap` keeps it on one line with an ellipsis |
| `command-palette-label-active-font-weight` | number | CommandPalette | no |  | Weight of the name of the highlighted command row |
| `command-palette-description-font-size` | length | CommandPalette | no |  | Font size of the description of a command row |
| `command-palette-description-line-height` | length | CommandPalette | no |  | Line height of the description of a command row |
| `command-palette-description-color` | color | CommandPalette | no |  | Colour of the description of a command row |
| `command-palette-description-min-width` | length | CommandPalette | no |  | Smallest width the description of a command row keeps next to a long name when both share one line |
| `command-palette-shortcut-touch-display` | other | CommandPalette | no |  | Whether command shortcuts show on a screen without hover, `none` hides them |
| `command-palette-mark-radius` | length | CommandPalette | no |  | Corner radius of the highlight behind matched characters |
| `command-palette-mark-bg` | color | CommandPalette | no |  | Fill of the highlight behind matched characters |
| `code-block-body-bg` | color | CodeBlock | no |  | Background of the area with the code, on top of the background of the block |
| `code-block-body-padding` | length | CodeBlock | no |  | Padding around the code of a code block without line numbers or marked lines |
| `code-block-body-radius` | length | CodeBlock | no |  | Corner radius of the area with the code, for a panel drawn inside the block |
| `code-block-body-shadow` | shadow | CodeBlock | no |  | Shadow of the area with the code, used to draw its outline |
| `code-block-border` | other | CodeBlock | no |  | Border around a code block, as a border shorthand |
| `code-block-color` | color | CodeBlock | no |  | Color of code that the highlighter left plain |
| `code-block-copy-bg` | color | CodeBlock | no |  | Background of the copy button of a code block at rest |
| `code-block-copy-icon-size` | length | CodeBlock | no |  | Size of the icon in the copy button of a code block, auto keeps the built-in size |
| `code-block-copy-hover-bg` | color | CodeBlock | no |  | Background of the copy button of a code block under the pointer |
| `code-block-copy-radius` | length | CodeBlock | no |  | Corner radius of the copy button of a code block |
| `code-block-copy-shadow` | shadow | CodeBlock | no |  | Shadow of the copy button of a code block |
| `code-block-copy-size` | length | CodeBlock | no |  | Width and height of the copy button of a code block under a mouse pointer |
| `code-block-gutter-bg` | color | CodeBlock | no |  | Opaque background of sticky line numbers of a code block while the code is scrolled sideways, transparent keeps them unpainted |
| `code-block-header-bg` | color | CodeBlock | no |  | Background of the header with the language and the copy button of a code block |
| `code-block-header-border` | other | CodeBlock | no |  | Border under the header of a code block |
| `code-block-header-height` | length | CodeBlock | no |  | Height of the header of a code block |
| `code-block-header-padding` | length | CodeBlock | no |  | Padding of the header of a code block |
| `code-block-header-shadow` | shadow | CodeBlock | no |  | Inner shadow of the header of a code block, used as a hairline under it |
| `code-block-label-color` | color | CodeBlock | no |  | Color of the language or the title in the header of a code block |
| `code-block-label-font-size` | length | CodeBlock | no |  | Font size of the title in the header of a code block |
| `code-block-label-font-weight` | number | CodeBlock | no |  | Font weight of the language or the title in the header of a code block |
| `code-block-label-letter-spacing` | length | CodeBlock | no |  | Letter spacing of the title in the header of a code block |
| `code-block-label-transform` | other | CodeBlock | no |  | Letter case of the title in the header of a code block: none or uppercase |
| `code-block-line-padding` | length | CodeBlock | no |  | Side padding of a line in a code block with line numbers or marked lines |
| `code-block-margin` | length | CodeBlock | no |  | Space above and below a code block |
| `code-block-number-padding` | length | CodeBlock | no |  | Padding of a line number of a code block |
| `code-block-number-position` | other | CodeBlock | no |  | Whether the line numbers of a code block scroll with the code (static) or stay in place (sticky), sticky needs an opaque code-block-gutter-bg |
| `code-block-overflow` | other | CodeBlock | no |  | Whether a code block clips its content to its corners: hidden or visible |
| `code-block-radius` | length | CodeBlock | no |  | Corner radius of a code block |
| `code-block-shadow` | shadow | CodeBlock | no |  | Shadow of a code block |
| `code-block-surface` | color | CodeBlock | no |  | Background of a code block |
| `code-block-toggle-border` | other | CodeBlock | no |  | Border above the button that shows the collapsed lines of a code block |
| `code-block-toggle-shadow` | shadow | CodeBlock | no |  | Inner shadow of the button that shows the collapsed lines of a code block, used as a hairline above it |
| `code-block-copied-color` | color | CodeBlock | no |  | Color of the check in the copy button of a code block after the code was copied |
| `code-block-copy-color` | color | CodeBlock | no |  | Color of the icon in the copy button of a code block at rest |
| `code-block-mark-bg` | color | CodeBlock | no |  | Tint of a line marked with highlightLines in a code block |
| `code-block-mark-edge` | color | CodeBlock | no |  | Color of the 2px edge on the left of a line marked with highlightLines in a code block |
| `code-block-mark-number-color` | color | CodeBlock | no |  | Color of the line number of a marked line in a code block |
| `code-block-number-color` | color | CodeBlock | no |  | Color of the line numbers of a code block |
| `code-block-scrollbar-width` | other | CodeBlock | no |  | Width of the scrollbar of the code in a code block: auto or thin |
| `agent-status-letter-spacing` | length | AgentStatus | no |  | Letter spacing of the working line and of the pill, normal by default |
| `agent-status-muted-color` | color | AgentStatus | no |  | Colour of the label, time, tokens and Stop while working, and of the time and tokens on the stalled plate |
| `agent-status-pill-radius` | length | AgentStatus | no |  | Corner radius of the pill variant |
| `agent-status-pill-bg` | color | AgentStatus | no |  | Background of the pill variant while it is not stalled |
| `progress-tracker-bar-height` | length | ProgressTracker | no |  | Height of the progress bar of a progress tracker |
| `progress-tracker-check-border-color` | color | ProgressTracker | no |  | Border color of the check circle of a step that is not done |
| `progress-tracker-check-border-width` | length | ProgressTracker | no |  | Border width of the check circle of a step |
| `progress-tracker-check-done-color` | color | ProgressTracker | no |  | Fill and border color of the check circle of a done step |
| `progress-tracker-check-done-icon-color` | color | ProgressTracker | no |  | Color of the check icon inside the circle of a done step |
| `progress-tracker-check-icon-size` | length | ProgressTracker | no |  | Size of the check mark inside the check circle of a step |
| `progress-tracker-check-size` | length | ProgressTracker | no |  | Diameter of the check circle of a step |
| `progress-tracker-count-color` | color | ProgressTracker | no |  | Text color of the done and total counter in the header of a progress tracker |
| `progress-tracker-count-font-size` | length | ProgressTracker | no |  | Text size of the done and total counter in the header of a progress tracker |
| `progress-tracker-fill-color` | color | ProgressTracker | no |  | Color of the filled part of the progress bar of a progress tracker |
| `progress-tracker-font-size` | length | ProgressTracker | no |  | Base text size of a progress tracker, inherit to take it from the parent |
| `progress-tracker-gap` | length | ProgressTracker | no |  | Space between the header, the progress bar and the step list |
| `progress-tracker-inset-x` | length | ProgressTracker | no |  | Side inset of the header and the progress bar inside a progress tracker |
| `progress-tracker-padding` | length | ProgressTracker | no |  | Padding of the card of a progress tracker |
| `progress-tracker-step-gap` | length | ProgressTracker | no |  | Space between the check circle, the label and the icon of a step |
| `progress-tracker-step-padding` | length | ProgressTracker | no |  | Padding of a step row of a progress tracker |
| `progress-tracker-title-font-size` | length | ProgressTracker | no |  | Text size of the title of a progress tracker |
| `progress-tracker-title-line-height` | length | ProgressTracker | no |  | Line height of the title of a progress tracker |
| `progress-tracker-title-overflow` | other | ProgressTracker | no |  | Overflow of the tracker title: hidden cuts a long title with an ellipsis, visible wraps it |
| `progress-tracker-title-white-space` | other | ProgressTracker | no |  | Wrapping of the tracker title: nowrap keeps it on one line, inherit lets it wrap |
| `progress-tracker-title-color` | color | ProgressTracker | no |  | Text color of the title of a progress tracker, inherit to take the card text color |
| `progress-tracker-muted-color` | color | ProgressTracker | no |  | Muted text color of a progress tracker: the empty line and, unless set apart, the labels of done steps |
| `progress-tracker-sweep-color` | color | ProgressTracker | no |  | Color of the light that sweeps once along the filled part of the bar after a change |
| `progress-tracker-track-color` | color | ProgressTracker | no |  | Color of the empty part of the progress bar of a progress tracker |
| `progress-tracker-radius` | length | ProgressTracker | no |  | Corner radius of the card of a progress tracker |
| `progress-tracker-appear` | other | ProgressTracker | no |  | Keyframes the card appears with, none in Default |
| `progress-tracker-bar-offset` | length | ProgressTracker | no |  | Extra space above the progress bar, added to the gap under the header |
| `progress-tracker-bar-radius` | length | ProgressTracker | no |  | Corner radius of the progress bar and its filled part |
| `progress-tracker-check-stroke` | number | ProgressTracker | no |  | Stroke width of the check mark inside the circle of a done step |
| `progress-tracker-digit-color` | color | ProgressTracker | no |  | Text color of the done number in the counter of a progress tracker |
| `progress-tracker-done-color` | color | ProgressTracker | no |  | Text color of the label of a done step |
| `progress-tracker-icon-color` | color | ProgressTracker | no |  | Color of the icon at the end of a step row |
| `progress-tracker-icon-size` | length | ProgressTracker | no |  | Size of the icon at the end of a step row |
| `progress-tracker-max-width` | length | ProgressTracker | no |  | Widest the card of a progress tracker grows |
| `progress-tracker-step-hover-bg` | color | ProgressTracker | no |  | Background of a step row under the mouse pointer |
| `progress-tracker-step-spacing` | length | ProgressTracker | no |  | Space between two step rows |
| `progress-tracker-strike-color` | color | ProgressTracker | no |  | Color of the line that strikes the label of a done step through |
| `progress-tracker-strike-offset` | other | ProgressTracker | no |  | Vertical position of the strike line in the label of a done step, as a percentage of the line box |
| `progress-tracker-strike-width` | length | ProgressTracker | no |  | Thickness of the line that strikes the label of a done step through |
| `diff-timeline-area-added-opacity` | number | DiffTimeline | no |  | Opacity at the top of the fill under the added line of the chart |
| `diff-timeline-area-removed-opacity` | number | DiffTimeline | no |  | Opacity at the top of the fill under the removed line of the chart |
| `diff-timeline-count-font-weight` | number | DiffTimeline | no |  | Font weight of the added and removed counts in a file row |
| `diff-timeline-dot-size` | length | DiffTimeline | no |  | Diameter of the markers on the added and removed lines of the chart |
| `diff-timeline-edit-gap` | length | DiffTimeline | no |  | Space between the edits in the bar of a file row |
| `diff-timeline-edit-radius` | length | DiffTimeline | no |  | Corner radius of one edit in the bar of a file row |
| `diff-timeline-grid-color` | color | DiffTimeline | no |  | Color of the horizontal grid lines of the chart |
| `diff-timeline-grid-dash` | other | DiffTimeline | no |  | Dash pattern of the horizontal grid lines of the chart, none for solid lines |
| `diff-timeline-line-width` | number | DiffTimeline | no |  | Stroke width of the added and removed lines of the chart |
| `diff-timeline-number-font` | font | DiffTimeline | no |  | Font of the totals, the axis labels and the counts of the timeline |
| `diff-timeline-total-added-bg` | color | DiffTimeline | no |  | Background of the added total in the header of the timeline |
| `diff-timeline-total-padding` | length | DiffTimeline | no |  | Padding of the added and removed totals in the header of the timeline |
| `diff-timeline-total-removed-bg` | color | DiffTimeline | no |  | Background of the removed total in the header of the timeline |
| `diff-timeline-track-height` | length | DiffTimeline | no |  | Height of the bar of edits in a file row |
| `diff-timeline-radius` | length | DiffTimeline | no |  | Corner radius of the card of a diff timeline |
| `diff-timeline-base-color` | color | DiffTimeline | no |  | Color of the zero baseline of the chart and of the live line at the current moment |
| `diff-timeline-bg` | color | DiffTimeline | no |  | Surface of the timeline card, also the ring around the markers on the chart |
| `diff-timeline-binary-color` | color | DiffTimeline | no |  | Color of the mark that stands in for the bar of a binary file |
| `diff-timeline-binary-text-color` | color | DiffTimeline | no |  | Color of the binary label in place of the counts of a file row |
| `diff-timeline-binary-radius` | length | DiffTimeline | no |  | Corner radius of the mark of a binary file |
| `diff-timeline-chart-cursor` | other | DiffTimeline | no |  | Pointer cursor over the chart |
| `diff-timeline-count-min-width` | length | DiffTimeline | no |  | Minimum width of the added and removed counts in a file row |
| `diff-timeline-count-min-width-narrow` | length | DiffTimeline | no |  | Minimum width of the counts of a file row in a container up to 440px |
| `diff-timeline-focus-offset` | length | DiffTimeline | no |  | Offset of the focus outline around the chart |
| `diff-timeline-head-align` | other | DiffTimeline | no |  | Vertical alignment of the agent mark, the name and the totals in the header |
| `diff-timeline-legend-gap-narrow` | length | DiffTimeline | no |  | Space between the legend items in a container up to 440px |
| `diff-timeline-legend-padding` | length | DiffTimeline | no |  | Padding around the legend under the file list |
| `diff-timeline-mark-live-off-opacity` | number | DiffTimeline | no |  | Opacity of the unlit cells of the agent mark while the run is live |
| `diff-timeline-mark-off-opacity` | number | DiffTimeline | no |  | Opacity of the unlit cells of the agent mark at rest |
| `diff-timeline-mark-offset` | length | DiffTimeline | no |  | Space above the agent mark in the header |
| `diff-timeline-net-color` | color | DiffTimeline | no |  | Color of the dashed net line, its marker and its legend stroke |
| `diff-timeline-net-dot-size` | length | DiffTimeline | no |  | Diameter of the marker on the net line and of the waiting marker |
| `diff-timeline-net-line-width` | number | DiffTimeline | no |  | Stroke width of the dashed net line and of its legend stroke |
| `diff-timeline-now-display` | other | DiffTimeline | no |  | Display of the dashed line at the current moment of a live run, none to hide it |
| `diff-timeline-padding-bottom` | length | DiffTimeline | no |  | Space under the legend at the bottom of the card |
| `diff-timeline-path-font-size` | length | DiffTimeline | no |  | Font size of the file path in a file row |
| `diff-timeline-pin-border-width` | length | DiffTimeline | no |  | Ring width of the marks a file row puts on the baseline |
| `diff-timeline-pin-size` | length | DiffTimeline | no |  | Diameter of the marks a file row puts on the baseline |
| `diff-timeline-row-columns` | other | DiffTimeline | no |  | Grid columns of a file row: icon, path, bar and counts |
| `diff-timeline-row-columns-narrow` | other | DiffTimeline | no |  | Grid columns of a file row in a container up to 440px |
| `diff-timeline-row-radius` | length | DiffTimeline | no |  | Corner radius of a file row and of the wash under the current file |
| `diff-timeline-scale-width-narrow` | length | DiffTimeline | no |  | Width of the value scale left of the chart in a container up to 440px |
| `diff-timeline-status-line-height` | length | DiffTimeline | no |  | Line height of the status line under the agent name |
| `diff-timeline-tick-color` | color | DiffTimeline | no |  | Color of the value scale and the time axis labels |
| `diff-timeline-tick-font-size` | length | DiffTimeline | no |  | Font size of the value scale and the time axis labels |
| `diff-timeline-tip-context-color` | color | DiffTimeline | no |  | Color of an unchanged line in the edit card |
| `diff-timeline-tip-diff-bg` | color | DiffTimeline | no |  | Background of the changed lines block in the edit card |
| `diff-timeline-tip-diff-font-size` | length | DiffTimeline | no |  | Font size of the changed lines in the edit card |
| `diff-timeline-tip-diff-line-height` | length | DiffTimeline | no |  | Line height of the changed lines in the edit card |
| `diff-timeline-tip-diff-padding` | length | DiffTimeline | no |  | Padding of the changed lines block in the edit card |
| `diff-timeline-tip-diff-shadow` | shadow | DiffTimeline | no |  | Inner ring of the changed lines block in the edit card |
| `diff-timeline-tip-emphasis-font-size` | length | DiffTimeline | no |  | Font size of the path and of the deltas in the edit card |
| `diff-timeline-tip-emphasis-font-weight` | number | DiffTimeline | no |  | Font weight of the path and of the deltas in the edit card |
| `diff-timeline-tip-line-added-bg` | color | DiffTimeline | no |  | Background of an added line in the edit card |
| `diff-timeline-tip-line-color` | color | DiffTimeline | no |  | Text color of an added or removed line in the edit card, the sign keeps the diff color |
| `diff-timeline-tip-line-padding` | length | DiffTimeline | no |  | Padding of one changed line in the edit card |
| `diff-timeline-tip-line-removed-bg` | color | DiffTimeline | no |  | Background of a removed line in the edit card |
| `diff-timeline-tip-sign-width` | length | DiffTimeline | no |  | Width of the column with the plus or minus sign in the edit card |
| `diff-timeline-title-line-height` | length | DiffTimeline | no |  | Line height of the agent name in the header |
| `diff-timeline-totals-indent-narrow` | length | DiffTimeline | no |  | Indent of the totals under the name in a container up to 440px |
| `diff-timeline-zero-color` | color | DiffTimeline | no |  | Color of a zero count in a file row |
| `diff-timeline-line-height` | length | DiffTimeline | no |  | Line height of the text of the timeline card |
| `diff-timeline-tile-width` | length | DiffTimeline | no |  | Width of the tile that holds the agent mark in the header |
| `diff-timeline-mark-size` | length | DiffTimeline | no |  | Size of the agent mark, a grid of three by three cells |
| `diff-timeline-context-color` | color | DiffTimeline | no |  | Color of the context after the agent name in the header |
| `diff-timeline-dir-color` | color | DiffTimeline | no |  | Color of the folder part of the path in a file row |
| `diff-timeline-total-removed-color` | color | DiffTimeline | no |  | Text color of the removed total in the header of the timeline |
| `diff-timeline-dot-border-width` | length | DiffTimeline | no |  | Width of the border in the card color around the markers on the chart |
| `diff-timeline-dot-ring` | shadow | DiffTimeline | no |  | Ring outside the markers on the chart, drawn as a shadow |
| `turn-summary-color` | color | TurnSummary | no |  | Color of the end-of-turn line: its text and its mark |
| `turn-summary-font-size` | length | TurnSummary | no |  | Font size of the end-of-turn line |
| `turn-summary-line-height` | length | TurnSummary | no |  | Line height of the end-of-turn line |
| `turn-summary-numeric` | other | TurnSummary | no |  | Numeric variant of the end-of-turn line; tabular-nums keeps the time from jumping |
| `turn-summary-value-weight` | number | TurnSummary | no |  | Font weight of the time inside the end-of-turn line |
| `turn-summary-value-color` | color | TurnSummary | no |  | Color of the time inside the end-of-turn line |
| `turn-summary-separator-color` | color | TurnSummary | no |  | Color of the dots between the parts of the end-of-turn line |
| `turn-summary-icon-size` | length | TurnSummary | no |  | Width and height of the clock and of the running ring of the end-of-turn line |
| `turn-summary-icon-color` | color | TurnSummary | no |  | Color of the clock and of the running ring of the end-of-turn line |
| `turn-summary-running-color` | color | TurnSummary | no |  | Color of the running ring of the end-of-turn line, the icon color when unset |
| `turn-summary-loader-display` | other | TurnSummary | no |  | Display of the Mantine loader shown while background tasks run, none hides it |
| `turn-summary-spinner-display` | other | TurnSummary | no |  | Display of the kit ring shown while background tasks run, inline-block shows it |
| `diff-view-bg` | color | DiffView | no |  | Background of the diff, the well it sits in |
| `diff-view-radius` | length | DiffView | no |  | Corner radius of the diff well |
| `diff-view-shadow` | shadow | DiffView | no |  | Inset edge of the diff well |
| `diff-view-added-bg` | color | DiffView | no |  | Background of an added line; unset uses --ae-diff-added-bg |
| `diff-view-removed-bg` | color | DiffView | no |  | Background of a removed line; unset uses --ae-diff-removed-bg |
| `diff-view-added-mark` | color | DiffView | no |  | Background of a changed word in an added line; unset uses --ae-diff-added-highlight |
| `diff-view-removed-mark` | color | DiffView | no |  | Background of a changed word in a removed line; unset uses --ae-diff-removed-highlight |
| `diff-view-padding-y` | length | DiffView | no |  | Space above the first and below the last line of the diff |
| `diff-view-gutter-width` | length | DiffView | no |  | Width of the colored bar at the start of a changed line; 0px hides it |
| `diff-view-sign-display` | other | DiffView | no |  | Display of the plus and minus column; none hides it outside forced colors |
| `diff-view-number-color` | color | DiffView | no |  | Color of every line number; unset colors added and removed numbers by kind |
| `diff-view-added-sign` | color | DiffView | no |  | Color of the plus sign of an added line; unset uses --ae-diff-added-text |
| `diff-view-removed-sign` | color | DiffView | no |  | Color of the minus sign of a removed line; unset uses --ae-diff-removed-text |
| `diff-view-sign-width` | length | DiffView | no |  | Width of the plus and minus column after the line number |
| `diff-view-number-start` | length | DiffView | no |  | Space between the colored bar and the line number |
| `diff-view-number-end` | length | DiffView | no |  | Space between the line number column and the code |
| `diff-view-line-height` | length | DiffView | no |  | Height of one diff line |
| `diff-view-mark-radius` | length | DiffView | no |  | Corner radius of a highlighted changed word |
| `edit-tool-card-bg` | color | EditTool | no |  | Background of the card |
| `edit-tool-diff-bg` | color | EditTool | no |  | Background under the diff |
| `edit-tool-header-border` | other | EditTool | no |  | Line under the header of a file edit card when the diff is open; none in Modern, where the diff is an inset well |
| `edit-tool-diff-margin` | other | EditTool | no |  | Space around the diff inside the card; with a radius and an edge the diff becomes an inset well |
| `edit-tool-diff-radius` | length | EditTool | no |  | Corner radius of the diff inside the card |
| `edit-tool-diff-border` | other | EditTool | no |  | Edge of the diff inside the card; a border, not a shadow, so tinted diff rows do not cover it |
| `edit-tool-header-height` | length | EditTool | no |  | Height of the header of a file edit card; auto lets it grow from its minimum height |
| `edit-tool-header-shadow` | shadow | EditTool | no |  | Shadow of the header of a file edit card, used to draw the line under it |
| `edit-tool-stats-font-size` | length | EditTool | no |  | Font size of the added and removed line counts |
| `edit-tool-title-color` | color | EditTool | no |  | Color of the file name in the header of a file edit card |
| `edit-tool-title-weight` | number | EditTool | no |  | Font weight of the finished title of a file edit card, 500 in Modern like the other tool cards |
| `edit-tool-trail-display` | other | EditTool | no |  | Display of the cluster of line counts, status mark and finished time in a file edit card header, contents by default and inline-flex in Modern |
| `edit-tool-status-mark-display` | other | EditTool | no |  | Display of the status mark (spinner, check or error) in a file edit card header; none by default, inline-flex in Modern |
| `edit-tool-duration-display` | other | EditTool | no |  | Display of the time a finished edit took, after the status mark; none by default, inline in Modern |
| `edit-tool-duration-offset` | length | EditTool | no |  | Start margin of the finished time of a file edit card that brings it closer to the status mark than the header gap, 0 by default |
| `edit-tool-header-gap` | length | EditTool | no |  | Space between the file icon and the title of a file edit card, 10px in Modern so titles share one column |
| `edit-tool-icon-size` | length | EditTool | no |  | Size of the file type icon in the header of a file edit card, 16px in Modern |
| `file-attachment-max-width` | length | FileAttachment | no |  | Widest a file chip grows before the name is cut |
| `file-attachment-detail-font-size` | length | FileAttachment | no |  | Text size of the line under the file name: size, pasted lines or the upload error |
| `file-attachment-detail-line-height` | length | FileAttachment | no |  | Line height of the line under the file name, also the height of the upload bar row |
| `file-attachment-icon-stroke` | number | FileAttachment | no |  | Stroke width of the file type icon in a chip |
| `file-attachment-meta-grow` | number | FileAttachment | no |  | Whether the name column of a file chip stretches to push the buttons to the far edge, 0 or 1 |
| `file-attachment-progress-size` | length | FileAttachment | no |  | Thickness of the upload bar in a file chip |
| `file-attachment-progress-width` | length | FileAttachment | no |  | Width of the upload bar in a file chip |
| `file-attachment-progress-color` | color | FileAttachment | no |  | Fill of the upload bar in a file chip |
| `file-attachment-progress-track` | color | FileAttachment | no |  | Empty part of the upload bar in a file chip |
| `file-attachment-detail-numeric` | other | FileAttachment | no |  | Digit style of the line under the file name, tabular-nums keeps sizes from shifting |
| `file-attachment-split-end` | length | FileAttachment | no |  | Space after a cut file name, keeps the extension clear of a remove button pinned to the corner |
| `file-attachment-enter-duration` | duration | FileAttachment | no |  | How long a file chip takes to appear, 0s shows it at once |
| `file-attachment-nudge-duration` | duration | FileAttachment | no |  | How long a file chip shakes sideways when its upload fails, 0s keeps it still |
| `file-attachment-action-position` | other | FileAttachment | no |  | How the remove button of a file chip is placed: absolute pins it to the corner, relative keeps it in the row |
| `file-attachment-action-offset` | length | FileAttachment | no |  | Distance of the remove button from the top and right edge of a file chip when it is pinned to the corner |
| `file-attachment-action-size` | length | FileAttachment | no |  | Width and height of the remove button of a file chip |
| `file-attachment-action-icon-size` | length | FileAttachment | no |  | Size of the cross inside the remove button of a file chip |
| `file-attachment-action-radius` | length | FileAttachment | no |  | Corner radius of the remove button of a file chip |
| `file-attachment-action-border` | other | FileAttachment | no |  | Border of the remove button of a file chip, as width, style and color |
| `file-attachment-action-bg` | color | FileAttachment | no |  | Background of the remove button of a file chip at rest |
| `file-attachment-action-hover-bg` | color | FileAttachment | no |  | Background of the remove button of a file chip under the pointer |
| `file-attachment-action-opacity` | number | FileAttachment | no |  | Opacity of the remove button of a file chip before the pointer or focus reaches the chip |
| `file-attachment-actions-gap` | length | FileAttachment | no |  | Extra space between the retry and the remove button of a file chip, negative pulls them together |
| `file-attachment-retry-size` | length | FileAttachment | no |  | Width and height of the retry button of a failed file chip |
| `file-attachment-retry-radius` | length | FileAttachment | no |  | Corner radius of the retry button of a failed file chip |
| `file-attachment-retry-hover-bg` | color | FileAttachment | no |  | Background of the retry button of a failed file chip under the pointer |
| `file-attachment-bg` | color | FileAttachment | no |  | Background of a file chip |
| `file-attachment-ring` | shadow | FileAttachment | no |  | Line around a file chip, as a box shadow |
| `file-attachment-error-ring` | shadow | FileAttachment | no |  | Line around a file chip whose upload failed, as a box shadow |
| `file-attachment-icon-box-size` | length | FileAttachment | no |  | Width of the plate behind the file type icon and of the image thumbnail in a chip |
| `file-attachment-icon-box-height` | length | FileAttachment | no |  | Height of the plate behind the file type icon, auto stretches it to the chip height |
| `file-attachment-icon-box-align` | other | FileAttachment | no |  | Vertical placement of the icon plate in a chip: stretch fills the height, center keeps its own size |
| `file-attachment-icon-box-radius` | length | FileAttachment | no |  | Corner radius of the plate behind the file type icon |
| `file-attachment-icon-box-bg` | color | FileAttachment | no |  | Background of the plate behind the file type icon |
| `file-attachment-icon-box-shadow` | shadow | FileAttachment | no |  | Ring and shadow of the plate behind the file type icon |
| `file-attachment-icon-size` | length | FileAttachment | no |  | Size of the file type icon in a chip |
| `file-attachment-done-duration` | duration | FileAttachment | no |  | How long the check mark takes to pop in after an upload finishes, 0s shows it at once |
| `file-attachment-action-hit-shift` | other | FileAttachment | no |  | Shift of the 40px touch area of the remove button from its centre, as two translate values; the default moves it up and keeps its right edge on the button, so it neither covers the retry button nor widens the scrollable area of the container |
| `confirm-dialog-align` | other | ConfirmDialog | no |  | Vertical place of the confirm dialog in the window: `flex-start` near the top, `center`, or `flex-end` as a bottom sheet |
| `confirm-dialog-inset-block` | length | ConfirmDialog | no |  | Space kept above and below the confirm dialog inside the window |
| `confirm-dialog-inset-inline` | length | ConfirmDialog | no |  | Space kept left and right of the confirm dialog inside the window |
| `confirm-dialog-width` | length | ConfirmDialog | no |  | Width of the confirm dialog outside full screen |
| `confirm-dialog-radius` | length | ConfirmDialog | no |  | Corner radius of the confirm dialog outside full screen |
| `confirm-dialog-header-min-height` | length | ConfirmDialog | no |  | Minimum height of the confirm dialog header with the title |
| `confirm-dialog-header-padding` | length | ConfirmDialog | no |  | Padding of the confirm dialog header with the title |
| `confirm-dialog-title-font-size` | length | ConfirmDialog | no |  | Font size of the confirm dialog title |
| `confirm-dialog-title-line-height` | length | ConfirmDialog | no |  | Line height of the confirm dialog title |
| `confirm-dialog-title-letter-spacing` | length | ConfirmDialog | no |  | Letter spacing of the confirm dialog title |
| `confirm-dialog-close-display` | other | ConfirmDialog | no |  | Whether the close button shows in the confirm dialog header, `none` hides it; Escape and Cancel still close the dialog |
| `confirm-dialog-body-padding` | length | ConfirmDialog | no |  | Padding around the message, the error and the buttons of the confirm dialog |
| `confirm-dialog-gap` | length | ConfirmDialog | no |  | Space between the message, the error and the buttons of the confirm dialog |
| `confirm-dialog-message-color` | color | ConfirmDialog | no |  | Text colour of the confirm dialog message |
| `confirm-dialog-message-padding-inline` | length | ConfirmDialog | no |  | Extra space left and right of the confirm dialog message inside the body padding, so the text can sit further in than the buttons |
| `confirm-dialog-pending-opacity` | number | ConfirmDialog | no |  | Opacity of the confirm button while the action runs; Cancel keeps the theme disabled look |
| `confirm-dialog-actions-gap` | length | ConfirmDialog | no |  | Space between Cancel and the confirm button |
| `confirm-dialog-action-flex` | other | ConfirmDialog | no |  | Flex value of each button of the confirm dialog; `1 1 0` makes the buttons share the row |
| `confirm-dialog-danger-bg` | color | ConfirmDialog | no |  | Background of the confirm button with `danger` |
| `confirm-dialog-danger-hover-bg` | color | ConfirmDialog | no |  | Background of the confirm button with `danger` under the pointer |
| `confirm-dialog-danger-color` | color | ConfirmDialog | no |  | Text and loader colour of the confirm button with `danger` |
| `confirm-dialog-enter-offset` | length | ConfirmDialog | no |  | How far below its place the confirm dialog starts when it opens; `100%` slides it in as a sheet |
| `confirm-dialog-enter-scale` | number | ConfirmDialog | no |  | Scale the confirm dialog starts from when it opens |
| `diff-file-list-row-hover-bg` | color | DiffFileList | no |  | Background of a file row or a tree row under the pointer in the list of changed files |
| `diff-file-list-row-transition-duration` | duration | DiffFileList | no |  | Time the background of a list row or a tree row takes to change in the list of changed files |
| `diff-file-list-title-font-size` | length | DiffFileList | no |  | Text size of the file name in the flat list and of the file and folder names in the tree |
| `diff-file-list-filter-width` | length | DiffFileList | no |  | Width of the status filter next to the summary of changed files |
| `diff-file-list-filter-touch-width` | length | DiffFileList | no |  | Width of the status filter on a touch screen, where its text is larger |
| `diff-file-list-indent` | length | DiffFileList | no |  | Shift of each nested level of the folder tree of changed files |
| `diff-file-list-node-gap` | length | DiffFileList | no |  | Gap between the chevron, the icon, the name and the counts of a tree row |
| `diff-file-list-node-min-height` | length | DiffFileList | no |  | Smallest height of a row of the folder tree of changed files |
| `diff-file-list-node-padding-block` | length | DiffFileList | no |  | Space above and below the content of a row of the folder tree |
| `diff-file-list-node-padding-inline` | length | DiffFileList | no |  | Space at the start and the end of a row of the folder tree, before the level shift |
| `diff-file-list-node-radius` | length | DiffFileList | no |  | Corner radius of the hover and selection background of a tree row |
| `diff-file-list-node-selected-bg` | color | DiffFileList | no |  | Background of the selected file in the folder tree of changed files |
| `diff-file-list-chevron-size` | length | DiffFileList | no |  | Box of the folder chevron, also kept empty in front of a file so names of one level line up |
| `diff-file-list-chevron-color` | color | DiffFileList | no |  | Color of the chevron that opens and closes a folder of the tree |
| `diff-file-list-icon-color` | color | DiffFileList | no |  | Color of the folder icon in the tree of changed files |
| `diff-file-list-name-line-height` | length | DiffFileList | no |  | Line height of the file and folder names in the tree of changed files |
| `diff-file-list-name-color` | color | DiffFileList | no |  | Color of a file name in the folder tree of changed files |
| `diff-file-list-folder-color` | color | DiffFileList | no |  | Color of a folder name in the tree of changed files |
| `diff-file-list-guide-color` | color | DiffFileList | no |  | Vertical guide line under an open folder of the tree, transparent when hidden |
| `diff-file-list-guide-active-color` | color | DiffFileList | no |  | Guide line of the open folder that holds the selected file |
| `diff-file-list-chevron-duration` | duration | DiffFileList | no |  | Time the folder chevron takes to turn when a folder of the tree opens or closes |
| `diff-file-list-tree-bar-display` | other | DiffFileList | no |  | Whether a tree row shows the bar of its added and removed lines when it has room: flex or none |
| `diff-file-list-open-folder-icon-display` | other | DiffFileList | no |  | Whether an open folder of the tree shows the open-folder icon: block or none |
| `diff-file-list-closed-folder-icon-display` | other | DiffFileList | no |  | Whether an open folder of the tree keeps the closed-folder icon: block or none |
| `compact-boundary-label-line-height` | length | CompactBoundary | no |  | Line height of the label and token change of the compaction divider |
| `compact-boundary-tokens-color` | color | CompactBoundary | no |  | Color of the token change next to the label of the compaction divider |
| `compact-boundary-tokens-weight` | number | CompactBoundary | no |  | Font weight of the token change next to the label of the compaction divider |
| `compact-boundary-chevron-color` | color | CompactBoundary | no |  | Color of the chevron that shows or hides the summary of the compaction divider |
| `compact-boundary-summary-color` | color | CompactBoundary | no |  | Text color of the summary under the compaction divider |
| `compact-boundary-summary-padding` | length | CompactBoundary | no |  | Padding around the summary under the compaction divider |
| `compact-boundary-summary-radius` | length | CompactBoundary | no |  | Corner radius of the surface behind the summary under the compaction divider |
| `compact-boundary-summary-bg` | color | CompactBoundary | no |  | Background of the surface behind the summary under the compaction divider |
| `compact-boundary-summary-shadow` | shadow | CompactBoundary | no |  | Edge of the surface behind the summary under the compaction divider |
| `notice-bar-radius` | length | NoticeBar | no |  | Corner radius of the notice bar above the composer |
| `notice-bar-bg` | color | NoticeBar | no |  | Fill of the notice bar above the composer |
| `notice-bar-shadow` | shadow | NoticeBar | no |  | Shadow ring that draws the edge of the notice bar |
| `notice-bar-padding` | length | NoticeBar | no |  | Inner padding of the notice bar |
| `notice-bar-appear` | other | NoticeBar | no |  | Keyframes the notice bar plays when it appears; none shows it at once |
| `notice-bar-gap` | length | NoticeBar | no |  | Gap between the text and the buttons of the notice bar, row and column |
| `notice-bar-text-basis` | length | NoticeBar | no |  | Width the text of a notice bar keeps before its buttons move to their own row |
| `notice-bar-title-font-size` | length | NoticeBar | no |  | Text size of the notice bar title |
| `notice-bar-title-line-height` | length | NoticeBar | no |  | Line height of the notice bar title |
| `notice-bar-description-display` | other | NoticeBar | no |  | Display of the notice bar description: inline after the title or block on its own line |
| `notice-bar-description-color` | color | NoticeBar | no |  | Text color of the notice bar description |
| `notice-bar-muted-color` | color | NoticeBar | no |  | Text color of the quiet button of a notice bar, such as Stop asking |
| `notice-bar-action-height` | length | NoticeBar | no |  | Height of a notice bar button and of its row |
| `notice-bar-action-padding` | length | NoticeBar | no |  | Inner padding of a notice bar button |
| `notice-bar-action-radius` | length | NoticeBar | no |  | Corner radius of a notice bar button |
| `notice-bar-action-font-size` | length | NoticeBar | no |  | Text size of the notice bar buttons |
| `notice-bar-secondary-bg` | color | NoticeBar | no |  | Fill of an ordinary notice bar button, such as New chat with this message |
| `notice-bar-secondary-hover-bg` | color | NoticeBar | no |  | Fill of an ordinary notice bar button under the pointer |
| `notice-bar-secondary-shadow` | shadow | NoticeBar | no |  | Shadow ring of an ordinary notice bar button |
| `notice-bar-secondary-hover-shadow` | shadow | NoticeBar | no |  | Shadow ring of an ordinary notice bar button under the pointer |
| `notice-bar-primary-bg` | color | NoticeBar | no |  | Fill of the main button of a notice bar, such as Continue |
| `notice-bar-primary-hover-bg` | color | NoticeBar | no |  | Fill of the main notice bar button under the pointer |
| `notice-bar-primary-color` | color | NoticeBar | no |  | Text color of the main notice bar button |
| `notice-bar-primary-shadow` | shadow | NoticeBar | no |  | Shadow ring of the main notice bar button |
| `notice-bar-primary-hover-shadow` | shadow | NoticeBar | no |  | Shadow ring of the main notice bar button under the pointer |
| `notice-bar-close-size` | length | NoticeBar | no |  | Width and height of the close button of a notice bar |
| `notice-bar-close-radius` | length | NoticeBar | no |  | Corner radius of the close button of a notice bar |
| `notice-bar-close-transition-property` | other | NoticeBar | no |  | Properties of the close button that change smoothly on hover; none jumps at once |
| `notice-bar-actions-justify` | other | NoticeBar | no |  | Alignment of the notice bar buttons inside their row once they wrap under the text |
| `notice-bar-actions-margin` | length | NoticeBar | no |  | Inline start margin of the button row; auto pushes the buttons to the end of the bar |
| `notice-bar-danger-title-color` | color | NoticeBar | no |  | Title color of a notice that reports a failure, such as an unavailable tool |
