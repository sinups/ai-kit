# AgentMessage

Show a message that one agent sent to another in a multi-agent run, for example in TaskDetail or in a team activity feed.

- Page: https://sinups.github.io/ai-kit/docs/agent-message
- Group: Sessions & tasks
- Import: `import { AgentMessage } from "@sinups/ai-kit";`

### When to use

- A message one agent sent to another, with sender and recipient colors and a short summary
- The Messages tab of a task, or a log of coordination between sub-agents

### When not to use

- A message from the person – use `UserMessage`
- The agent's answer to the person – render it in `MessageList` with `Markdown`

### Usage

```tsx
import { AgentMessage, type AgentMessageData } from "@sinups/ai-kit";

const message: AgentMessageData = {
  id: "m1",
  from: { name: "planner", color: "violet" },
  to: { name: "test-runner", color: "teal" },
  summary: "Run the upload queue tests after the retry change",
  content: "The retry logic moved into upload-queue.ts. Run yarn jest upload-queue and report failures.",
  timestamp: Date.now(),
};

export function Example() {
  return <AgentMessage message={message} />;
}
```

### Notes

Show a message that one agent sent to another in a multi-agent run, for example in TaskDetail or in a team activity feed. The header shows the sender and the recipient as colored dot badges (use the same `color` for an agent everywhere) or `everyone` when `to` is omitted, and the time from `timestamp` (`formatTime` changes the format). The `summary` is always visible; `content` that differs from the summary is revealed with a Show message button, or from the start with `defaultExpanded`. Labels come from the background task labels (`labels`).

### Examples

#### Wide

```tsx
{messages.map((message) => (
  <AgentMessage key={message.id} message={message} />
))}
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  {messages.map((message) => (
    <AgentMessage key={message.id} message={message} />
  ))}
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| message (required) | `AgentMessageData` |  | Message between agents |
| defaultExpanded | `boolean` | `false` | Shows the full content from the start |
| formatTime | `(date: Date) => string` | `defaultFormatTime` | Formats the timestamp, `HH:MM` in the user locale by default |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the show or hide button: expands or collapses the full content

### Accessibility

- The expand button carries `aria-expanded` and its text switches between `labels.showMessage` and `labels.hideMessage`
- Sender and recipient are named in text badges; the arrow between them is `aria-hidden`
- A message without a recipient says `labels.broadcast` in words

### Motion

- The content unfolds with Mantine `Collapse`, which opens instantly with `prefers-reduced-motion` inside `AiKitProvider`
- The chevron turns over 150 ms; this turn is not turned off by `prefers-reduced-motion`

### Responsive behavior

- Names and time wrap onto a second line when narrow; long content wraps instead of overflowing
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `message.from` and `message.to` are `{ name, color }`; use the same color for an agent everywhere
- `summary` is always shown; the expand button appears only when `content` differs from it
- `timestamp` is a number or `Date`; change its format with `formatTime`
