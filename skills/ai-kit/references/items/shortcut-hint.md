# ShortcutHint

ShortcutHint renders keyboard shortcuts with Mantine Kbd and resolves the mod key to Command on macOS and Ctrl elsewhere.

- Page: https://sinups.github.io/ai-kit/docs/shortcut-hint
- Group: Primitives
- Import: `import { ShortcutHint } from "@sinups/ai-kit";`

### When to use

- Showing a keyboard shortcut next to a command, in a tooltip or in a menu
- Shortcuts that use `mod`, which must read ⌘ on macOS and Ctrl elsewhere

### When not to use

- A full list of commands and their shortcuts – use `CommandsHelp`
- Inline code in text – use `Markdown`

### Usage

```tsx
import { ShortcutHint } from "@sinups/ai-kit";

export function Example() {
  return <ShortcutHint keys="mod+K" label="Search" />;
}
```

### Notes

Render a keyboard shortcut with Mantine `Kbd`. `mod` resolves to ⌘ on macOS and Ctrl elsewhere; the platform is detected in the browser and can be forced with `platform`. Accepts `mod+shift+P` strings or key arrays, and an optional label.

### Examples

#### Platforms and sizes

```tsx
<>
  <ShortcutHint keys="mod+K" label="Search" />
  <ShortcutHint keys="mod+shift+P" platform="mac" label="macOS" />
  <ShortcutHint keys="mod+shift+P" platform="other" label="Windows / Linux" />
  <ShortcutHint keys={["mod", "enter"]} size="xs" />
</>
```

#### Shortcut list

```tsx
<ShortcutHint keys="shift+enter" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| keys (required) | `string \| string[]` |  | Shortcut such as `mod+K`, or keys of one combination such as `['shift', 'enter']`; `mod` is ⌘ on macOS and Ctrl elsewhere |
| label | `React.ReactNode` |  | Text shown before the keys |
| platform | `ShortcutPlatform` |  | Platform used to render modifier keys, detected from `navigator` by default |
| size | `MantineSize` | `'xs'` | Size of the keys and the label, `xs` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- Keys are rendered as `Kbd` elements; the `+` between them is `aria-hidden`
- When it sits next to a labeled control, hide it from screen readers and put the shortcut in `aria-keyshortcuts` instead

### Motion

- It has no motion

### Responsive behavior

- Stays on one line
- Colors and type size follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `keys` takes `"mod+K"` or `["shift", "enter"]`
- The platform is detected after hydration; server rendering uses the non-Mac form, so pass `platform` when it must match on first paint
