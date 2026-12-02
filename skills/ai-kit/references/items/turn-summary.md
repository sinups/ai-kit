# TurnSummary

Close a turn with one muted line: how long the agent worked, tokens used (against a budget when `tokenBudget` is set) and how many background tasks are still running.

- Page: https://sinups.github.io/ai-kit/docs/turn-summary
- Group: Status
- Import: `import { TurnSummary } from "@sinups/ai-kit";`

### When to use

- Closing a turn with one muted line: time taken, tokens and background tasks still running

### When not to use

- The status while the turn runs – use `AgentStatus`
- Context window usage – use `ContextUsage`
- Full session usage – use `UsagePanel`

### Usage

```tsx
import { TurnSummary } from "@sinups/ai-kit";

export function Example() {
  return (
    <TurnSummary
      durationMs={123_000}
      tokens={40_200}
      tokenBudget={100_000}
      backgroundTasks={2}
      labels={{ worked: (duration) => `Done in ${duration}` }}
    />
  );
}
```

### Notes

Close a turn with one muted line: how long the agent worked, tokens used (against a budget when `tokenBudget` is set) and how many background tasks are still running. While background tasks run, the clock icon becomes a small loader. Labels are functions, so you can change wording and pluralization. MessageList renders it automatically for a `{ type: "turn-summary", durationMs, tokens?, tokenBudget?, backgroundTasks? }` part. The line does not wrap, so keep labels short in narrow widgets. Related helper: `getTurnSummarySegments`, which returns the text segments if you build your own layout.

### Examples

#### Variants

```tsx
<TurnSummary durationMs={123_000} />
<TurnSummary durationMs={47_000} tokens={40_200} tokenBudget={100_000} />
<TurnSummary durationMs={3_900_000} tokens={182_000} backgroundTasks={2} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| labels | `Partial<TurnSummaryLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| durationMs (required) | `number` |  | Time the turn took in ms |
| tokens | `number` |  | Tokens used by the turn |
| tokenBudget | `number` |  | Token budget of the turn or session |
| backgroundTasks | `number` |  | Background tasks still running after the turn ended |

### Accessibility

- The line is a `role="status"` region with the summary as text
- The clock and loader icons are `aria-hidden`

### Motion

- While `backgroundTasks` are running, the clock icon becomes a small Mantine loader

### Responsive behavior

- The line does not wrap – keep labels short in narrow widgets
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "turn-summary", durationMs, tokens?, tokenBudget?, backgroundTasks? }` and the list renders it
- Labels are functions, so wording and plurals are yours; durations follow `durationUnits` of the chat labels
