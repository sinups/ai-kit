# SendButton

SendButton toggles between send and stop states based on the agent status - ready, submitted, streaming - from the Vercel AI SDK.

- Page: https://sinups.github.io/ai-kit/docs/send-button
- Group: Input
- Import: `import { SendButton } from "@sinups/ai-kit";`

### When to use

- A custom composer that needs the same send and stop look as `InputBar`
- The visual inside your own button, for example in `collapsedAction`

### When not to use

- Inside `InputBar` – it renders the send button already
- A voice input control – use `MicButton`

### Usage

```tsx
import { SendButton } from "@sinups/ai-kit";

export function Example() {
  return (
    <SendButton state="idle" />
  );
}
```

### Notes

Render the send/stop control. Use state=idle | typing | streaming.

### Examples

#### Idle

```tsx
<SendButton state="idle" />
```

#### Typing

```tsx
<SendButton state="typing" />
```

#### Streaming

```tsx
<SendButton state="streaming" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| state (required) | `'idle' \| 'typing' \| 'streaming'` |  | `idle` when there is nothing to send, `typing` when input is non-empty, `streaming` while a response is in flight |
| solid | `boolean` | `false` | Keeps the filled look while idle, for a line where this is the only control |
| className | `string` |  |  |
| style | `React.CSSProperties` |  |  |

### Accessibility

- It is a visual only, not a button – wrap it in a button with an `aria-label` that says Send or Stop
- State is shown by shape too: an up arrow to send, a filled square to stop

### Motion

- It has no motion of its own

### Responsive behavior

- Fixed at the control height of the kit, round
- Colors follow the nearest `AiKitProvider` – `--ae-send-button-bg` and `--ae-send-button-color` – in light and dark

### Notes for AI

- Map `state` from the chat: `streaming` while the response is in flight, `typing` when the field has text, `idle` otherwise
- Use `solid` when it is the only control on a line, so it keeps the filled look while idle
