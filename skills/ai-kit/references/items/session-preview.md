# SessionPreview

SessionPreview shows a past conversation with its model, branch, token count and cost, and offers to resume or export it.

- Page: https://sinups.github.io/ai-kit/docs/session-preview
- Group: Sessions & tasks
- Import: `import { SessionPreview } from "@sinups/ai-kit";`

### When to use

- The detail pane next to `SessionList`: title, stats and the first messages of a past session
- Offering Resume and Export before someone reopens an old conversation

### When not to use

- Continuing the conversation itself – render it in `AgentChat`
- Choosing an export format and downloading – use `ExportDialog`

### Usage

```tsx
import { SessionPreview } from "@sinups/ai-kit";

export function Example() {
  return (
    <SessionPreview
      session={session}
      messages={messages}
      loading={isLoading}
      onResume={(session) => openChat(session.id)}
      onExport={(session) => setExporting(session)}
    />
  );
}
```

### Notes

Preview a past conversation before resuming it: the header shows the title, relative time, model, branch, token count and cost when present, followed by the first `maxMessages` messages (6 by default). Resume and Export buttons render only when their callbacks are set; `loading` and `error` replace the messages.

### Examples

#### Conversation

```tsx
<SessionPreview session={session} messages={messages} onResume={resume} onExport={exportSession} />
```

#### Loading

```tsx
<SessionPreview session={session} loading onResume={resume} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| session (required) | `SessionSummary` |  | Session shown in the header |
| messages | `ChatMessage[]` | `[]` | Conversation of the session, only the first `maxMessages` are rendered |
| loading | `boolean` | `false` | Shows skeletons instead of the messages |
| error | `React.ReactNode` |  | Error message shown instead of the messages |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| onResume | `(session: SessionSummary) => void` |  | Continues the session, the button is rendered only when set |
| onExport | `(session: SessionSummary) => void` |  | Opens the export flow, the button is rendered only when set |
| maxMessages | `number` | `6` | Number of messages rendered, `6` by default |
| now | `Date` |  | Reference time for the relative time, the current time by default |
| locale | `string` | `'en'` | Locale of numbers and relative time, `en` by default |
| labels | `Partial<SessionPreviewLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Resume or Export: runs the action

### Accessibility

- The title is a heading, and stats are plain text with icons, readable without the icons
- While loading, the skeleton container has `aria-busy`; an error is an `Alert` with a Retry button
- Messages render through `MessageList`, so they keep the same structure as the live chat

### Motion

- No motion of its own

### Responsive behavior

- The title wraps instead of overflowing; stats wrap onto more lines in a narrow pane
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `session` is the same `SessionSummary` you pass to `SessionList`; load `messages` separately when a session is selected
- Only the first `maxMessages` messages render, with a "N more messages" line for the rest
- Resume and Export buttons appear only when `onResume` and `onExport` are passed
- Optional fields – `branch`, `tokenCount`, `cost`, `model` – are shown only when set
