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
import { PlanTool, type PlanStep } from "@sinups/ai-kit";

const steps: PlanStep[] = [
  { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search" },
  { id: "group", title: "Group the changes by area", detail: "Features, fixes and breaking changes", tool: "notes.group" },
  { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write" },
  { id: "links", title: "Check every link in the draft", detail: "Docs, issues and migration guide", tool: "http.check" },
  { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
];

// liveSteps comes from the agent's events: a step that starts becomes
// { ...step, status: "running", startedAt: Date.now() }, one that ends { ...step, status: "done", durationMs }
export function ReleasePlan({ liveSteps = steps, onApprove }: { liveSteps?: PlanStep[]; onApprove: () => void }) {
  return (
    <PlanTool
      part={{
        type: "tool-PlanWrite",
        toolCallId: "plan-1",
        state: "output-available",
        input: { plan: { id: "release-notes", title: "Prepare the v2.4 release notes", estimate: "~2 min", steps: liveSteps }, onApprove },
      }}
    />
  );
}
```

### Plan and PlanStep

```tsx
import type { Plan, PlanStep, PlanStepStatus, PlanView } from "@sinups/ai-kit";

// PlanStepStatus = "pending" | "running" | "done" | "failed" | "skipped"
// PlanView = "auto" | "document" | "steps"
// PlanStep = {
//   id: string;              // stable: keys, timers and aria-current follow it
//   title: string;           // what the step does, one line
//   detail?: string;         // grey line under the title
//   tool?: string;           // monospace chip, e.g. "github.search"
//   status?: PlanStepStatus; // "pending" by default
//   durationMs?: number;     // time the step took; on the running step it replaces the live timer
//   startedAt?: number;      // epoch ms when the running step started: required for the live timer
// }
// Plan = {
//   id?: string;             // builds the file name, plan-<id>.md
//   title: string;
//   summary?: string;        // Markdown, the document view
//   steps?: PlanStep[];      // the step view
//   estimate?: string;       // time estimate as you format it, e.g. "~2 min"; a clock on the right of the header
// }

const steps: PlanStep[] = [
  { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search", status: "done", durationMs: 1300 },
  { id: "draft", title: "Draft the release notes", tool: "docs.write", status: "running", startedAt: Date.now() },
  { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
];

const plan: Plan = { id: "release-notes", title: "Prepare the v2.4 release notes", estimate: "~2 min", steps };
const view: PlanView = "auto";
```

### Notes

A card for a `tool-PlanWrite` part: the plan file name, the plan title, a Markdown summary cut to a few lines and one Approve button. `part.input.plan` is a `Plan` – `{ id?, title, summary?, steps?, estimate? }`; import the types `Plan`, `PlanStep`, `PlanStepStatus`, `PlanView` and `PlanToolLabels` from `@sinups/ai-kit` instead of deriving them. Without `steps` the plan is a document and a numbered list is Markdown inside `summary`. The header toggle and Read detailed plan both expand the summary; `defaultExpanded`, `expanded` and `onExpandedChange` control it from outside. Approve calls `part.input.onApprove` once and is replaced by an Approved mark; `part.input.approved` shows the mark from the start and `part.input.approveLabel` renames the button. While the tool is still running the header shows a spinner and Approve is hidden. A plan without a summary shows `labels.noSummary` and has nothing to expand. `plan.estimate` is an optional time estimate as you format it, such as `~2 min`: it sits on the right of the header with a clock, in both views, and screen readers hear it after `labels.estimate` (`Estimated time`); leave it out or empty and nothing is shown. `labels` (`PlanToolLabels`, defaults in `DEFAULT_PLAN_TOOL_LABELS`) takes `approve`, `approved`, `expand`, `collapse`, `readMore`, `readLess`, `noSummary`, `writing` and `estimate` (`Estimated time`, the screen-reader prefix of `plan.estimate`), plus the step labels below. There is no reject and no edits here: use `PlanApproval` for a decision with feedback. Step view: give the plan `steps` – `{ id, title, detail?, tool?, status?, durationMs?, startedAt? }[]` – and the card becomes a step tracker: a `Plan · N steps` eyebrow with a list icon, the title, and numbered steps joined by a vertical line, each with a grey `detail` and a monospace `tool` chip. `status` is `pending` (default, the number in a hairline ring), `running` (a spinner, `aria-current="step"` and a live timer – the host must set `startedAt`, epoch ms, on the running step, otherwise no time is shown; `durationMs` replaces the timer when the agent reports it), `done` (a check on the accent and the line below turns to the accent), `failed` (a cross on the danger fill) or `skipped`. While every step is pending the footer keeps Approve; once any step has a status other than `pending` the footer shows the run instead – `Running · 2 of 5` with the elapsed time, `Failed · 4 of 5`, or `Done in 14s` – and Approve is gone even if nobody approved, so start a step only after approval. After Approve in the step view focus moves to the footer, and stays there when the run status replaces the Approved mark. `view` picks the layout: `auto` (default) shows steps when `plan.steps` has items, `document` keeps the file and the Markdown, `steps` forces the tracker. The step labels: strings `stepPending`, `stepRunning`, `stepDone`, `stepFailed`, `stepSkipped` and `took`, and functions `stepCount(count)` → `Plan · 5 steps`, `runRunning(position, total)` → `Running · 2 of 5`, `runDone(time)` → `Done in 14s` (`time` is `""` when no step reported a time) and `runFailed(position, total)` → `Failed · 4 of 5`; `position` is 1-based.

### Examples

#### Steps waiting for approval

```tsx
const steps: PlanStep[] = [
  { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search" },
  { id: "group", title: "Group the changes by area", detail: "Features, fixes and breaking changes", tool: "notes.group" },
  { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write" },
  { id: "links", title: "Check every link in the draft", detail: "Docs, issues and migration guide", tool: "http.check" },
  { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
];

// every step is pending, so the footer offers Approve
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan: { id: "release-notes", title: "Prepare the v2.4 release notes", steps }, onApprove: () => agent.approvePlan() },
  }}
/>
```

#### In progress

```tsx
const runningSteps: PlanStep[] = [
  { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search", status: "done", durationMs: 1300 },
  { id: "group", title: "Group the changes by area", detail: "Features, fixes and breaking changes", tool: "notes.group", status: "done", durationMs: 1100 },
  { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write", status: "running", startedAt: stepStartedAt },
  { id: "links", title: "Check every link in the draft", detail: "Docs, issues and migration guide", tool: "http.check" },
  { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
];

// stepStartedAt is the epoch ms the agent reported when the step began; the step shows a live timer
// footer: Running · 3 of 5 with the elapsed time, Approve is gone
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan: { id: "release-notes", title: "Prepare the v2.4 release notes", estimate: "~2 min", steps: runningSteps } },
  }}
/>
```

#### A step that failed

```tsx
const failedSteps: PlanStep[] = [
  { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search", status: "done", durationMs: 1300 },
  { id: "group", title: "Group the changes by area", detail: "Features, fixes and breaking changes", tool: "notes.group", status: "done", durationMs: 1100 },
  { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write", status: "done", durationMs: 1700 },
  { id: "links", title: "Check every link in the draft", detail: "2 links return 404", tool: "http.check", status: "failed", durationMs: 4200 },
  { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
];

// footer: Failed · 4 of 5 and the total time of the finished steps
<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan: { id: "release-notes", title: "Prepare the v2.4 release notes", steps: failedSteps } },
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
- Enter / Space: On the toggle or Read detailed plan: expands or collapses the summary, focus stays on the button. On Approve: approves the plan once and moves focus to the Approved mark; in the step view focus moves to the footer, which keeps it when the run status replaces the mark

### Accessibility

- The card is a `group` named by the plan title, and the title is a level 3 heading
- The header toggle and Read detailed plan carry `aria-expanded` and `aria-controls` of the summary
- After approval an Approved mark with a check stays where the button was and receives focus, so the result is visible and focus is not lost; in the step view the footer that holds the mark receives focus, because the mark gives way to the run status once a step starts
- While the plan is being written the card has `aria-busy` and a polite status says `labels.writing`; Approve is not rendered until the tool finishes
- Buttons grow to 40px on touch screens; the toggle keeps its size and gets a 40px hit area
- In the step view the steps are an ordered list named by the plan title; each step reads its status after its title (“Draft the memo, In progress”), the running one has `aria-current="step"`, and the run in the footer is a polite `status` – Running · 2 of 5, Failed · 4 of 5, Done in 14s

### Motion

- The summary grows and shrinks over 420ms on `--ae-ease`; the fade over its last lines dissolves in 240ms
- The header spinner turns while the plan is written and stops under `prefers-reduced-motion`; the summary then opens at once
- The Approved mark draws its check once when the plan is approved
- Step view: steps come in one after another (in, 260ms, 30ms apart); a finished step's marker fills over 150ms and its check pops in (pop, 220ms); the line below it turns to the accent over 150ms; the running step's spinner turns. Under `prefers-reduced-motion` all of it is instant and the spinner stands still; the timers keep counting

### Responsive behavior

- The card takes the width of its container; the file name is cut with an ellipsis and the title wraps, breaking long words
- The collapsed summary is held at 94px in the default look and at five 20px lines in Modern (`--ae-plan-tool-collapsed-height`)
- In the Modern look the header is the file name over a 15px title and the footer is a 48px bar that is always visible; in the default look the buttons lie over the fade until the plan is expanded
- Step view: titles and details wrap, tool chips stay on one line and end in … when the card is narrower than the chip; times stay on the right of each step
- Step view in the Modern look: the markers sit 20px in from the title and the line between them appears only once a step has started (`--ae-plan-tool-step-rail-idle-color` is transparent); in the default look the line is always drawn
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- For a plan with steps put them in `plan.steps` with a stable `id` each; set `status` from the agent's events (`running` when a step starts, `done` or `failed` when it ends), never from a timer
- Import `Plan`, `PlanStep`, `PlanStepStatus` and `PlanView` from `@sinups/ai-kit`; do not derive them from `PlanToolProps`
- Pass `startedAt` (epoch ms) on the running step to get a live timer, and `durationMs` on finished steps; the footer adds them up. Leave both out and no time is shown
- Keep every step `pending` until the plan is approved: as soon as any step is not `pending`, Approve is replaced by the run status, so a plan that starts before approval can no longer be approved from the card
- `runRunning(position, total)`, `runFailed(position, total)`, `stepCount(count)` and `runDone(time)` in `labels` are functions; `position` is 1-based and `time` is an empty string when no time is known
- The plan is `part.input.plan` as `{ id?, title, summary?, steps? }`; `summary` is Markdown and the file name is built from `id` (`plan-<id>.md`, or `id` itself when it ends with `.md`)
- `part.input.onApprove` is host data – attach it when you render the part, never take it from what the model streams
- Set `part.input.approved` from your own state when the plan was already approved, for example after a reload; do not trust an `approved` field that arrives from the model
- Pass `chatStatus` from `useChat()`: without it a tool that never finished keeps its spinner and never shows Approve
- For a decision with feedback or edits render `PlanApproval` with the same `plan`; it shows the same step list
- `plan.estimate` is a string you format, such as `~2 min` or `about 5 min`; the card never computes or counts it down. Take it from the agent's plan or your own heuristic, keep it short (it does not wrap) and leave it out rather than guessing. When you translate the card, translate `labels.estimate` too: screen readers hear it before the time (`Estimated time ~2 min`)
