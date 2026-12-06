# ShortcutHint

ShortcutHint renders keyboard shortcuts with Mantine Kbd and resolves the mod key to Command on macOS and Ctrl elsewhere.

- Page: https://sinups.github.io/ai-kit/docs/shortcut-hint
- Group: Primitives
- Import: `import { ShortcutHint } from "@sinups/ai-kit";`

### When to use

- One keyboard shortcut next to a command: in a list row, a menu item, a tooltip or a sentence
- Shortcuts that use `mod`, which must read ⌘ on macOS and Ctrl elsewhere
- The few shortcuts people use every day; a hint on every button turns into noise

### When not to use

- A full, searchable list of commands and their shortcuts – use `CommandsHelp`
- Inline code or a file name in text – use `Markdown` or Mantine `Code`
- A status or a counter – use `StatusBadge`
- Something people click: the hint is not a button and takes no focus – use a Mantine `Button` and put the hint inside or next to it
- Screens used only by touch: there is no keyboard to press, so hide the hint with `visibleFrom` or a `(pointer: fine)` query

### Usage

```tsx
import { ShortcutHint } from "@sinups/ai-kit";

export function Example() {
  return <ShortcutHint keys="mod+K" label="Search" />;
}
```

### Notes

Shows one keyboard shortcut. `keys` takes a string such as `mod+shift+P` or an array of keys of one combination such as `["shift", "enter"]`. `mod` is ⌘ on macOS and Ctrl elsewhere. Named keys: `mod`, `cmd`, `ctrl`, `alt`, `shift`, `enter`, `esc`, `tab`, `space`, `backspace`, `delete`, `up`, `down`, `left`, `right`, `pageup`, `pagedown`, `home`, `end`, `plus` and `f1`–`f12`; any other key is shown as written, a single letter in upper case. `platform` is `"mac"` or `"other"` and is detected in the browser when it is not set. `size` is `xs` (default), `sm`, `md`, `lg` or `xl` and sets the keys and the label together. `label` puts text before the keys. `keysLabel` replaces the words a screen reader hears, for a product that is not in English. The component takes `className`, `style`, `ref` and any attribute of its root element, such as `title` or `aria-hidden`. With empty `keys` it renders nothing. Spellings such as `command`, `meta`, `control`, `option`, `return`, `escape`, `arrowup` and `insert` are accepted as aliases, in any letter case. `formatShortcut(keys, platform)` returns the same keys as an array of strings, `describeShortcut(keys, platform)` returns them in words (`Command Shift P`) and `detectShortcutPlatform()` returns the platform, for a shortcut that goes into your own markup.

### Examples

#### Platforms

```tsx
<>
  <ShortcutHint keys="mod+shift+P" platform="mac" label="macOS" />
  <ShortcutHint keys="mod+shift+P" platform="other" label="Windows and Linux" />
  <ShortcutHint keys={["alt", "up"]} platform="mac" label="Keys as an array" />
</>
```

#### Sizes

```tsx
<>
  <ShortcutHint keys="mod+enter" platform="mac" size="xs" label="xs" />
  <ShortcutHint keys="mod+enter" platform="mac" size="sm" label="sm" />
  <ShortcutHint keys="mod+enter" platform="mac" size="md" label="md" />
</>
```

#### In a tooltip

```tsx
<Tooltip withArrow label={<ShortcutHint keys="K" label="Previous file" />}>
  <ActionIcon variant="default" aria-label="Previous file" aria-keyshortcuts="K">
    <IconChevronUp size={14} />
  </ActionIcon>
</Tooltip>
```

#### In a menu

```tsx
<Menu.Item rightSection={<ShortcutHint keys="mod+N" platform="mac" />}>New conversation</Menu.Item>
<Menu.Item rightSection={<ShortcutHint keys="mod+shift+C" platform="mac" />}>Copy last answer</Menu.Item>
<Menu.Item rightSection={<ShortcutHint keys="mod+backspace" platform="mac" />}>Clear</Menu.Item>
```

#### In a sentence

```tsx
<Group gap={6}>
  <Text size="sm">Press</Text>
  <ShortcutHint keys="esc" />
  <Text size="sm">to close</Text>
</Group>
```

#### Long combinations in a narrow column

```tsx
<Group justify="space-between" wrap="nowrap" gap="sm">
  <Text size="sm" truncate>
    Delete every message after the selected one in this conversation
  </Text>
  <ShortcutHint keys="mod+alt+shift+backspace" />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| keys (required) | `string \| string[]` |  | Shortcut such as `mod+K`, or keys of one combination such as `['shift', 'enter']`; `mod` is ⌘ on macOS and Ctrl elsewhere. Named keys: `mod`, `cmd`, `ctrl`, `alt`, `shift`, `enter`, `esc`, `tab`, `space`, `backspace`, `delete`, `up`, `down`, `left`, `right`, `pageup`, `pagedown`, `home`, `end`, `plus`, `f1`–`f12` |
| label | `React.ReactNode` |  | Text shown before the keys |
| platform | `ShortcutPlatform` |  | Platform used to render modifier keys, `"mac"` or `"other"`; detected from `navigator` by default |
| size | `MantineSize` | `'xs'` | Size of the keys and the label: `xs`, `sm`, `md`, `lg` or `xl`; `xs` by default |
| keysLabel | `string` |  | Shortcut in words for screen readers, such as `Command K`; built from `keys` in English by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| ref | `React.Ref<HTMLDivElement>` |  | Ref of the root element |

### Accessibility

- One combination is one `kbd` element with a `kbd` per key inside, the HTML form for a key combination
- Symbols such as ⌘ ⇧ ⌥ ↵ are hidden from assistive technology and the combination is read in words: `Command Shift P` on macOS, `Control Shift P` elsewhere; set `keysLabel` to say it in another language
- The `+` between keys is `aria-hidden`
- The hint only shows the shortcut. Put `aria-keyshortcuts` on the control that the shortcut runs, and pass `aria-hidden` to the hint when the control already announces it
- The label and the `+` are a dimmed shade of the text around them, so they stay readable in a tooltip and in both color schemes. In the Default look the keys use the kit text color and switch to the tooltip text color inside a tooltip; in the Modern look the chip is a dimmed shade of the text around it. In a row that is already muted set `--ae-shortcut-hint-color: currentColor` so the chip is not dimmed twice; `inherit` does not work here, because a custom property inherits the token, not the text color
- In forced colors the chip gets an outline in the text color

### Motion

- It has no motion and no states: it is not interactive

### Responsive behavior

- Stays on one line and never shrinks in a flex row; let the text next to it truncate
- In the Modern look one combination is one chip: 20px high at `xs`, 2px more per size, and at least as wide as it is high. In the Default look every key is its own chip with `+` between keys on Windows and Linux
- Colors and type size follow the nearest `AiKitProvider`, in light and dark
- On the server the platform is `other`; on a Mac the keys change after hydration and the width jumps, so pass `platform` when you know it at render time

### Notes for AI

- `keys` takes `"mod+K"` or `["shift", "enter"]`. Write `mod`, not `cmd` or `ctrl`, unless the shortcut really differs by platform
- Order is modifiers first, then the key: `mod+shift+P`. A literal plus is `plus` or a trailing `+` as in `mod++`
- One `ShortcutHint` is one combination. For a sequence such as G then I render two hints with the word `then` between them
- Bind the shortcut yourself, for example with `useHotkeys` from `@mantine/hooks`; the hint only shows it. Use the same `keys` string for both
- Pass `platform` when it must match on first paint; otherwise it is detected after hydration
- To put a shortcut into your own text or an `aria-label`, call `formatShortcut` for the symbols and `describeShortcut` for the words instead of mapping keys yourself
- Do not put a hint on every button. In a menu pass it to `rightSection`; in a tooltip pass it as `label` with the `label` prop for the text
- Do not restyle the inner `kbd` from outside. A look or a parent changes it through the `--ae-shortcut-hint-*` tokens; in the Default look the keys also follow the kit `--ae-kbd-*` tokens
- Use `ShortcutHint` for every shortcut the person should press, and Mantine `Kbd` only for one key mentioned inside running text. In the Default look both are tinted monospace chips; in the Modern look a bare `Kbd` is a 20px key with a thin ring and no fill, 11px interface font, while `ShortcutHint` is one filled 20px chip for the whole combination in 12px. Do not build a combination from several `Kbd`
