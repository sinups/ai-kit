# PlanTool

PlanTool is the plan file card for tool-PlanWrite parts: title, collapsible Markdown summary and one Approve button - gate risky rollouts behind human review.

- Page: https://sinups.github.io/ai-kit/docs/plan-tool
- Group: Tools
- Import: `import { PlanTool } from "@sinups/ai-kit";`

### When to use

- `tool-PlanWrite` parts in the transcript: a plan file with a title, a Markdown summary and one Approve button
- A plan of a few steps the agent proposes and then runs – pass `plan.steps` and the same card shows each step's status, timer and the run in its footer
- Plan mode, where the agent must not act until someone accepts the plan

### When not to use

- A decision with a reason, edits or approval modes – use `PlanApproval`
- A running checklist the agent updates as it works – use `TodoTool`
- A checklist with sub-steps or a step that waits for its own approval – use `TodoTool` with `substeps` and `needsApproval`; show the tool calls themselves with `ToolCallCard`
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

A card for a `tool-PlanWrite` part: the plan file name, the plan title, a Markdown summary cut to a few lines and one Approve button. By default the plan is a document: `part.input.plan` is `{ id?, title, summary?, steps? }` and a numbered list is Markdown inside `summary` (see the step view below for real steps). The header toggle and Read detailed plan both expand the summary; `defaultExpanded`, `expanded` and `onExpandedChange` control it from outside. Approve calls `part.input.onApprove` once and is replaced by an Approved mark; `part.input.approved` shows the mark from the start and `part.input.approveLabel` renames the button. While the tool is still running the header shows a spinner and Approve is hidden. A plan without a summary shows `labels.noSummary` and has nothing to expand. `labels` takes `approve`, `approved`, `expand`, `collapse`, `readMore`, `readLess`, `noSummary` and `writing`. There is no reject and no edits here: use `PlanApproval` for a decision with feedback. Step view: give the plan `steps` – `{ id, title, detail?, tool?, status?, durationMs?, startedAt? }[]` – and the card becomes a step tracker: a `Plan · N steps` eyebrow with a list icon, the title, and numbered steps joined by a vertical line, each with a grey `detail` and a monospace `tool` chip. `status` is `pending` (default, the number in a hairline ring), `running` (a spinner, `aria-current="step"` and a live timer from `startedAt`, or `durationMs` when the agent reports it), `done` (a check on the accent and the line below turns to the accent), `failed` (a cross on the danger fill) or `skipped`. While every step is pending the footer keeps Approve; once a step has started it shows the run instead – `Running · 2 of 5` with the elapsed time, `Failed · 4 of 5`, or `Done in 14s`. `view` picks the layout: `auto` (default) shows steps when `plan.steps` has items, `document` keeps the file and the Markdown, `steps` forces the tracker. The step labels are `stepCount`, `stepPending`, `stepRunning`, `stepDone`, `stepFailed`, `stepSkipped`, `took`, `runRunning`, `runDone` and `runFailed`.

### Examples

#### Step tracker

```tsx
<PlanTool part={{ type: "tool-PlanWrite", toolCallId: "plan-1", state: "output-available", input: { plan, onApprove } }} />

// while the plan runs, update the statuses from the agent's events
<PlanTool part={{ ...part, input: { plan: { ...plan, steps: runningSteps } } }} />
```

#### A step that failed

```tsx
<PlanTool
  part={{
    ...part,
    input: {
      plan: {
        ...plan,
        steps: steps.map((step) =>
          step.id === "links" ? { ...step, status: "failed", durationMs: 4200, detail: "2 links return 404" } : step,
        ),
      },
    },
  }}
/>
```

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
| view | `PlanView` | `'auto'` | `document` shows the file name and the Markdown summary, `steps` shows `plan.steps` as a numbered tracker; `auto` (default) picks `steps` when `plan.steps` has items |
| labels | `Partial<PlanToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the header toggle, Read detailed plan and Approve; the step view has no toggle and its steps are not focusable
- Enter / Space: On the toggle or Read detailed plan: expands or collapses the summary, focus stays on the button. On Approve: approves the plan once and moves focus to the Approved mark

### Accessibility

- The card is a `group` named by the plan title, and the title is a level 3 heading
- The header toggle and Read detailed plan carry `aria-expanded` and `aria-controls` of the summary
- After approval an Approved mark with a check stays where the button was and receives focus, so the result is visible and focus is not lost
- While the plan is being written the card has `aria-busy` and a polite status says `labels.writing`; Approve is not rendered until the tool finishes
- Buttons grow to 40px on touch screens; the toggle keeps its size and gets a 40px hit area
- In the step view the steps are an ordered list named by the plan title; each step reads its status after its title (“Draft the memo, In progress”), the running one has `aria-current="step"`, and the run in the footer is a polite `status` – Running · 2 of 5, Failed · 4 of 5, Done in 14s

### Motion

- The summary grows and shrinks over 420ms on `--ae-ease`; the fade over its last lines dissolves in 240ms
- The header spinner turns while the plan is written and stops under `prefers-reduced-motion`; the summary then opens at once
- The Approved mark draws its check once when the plan is approved
- Step view: steps come in one after another (in, 260ms, 40ms apart); a finished step's marker fills over 200ms and its check pops in (pop, 220ms); the line below it turns to the accent over 200ms; the running step's spinner turns. Under `prefers-reduced-motion` all of it is instant and the spinner stands still; the timers keep counting

### Responsive behavior

- The card takes the width of its container; the file name is cut with an ellipsis and the title wraps, breaking long words
- The collapsed summary is held at 94px in the default look and at five 20px lines in Modern (`--ae-plan-tool-collapsed-height`)
- In the Modern look the header is the file name over a 15px title and the footer is a 48px bar that is always visible; in the default look the buttons lie over the fade until the plan is expanded
- Step view: titles and details wrap, tool chips stay on one line and end in … when the card is narrower than the chip; times stay on the right of each step
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- For a plan with steps put them in `plan.steps` with a stable `id` each; set `status` from the agent's events (`running` when a step starts, `done` or `failed` when it ends), never from a timer
- Pass `startedAt` (epoch ms) on the running step to get a live timer, and `durationMs` on finished steps; the footer adds them up. Leave both out and no time is shown
- Keep every step `pending` until the plan is approved: the footer only shows Approve while nothing has started
- The plan is `part.input.plan` as `{ id?, title, summary?, steps? }`; `summary` is Markdown and the file name is built from `id` (`plan-<id>.md`, or `id` itself when it ends with `.md`)
- `part.input.onApprove` is host data – attach it when you render the part, never take it from what the model streams
- Set `part.input.approved` from your own state when the plan was already approved, for example after a reload; do not trust an `approved` field that arrives from the model
- Pass `chatStatus` from `useChat()`: without it a tool that never finished keeps its spinner and never shows Approve
- For a decision with feedback or edits render `PlanApproval` with the same `plan`; it shows the same step list
