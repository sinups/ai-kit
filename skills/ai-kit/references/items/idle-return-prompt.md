# IdleReturnPrompt

Ask a user who comes back to a long conversation whether to continue it or start fresh: `Welcome back, 3h since your last message. This chat already holds 182k tokens. Keep going here or start fresh?`.

- Page: https://sinups.github.io/ai-kit/docs/idle-return-prompt
- Group: Chat
- Import: `import { IdleReturnPrompt } from "@sinups/ai-kit";`

### When to use

- A person comes back to a long conversation after a pause and may be better off starting fresh
- Nudging toward a new chat when the conversation already holds many tokens

### When not to use

- A failed turn – use `ErrorMessage`
- A decision that must block the screen – use `ConfirmDialog`
- Spending above a limit – use `SpendThresholdNotice`

### Usage

```tsx
import { IdleReturnPrompt } from "@sinups/ai-kit";

export function Example({
  awayMs,
  tokens,
  continueHere,
  startNewChat,
  disablePrompt,
}: {
  awayMs: number;
  tokens: number;
  continueHere: () => void;
  startNewChat: () => void;
  disablePrompt: () => void;
}) {
  return (
    <IdleReturnPrompt
      awayMs={awayMs}
      tokens={tokens}
      onContinue={continueHere}
      onNewChat={startNewChat}
      onDontAskAgain={disablePrompt}
    />
  );
}
```

### Notes

Ask a user who comes back to a long conversation whether to continue it or start fresh: `Welcome back, 3h since your last message. This chat already holds 182k tokens. Keep going here or start fresh?`. Continue is always shown; New chat with this message and Stop asking render only when their callbacks are set. All strings can be replaced through `labels`. Without `tokens` the message omits the size. Your app decides when to show it, for example after an idle period when the conversation is large. Place it above the composer, for example through AgentChat `statusBar`. Actions wrap below the text in narrow containers. Related helper: `formatAwayDuration` (`45m`, `3h`, `2d`).

### Examples

#### Wide

```tsx
<IdleReturnPrompt
  awayMs={3 * 60 * 60 * 1000}
  tokens={182_000}
  onContinue={continueHere}
  onNewChat={startNewChat}
  onDontAskAgain={disablePrompt}
/>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <IdleReturnPrompt awayMs={45 * 60 * 1000} onContinue={continueHere} onNewChat={startNewChat} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| awayMs (required) | `number` |  | How long the user was away, in milliseconds |
| tokens | `number` |  | Size of the conversation in tokens |
| onContinue (required) | `() => void` |  | Keeps working in this conversation |
| onNewChat | `() => void` |  | Starts a new chat carrying over the drafted message, the button is rendered only when set |
| onDontAskAgain | `() => void` |  | Turns the prompt off, the button is rendered only when set |
| labels | `Partial<IdleReturnPromptLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Continue, New chat and Stop asking
- Enter / Space: Activates the focused button

### Accessibility

- The notice is a `role="status"` region, so it is announced politely when it appears
- All text is real text with plain buttons; nothing relies on color

### Motion

- The notice appears without animation; buttons fade their background on hover and shrink slightly when pressed

### Responsive behavior

- Text and buttons share one row; in narrow containers the buttons wrap below the text
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Your app decides when to show it – the component has no timer; pass `awayMs` in milliseconds and `tokens` as a number
- Continue is always shown; New chat and Stop asking render only when `onNewChat` and `onDontAskAgain` are set
- Place it above the composer through the `statusBar` prop of `AgentChat`
