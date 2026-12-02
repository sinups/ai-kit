# PlanApproval

PlanApproval lets the user review an agent plan and approve it, approve with edits or reject with feedback.

- Page: https://sinups.github.io/ai-kit/docs/plan-approval
- Group: Messages
- Import: `import { PlanApproval } from "@sinups/ai-kit";`

### When to use

- Reviewing a plan before the agent starts working, for example after plan mode
- Approving with edits or rejecting with feedback that goes back to the agent

### When not to use

- Approving one tool call – use `ToolApprovalFooter` or `ToolApprovalCard`
- Showing a plan without a decision – use `PlanTool`
- Tracking steps as they finish – use `TodoTool`

### Usage

```tsx
import { PlanApproval } from "@sinups/ai-kit";

export function Example() {
  return (
    <PlanApproval
      plan={plan}
      decision={decision}
      onApprove={() => agent.approvePlan()}
      onApproveWithEdits={(edits) => agent.approvePlan({ edits })}
      onReject={(feedback) => agent.rejectPlan(feedback)}
    />
  );
}
```

### Notes

Review a plan before the agent starts working, for example after plan mode. The Markdown plan is collapsed to `collapsedLines` (8 by default) and expands on demand. Approve, Approve with edits and Reject with feedback show a loader while their promise runs and an error when it rejects; pass `decision` to render the final state instead of the buttons. The plan uses the same shape as `PlanTool`.

### Examples

#### Review a plan

```tsx
<PlanApproval plan={plan} decision={decision} onApprove={approve} onApproveWithEdits={approveWithEdits} onReject={reject} />
```

#### Failed action

```tsx
<PlanApproval
  plan={plan}
  onApprove={async () => {
    throw new Error("The session has ended, start a new one to continue");
  }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| plan (required) | `Plan` |  | Plan in the same shape as `PlanTool`: `summary` is rendered as Markdown |
| onApprove (required) | `(mode?: string) => void \| Promise<void>` |  | Approves the plan as is, with the picked `approveOptions` value when options are set; buttons show a loader until the promise settles |
| approveOptions | `PlanApproveOption[]` |  | Approval modes such as auto-accept edits; the approve button uses the first one and a menu offers all of them |
| onApproveWithEdits | `(edits: string) => void \| Promise<void>` |  | Adds "Approve with edits", called with the trimmed edits |
| onReject | `(feedback: string) => void \| Promise<void>` |  | Adds "Reject with feedback", called with the trimmed feedback |
| decision | `PlanDecision \| null` |  | Decision already made, renders the final state instead of the actions |
| collapsedLines | `number` | `8` | Number of lines the plan is collapsed to, `8` by default |
| labels | `Partial<PlanApprovalLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: Activates the focused button
- ArrowDown / ArrowUp: In the approve options menu: moves between options
- Escape: In the edits or feedback field: returns to the buttons

### Accessibility

- The final decision is a `role="status"` region with a status badge that names it in text
- The edits and feedback fields have visible labels
- The approve options button is named by `labels.moreApproveOptions`; errors show in an alert

### Motion

- No motion of its own

### Responsive behavior

- The plan is cut to `collapsedLines` (8 by default) with a Show full plan control; the file name truncates
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `plan` uses the same shape as `PlanTool`; `summary` is Markdown
- Return promises from `onApprove`, `onApproveWithEdits` and `onReject` – they show a loader and an error on reject
- Pass `decision` to render a settled plan, for example after a reload
- With `approveOptions`, the main button approves with the first option's `value`
