# ToolUnavailableNotice

Say in the transcript that a tool or the server behind it stopped answering, without turning the answer into an error card: `tracker is unavailable. The connection dropped after three attempts.`.

- Page: https://sinups.github.io/ai-kit/docs/tool-unavailable-notice
- Group: Chat
- Import: `import { ToolUnavailableNotice } from "@sinups/ai-kit";`

### When to use

- A tool or the MCP server behind it stopped answering, and the answer should continue without an error card
- Offering a reconnect with `onRetry` right in the transcript

### When not to use

- One tool call that failed – use `ToolResultNotice` with `variant="error"`
- The whole turn failed – use `ErrorMessage`
- Problems in server configuration – use `McpConfigWarnings`

### Usage

```tsx
import { ToolUnavailableNotice } from "@sinups/ai-kit";

export function Example({ reconnect, dismiss }: { reconnect: () => void; dismiss: () => void }) {
  return (
    <ToolUnavailableNotice
      server="tracker"
      message="The connection dropped after three attempts."
      onRetry={reconnect}
      onDismiss={dismiss}
    />
  );
}
```

### Notes

Say in the transcript that a tool or the server behind it stopped answering, without turning the answer into an error card: `tracker is unavailable. The connection dropped after three attempts.`. `server` names the server or the tool in the title and is dropped from it when omitted; `message` carries what went wrong. `onRetry` adds a retry button, `onDismiss` a close button, and with neither the notice is read-only. Shares its look and its labels pattern with IdleReturnPrompt and SpendThresholdNotice.

### Examples

#### Server lost, with retry

```tsx
<ToolUnavailableNotice
  server="tracker"
  message="The connection dropped after three attempts."
  onRetry={reconnect}
  onDismiss={dismiss}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| message (required) | `React.ReactNode` |  | What went wrong, for example `Connection to the server was lost after 3 attempts.` |
| server | `string` |  | Name of the server or tool that went away, shown in the title |
| onRetry | `() => void` |  | Renders a retry button when set |
| onDismiss | `() => void` |  | Renders a close button when set |
| labels | `Partial<ToolUnavailableNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the retry and close buttons
- Enter / Space: Activates the focused button
- Escape: Closes the notice through `onDismiss` while focus is inside it

### Accessibility

- A hidden `role="status"` region repeats the text after mount and is announced politely; the buttons sit outside it
- The title names the server in text (`{server} is unavailable.`), so the problem is not carried by color; the Modern look also colors the title with the danger color
- The close button is named by `labels.close`

### Motion

- The notice comes in once when it mounts, with the kit appear: 150ms and 2px up in the Default look, 380ms with a soft blur in Modern, on the kit curve
- Buttons change their background over 150ms on hover (in the Modern look a raised button deepens its ring shadow instead); pressing a button scales it to 97% for 120ms. In the Modern look the close button also fades its background and color over 150ms; in the Default look it changes at once
- With reduced motion the notice appears at once and buttons do not scale; colors still change

### Responsive behavior

- Text and buttons share one row while the text keeps about 240px (360px in the Modern look); below that the buttons wrap to their own row
- When the buttons wrap under the text, the Modern look keeps them at the right edge; the Default look keeps them at the left
- A button label that does not fit ends in an ellipsis inside the button and stays whole in its accessible name; only a cut label shows the whole text as a tooltip under the pointer or on focus
- On touch screens text buttons grow to 40px and the close button answers in a 40px area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `message` is required and says what went wrong; `server` is optional and only changes the title
- With neither `onRetry` nor `onDismiss` the notice is read-only
- Remove the notice from your state once the server answers again
