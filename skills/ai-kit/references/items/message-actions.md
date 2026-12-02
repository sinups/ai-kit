# MessageActions

MessageActions adds copy, edit, retry, rewind, branch and feedback actions under chat messages, built into MessageList through messageActions.

- Page: https://sinups.github.io/ai-kit/docs/message-actions
- Group: Messages
- Import: `import { MessageActions } from "@sinups/ai-kit";`

### When to use

- Copy, edit, retry, rewind, branch and rating under chat messages
- A custom message renderer that needs the same toolbar

### When not to use

- Actions on a tool call – use the tool's own controls or `ToolApprovalFooter`
- Inside `MessageList` – pass `messageActions` instead of rendering it yourself
- One extra button – use `MessageActionButton` through `actions`

### Usage

```tsx
import { MessageList } from "@sinups/ai-kit";

export function Example() {
  return (
    <MessageList
      messages={messages}
      status={status}
      commands={[{ name: "review", description: "Review changes in a path" }]}
      messageActions={{
        onEdit: (messageId, text) => resendEdited(messageId, text),
        onRetry: (messageId) => regenerate(messageId),
        onRewind: (messageId) => setRewindTarget(messageId),
        onBranch: (messageId) => branchFrom(messageId),
        onFeedback: (messageId, value, details) => api.sendFeedback(messageId, value, details),
        feedback,
      }}
    />
  );
}
```

### Notes

Add a toolbar under chat messages: copy for every message, edit and rewind for user messages, retry, branch and thumbs up or down for assistant messages. Pass `messageActions` to `MessageList` to get it on every message: edit swaps the message for `EditMessageComposer`, a thumbs down opens `FeedbackForm`, and actions are hidden while the turn is streaming. Async actions show a loader. With `visibility="hover"` (default) the toolbar appears on hover and focus; touch devices always see it. Use `MessageActions` directly in a custom message renderer. `actions` adds your buttons after the built-in ones, and `MessageActionButton` (`label`, `icon`, `onClick`, `active`, `disabled`) gives them the same look, tooltip and `aria-pressed`; in `MessageList` pass them through `messageActions.actions(messageId, role)`.

### Examples

#### Toolbar

```tsx
<>
  <MessageActions messageRole="user" align="end" text={text} timestamp="10:42 AM" onEdit={edit} onRewind={rewind} />
  <MessageActions messageRole="assistant" text={answer} onRetry={retry} onBranch={branch} onFeedback={sendFeedback} />
</>
```

#### In MessageList

```tsx
<>
  <MessageList messages={messages} status="ready" messageActions={actions} commands={commands} />
  <RewindDialog opened={rewindTarget !== null} onClose={closeRewind} messages={messages} defaultMessageId={rewindTarget} onRewind={rewind} />
</>
```

#### Narrow widget

```tsx
<div style={{ width: 360, height: 520 }}>
  <MessageList messages={messages} status="ready" messageActions={actions} commands={commands} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| messageRole (required) | `'user' \| 'assistant'` |  | Author of the message: user messages get edit and rewind, assistant messages get retry, feedback and branch |
| text | `string` |  | Text copied by the copy action, the action is hidden when empty |
| timestamp | `string` |  | Time label rendered before the actions |
| onEdit | `() => void` |  | Opens inline editing of a user message |
| onRetry | `() => void \| Promise<void>` |  | Regenerates an assistant message; the button shows a loader until the promise settles |
| onRewind | `() => void \| Promise<void>` |  | Returns the conversation to this message |
| onBranch | `() => void \| Promise<void>` |  | Starts a new branch from this message |
| onFeedback | `(value: MessageFeedbackValue, details?: FeedbackDetails) => void \| Promise<void>` |  | Rates an assistant message, adds the thumbs up and thumbs down buttons |
| feedback | `MessageFeedbackValue \| null` |  | Controlled rating |
| feedbackReasons | `FeedbackReason[]` |  | Reasons offered after a thumbs down |
| disabled | `boolean` | `false` | Disables every action except copy, for example while the agent is responding |
| visibility | `'hover' \| 'always'` | `'hover'` | `hover` reveals the actions on hover and focus of the toolbar or of an ancestor with `data-message-actions-host`, touch devices always see them; `always` keeps them visible, `hover` by default |
| align | `'start' \| 'end'` | `'start'` | Horizontal placement of the actions, `start` by default |
| actions | `React.ReactNode` |  | Host buttons after the built-in actions, usually `MessageActionButton`s |
| labels | `Partial<MessageActionsLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the buttons; there is no arrow-key navigation
- Enter / Space: Activates the focused action
- Escape: Closes the feedback popover

### Accessibility

- A `role="toolbar"` named by `labels.toolbar`; every icon button has an `aria-label` and a tooltip
- Thumbs up and down carry `aria-pressed` and switch to a filled icon, so the rating is not only a color
- After a thumbs down the feedback popover traps focus until it closes
- Async actions show a loader in their button and disable retry, rewind and branch until they settle

### Motion

- With `visibility="hover"` the toolbar sits at 60% opacity and fades to full over 240 ms on hover or focus
- The copy icon turns into a check; with `prefers-reduced-motion` it switches instantly

### Responsive behavior

- One row that never wraps; `align="end"` puts it under a right-aligned user bubble
- On touch devices the toolbar is always fully visible
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Each action renders only when its callback is set; `onEdit`, `onRewind` show for user messages, `onRetry`, `onBranch`, `onFeedback` for answers
- Return a promise from an action to get the loader and the error state
- Pass `feedback` to control the rating; otherwise it is kept inside the component
