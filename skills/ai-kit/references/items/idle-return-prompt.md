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
- A summary of what agents did while the person was away, with a row per task and its status – the kit has no such component yet; list the work with `TaskList` instead

### Usage

```tsx
import { IdleReturnPrompt } from "@sinups/ai-kit";

export function Example({
  awayMs,
  tokens,
  continueHere,
  startNewChat,
  disablePrompt,
  hidePrompt,
}: {
  awayMs: number;
  tokens: number;
  continueHere: () => void;
  startNewChat: () => Promise<void>;
  disablePrompt: () => void;
  hidePrompt: () => void;
}) {
  return (
    <IdleReturnPrompt
      awayMs={awayMs}
      tokens={tokens}
      onContinue={continueHere}
      onNewChat={startNewChat}
      onDontAskAgain={disablePrompt}
      onDismiss={hidePrompt}
    />
  );
}
```

### Notes

Ask a user who comes back to a long conversation whether to continue it or start fresh: `Welcome back, 3h since your last message. This chat already holds 182k tokens. Keep going here or start fresh?`. Your app decides when to show it, for example after an idle period when the conversation is large, and places it above the composer through AgentChat `statusBar`.

**Actions.** Continue is always shown; New chat with this message and Stop asking render only when `onNewChat` and `onDontAskAgain` are set. `onDismiss` adds a close button and lets Escape close the prompt while focus is inside it. When a callback returns a promise, its button shows a spinner and stays focused, and the other buttons ignore presses until the promise settles.

**Focus.** The prompt does not hide itself. When you unmount it after a choice or a dismiss, move focus to the place the person works next, usually the composer, so it does not fall to the page body.

**Text.** `tokens` adds the size of the chat; without it, or when it is zero or not a number, the message leaves the size out. `awayMs` is shown by `formatAwayDuration(ms, units?)`: `45m`, `3h`, `2d`, rounded down, and under a minute (or a bad value) is `1m`; `labels.awayUnits` (`{ minutes, hours, days }`) replaces the suffixes, for example `{ hours: ' ч' }`.

**Labels.** `labels.title` (`{duration}` is replaced), `labels.message` (`{tokens}` is replaced), `labels.messageWithoutTokens`, `labels.continue`, `labels.newChat`, `labels.dontAskAgain`, `labels.close` for the close button and `labels.awayUnits` for the suffixes of the duration.

**Looks.** In the Default look it is a tinted bar with the text on one line and a filled Continue. In the Modern look it is a card on the surface with a ring shadow: the title 13/20 and the message on its own line, 28px buttons in 13px text like the buttons of the agent cards – Continue (`kind: 'primary'`) filled with the ink, an ordinary button raised on the surface with a ring shadow, the quiet one (`kind: 'muted'`) as muted text – and buttons that wrap under the text stay at the right edge.

### Examples

#### Rest, busy and closed

```tsx
<IdleReturnPrompt
  awayMs={3 * 60 * 60 * 1000}
  tokens={182_000}
  onContinue={async () => {
    await saveDraft();
    hidePrompt();
  }}
  onNewChat={startNewChat}
  onDontAskAgain={disablePrompt}
  onDismiss={hidePrompt}
/>
```

#### States: every action, without tokens, waiting

```tsx
<IdleReturnPrompt awayMs={threeHours} tokens={182_000} onContinue={continueHere} onNewChat={startNewChat} onDontAskAgain={disablePrompt} />
<IdleReturnPrompt awayMs={twoDays} onContinue={continueHere} onDismiss={hidePrompt} />
<IdleReturnPrompt awayMs={45 * 60 * 1000} tokens={96_000} onContinue={() => wait(2000)} onNewChat={() => wait(2000)} />
```

#### Long title and labels

```tsx
<IdleReturnPrompt
  awayMs={12 * 24 * 60 * 60 * 1000}
  tokens={182_000}
  labels={{
    title: "Welcome back, {duration} since your last message in the thread about the ingest pipeline migration to the new staging cluster.",
    newChat: "Start a brand new conversation carrying this drafted message over",
    dontAskAgain: "Never ask me about this again",
  }}
  onContinue={continueHere}
  onNewChat={startNewChat}
  onDontAskAgain={disablePrompt}
/>
```

#### In a 360px column

```tsx
<div style={{ width: 360 }}>
  <IdleReturnPrompt awayMs={3 * 60 * 60 * 1000} tokens={182_000} onContinue={continueHere} onNewChat={startNewChat} />
  <IdleReturnPrompt awayMs={45 * 60 * 1000} onContinue={continueHere} onDismiss={hidePrompt} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| awayMs (required) | `number` |  | How long the user was away, in milliseconds; shown rounded down to minutes, hours or days |
| tokens | `number` |  | Size of the conversation in tokens; left out of the message when not set, zero or not a finite number |
| onContinue (required) | `() => void \| Promise<unknown>` |  | Keeps working in this conversation; return a promise to show the button as busy until it settles |
| onNewChat | `() => void \| Promise<unknown>` |  | Starts a new chat carrying over the drafted message, the button is rendered only when set; a returned promise keeps it busy |
| onDontAskAgain | `() => void \| Promise<unknown>` |  | Turns the prompt off, the button is rendered only when set; a returned promise keeps it busy |
| onDismiss | `() => void` |  | Hides the prompt without a choice: renders a close button and closes on Escape inside the prompt |
| labels | `Partial<IdleReturnPromptLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Continue, New chat, Stop asking and the close button
- Enter / Space: Activates the focused button
- Escape: Closes the prompt through `onDismiss` while focus is inside it

### Accessibility

- A hidden `role="status"` region repeats the text without the buttons, so their labels are not read as part of the message
- A busy button keeps focus and reports `aria-busy`; all buttons report `aria-disabled` until the promise settles
- A label cut by an ellipsis stays whole in the accessible name and shows as a `title` tooltip; a label that fits gets no `title`
- The text is copied into a polite live region after the prompt mounts, so screen readers announce it when it appears
- The message text meets 4.5:1 in both looks and both color schemes
- The close button is an icon button named by `labels.close` (`Dismiss` by default)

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

- Your app decides when to show it – the component has no timer; pass `awayMs` in milliseconds and `tokens` as a number
- Continue is always shown; New chat and Stop asking render only when `onNewChat` and `onDontAskAgain` are set
- Return the real promise of the work (saving the draft, creating the chat) from `onContinue` or `onNewChat` so the button shows it is busy; do not fake it with a timer
- Pass `onDismiss` to let the person close the prompt without choosing; unmount it in that callback
- After unmounting the prompt, move focus to the composer or the control the person uses next; the component cannot do it for you
- Place it above the composer through the `statusBar` prop of `AgentChat`
- In a product that is not in English translate `labels.title`, `labels.message` and the button labels, and set `labels.awayUnits` so `{duration}` reads `3 ч` instead of `3h`
