# CommandChip

CommandChip renders a slash command invocation as a badge with its arguments and a description tooltip.

- Page: https://sinups.github.io/ai-kit/docs/command-chip
- Group: Messages
- Import: `import { CommandChip } from "@sinups/ai-kit";`

### When to use

- Showing a slash command invocation as a badge followed by its arguments
- Custom message renderers that recognize commands themselves

### When not to use

- User messages in `MessageList` or `UserMessage` – pass `commands` and they render the chip
- A list of available commands – use `CommandsHelp`
- Picking a command while typing – use `InputPopover`

### Usage

```tsx
import { CommandChip } from "@sinups/ai-kit";

export function Example() {
  return <CommandChip name="review" args="src/auth --staged" description="Review changes in a path" />;
}
```

### Notes

Show a slash command invocation as a badge followed by its arguments, with the description in a tooltip. Pass `commands` to `MessageList` or `UserMessage` and user messages that start with a known command render this chip automatically.

### Examples

#### Sizes

```tsx
<>
  <CommandChip name="review" args="src/auth --staged" description="Review changes in a path" />
  <CommandChip name="compact" size="xs" />
  <CommandChip name="/model" args="qwen-2.5-coder-32b" size="md" />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| name (required) | `string` |  | Command name with or without the leading slash, for example `review` |
| args | `string` |  | Arguments typed after the command |
| description | `string` |  | Command description shown in a tooltip |
| icon | `React.ReactNode` |  | Icon rendered in the badge instead of the slash |
| size | `Extract<MantineSize, 'xs' \| 'sm' \| 'md'>` | `'sm'` | Badge and text size, `sm` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- Name and arguments are plain text, so the invocation reads naturally
- `description` is only a hover tooltip on the badge – keep anything essential in `args`

### Motion

- No motion of its own

### Responsive behavior

- Arguments wrap below the badge when space runs out
- `size` is `xs`, `sm` or `md`; colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `name` works with or without the leading slash
- Unknown `/…` text such as a file path is not turned into a chip by the list
