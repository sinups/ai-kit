# CommandToggles

Pinned commands for the `leftActions` slot of the composer.

- Page: https://sinups.github.io/ai-kit/docs/command-toggles
- Group: Input
- Import: `import { CommandToggles } from "@sinups/ai-kit";`

### When to use

- Pinned commands in the composer toolbar – for example Search, Think or Image – where one can be on at a time
- Commands that change how the next message is handled and that people want to see at a glance

### When not to use

- Switching the agent's mode for the whole session – use `ModeSelector`
- Prompts that fill in the field – use `Suggestions`
- A command already sent in a message – use `CommandChip`

### Usage

```tsx
import { CommandToggles, InputBar } from "@sinups/ai-kit";
import { IconBrush, IconSearch } from "@tabler/icons-react";

const commands = [
  { id: "search", label: "Search", icon: <IconSearch size={14} />, description: "Look things up on the web first" },
  { id: "image", label: "Image", icon: <IconBrush size={14} /> },
];

export function Example({ send }: { send: (text: string) => void }) {
  const [command, setCommand] = useState<string | null>(null);
  return (
    <InputBar
      status="ready"
      onStop={() => {}}
      onSend={({ content }) => send(command ? `/${command} ${content}` : content)}
      leftActions={<CommandToggles commands={commands} value={command} onChange={setCommand} />}
    />
  );
}
```

### Notes

Pinned commands for the `leftActions` slot of the composer. One command is active at a time; clicking it again clears it, and `onChange` receives `null`. Pass `value` and `onChange` to control it, or `defaultValue` to let it keep its own choice. The kit only shows the choice: add the command to the message yourself in `onSend`. Each button reports `aria-pressed`, `description` becomes a tooltip on hover and keyboard focus that is also the accessible description, and `disabled` keeps a command visible but inert. On narrow composers the row scrolls sideways instead of wrapping.

### Examples

#### In the composer

```tsx
<InputBar
  leftActions={<CommandToggles commands={commands} value={command} onChange={setCommand} />}
  {...composer}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| commands (required) | `CommandToggle[]` |  | Commands to show, in order |
| value | `string \| null` |  | Id of the active command, `null` when none is active; controlled |
| defaultValue | `string \| null` |  | Command active initially when uncontrolled, none by default |
| onChange | `(id: string \| null) => void` |  | Called with the picked command, or with `null` when the active one is clicked again |
| labels | `Partial<CommandTogglesLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves between the commands
- Enter / Space: Turns the command on, or off when it is already active

### Accessibility

- The row is a `group` named by `labels.group`
- Each command is a button with `aria-pressed`, so the active one is read as pressed
- `description` is shown in a tooltip on hover and on keyboard focus

### Motion

- Hover fades the background and text color over 150 ms; nothing moves

### Responsive behavior

- The row stays on one line and scrolls sideways without a visible scrollbar when it doesn't fit
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `onChange` gets the picked id, or `null` when the active command is clicked again
- The kit does not change the message: read the active id in `onSend` and add the command yourself
- Use `value` to clear the command after a send
