# PlanTool

PlanTool renders an agent's plan with a summary, numbered steps, and an explicit approve/reject interaction - gate risky rollouts behind human review.

- Page: https://sinups.github.io/ai-kit/docs/plan-tool
- Group: Tools
- Import: `import { PlanTool } from "@sinups/ai-kit";`

### When to use

- `tool-PlanWrite` parts – a plan file with a title, a Markdown summary and an Approve button
- Plan mode, where the agent must not act until someone accepts the plan

### When not to use

- A running checklist the agent updates as it works – use `TodoTool`
- Approving a plan outside the transcript, in a dedicated panel – use `PlanApproval`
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
      id: "plan-1",
      title: "Refresh UI previews",
      summary: "Unify tool card spacing and interaction patterns so docs previews feel cohesive across all tool components.\n\n1. Standardize card chrome (header height, borders, radius, and muted labels) for Plan, Approval, Edit, Search, and Todo previews.\n2. Align content density and typography so title, metadata, and body text read consistently at a glance.\n3. Normalize interaction states: loading shimmer, pending indicators, hover affordances, and disabled action buttons.\n4. Validate responsive behavior on narrow widths, including truncation rules and action-row wrapping.\n5. Run a visual QA pass in both light and dark themes and tighten spacing where cards feel too loose or cramped.\n\nOutcome: preview gallery feels intentionally designed, easier to scan, and stable across viewport sizes.",
    },
  },
};

export function Example() {
  return <PlanTool part={part} />;
}
```

### Notes

Display a plan title and summary with expand/collapse. Set input.approved to hide approval controls.

### Examples

#### In progress

```tsx
<PlanTool
  part={planInProgressPart}
/>
```

#### Approved

```tsx
const approvedPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-2",
  state: "output-available",
  input: {
    approved: true,
    plan: { id: "plan-2", title: "Gateway rollout", summary: "Plan approved and ready to execute." },
  },
};

<PlanTool part={approvedPart} />
```

#### Pending update

```tsx
const pendingPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-4",
  state: "input-streaming",
  input: { plan: { id: "plan-4", title: "Expand tool docs", summary: "Drafting an updated plan..." } },
};

<PlanTool part={pendingPart} chatStatus="streaming" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| labels | `Partial<PlanToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves between the expand toggle, Read detailed plan and Approve
- Enter / Space: Expands the summary or approves the plan

### Accessibility

- The header toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`
- Once approved, the Approve button is removed rather than greyed out, so a second approval can't be sent
- The summary is rendered with `Markdown`, so headings and lists keep their semantics

### Motion

- A spinner replaces the file icon while the plan is written; it is an inline animation and keeps turning under `prefers-reduced-motion`
- The collapsed summary ends in a fade; expanding it is instant

### Responsive behavior

- The collapsed summary is held at 94px; the file name is cut with an ellipsis
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The plan is `part.input.plan` as `{ id?, title, summary? }`; the file name is built from `id` (`plan-<id>.md`)
- `part.input.onApprove` is host data – attach it when you render, not in what the model streams
- Set `part.input.approved` when the plan was already approved, for example after a reload, so the button stays hidden
