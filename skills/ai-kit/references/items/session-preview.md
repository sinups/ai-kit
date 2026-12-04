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
- A list of sessions – use `SessionList`

### Usage

```tsx
import { SessionPreview } from "@sinups/ai-kit";

export function Example() {
  return (
    <SessionPreview
      session={session}
      messages={messages}
      loading={isLoading}
      error={loadError}
      onRetry={reload}
      onResume={(session) => openChat(session.id)}
      onExport={(session) => setExporting(session)}
    />
  );
}
```

### Notes

The detail pane of a past session before it is resumed: a title, a line of stats (relative time, message count, and `branch`, `tokenCount`, `cost`, `model` when set) and the first `maxMessages` messages (6 by default) with a "N more messages" line for the rest. Resume (the one filled button) and Export appear only when `onResume` and `onExport` are set. States: `loading` replaces the messages with skeletons, `error` with an alert that has Retry when `onRetry` is set. It is a body without its own card. In a pane narrower than 26rem the buttons move under the title instead of squeezing it. In the Modern look the padding grows to 16px and the stats lose their icons and are separated by a faint middle dot (the dot ends a stat, so a wrapped line never starts with one, and the model chip is preceded by one too), with aligned digits.

### Examples

#### Conversation

```tsx
<SessionPreview session={session} messages={messages} onResume={resume} onExport={exportSession} />
```

#### Loading and error

```tsx
<>
  <SessionPreview session={session} loading onResume={resume} />
  <SessionPreview session={session} error="Could not load the conversation" onRetry={reload} onResume={resume} />
</>
```

#### Narrow pane

```tsx
<div style={{ width: 360 }}>
  <SessionPreview session={session} messages={messages} maxMessages={2} onResume={resume} onExport={exportSession} />
</div>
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

- The title is a heading; the stats are plain text and read without their icons, and the Modern middle dot between them is silent for screen readers
- While loading, the skeleton container has `aria-busy`; an error is an `Alert` with a Retry button
- Messages render through `MessageList`, so they keep the same structure as the live chat

### Motion

- No motion of its own; the skeleton pulse stops with `prefers-reduced-motion`

### Responsive behavior

- Below 26rem of its own width the Resume and Export buttons move under the title, which keeps the full width
- Stats wrap onto more lines in a narrow pane; in the Modern look the wrapped lines sit 2px apart (`--ae-session-preview-meta-row-gap`)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `session` is the same `SessionSummary` you pass to `SessionList`; load `messages` separately when a session is selected
- Only the first `maxMessages` messages render (negative values count as 0), with a "N more messages" line for the rest
- Resume and Export buttons appear only when `onResume` and `onExport` are passed
- Optional fields – `branch`, `tokenCount`, `cost`, `model` – are shown only when set
- Pass `now` in tests and screenshots so the relative time is stable
