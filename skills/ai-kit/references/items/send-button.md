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
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: Handled by the button you wrap it in; the indicator itself takes no focus

### Accessibility

- It is a visual only, not a button – wrap it in a button with an `aria-label` that says Send or Stop, and give that button `border-radius: 50%` so the focus ring is round
- State is shown by shape too: an up arrow to send, a filled square to stop
- Empty is not a disabled look you can miss: in dark it keeps a visible fill; mark the wrapping button `aria-disabled` while there is nothing to send

### Motion

- The fill and the arrow fade between empty and ready over 150 ms on `--ae-ease`; in the Modern look the stop square scales in over 220 ms
- With `prefers-reduced-motion` the stop square appears without scaling

### Responsive behavior

- Round, at the control height of the kit; in the Modern look Send is a 32 px square with 8 px corners inside `InputBar` and Stop stays round
- Colors follow the nearest `AiKitProvider` – `--ae-send-button-bg` and `--ae-send-button-color` – in light and dark

### Notes for AI

- Map `state` from the chat: `streaming` while the response is in flight, `typing` when the field has text, `idle` otherwise
- Use `solid` when it is the only control on a line, so it keeps the filled look while idle
