# Theming AI UI Kit

The kit takes its look from three layers. Change them in this order and stop at the first one that does the job.

1. **Mantine theme** of the app: primary color, fonts, default radius and color scheme. Without an `AiKitProvider`
   the kit follows them.
2. **`AiKitProvider`** inside `MantineProvider`: themes its subtree only, so the host's own screens keep the host
   theme.
3. **`--ae-*` tokens**: the kit's design tokens, for values the first two layers don't cover.

Never restyle a component by targeting its internals; a token or a prop is always the place.

## AiKitProvider

```tsx
import { MantineProvider } from "@mantine/core";
import { AiKitProvider } from "@sinups/ai-kit";

<MantineProvider theme={appTheme}>
  <AiKitProvider look="modern" accent="indigo" radius="default" persistKey="ai-kit-theme">
    <AgentScreens />
  </AiKitProvider>
</MantineProvider>;
```

| Prop | Values | What it changes |
| --- | --- | --- |
| `accent` | `gray`, `blue`, `indigo`, `violet`, `grape`, `pink` | `theme.primaryColor` and the primary shade per scheme; unset keeps the host primary |
| `radius` | `sharp`, `default`, `round` | `theme.defaultRadius` (xs, md, lg); kit radii follow it |
| `density` | `default`, `compact` | kit control heights and paddings |
| `look` | `default`, `modern` | `modern`: cards edged by a hairline shadow instead of a border, translucent text colors, softer appear motion; `default`: bordered cards |
| `colorScheme` | `light`, `dark`, `auto` | the Mantine color scheme of the whole app |
| `theme` | `MantineThemeOverride` | overrides on top of the kit theme, for example `components.Button.defaultProps` |
| `tokens` | `--ae-*` names without the prefix | token values for this subtree; they win over the settings |
| `persistKey` | string | localStorage key; changes made through `useAiKitTheme` are saved and restored |

Every accent passes the contrast checks of the kit (text on the fill ≥ 4.5:1, fill against the background ≥ 3:1)
in both schemes. Pick from the list instead of passing an arbitrary color.

`AiKitThemeCustomizer` is a ready settings panel for these values; `useAiKitTheme()` reads and changes them in your
own UI.

### Looks

`look` is the one-line way to change the style of every kit component. It switches tokens, not components:
`--ae-card-border`, `--ae-card-shadow`, `--ae-input-shadow`, `--ae-appear-duration`, `--ae-appear-ease`,
`--ae-anim-appear` and the neutrals (`fg`, `fg-muted`, `fg-subtle`, `border`, `tool-bg`). Without `AiKitProvider`,
add the class `ae-look-modern` (`AI_KIT_LOOK_MODERN_CLASS`) to the element that wraps the kit. Brand tokens set
through `tokens` still win over the look.

A look of your own is data, not CSS: an `AiKitLookConfig` passed to `<AiKitProvider looks={[look]} look="<name>">`.
It extends `default` or `modern` and stores settings, Mantine theme values and `--ae-*` tokens for light and dark.
[references/looks.md](references/looks.md) has the fields, the rules, every token, a complete example and the check
(`validateAiKitLook`) a look has to pass.

For the kit look across the whole app, not one subtree: `<MantineProvider theme={mergeAiKitTheme(appTheme)}>` and
the `ae-kit` class on the app root.

## Tokens

Pass them through `tokens` (subtree) or declare them once in the global CSS. Each color token needs a value for
both schemes: use `light-dark()` or Mantine variables that already switch.

```tsx
<AiKitProvider tokens={{ "tool-radius": "var(--mantine-radius-md)", "max-width": "760px" }}>
```

```css
:root {
  --ae-primary: var(--mantine-color-indigo-7);
  --ae-border: light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4));
}
```

| Group | Tokens |
| --- | --- |
| Surfaces and text | `bg`, `bg-secondary`, `bg-tertiary`, `fg`, `fg-muted`, `fg-subtle`, `muted`, `border`, `hover`, `icon-idle`, `scrim` (dialog backdrop) |
| Brand and status | `primary`, `primary-hover`, `primary-contrast`, `success`, `info`, `warning`, `warning-bg`, `warning-border`, `danger`, `danger-fill`, `error-bg`, `error-border` |
| Radii | `radius`, `control-radius`, `input-radius`, `input-radius-collapsed`, `message-radius`, `notice-radius`, `row-radius`, `tool-radius` |
| Controls | `control-height-xs`, `control-height-sm`, `control-height-md`, `control-gap`, `row-height`, `status-row-height` |
| Spacing | `space-3xs` … `space-2xl`, `block-gap`, `row-gap`, `turn-gap`, `surface-pad`, `context-padding`, `column-pad-x`, `column-pad-y`, `column-inset` |
| Type | `font-mono`, `font-size-xxs` … `font-size-md`, `line-height-xs`, `line-height-sm` |
| Chat | `max-width`, `user-message-bg`, `user-message-text`, `user-message-x`, `user-message-y`, `input-bg`, `input-border`, `input-color`, `input-placeholder`, `input-focus-outline`, `send-button-bg`, `send-button-color`, `top-fade-size` |
| Tools and code | `tool-bg`, `tool-border`, `tool-color`, `tool-color-muted`, `code-bg`, `code-block-bg`, `code-color`, `code-header-bg`, `terminal-prompt` |
| Diff | `diff-added-*`, `diff-removed-*` (`bg`, `border`, `highlight`, `text`) |
| Looks | `card-border`, `card-shadow`, `input-shadow`, `appear-duration`, `appear-ease` |
| Motion | `ease`, `duration-unfold`, `fade-in-duration`, `anim-*`, `shimmer-highlight`; composer glow `glow-1` … `glow-4` |

The full list is exported as `AE_TOKENS`; `AeTokenOverrides` types the `tokens` prop.

Inside `AiKitProvider` the theme gives Mantine controls a class of its own and styles it under `.ae-kit`: two
classes, specificity (0,2,0). A single class of yours on a `Button` or `Paper` loses to them for the properties they
set (`Button`: `font-weight`, `line-height`, `transition`, `box-shadow` of the default variant; `Paper`:
`background-color`, `border-color`, `box-shadow`). Prefer a token; when you need a class, raise it to three classes,
for example `.ae-kit .myButton.myButton`.

## Matching a brand

1. Read where the brand lives: the Mantine theme, CSS variables, values the user names. Ask for a brand color only
   when there is none.
2. Pick the closest `accent`; set `--ae-primary` only when none of the six is close enough.
3. Keep summaries and progress gray: change `primary` and status tokens, not `fg-muted` and `border`.
4. Check every changed color in light and dark, and text contrast ≥ 4.5:1 on its background.
