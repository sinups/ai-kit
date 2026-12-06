# ToolResultNotice

ToolResultNotice leaves a compact, expandable trace of a rejected, cancelled, failed or interrupted tool call.

- Page: https://sinups.github.io/ai-kit/docs/tool-result-notice
- Group: Messages
- Import: `import { ToolResultNotice } from "@sinups/ai-kit";`

### When to use

- A compact trace of a tool call that did not complete: rejected, cancelled, failed or interrupted
- Keeping the user's rejection feedback or the error output one click away

### When not to use

- A tool server that stopped answering – use `ToolUnavailableNotice`
- A failed turn – use `ErrorMessage`
- A call waiting for a decision – use `ToolApprovalFooter`

### Usage

```tsx
import { ToolResultNotice } from "@sinups/ai-kit";

export function Example() {
  return (
    <ToolResultNotice
      variant="rejected"
      toolName="Edit"
      detail="src/auth/session.ts"
      feedback="Add the retry in the client instead."
    />
  );
}
```

### Notes

Leave a compact trace of a tool call that did not complete: rejected by the user, cancelled, failed or interrupted. The row names the tool and its subject and expands to the user's feedback, the error output or an explanation. In the Modern look the quoted feedback of a rejected call sits in a quiet well with a thin ring instead of a colored bar.

### Examples

#### Variants

```tsx
<>
  <ToolResultNotice variant="rejected" toolName="Edit" detail="src/auth/session.ts" feedback={feedback} />
  <ToolResultNotice variant="cancelled" toolName="Bash" detail="yarn test --watch" />
  <ToolResultNotice variant="error" toolName="Bash" detail="yarn build" errorText={stderr} />
  <ToolResultNotice variant="interrupted" toolName="git_search" reason="The conversation was stopped." />
</>
```

#### Opened

```tsx
<ToolResultNotice variant="rejected" toolName="Edit" detail="src/auth/session.ts" feedback={feedback} defaultExpanded />
<ToolResultNotice variant="error" toolName="Bash" detail="yarn build" errorText={stderr} defaultExpanded />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant (required) | `ToolResultNoticeVariant` |  | Why the tool call did not complete |
| toolName (required) | `string` |  | Tool name, for example `Edit` or `git_search` |
| detail | `string` |  | Short subject of the call shown after the tool name, for example a file path |
| feedback | `string` |  | What the user told the agent when rejecting the call, quoted in the expanded row |
| errorText | `string` |  | Error output of a failed call, shown as code in the expanded row |
| reason | `React.ReactNode` |  | Extra explanation shown in the expanded row, for example why the call was interrupted |
| defaultExpanded | `boolean` | `false` | Initial expanded state, `false` by default |
| labels | `Partial<ToolResultNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the row when it has details
- Enter / Space: Expands or collapses the details

### Accessibility

- The row is a button with `aria-expanded` and `aria-controls`; closed details are `inert` and `aria-hidden`
- The outcome is in the label text (`Rejected`, `Failed`, …) with an icon, not color alone

### Motion

- The details unfold and the chevron turns; with `prefers-reduced-motion` both switch instantly

### Responsive behavior

- One row; the tool name and detail are clamped. In the Modern look the row is a 44px card on the tool surface with a 16px icon and a chevron pointing down at the end, like the tool call cards next to it; the details open inside the card, lined up with the label
- Error output sits in a code block inside the details
- In the Modern look the quoted feedback of a rejected call is a 3% well with a hairline ring and 8px corners instead of a 2px warning bar
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `feedback` is shown only for `rejected`, `errorText` only for `error`; `reason` works for every variant
- The row is expandable only when there is something to show
