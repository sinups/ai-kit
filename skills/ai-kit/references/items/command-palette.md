# CommandPalette

CommandPalette is a Mod+K command menu with fuzzy search, match highlighting, groups, recent commands and keyboard shortcut hints.

- Page: https://sinups.github.io/ai-kit/docs/command-palette
- Group: Primitives
- Import: `import { CommandPalette } from "@sinups/ai-kit";`

### When to use

- A searchable list of app commands opened with a hotkey such as `mod+K`
- Commands with icons, shortcuts and recent items listed first

### When not to use

- Slash commands typed in the composer – use `completions` of `InputBar`
- Searching previous prompts – use `PromptHistorySearch`
- A reference of available commands – use `CommandsHelp`

### Usage

```tsx
"use client";

import { useState } from "react";
import { CommandPalette, type PaletteCommand } from "@sinups/ai-kit";

const commands: PaletteCommand[] = [
  { id: "new-chat", label: "New chat", group: "Chat", shortcut: "mod+N", onSelect: startChat },
  { id: "mcp", label: "Manage MCP servers", group: "Settings", keywords: ["tools"], onSelect: openMcp },
];

export function Example() {
  const [opened, setOpened] = useState(false);
  return (
    <CommandPalette
      opened={opened}
      onOpen={() => setOpened(true)}
      onClose={() => setOpened(false)}
      hotkey="mod+K"
      commands={commands}
      recentIds={["mcp"]}
    />
  );
}
```

### Notes

Give power users one place to run commands. The palette fuzzy-matches label, keywords and description, highlights matched characters, groups commands, shows `recentIds` first while the query is empty, and renders shortcuts with `ShortcutHint`. `hotkey` together with `onOpen` registers the global shortcut. Each command runs its own `onSelect`, and the palette's `onSelect` sees every choice, for example to update the recent list. `useFuzzySearch` is available for custom lists.

### Examples

#### Basic

```tsx
<CommandPalette opened={opened} onOpen={open} onClose={close} hotkey="mod+K" commands={commands} />
```

#### Recent commands

```tsx
<CommandPalette
  opened={opened}
  onClose={close}
  commands={commands}
  recentIds={recentIds}
  onSelect={(command) => setRecentIds((ids) => [command.id, ...ids.filter((id) => id !== command.id)].slice(0, 3))}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the palette is open |
| onClose (required) | `() => void` |  | Called when the palette should close: Escape, outside click or after running a command |
| commands (required) | `PaletteCommand[]` |  | Commands to search and run |
| onSelect | `(command: PaletteCommand) => void` |  | Called with the command that runs, after its own `onSelect` |
| placeholder | `string` | `'Search commands...'` | Search input placeholder, `Search commands...` by default |
| recentIds | `string[]` |  | Ids of recently used commands, listed first while the query is empty |
| hotkey | `string` |  | Hotkey that toggles the palette, for example `mod+K`; registered whenever set: it calls `onOpen` while closed and `onClose` while open, so without `onOpen` it can only close the palette |
| onOpen | `() => void` |  | Called when the hotkey is pressed while the palette is closed; set `opened` to `true` here |
| maxHeight | `number \| string` | `400` | Maximum height of the results list, `400` by default |
| labels | `Partial<CommandPaletteLabels>` |  | Overrides of the default English labels |

### Keyboard

- Mod / K: With `hotkey` and `onOpen`: opens or closes the palette
- ArrowUp / ArrowDown: Moves through the results, skipping disabled ones
- Enter: Runs the highlighted command and closes the palette
- Escape: Closes the palette

### Accessibility

- The search field is a `combobox` with `aria-controls` and `aria-activedescendant` pointing at the highlighted option
- Results are a `listbox` of `option`s with `aria-selected`; sections are labeled groups
- Matched characters are marked; shortcuts beside a command are hidden from screen readers

### Motion

- Opens with the Mantine modal transition; the kit theme turns it off under `prefers-reduced-motion`

### Responsive behavior

- Full screen below 36em; otherwise the results list is capped at `maxHeight`, 400 px by default
- Descriptions are cut to one line
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Commands are `{ id, label, description?, group?, icon?, shortcut?, keywords?, disabled?, onSelect? }`
- Without `onOpen` the `hotkey` can only close the palette; set `opened` to `true` in `onOpen`
- Keep `recentIds` yourself and add the id in `onSelect`
