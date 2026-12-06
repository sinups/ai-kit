# PlanTool

PlanTool is the plan file card for tool-PlanWrite parts: title, collapsible Markdown summary and one Approve button - gate risky rollouts behind human review.

- Page: https://sinups.github.io/ai-kit/docs/plan-tool
- Group: Tools
- Import: `import { PlanTool } from "@sinups/ai-kit";`

### When to use

- `tool-PlanWrite` parts in the transcript: a plan file with a title, a Markdown summary and one Approve button
- Plan mode, where the agent must not act until someone accepts the plan

### When not to use

- A decision with a reason, edits or approval modes – use `PlanApproval`
- A running checklist the agent updates as it works – use `TodoTool`
- A plan shown as steps while it runs, with what each step does, timings and a step that waits for approval – use `TodoTool` with `description`, `durationMs` and `needsApproval`; show the tool calls with `ToolCallCard`
- Steps that people reorder or retry one by one – the kit has no such component yet
- Approving a single tool call – use `ToolApprovalCard`

### Usage

```tsx
import { PlanTool } from "@sinups/ai-kit";

const part = {
  type: "tool-PlanWrite",
  toolCallId: "plan-1",
  state: "output-available",
  input: {
    plan: {
      id: "auth-refresh",
      title: "Add retry to token refresh",
      summary: "Refresh failures should retry with backoff.\n\n1. Extract refreshToken\n2. Wrap the request in withRetry\n3. Add unit tests",
    },
    onApprove: () => agent.approvePlan(),
  },
};

export function Example() {
  return <PlanTool part={part} chatStatus={status} />;
}
```

### Notes

A card for a `tool-PlanWrite` part: the plan file name, the plan title, a Markdown summary cut to a few lines and one Approve button. The plan is a document, not a list of steps: `part.input.plan` is `{ id?, title, summary? }` and the numbered list is Markdown inside `summary`. The header toggle and Read detailed plan both expand the summary; `defaultExpanded`, `expanded` and `onExpandedChange` control it from outside. Approve calls `part.input.onApprove` once and is replaced by an Approved mark; `part.input.approved` shows the mark from the start and `part.input.approveLabel` renames the button. While the tool is still running the header shows a spinner and Approve is hidden. A plan without a summary shows `labels.noSummary` and has nothing to expand. `labels` takes `approve`, `approved`, `expand`, `collapse`, `readMore`, `readLess`, `noSummary` and `writing`. There is no reject, no edits and no step status here: use `PlanApproval` for a decision with feedback and `TodoTool` for steps that complete one by one.

### Examples

#### Waiting for approval

```tsx
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan, onApprove: () => agent.approvePlan() },
  }}
/>
```

#### Expanded

```tsx
<PlanTool part={part} defaultExpanded />

<PlanTool part={part} expanded={open} onExpandedChange={setOpen} />
```

#### Still being written

```tsx
<PlanTool
  part={{ type: "tool-PlanWrite", toolCallId: "plan-1", state: "input-streaming", input: { plan } }}
  chatStatus="streaming"
/>
```

#### Approved

```tsx
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan, approved: true },
  }}
/>
```

#### Without a summary

```tsx
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-2",
    state: "output-available",
    input: { plan: { id: "cleanup", title: "Remove the legacy session store" } },
  }}
/>
```

#### Long title and file name at 360px

```tsx
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-3",
    state: "output-available",
    input: {
      plan: {
        id: "rename-the-refresh-hook-everywhere-it-is-imported-across-the-monorepo",
        title: "Rename useSessionTokenRefreshWithExponentialBackoffAndJitter to useTokenRefresh",
        summary,
      },
    },
  }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| defaultExpanded | `boolean` |  | Whether the summary starts expanded, `false` by default |
| expanded | `boolean` |  | Controlled state of the summary; pair it with `onExpandedChange` |
| onExpandedChange | `(expanded: boolean) => void` |  | Called when the header toggle or the Read detailed plan button asks to expand or collapse the summary |
| labels | `Partial<PlanToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the header toggle, Read detailed plan and Approve
- Enter / Space: On the toggle or Read detailed plan: expands or collapses the summary, focus stays on the button. On Approve: approves the plan once and moves focus to the Approved mark

### Accessibility

- The card is a `group` named by the plan title, and the title is a level 3 heading
- The header toggle and Read detailed plan carry `aria-expanded` and `aria-controls` of the summary
- After approval an Approved mark with a check stays where the button was and receives focus, so the result is visible and focus is not lost
- While the plan is being written the card has `aria-busy` and a polite status says `labels.writing`; Approve is not rendered until the tool finishes
- Buttons grow to 40px on touch screens; the toggle keeps its size and gets a 40px hit area

### Motion

- The summary grows and shrinks over 420ms on `--ae-ease`; the fade over its last lines dissolves in 240ms
- The header spinner turns while the plan is written and stops under `prefers-reduced-motion`; the summary then opens at once
- The Approved mark draws its check once when the plan is approved

### Responsive behavior

- The card takes the width of its container; the file name is cut with an ellipsis and the title wraps, breaking long words
- The collapsed summary is held at 94px in the default look and at five 20px lines in Modern (`--ae-plan-tool-collapsed-height`)
- In the Modern look the header is the file name over a 15px title and the footer is a 48px bar that is always visible; in the default look the buttons lie over the fade until the plan is expanded
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The plan is `part.input.plan` as `{ id?, title, summary? }`; `summary` is Markdown and the file name is built from `id` (`plan-<id>.md`, or `id` itself when it ends with `.md`)
- `part.input.onApprove` is host data – attach it when you render the part, never take it from what the model streams
- Set `part.input.approved` from your own state when the plan was already approved, for example after a reload; do not trust an `approved` field that arrives from the model
- Pass `chatStatus` from `useChat()`: without it a tool that never finished keeps its spinner and never shows Approve
- Do not describe steps, statuses or reject in the plan card: for a decision with feedback render `PlanApproval`, for progress render `TodoTool`
