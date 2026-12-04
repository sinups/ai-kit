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

Show a slash command invocation as a badge followed by its arguments, with the description in a tooltip. Pass `commands` to `MessageList` or `UserMessage` and user messages that start with a known command render this chip automatically. In the Modern look the badge is an 18px chip (22px for `md`) in the interface font with the slash as text instead of an icon; a custom `icon` is still shown. The Default look keeps the monospace badge.

### Examples

#### Sizes

```tsx
<>
  <CommandChip name="review" args="src/auth --staged" description="Review changes in a path" />
  <CommandChip name="compact" size="xs" />
  <CommandChip name="/model" args="qwen-2.5-coder-32b" size="md" />
</>
```

#### In a user message

```tsx
<UserMessage message={{ id: "u1", role: "user", parts: [{ type: "text", text: "/review src/auth --staged" }] }} commands={[{ name: "review", description: "Review changes in a path" }]} />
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
- In the Modern look sizes `xs` and `sm` are an 18px chip in the interface font with a 6% fill, 5px corners and the slash as text; `md` is a 22px chip with a 13px name, and its arguments are 13px too

### Notes for AI

- `name` works with or without the leading slash
- Unknown `/…` text such as a file path is not turned into a chip by the list
