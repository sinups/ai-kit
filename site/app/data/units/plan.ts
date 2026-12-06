import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "PlanTool",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { PlanTool, type PlanStep } from "@sinups/ai-kit";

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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A card for a `tool-PlanWrite` part: the plan file name, the plan title, a Markdown summary cut to a few lines and one Approve button. `part.input.plan` is a `Plan` – `{ id?, title, summary?, steps?, estimate? }`; import the types `Plan`, `PlanStep`, `PlanStepStatus`, `PlanView` and `PlanToolLabels` from `@sinups/ai-kit` instead of deriving them. Without `steps` the plan is a document and a numbered list is Markdown inside `summary`. The header toggle and Read detailed plan both expand the summary; `defaultExpanded`, `expanded` and `onExpandedChange` control it from outside. Approve calls `part.input.onApprove` once and is replaced by an Approved mark; `part.input.approved` shows the mark from the start and `part.input.approveLabel` renames the button. While the tool is still running the header shows a spinner and Approve is hidden. A plan without a summary shows `labels.noSummary` and has nothing to expand. `plan.estimate` is an optional time estimate as you format it, such as `~2 min`: it sits on the right of the header with a clock, in both views, and screen readers hear it after `labels.estimate` (`Estimated time`); leave it out or empty and nothing is shown. `labels` (`PlanToolLabels`, defaults in `DEFAULT_PLAN_TOOL_LABELS`) takes `approve`, `approved`, `expand`, `collapse`, `readMore`, `readLess`, `noSummary`, `writing` and `estimate` (`Estimated time`, the screen-reader prefix of `plan.estimate`), plus the step labels below. There is no reject and no edits here: use `PlanApproval` for a decision with feedback. Step view: give the plan `steps` – `{ id, title, detail?, tool?, status?, durationMs?, startedAt? }[]` – and the card becomes a step tracker: a `Plan · N steps` eyebrow with a list icon, the title, and numbered steps joined by a vertical line, each with a grey `detail` and a monospace `tool` chip. `status` is `pending` (default, the number in a hairline ring), `running` (a spinner, `aria-current=\"step\"` and a live timer – the host must set `startedAt`, epoch ms, on the running step, otherwise no time is shown; `durationMs` replaces the timer when the agent reports it), `done` (a check on the accent and the line below turns to the accent), `failed` (a cross on the danger fill) or `skipped`. While every step is pending the footer keeps Approve; once any step has a status other than `pending` the footer shows the run instead – `Running · 2 of 5` with the elapsed time, `Failed · 4 of 5`, or `Done in 14s` – and Approve is gone even if nobody approved, so start a step only after approval. After Approve in the step view focus moves to the footer, and stays there when the run status replaces the Approved mark. `view` picks the layout: `auto` (default) shows steps when `plan.steps` has items, `document` keeps the file and the Markdown, `steps` forces the tracker. The step labels: strings `stepPending`, `stepRunning`, `stepDone`, `stepFailed`, `stepSkipped` and `took`, and functions `stepCount(count)` → `Plan · 5 steps`, `runRunning(position, total)` → `Running · 2 of 5`, `runDone(time)` → `Done in 14s` (`time` is `\"\"` when no step reported a time) and `runFailed(position, total)` → `Failed · 4 of 5`; `position` is 1-based.",
      },
      {
        type: "code",
        title: "Plan and PlanStep",
        content: `import type { Plan, PlanStep, PlanStepStatus, PlanView } from "@sinups/ai-kit";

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
const view: PlanView = "auto";`,
      },
      {
        type: "example",
        title: "Steps waiting for approval",
        previewId: "PlanTool/steps",
        code: `const steps: PlanStep[] = [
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
/>`,
      },
      {
        type: "example",
        title: "In progress",
        previewId: "PlanTool/running",
        code: `const runningSteps: PlanStep[] = [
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
/>`,
      },
      {
        type: "example",
        title: "A step that failed",
        previewId: "PlanTool/steps-failed",
        code: `const failedSteps: PlanStep[] = [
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
/>`,
      },
      {
        type: "example",
        title: "Waiting for approval",
        previewId: "PlanTool/in-progress",
        code: `<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan, onApprove: () => agent.approvePlan() },
  }}
/>`,
      },
      {
        type: "example",
        title: "Expanded",
        previewId: "PlanTool/expanded",
        code: `<PlanTool part={part} defaultExpanded />

<PlanTool part={part} expanded={open} onExpandedChange={setOpen} />`,
      },
      {
        type: "example",
        title: "Still being written",
        previewId: "PlanTool/pending",
        code: `<PlanTool
  part={{ type: "tool-PlanWrite", toolCallId: "plan-1", state: "input-streaming", input: { plan } }}
  chatStatus="streaming"
/>`,
      },
      {
        type: "example",
        title: "Approved",
        previewId: "PlanTool/approved",
        code: `<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-1",
    state: "output-available",
    input: { plan, approved: true },
  }}
/>`,
      },
      {
        type: "example",
        title: "Without a summary",
        previewId: "PlanTool/empty",
        code: `<PlanTool
  part={{
    type: "tool-PlanWrite",
    toolCallId: "plan-2",
    state: "output-available",
    input: { plan: { id: "cleanup", title: "Remove the legacy session store" } },
  }}
/>`,
      },
      {
        type: "example",
        title: "Long title and file name at 360px",
        previewId: "PlanTool/long",
        code: `<PlanTool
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
/>`,
      },
    ],
  },
  {
    name: "PlanApproval",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'Review a plan before the agent starts working, for example after plan mode. `plan` is a `Plan` – `{ id?, title, summary?, steps?, estimate? }`, the same type as in `PlanTool`, imported from `@sinups/ai-kit` together with `PlanStep`, `PlanView` and `PlanDecision`. With `steps` the card lists them (see below); without them `summary` is Markdown, cut to `collapsedLines` (8 by default) with a Show full plan control. `onApprove` is required; `onApproveWithEdits` and `onReject` each add a button that opens a text field and receive the trimmed text. Return a promise from any of them: the pressed button shows a spinner and keeps focus, the other buttons are disabled, and a rejection shows its message above the buttons. `approveOptions` is a list of `{ value, label, description? }`: Approve sends the first `value` and a menu offers the rest. `decision` renders the final state instead of the actions: `{ kind: "approved", mode? }`, `{ kind: "approved-with-edits", edits, mode? }` or `{ kind: "rejected", feedback }`; pass `null` to keep the actions and own the state yourself. `labels` (`PlanApprovalLabels`, defaults in `DEFAULT_PLAN_APPROVAL_LABELS`) renames every button, field label, final state and the error fallback: `approve`, `approveWithEdits`, `reject`, `rejectWithFeedback`, `back`, `moreApproveOptions`, `editsLabel`, `editsPlaceholder`, `feedbackLabel`, `feedbackPlaceholder`, `approved`, `approvedWithEdits`, `rejected`, `error`, `sending`, `showFull`, `showLess`, `empty`, `estimate` (`Estimated time`, read before `plan.estimate`) and the step labels of `PlanTool` (`stepCount`, `stepPending`, `stepRunning`, `stepDone`, `stepFailed`, `stepSkipped`, `took`, `runRunning`, `runDone`, `runFailed`). Give the plan `steps` (`PlanStep[]`, the same as in `PlanTool`) and the card reviews them as a numbered list instead of the Markdown: a `Plan · N steps` eyebrow, the title, each step with its `detail` and `tool` chip on a vertical line; the actions stay the same and the list is never collapsed. `view` is `auto` (default, steps when `plan.steps` has items), `document` or `steps`. `plan.estimate` such as `~2 min` shows on the right of the header row with a clock, read as `labels.estimate` (`Estimated time`) by screen readers.',
      },
      {
        type: "example",
        title: "Review a plan",
        previewId: "PlanApproval/basic",
        code: `<PlanApproval
  plan={plan}
  decision={decision}
  onApprove={approve}
  onApproveWithEdits={approveWithEdits}
  onReject={reject}
/>`,
      },
      {
        type: "example",
        title: "Review the steps",
        previewId: "PlanApproval/steps",
        code: `<PlanApproval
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
/>`,
      },
      {
        type: "example",
        title: "Approval modes",
        previewId: "PlanApproval/options",
        code: `<PlanApproval
  plan={plan}
  approveOptions={[
    { value: "auto-accept", label: "Auto-accept edits", description: "Apply edits without asking" },
    { value: "manual", label: "Manually approve edits" },
  ]}
  onApprove={(mode) => agent.approvePlan({ mode })}
/>`,
      },
      {
        type: "example",
        title: "An action that fails",
        previewId: "PlanApproval/error",
        code: `<PlanApproval
  plan={plan}
  onApprove={async () => {
    throw new Error("The session has ended, start a new one to continue");
  }}
/>`,
      },
      {
        type: "example",
        title: "Final states",
        previewId: "PlanApproval/decided",
        code: `<PlanApproval plan={plan} onApprove={approve} decision={{ kind: "approved" }} />
<PlanApproval
  plan={plan}
  onApprove={approve}
  decision={{ kind: "approved-with-edits", edits: "Skip the jitter for now" }}
/>
<PlanApproval
  plan={plan}
  onApprove={approve}
  decision={{ kind: "rejected", feedback: "Too broad, split the tests into a second plan" }}
/>`,
      },
      {
        type: "example",
        title: "Without plan text",
        previewId: "PlanApproval/empty",
        code: `<PlanApproval plan={{ title: "Remove the legacy session store" }} onApprove={approve} />`,
      },
      {
        type: "example",
        title: "Long title at 360px",
        previewId: "PlanApproval/long",
        code: `<PlanApproval
  plan={{
    id: "rename-the-refresh-hook-everywhere-it-is-imported-across-the-monorepo",
    title: "Rename useSessionTokenRefreshWithExponentialBackoffAndJitter to useTokenRefresh",
    summary,
  }}
  onApprove={approve}
  onApproveWithEdits={approveWithEdits}
  onReject={reject}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  PlanTool: {
    whenToUse: [
      "`tool-PlanWrite` parts in the transcript: a plan file with a title, a Markdown summary and one Approve button",
      "A plan of a few steps the agent proposes and then runs – pass `plan.steps` and the same card shows each step's status, timer and the run in its footer",
      "Plan mode, where the agent must not act until someone accepts the plan",
    ],
    whenNotToUse: [
      "A decision with a reason, edits or approval modes – use `PlanApproval`",
      "A running checklist the agent updates as it works – use `TodoTool`",
      "A checklist with sub-steps or a step that waits for its own approval – use `TodoTool` with `substeps` and `needsApproval`; show the tool calls themselves with `ToolCallCard`",
      "Steps that people reorder or retry one by one – the kit has no such component yet",
      "Approving a single tool call – use `ToolApprovalCard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the header toggle, Read detailed plan and Approve; the step view has no toggle and its steps are not focusable" },
      {
        keys: ["Enter", "Space"],
        action:
          "On the toggle or Read detailed plan: expands or collapses the summary, focus stays on the button. On Approve: approves the plan once and moves focus to the Approved mark; in the step view focus moves to the footer, which keeps it when the run status replaces the mark",
      },
    ],
    accessibility: [
      "The card is a `group` named by the plan title, and the title is a level 3 heading",
      "The header toggle and Read detailed plan carry `aria-expanded` and `aria-controls` of the summary",
      "After approval an Approved mark with a check stays where the button was and receives focus, so the result is visible and focus is not lost; in the step view the footer that holds the mark receives focus, because the mark gives way to the run status once a step starts",
      "While the plan is being written the card has `aria-busy` and a polite status says `labels.writing`; Approve is not rendered until the tool finishes",
      "Buttons grow to 40px on touch screens; the toggle keeps its size and gets a 40px hit area",
      "In the step view the steps are an ordered list named by the plan title; each step reads its status after its title (“Draft the memo, In progress”), the running one has `aria-current=\"step\"`, and the run in the footer is a polite `status` – Running · 2 of 5, Failed · 4 of 5, Done in 14s",
    ],
    motion: [
      "The summary grows and shrinks over 420ms on `--ae-ease`; the fade over its last lines dissolves in 240ms",
      "The header spinner turns while the plan is written and stops under `prefers-reduced-motion`; the summary then opens at once",
      "The Approved mark draws its check once when the plan is approved",
      "Step view: steps come in one after another (in, 260ms, 30ms apart); a finished step's marker fills over 150ms and its check pops in (pop, 220ms); the line below it turns to the accent over 150ms; the running step's spinner turns. Under `prefers-reduced-motion` all of it is instant and the spinner stands still; the timers keep counting",
    ],
    responsive: [
      "The card takes the width of its container; the file name is cut with an ellipsis and the title wraps, breaking long words",
      "The collapsed summary is held at 94px in the default look and at five 20px lines in Modern (`--ae-plan-tool-collapsed-height`)",
      "In the Modern look the header is the file name over a 15px title and the footer is a 48px bar that is always visible; in the default look the buttons lie over the fade until the plan is expanded",
      "Step view: titles and details wrap, tool chips stay on one line and end in … when the card is narrower than the chip; times stay on the right of each step",
      "Step view in the Modern look: the markers sit 20px in from the title and the line between them appears only once a step has started (`--ae-plan-tool-step-rail-idle-color` is transparent); in the default look the line is always drawn",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "For a plan with steps put them in `plan.steps` with a stable `id` each; set `status` from the agent's events (`running` when a step starts, `done` or `failed` when it ends), never from a timer",
      "Import `Plan`, `PlanStep`, `PlanStepStatus` and `PlanView` from `@sinups/ai-kit`; do not derive them from `PlanToolProps`",
      "Pass `startedAt` (epoch ms) on the running step to get a live timer, and `durationMs` on finished steps; the footer adds them up. Leave both out and no time is shown",
      "Keep every step `pending` until the plan is approved: as soon as any step is not `pending`, Approve is replaced by the run status, so a plan that starts before approval can no longer be approved from the card",
      "`runRunning(position, total)`, `runFailed(position, total)`, `stepCount(count)` and `runDone(time)` in `labels` are functions; `position` is 1-based and `time` is an empty string when no time is known",
      "The plan is `part.input.plan` as `{ id?, title, summary?, steps? }`; `summary` is Markdown and the file name is built from `id` (`plan-<id>.md`, or `id` itself when it ends with `.md`)",
      "`part.input.onApprove` is host data – attach it when you render the part, never take it from what the model streams",
      "Set `part.input.approved` from your own state when the plan was already approved, for example after a reload; do not trust an `approved` field that arrives from the model",
      "Pass `chatStatus` from `useChat()`: without it a tool that never finished keeps its spinner and never shows Approve",
      "For a decision with feedback or edits render `PlanApproval` with the same `plan`; it shows the same step list",
      "`plan.estimate` is a string you format, such as `~2 min` or `about 5 min`; the card never computes or counts it down. Take it from the agent's plan or your own heuristic, keep it short (it does not wrap) and leave it out rather than guessing. When you translate the card, translate `labels.estimate` too: screen readers hear it before the time (`Estimated time ~2 min`)",
    ],
  },
  PlanApproval: {
    whenToUse: [
      "Reviewing a plan before the agent starts working, for example after plan mode",
      "Approving with edits or rejecting with feedback that goes back to the agent",
      "Approval that needs a mode, such as auto-accepting edits",
      "Reviewing a plan of tool steps before it runs – pass `plan.steps` and the card lists them numbered with their tools",
    ],
    whenNotToUse: [
      "Approving one tool call – use `ToolApprovalFooter` or `ToolApprovalCard`",
      "Showing a plan in the transcript with a single Approve – use `PlanTool`",
      "Tracking steps as they finish – use `TodoTool`",
      "Following the steps of an approved plan as they run – use `PlanTool` with the same `plan.steps` and their `status`",
      "Steps that people reorder or retry one by one – the kit has no such component yet",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through Show full plan, Reject with feedback, Approve with edits and Approve" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
      { keys: ["ArrowDown", "ArrowUp"], action: "In the approval modes menu: moves between modes" },
      {
        keys: ["Escape"],
        action: "In the edits or feedback field: returns to the buttons and to the button that opened the field; the text is kept",
      },
      { keys: ["Mod", "Enter"], action: "In the edits or feedback field: sends it" },
    ],
    accessibility: [
      "The card is a `group` named by the plan title, and the title is a level 3 heading",
      "Focus is never dropped: Back and Escape return it to the button that opened the field, a running action keeps it on the pressed button (`aria-disabled`, not `disabled`), and a decision moves it to the final state",
      "While an action runs the card has `aria-busy` and a polite status says `labels.sending`; a failure is an `alert` above the buttons",
      "The final state is a `status` region with a badge that names the decision in words",
      "Fields have visible labels; the approval modes button is named by `labels.moreApproveOptions`",
      "Buttons and the Show full plan control grow to 40px on touch screens",
      "With `plan.steps` the steps are an ordered list named by the plan title, and each step reads its status after its title",
    ],
    motion: [
      "When the footer changes between buttons, a field, an error and the final state, its height slides over 280ms on `--ae-ease` and the new content fades in over 260ms",
      "The plan text opens over 380ms on `--ae-ease`; the fade over its last lines dissolves in 240ms",
      "A running action shows a spinner in the pressed button; under `prefers-reduced-motion` the spinner stops and every change is instant",
    ],
    responsive: [
      "The plan is cut to `collapsedLines` (8 by default) with a fade and a Show full plan control; the file name truncates and a long title wraps",
      "When the footer is narrower than 288px and all three actions are shown, they become a column of full-width buttons with Approve last",
      "In the Modern look the card has no border, a 15px title and 28px buttons; the secondary buttons are raised surfaces",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`plan` uses the same shape as `PlanTool`: `{ id?, title, summary?, steps?, estimate? }`, `summary` is Markdown; with `steps` the card lists them instead of the Markdown (`view=\"document\"` keeps the Markdown)",
      "After approval render the same `plan` in `PlanTool` and update each step's `status`, `startedAt` and `durationMs` as it runs",
      "Return promises from `onApprove`, `onApproveWithEdits` and `onReject` – they drive the spinner and the error; throw an `Error` with a message the user can act on",
      "`decision` is `{ kind: \"approved\", mode? } | { kind: \"approved-with-edits\", edits, mode? } | { kind: \"rejected\", feedback }`; pass it to render a settled plan after a reload, pass `null` to keep the buttons while you own the state, leave it out to let the card keep the decision itself",
      "With `approveOptions`, the main button approves with the first option's `value`; the menu calls `onApprove` with the picked `value`",
      "`onApproveWithEdits` and `onReject` are optional: leave one out and its button is not rendered",
      "`plan.estimate` (a short string such as `~2 min`) adds a clock and the time on the right of the header; it is not recalculated, update it yourself when the steps change. Screen readers hear `labels.estimate` (`Estimated time`) before it, so translate that label with the rest",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "PlanTool",
      description:
        "New: Step tracker: `plan.steps` turns the card into numbered steps with detail, tool chip, status, live timer and a vertical line that fills with the accent, and a footer with the run – Running · 2 of 5, Failed, Done in 14s; `view` picks the layout; it is the main preview in both looks, like the affectUI agent plan. In Modern the markers sit 20px in from the title and the line between them appears once a step starts; after Approve in the step view focus stays on the footer while the run status replaces the mark. Approving leaves an Approved mark in place of the button and moves focus to it; Approve is hidden while the plan is still being written; expanding keeps focus on the button and the summary opens with a 420ms transition; the title is a heading and wraps long words; a plan without a summary no longer offers to expand. New props defaultExpanded, expanded and onExpandedChange. In the Modern look the header is the file name over a 15px title and the footer is a constant 48px bar with 28px buttons. New optional `plan.estimate`: a time estimate such as `~2 min` with a clock on the right of the header; label `estimate`; tokens --ae-plan-tool-estimate-gap, -font-size, -color and -icon-size",
    },
    {
      name: "PlanApproval",
      description:
        "New: Step view: `plan.steps` lists the steps numbered on a vertical line with a detail line and a tool chip under a `Plan · N steps` eyebrow; `view` picks the layout. Focus is kept through the whole flow: Back and Escape return it to the button that opened the field, a running action keeps it on the pressed button, a decision moves it to the final state. Escape keeps the typed text and Ctrl/Cmd+Enter sends it. The card uses the kit card radius and border, a long title wraps, the collapsed plan ends in a fade, the footer slides between its states and three actions stack in a narrow card. In the Modern look the card has a shadow instead of a border, a 15px title and 28px buttons. New optional `plan.estimate` shown with a clock on the right of the header row, label `estimate`",
    },
  ],
  components: ["PlanTool", "PlanApproval"],
};

export const heights: UnitHeights = {
  "plan-tool": "clamp(540px, calc(690px - (100vw - 360px) * 0.6), 690px)",
  "plan-approval": "clamp(466px, calc(690px - (100vw - 360px) * 1.2), 690px)",
  "PlanTool/steps": "clamp(540px, calc(690px - (100vw - 360px) * 0.6), 690px)",
  "PlanTool/running": "clamp(540px, calc(712px - (100vw - 360px) * 0.7), 712px)",
  "PlanTool/steps-failed": "clamp(540px, calc(712px - (100vw - 360px) * 0.7), 712px)",
  "PlanApproval/steps": "clamp(466px, calc(690px - (100vw - 360px) * 1.2), 690px)",
  "PlanTool/in-progress": "360px",
  "PlanTool/expanded": "clamp(560px, calc(703px - 11.9vw), 660px)",
  "PlanTool/pending": "340px",
  "PlanTool/approved": "340px",
  "PlanTool/empty": "252px",
  "PlanTool/long": "clamp(372px, calc(439px - 6.5vw), 415px)",
  "PlanApproval/basic": "560px",
  "PlanApproval/options": "560px",
  "PlanApproval/error": "560px",
  "PlanApproval/decided": "760px",
  "PlanApproval/empty": "280px",
  "PlanApproval/long": "520px",
};
