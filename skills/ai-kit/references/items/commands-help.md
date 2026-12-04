# CommandsHelp

CommandsHelp is a searchable reference of slash commands and keyboard shortcuts with groups and clickable commands.

- Page: https://sinups.github.io/ai-kit/docs/commands-help
- Group: Settings
- Import: `import { CommandsHelp } from "@sinups/ai-kit";`

### When to use

- A help screen that lists slash commands and keyboard shortcuts with search and groups
- Letting people insert a command into the composer from the list – pass `onCommandSelect`

### When not to use

- Running commands from a quick launcher – use `CommandPalette`
- Suggesting commands while typing `/` in the composer – use `InputPopover`
- One shortcut next to a control – use `ShortcutHint`

### Usage

```tsx
import { CommandsHelp } from "@sinups/ai-kit";

export function Example() {
  return (
    <CommandsHelp
      commands={[
        { name: "review", args: "<path>", description: "Review changes in a path", group: "Code" },
        { name: "compact", description: "Summarize the conversation", group: "Session" },
      ]}
      shortcuts={[{ keys: "mod+K", description: "Open the command palette", group: "General" }]}
      onCommandSelect={(command) => insertIntoComposer(`/${command.name} `)}
    />
  );
}
```

### Notes

Show a reference of slash commands and keyboard shortcuts with fuzzy search and groups. Commands show their arguments and shortcut; with `onCommandSelect` they become clickable, for example to insert the command into the composer. Tabs between commands and shortcuts appear only when `shortcuts` are given. `toPaletteCommands` turns the same commands into `CommandPalette` entries.

### Examples

#### Wide

```tsx
<CommandsHelp commands={commands} shortcuts={shortcuts} onCommandSelect={insertCommand} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <CommandsHelp commands={commands} shortcuts={shortcuts} />
</div>
```

#### In the command palette

```tsx
import { useMemo, useState } from "react";
import { CommandPalette, toPaletteCommands } from "@sinups/ai-kit";

export function Example() {
  const [opened, setOpened] = useState(false);
  const paletteCommands = useMemo(() => toPaletteCommands(commands, (command) => runCommand(command)), []);
  return <CommandPalette opened={opened} onClose={() => setOpened(false)} commands={paletteCommands} />;
}
```

#### Without groups

```tsx
<CommandsHelp commands={commands} onCommandSelect={insertCommand} />
```

#### Empty

```tsx
<CommandsHelp
  commands={[]}
  labels={{ noResults: "No commands yet", noResultsDescription: "Connect a server to add some" }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| commands (required) | `CommandHelpItem[]` |  | Slash commands |
| shortcuts | `ShortcutHelpItem[]` | `[]` | Keyboard shortcuts, the tabs are hidden when there are none |
| onCommandSelect | `(command: CommandHelpItem) => void` |  | Makes commands clickable, for example to insert `/name ` into the composer |
| defaultTab | `HelpTab` | `'commands'` | Tab shown first, `commands` by default |
| labels | `Partial<CommandsHelpLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right: On the tab list: switches between Commands and Shortcuts
- Enter / Space: With `onCommandSelect`: picks the focused command

### Accessibility

- The search field is labelled and has a labelled clear button; clearing the search returns focus to the field
- Each group is a `role="group"` named after the group
- With `onCommandSelect` commands are real buttons; without it they are plain text
- The tab names carry the number of items, such as "Commands (8)"; the Modern look shows the number without brackets

### Motion

- No motion of its own

### Responsive behavior

- Fills its container; descriptions wrap and shortcut hints stay on the right
- In the Modern look group titles are small uppercase labels, commands are plain monospace text without a chip, the description sits under the command at 12px and the shortcut hint takes its own column on the right; on touch screens the hints are hidden because there is no keyboard to press them on
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `commands` items are `{ name, description, args?, group?, shortcut? }`; `name` is without the slash
- The Shortcuts tab appears only when `shortcuts` is non-empty; shortcut `keys` is a string or an array
- Groups follow the `group` field; while searching, results show as one ungrouped list
