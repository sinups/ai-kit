# PlanApproval

PlanApproval lets the user review an agent plan and approve it, approve with edits or reject with feedback.

- Page: https://sinups.github.io/ai-kit/docs/plan-approval
- Group: Messages
- Import: `import { PlanApproval } from "@sinups/ai-kit";`

### When to use

- Reviewing a plan before the agent starts working, for example after plan mode
- Approving with edits or rejecting with feedback that goes back to the agent
- Approval that needs a mode, such as auto-accepting edits
- Reviewing a plan of tool steps before it runs – pass `plan.steps` and the card lists them numbered with their tools

### When not to use

- Approving one tool call – use `ToolApprovalFooter` or `ToolApprovalCard`
- Showing a plan in the transcript with a single Approve – use `PlanTool`
- Tracking steps as they finish – use `TodoTool`
- Following the steps of an approved plan as they run – use `PlanTool` with the same `plan.steps` and their `status`
- Steps that people reorder or retry one by one – the kit has no such component yet

### Usage

```tsx
"use client";

import { useState } from "react";
import { PlanApproval, type Plan, type PlanDecision } from "@sinups/ai-kit";

const plan: Plan = {
  id: "release-notes",
  title: "Prepare the v2.4 release notes",
  estimate: "~2 min",
  steps: [
    { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search" },
    { id: "group", title: "Group the changes by area", detail: "Features, fixes and breaking changes", tool: "notes.group" },
    { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write" },
    { id: "links", title: "Check every link in the draft", detail: "Docs, issues and migration guide", tool: "http.check" },
    { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
  ],
};

type Agent = {
  approvePlan: (options?: { edits?: string }) => Promise<void>;
  rejectPlan: (feedback: string) => Promise<void>;
};

export function ReviewPlan({ agent }: { agent: Agent }) {
  const [decision, setDecision] = useState<PlanDecision | null>(null);
  return (
    <PlanApproval
      plan={plan}
      decision={decision}
      onApprove={async () => {
        await agent.approvePlan();
        setDecision({ kind: "approved" });
      }}
      onApproveWithEdits={async (edits) => {
        await agent.approvePlan({ edits });
        setDecision({ kind: "approved-with-edits", edits });
      }}
      onReject={async (feedback) => {
        await agent.rejectPlan(feedback);
        setDecision({ kind: "rejected", feedback });
      }}
    />
  );
}
```

### Notes

Review a plan before the agent starts working, for example after plan mode. `plan` is a `Plan` – `{ id?, title, summary?, steps?, estimate? }`, the same type as in `PlanTool`, imported from `@sinups/ai-kit` together with `PlanStep`, `PlanView` and `PlanDecision`. With `steps` the card lists them (see below); without them `summary` is Markdown, cut to `collapsedLines` (8 by default) with a Show full plan control. `onApprove` is required; `onApproveWithEdits` and `onReject` each add a button that opens a text field and receive the trimmed text. Return a promise from any of them: the pressed button shows a spinner and keeps focus, the other buttons are disabled, and a rejection shows its message above the buttons. `approveOptions` is a list of `{ value, label, description? }`: Approve sends the first `value` and a menu offers the rest. `decision` renders the final state instead of the actions: `{ kind: "approved", mode? }`, `{ kind: "approved-with-edits", edits, mode? }` or `{ kind: "rejected", feedback }`; pass `null` to keep the actions and own the state yourself. `labels` (`PlanApprovalLabels`, defaults in `DEFAULT_PLAN_APPROVAL_LABELS`) renames every button, field label, final state and the error fallback: `approve`, `approveWithEdits`, `reject`, `rejectWithFeedback`, `back`, `moreApproveOptions`, `editsLabel`, `editsPlaceholder`, `feedbackLabel`, `feedbackPlaceholder`, `approved`, `approvedWithEdits`, `rejected`, `error`, `sending`, `showFull`, `showLess`, `empty`, `estimate` (`Estimated time`, read before `plan.estimate`) and the step labels of `PlanTool` (`stepCount`, `stepPending`, `stepRunning`, `stepDone`, `stepFailed`, `stepSkipped`, `took`, `runRunning`, `runDone`, `runFailed`). Give the plan `steps` (`PlanStep[]`, the same as in `PlanTool`) and the card reviews them as a numbered list instead of the Markdown: a `Plan · N steps` eyebrow, the title, each step with its `detail` and `tool` chip on a vertical line; the actions stay the same and the list is never collapsed. `view` is `auto` (default, steps when `plan.steps` has items), `document` or `steps`. `plan.estimate` such as `~2 min` shows on the right of the header row with a clock, read as `labels.estimate` (`Estimated time`) by screen readers.

### Examples

#### Review a plan

```tsx
<PlanApproval
  plan={plan}
  decision={decision}
  onApprove={approve}
  onApproveWithEdits={approveWithEdits}
  onReject={reject}
/>
```

#### Review the steps

```tsx
<PlanApproval
  plan={{
    id: "release-notes",
    title: "Prepare the v2.4 release notes",
    steps: [
      { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search" },
      { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write" },
      { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
    ],
  }}
  onApprove={approve}
  onApproveWithEdits={approveWithEdits}
  onReject={reject}
/>
```

#### Approval modes

```tsx
<PlanApproval
  plan={plan}
  approveOptions={[
    { value: "auto-accept", label: "Auto-accept edits", description: "Apply edits without asking" },
    { value: "manual", label: "Manually approve edits" },
  ]}
  onApprove={(mode) => agent.approvePlan({ mode })}
/>
```

#### An action that fails

```tsx
<PlanApproval
  plan={plan}
  onApprove={async () => {
    throw new Error("The session has ended, start a new one to continue");
  }}
/>
```

#### Final states

```tsx
<PlanApproval plan={plan} onApprove={approve} decision={{ kind: "approved" }} />
<PlanApproval
  plan={plan}
  onApprove={approve}
  decision={{ kind: "approved-with-edits", edits: "Skip the jitter for now" }}
/>
<PlanApproval
  plan={plan}
  onApprove={approve}
  decision={{ kind: "rejected", feedback: "Too broad, split the tests into a second plan" }}
/>
```

#### Without plan text

```tsx
<PlanApproval plan={{ title: "Remove the legacy session store" }} onApprove={approve} />
```

#### Long title at 360px

```tsx
<PlanApproval
  plan={{
    id: "rename-the-refresh-hook-everywhere-it-is-imported-across-the-monorepo",
    title: "Rename useSessionTokenRefreshWithExponentialBackoffAndJitter to useTokenRefresh",
    summary,
  }}
  onApprove={approve}
  onApproveWithEdits={approveWithEdits}
  onReject={reject}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| plan (required) | `Plan` |  | Plan in the same shape as `PlanTool`: `summary` is rendered as Markdown |
| onApprove (required) | `(mode?: string) => void \| Promise<void>` |  | Approves the plan as is, with the picked `approveOptions` value when options are set; the button shows a spinner until the promise settles |
| approveOptions | `PlanApproveOption[]` |  | Approval modes such as auto-accept edits; the approve button uses the first one and a menu offers all of them |
| onApproveWithEdits | `(edits: string) => void \| Promise<void>` |  | Adds "Approve with edits", called with the trimmed edits |
| onReject | `(feedback: string) => void \| Promise<void>` |  | Adds "Reject with feedback", called with the trimmed feedback |
| decision | `PlanDecision \| null` |  | Decision already made, renders the final state instead of the actions. Controlled when set: `null` keeps the actions and the host owns the state; leave it unset and the card keeps the decision it reached itself |
| collapsedLines | `number` | `8` | Number of lines the plan is collapsed to, `8` by default; the step view is never collapsed |
| view | `PlanView` | `'auto'` | `document` shows the file name and the Markdown summary, `steps` shows `plan.steps` as a numbered list; `auto` (default) picks `steps` when `plan.steps` has items |
| labels | `Partial<PlanApprovalLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Show full plan, Reject with feedback, Approve with edits and Approve
- Enter / Space: Activates the focused button
- ArrowDown / ArrowUp: In the approval modes menu: moves between modes
- Escape: In the edits or feedback field: returns to the buttons and to the button that opened the field; the text is kept
- Mod / Enter: In the edits or feedback field: sends it

### Accessibility

- The card is a `group` named by the plan title, and the title is a level 3 heading
- Focus is never dropped: Back and Escape return it to the button that opened the field, a running action keeps it on the pressed button (`aria-disabled`, not `disabled`), and a decision moves it to the final state
- While an action runs the card has `aria-busy` and a polite status says `labels.sending`; a failure is an `alert` above the buttons
- The final state is a `status` region with a badge that names the decision in words
- Fields have visible labels; the approval modes button is named by `labels.moreApproveOptions`
- Buttons and the Show full plan control grow to 40px on touch screens
- With `plan.steps` the steps are an ordered list named by the plan title, and each step reads its status after its title

### Motion

- When the footer changes between buttons, a field, an error and the final state, its height slides over 280ms on `--ae-ease` and the new content fades in over 260ms
- The plan text opens over 380ms on `--ae-ease`; the fade over its last lines dissolves in 240ms
- A running action shows a spinner in the pressed button; under `prefers-reduced-motion` the spinner stops and every change is instant

### Responsive behavior

- The plan is cut to `collapsedLines` (8 by default) with a fade and a Show full plan control; the file name truncates and a long title wraps
- When the footer is narrower than 288px and all three actions are shown, they become a column of full-width buttons with Approve last
- In the Modern look the card has no border, a 15px title and 28px buttons; the secondary buttons are raised surfaces
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `plan` uses the same shape as `PlanTool`: `{ id?, title, summary?, steps?, estimate? }`, `summary` is Markdown; with `steps` the card lists them instead of the Markdown (`view="document"` keeps the Markdown)
- After approval render the same `plan` in `PlanTool` and update each step's `status`, `startedAt` and `durationMs` as it runs
- Return promises from `onApprove`, `onApproveWithEdits` and `onReject` – they drive the spinner and the error; throw an `Error` with a message the user can act on
- `decision` is `{ kind: "approved", mode? } | { kind: "approved-with-edits", edits, mode? } | { kind: "rejected", feedback }`; pass it to render a settled plan after a reload, pass `null` to keep the buttons while you own the state, leave it out to let the card keep the decision itself
- With `approveOptions`, the main button approves with the first option's `value`; the menu calls `onApprove` with the picked `value`
- `onApproveWithEdits` and `onReject` are optional: leave one out and its button is not rendered
- `plan.estimate` (a short string such as `~2 min`) adds a clock and the time on the right of the header; it is not recalculated, update it yourself when the steps change. Screen readers hear `labels.estimate` (`Estimated time`) before it, so translate that label with the rest
