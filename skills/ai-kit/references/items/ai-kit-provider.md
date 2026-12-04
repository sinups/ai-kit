# AiKitProvider

Apply the kit theme to a subtree.

- Page: https://sinups.github.io/ai-kit/docs/ai-kit-provider
- Group: Settings
- Import: `import { AiKitProvider } from "@sinups/ai-kit";`

### When to use

- Around every kit component, inside your `MantineProvider`, to apply the kit's look to that subtree only
- Setting accent, radius, density, look and color scheme once for the whole chat
- Remembering theme choices between visits – pass `persistKey`

### When not to use

- A settings UI for those choices – put `AiKitThemeCustomizer` inside the provider
- Theming your own app outside the chat – keep using your `MantineProvider` theme

### Usage

```tsx
"use client";

import "@mantine/core/styles.css";
import "@sinups/ai-kit/styles.css";
import { MantineProvider } from "@mantine/core";
import { AgentChat, AiKitProvider, type AgentChatProps } from "@sinups/ai-kit";

export function App(chat: AgentChatProps) {
  return (
    <MantineProvider>
      <AiKitProvider accent="violet" radius="round" density="compact" persistKey="ai-kit-theme">
        <AgentChat {...chat} />
      </AiKitProvider>
    </MantineProvider>
  );
}
```

### Notes

Apply the kit theme to a subtree. Render it inside your MantineProvider around the kit components; host components outside it keep the host theme. Kit components need a provider above them: the `--ae-*` variables live on its element, so a kit screen rendered outside one — most often inside a modal, drawer or popover that the host portals to `document.body` — comes out with the wrong colors and sizes. Render the provider inside that portal content as well, not only around the page. Settings: `accent` sets the primary color (gray, blue, indigo, violet, grape, pink), `radius` sets the default radius (sharp, default, round), `density` sets control heights and paddings (default, compact), `colorScheme` switches the color scheme of the whole app through Mantine. `theme` merges Mantine overrides on top of the kit theme, and `tokens` sets `--ae-*` variables for the subtree (keys without the `--ae-` prefix); tokens win over settings. The provider re-declares the CSS variables on its own element and on portals it opens, so menus and modals inside match. `persistKey` saves changes made through `useAiKitTheme().setSettings` to localStorage and restores them. `useAiKitTheme` returns the effective settings, the defaults from props, `setSettings`, `reset` and the resolved `aiKit` theme values; it throws outside a provider, and `useOptionalAiKitTheme` returns null instead. Wrap host UI placed inside a kit subtree in `AiKitHostScope` to give it the host theme back. See Theming (/docs/theming) for nesting and token details.

### Examples

#### Settings

```tsx
<>
  <AiKitProvider>
    <InputBar status="ready" onSend={handleSend} onStop={handleStop} />
  </AiKitProvider>
  <AiKitProvider accent="violet" radius="round" density="compact">
    <InputBar status="ready" onSend={handleSend} onStop={handleStop} />
  </AiKitProvider>
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `MantineThemeOverride` |  | Overrides applied on top of the kit theme, for example `components.Button.defaultProps` |
| tokens | `AiKitTokenValues` |  | `--ae-*` token values for this subtree, keys without the `--ae-` prefix; they win over settings |
| looks | `readonly AiKitLookConfig[]` |  | Looks defined as data; the `look` setting selects one by its `name`. Each is checked with `validateAiKitLook` and a look with issues is ignored; an unknown name falls back to `default` |
| persistKey | `string` |  | localStorage key; when set, changes made through `useAiKitTheme` are saved and restored |
| children | `React.ReactNode` |  | Kit components; must be rendered inside the host `MantineProvider` |
| accent | `AiKitAccent` |  | Sets `theme.primaryColor` and `theme.primaryShade`; unset keeps the host primary color |
| radius | `AiKitRadius` |  | Sets `theme.defaultRadius` (`sharp` → xs, `default` → md, `round` → lg); kit radii follow it |
| density | `AiKitDensity` |  | Kit control heights and paddings; `default` matches the original chat surface |
| look | `AiKitLookName` |  | `modern` draws cards with a hairline shadow instead of a border, uses translucent text colors and softer appear motion; `default` keeps the bordered look; any other value selects a look from `AiKitProvider looks` by its `name` |
| colorScheme | `MantineColorScheme` |  | Applied through Mantine `useMantineColorScheme`, so it changes the color scheme of the whole app |

### Accessibility

- Adds no roles or labels of its own; it only scopes theme and tokens
- Sets `respectReducedMotion` in the kit theme, so Mantine transitions inside switch instantly for people who ask for less motion

### Motion

- No motion of its own; with `prefers-reduced-motion` it swaps the kit's appear animation for a plain fade and stops dropdown scaling

### Responsive behavior

- Scopes the theme to its subtree and its portals; host components outside keep the host theme
- `colorScheme` is the exception – it changes the scheme of the whole app through `useMantineColorScheme`
- Use `AiKitHostScope` to render host UI with the host theme inside a kit subtree

### Notes for AI

- Render it inside your `MantineProvider`, never instead of it
- Change settings at runtime with `useAiKitTheme().setSettings`; with `persistKey` changes are saved to localStorage
- `tokens` overrides `--ae-*` variables by name without the prefix, and wins over the settings
- Nested providers each get their own scope, so two chats on one page can look different
