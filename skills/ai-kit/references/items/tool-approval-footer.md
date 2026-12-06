# ToolApprovalFooter

ToolApprovalFooter asks the user to confirm a tool call, with approval scopes (once, session, always), a reason line, and rejection with feedback for the agent.

- Page: https://sinups.github.io/ai-kit/docs/tool-approval-footer
- Group: Tools
- Import: `import { ToolApprovalFooter } from "@sinups/ai-kit";`

### When to use

- Approve and reject buttons under a tool card that needs confirmation – `BashTool` and `EditTool` render it from `input.approval`
- Approvals with scopes (once, session, always), feedback on rejection, a suggested permission rule or a "Why?" risk explanation

### When not to use

- A standalone request before any card exists – use `ToolApprovalCard`
- Approving a plan – use `PlanTool` or `PlanApproval`
- Editing saved permission rules – use `PermissionRulesPanel`

### Usage

```tsx
import { ToolApprovalFooter } from "@sinups/ai-kit";

export function Example() {
  return (
    <ToolApprovalFooter
      labels={{ approve: "Allow", reject: "Deny" }}
      reason="Runs a shell command"
      approveOptions={[
        { value: "once", label: "Allow once" },
        { value: "session", label: "Allow for this session" },
        { value: "always", label: "Always allow", description: "Saved to project settings" },
      ]}
      onApprove={(scope) => approve(scope)}
      onReject={() => reject()}
      onRejectWithFeedback={(feedback) => reject(feedback)}
    />
  );
}
```

### Notes

Ask the user to confirm a tool call. approveOptions adds a menu next to the approve button so the user can pick a scope (once, session, always) that arrives in onApprove(scope); the main button still calls onApprove() without a scope. reason explains why confirmation is needed, and onRejectWithFeedback lets the user reject with instructions for the agent. BashTool and EditTool accept the same fields through their approval prop.

### Examples

#### Approval scopes and feedback

```tsx
<ToolApprovalFooter
  labels={{ approve: "Allow", reject: "Deny" }}
  reason="Runs a shell command"
  approveOptions={[
    { value: "once", label: "Allow once" },
    { value: "session", label: "Allow for this session" },
    { value: "always", label: "Always allow", description: "Saved to project settings" },
  ]}
  onApprove={(scope) => approve(scope)}
  onRejectWithFeedback={(feedback) => reject(feedback)}
/>
```

#### Basic and pending

```tsx
<>
  <ToolApprovalFooter labels={{ approve: "Run", reject: "Skip" }} onApprove={approve} />
  <ToolApprovalFooter isPending labels={{ approve: "Run", reject: "Cancel" }} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| isPending | `boolean` |  | The tool call has not finished yet; after approval the footer shows "Starting..." while it is set |
| isComplete | `boolean` | `false` | The tool call finished, the footer is no longer needed and renders nothing |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| approveLabel | `string` |  | @deprecated Use `labels.approve` |
| rejectLabel | `string` |  | @deprecated Use `labels.reject` |
| onApprove | `(scope?: string) => void` |  | Called once when the tool is approved; receives the scope picked from `approveOptions` |
| onReject | `() => void` |  | Called once when the reject button is clicked |
| approveOptions | `ToolApprovalOption[]` |  | Approval scopes shown in a menu next to the approve button |
| hideWhenComplete | `boolean` |  | Removes the footer from a tool card once its call has finished, `false` by default |
| reason | `React.ReactNode` |  | Why confirmation is needed, shown until a decision is made |
| onRejectWithFeedback | `(feedback: string) => void` |  | Adds a "Reject with feedback" menu item; called with the typed feedback on Enter |
| onExplain | `() => Promise<ToolApprovalExplanation>` |  | Loads a risk assessment shown under the footer by the "Why?" button; the result is cached |
| ruleSuggestion | `ToolApprovalRuleSuggestion` |  | Rule saved by the `always` scope; picking that scope opens an editor before approving |
| matchedRule | `React.ReactNode` |  | Permission rule that caused the prompt, shown after `labels.matchedRule` |
| requestedBy | `ToolApprovalRequester` |  | Worker agent that requested the tool call, shown as a badge |
| labels | `Partial<ToolApprovalLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter / Space: On a button: approves, rejects, opens the scope menu or loads the explanation
- Arrow keys: In the scope menu: moves between options
- Enter: In the feedback or rule input: sends the feedback or approves with the edited rule
- Esc: In the feedback or rule input: goes back to the buttons

### Accessibility

- The menu toggle has an `aria-label` (`labels.moreOptions`); the "Why?" button has `aria-expanded` and `aria-busy` while it loads
- The feedback and rule inputs are labelled (`labels.feedback`, `labels.ruleInput`) and take focus when they open
- The decision is shown as text – "Approved", "Skipped", "Starting…", "Canceled" – and risk as a text badge, not only color

### Motion

- After approval the status ends in three animated dots; with `prefers-reduced-motion` they stand still
- The explanation and reasoning unfold with Mantine `Collapse`, which the kit theme makes instant under `prefers-reduced-motion`
- Buttons press in to 98% in 120 ms on the kit curve; the press is off under `prefers-reduced-motion`

### Responsive behavior

- The requester badge, the reason and the matched rule wrap instead of being cut; when they and the buttons do not fit on one row (below about 240px for the text), the buttons move to a second row at the end
- On touch screens the buttons are 40px high
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- On a tool part, put the `ToolApproval` object in `part.input.approval`; the callbacks are host data, not model output
- `onApprove` receives the scope `value` from `approveOptions`, or nothing for the main button
- The footer keeps its own decision once clicked – reset it by remounting with a new `key`, not by changing props
