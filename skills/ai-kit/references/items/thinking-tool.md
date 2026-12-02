# ThinkingTool

ThinkingTool shows the agent's reasoning block with streaming text - collapsible so the reasoning stays accessible but out of the way.

- Page: https://sinups.github.io/ai-kit/docs/thinking-tool
- Group: Tools
- Import: `import { ThinkingTool } from "@sinups/ai-kit";`

### When to use

- Model reasoning shown as one line – "Thinking" while it runs, "Thought for 4s" after
- Transcripts where people open the reasoning only when an answer looks wrong

### When not to use

- Reasoning mixed with tool calls in one step – use `ToolGroup`
- A general "the agent is working" state – use `AgentStatus`

### Usage

```tsx
import { ThinkingTool } from "@sinups/ai-kit";

const part = {
  type: "tool-Thinking",
  toolCallId: "think-1",
  state: "output-available",
  input: { thought: "Reviewing component coverage and preview density." },
};

export function Example() {
  return <ThinkingTool part={part} />;
}
```

### Notes

Render assistant reasoning in a collapsible row. Use defaultOpen for uncontrolled expand, or expanded + onToggleExpand for controlled state. You can also render from mapped step/state/onComplete instead of part. The row reads `Thinking` with a running timer while the part streams and `Thought for 4s` once it is complete; the duration is measured from when the part first rendered until it finished. `labels.thinking` and `labels.thought(duration)` translate the row, and `duration` is an empty string when the time is unknown. Inside `AgentChat` pass the same keys as `labels.thinkingTool`; the units come from `labels.durationUnits`.

### Examples

#### Streaming text

```tsx
const streamingPart = {
  type: "tool-Thinking",
  toolCallId: "think-2",
  state: "input-streaming",
  input: {
    thought: "Drafting a response with tool coverage and previews.\n" +
      "First outline the sections, then refine the examples and polish copy.\n" +
      "Keep the final response concise and actionable.",
  },
};

<ThinkingTool part={streamingPart} defaultOpen />
```

#### Custom labels

```tsx
<ThinkingTool
  part={part}
  labels={{
    thinking: "Reasoning",
    thought: (duration) => (duration ? "Reasoned for " + duration : "Reasoned"),
  }}
/>
```

#### Collapsed

```tsx
<ThinkingTool
  part={part}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part | `ToolPart` |  | Tool part in AI SDK v5 shape, `input.thought` or string output is the reasoning text. A thought restored from history is timed by the host: `callProviderMetadata.custom.startedAt` with `durationMs` or `endedAt`, see `getReportedDuration` |
| step | `ToolCallStep` |  | Timeline step, used together with `state` and `onComplete` instead of `part` |
| state | `StepState` |  | Animation state of the step |
| onComplete | `() => void` |  | Called once `step.duration` elapses while animating |
| defaultOpen | `boolean` |  | Initial expanded state in uncontrolled mode |
| expanded | `boolean` |  | Controlled expanded state |
| onToggleExpand | `() => void` |  | Called when the row is toggled |
| labels | `Partial<ThinkingToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the row when there is reasoning text
- Enter / Space: Opens or closes the reasoning

### Accessibility

- The row is a real button with `aria-expanded` and `aria-controls` when there is reasoning text
- A closed panel is `inert` and `aria-hidden`
- The state is in the label text, and the finished label names the duration

### Motion

- The label shimmers while the model thinks and the elapsed time ticks every second
- The panel unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text, while the elapsed time keeps counting

### Responsive behavior

- The opened reasoning scrolls inside a 175px area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The text is `part.input.thought` or a string `part.output`
- A thought restored from history has no live timing – put `startedAt` with `durationMs` or `endedAt` in `part.callProviderMetadata.custom` so the label shows the real duration
- Use `expanded` with `onToggleExpand` to control it, or `defaultOpen` to start open
