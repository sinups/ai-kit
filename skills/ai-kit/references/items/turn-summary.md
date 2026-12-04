# TurnSummary

Close a turn with one muted line: how long the agent worked, tokens used (against a budget when `tokenBudget` is set) and how many background tasks are still running.

- Page: https://sinups.github.io/ai-kit/docs/turn-summary
- Group: Status
- Import: `import { TurnSummary } from "@sinups/ai-kit";`

### When to use

- Closing a turn with one muted line: time taken, tokens and background tasks still running
- A record in the transcript that stays after the turn, next to the answer it belongs to

### When not to use

- The status while the turn runs – use `AgentStatus`
- What the agent did step by step – use `ThinkingTool` for reasoning and `ToolGroup` for the tools it ran
- The list of background tasks themselves – use `BackgroundTasksPanel`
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

Close a turn with one muted line: how long the agent worked, tokens used (against a budget when `tokenBudget` is set) and how many background tasks are still running. While background tasks run, the clock becomes a small running ring. The line stays on one row: when it does not fit, the tokens end with "…" first, then the running tasks, and the time is kept whole; a cut line shows its full text as a `title` on hover. Numbers that are not finite are left out instead of printed as `NaN`, a `tokenBudget` of zero or less is treated as no budget, and a line with nothing valid to say renders nothing. Labels are functions — `worked(duration)`, `tokens(used, budget?)` and `backgroundTasks(count)` — so wording and plurals are yours; they can also come from `ChatLabelsProvider` under `turnSummary`, with duration units under `durationUnits`. When the `worked` text contains the duration, the duration is marked so the Modern look can set it apart. MessageList renders the line for a `{ type: "turn-summary", durationMs, tokens?, tokenBudget?, backgroundTasks? }` part. For your own layout, `getTurnSummarySegments(summary, labels?, units?)` returns the same texts as `string[]`.

### Examples

#### Variants

```tsx
<TurnSummary durationMs={123_000} />
<TurnSummary durationMs={47_000} tokens={40_200} tokenBudget={100_000} />
<TurnSummary durationMs={8_000} tokens={1_200} />
<TurnSummary durationMs={3_900_000} tokens={182_000} backgroundTasks={2} />
```

#### Narrow widths

```tsx
<NarrowFrame>
  <TurnSummary durationMs={3_900_000} tokens={182_000} tokenBudget={200_000} backgroundTasks={2} />
  <Box w={240}>
    <TurnSummary durationMs={3_900_000} tokens={182_000} tokenBudget={200_000} backgroundTasks={12} />
  </Box>
</NarrowFrame>
```

#### Labels and units of the chat

```tsx
<ChatLabelsProvider
  labels={{
    turnSummary: {
      worked: (duration) => `Заняло ${duration}`,
      tokens: (used, budget) => (budget ? `${used} из ${budget}` : `${used} токенов`),
      backgroundTasks: (count) => `фоновых задач: ${count}`,
    },
    durationUnits: { hours: " ч", minutes: " мин", seconds: " с" },
  }}
>
  <TurnSummary durationMs={11_000} />
  <TurnSummary durationMs={123_000} tokens={40_200} tokenBudget={100_000} backgroundTasks={3} />
</ChatLabelsProvider>
```

#### At the end of a turn

```tsx
<MessageList
  status="ready"
  messages={[
    { id: "u1", role: "user", parts: [{ type: "text", text: "Add retries to the upload client." }] },
    {
      id: "a1",
      role: "assistant",
      parts: [
        { type: "text", text: "Uploads now retry up to three times…" },
        { type: "turn-summary", durationMs: 47_000, tokens: 40_200, tokenBudget: 100_000 },
      ],
    },
  ]}
/>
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

- The line is a `role="status"` region with the summary as its text, so it is read once when the turn ends
- The clock and the running ring are `aria-hidden`; the words say whether tasks are still running
- A line cut with "…" shows its full text as a `title` on hover; screen readers always get the full text
- There is nothing to focus: the line has no controls

### Motion

- While `backgroundTasks` are running, the clock becomes a ring that turns; it is the only movement of the line
- With `prefers-reduced-motion` the ring stands still and the words still say that tasks are running
- Default look: the Mantine loader, one turn in 1.2s. Modern look: the kit `Spinner`, one turn in 800ms

### Responsive behavior

- The line stays on one row and ends with "…" when it does not fit; the tokens are cut first, then the running tasks, and the time is kept whole
- Keep labels short in narrow widgets: the tokens are cut before the running tasks and the time
- Default look: 12px text with a 12px clock, all muted. Modern look: 13/20 text with tabular figures, the time in the main text color at weight 500, a 14px clock and an accent ring while tasks run
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "turn-summary", durationMs, tokens?, tokenBudget?, backgroundTasks? }` after the last part of the answer and the list renders it
- Pass `durationMs` from the real start and end of the turn, and `backgroundTasks` from the count of tasks still running, not from a timer
- Labels are functions, so wording and plurals are yours; durations follow `durationUnits` of the chat labels
- Keep the duration inside the `worked` text (for example `Took ${duration}`) so the Modern look can set it apart
- Leave out numbers you do not have instead of passing 0 or `NaN`; a `tokenBudget` of 0 means no budget
