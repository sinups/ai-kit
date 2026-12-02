# HookActivity

Show the hooks that ran for an event, such as `PreToolUse`, `PostToolUse` or `Stop`.

- Page: https://sinups.github.io/ai-kit/docs/hook-activity
- Group: Status
- Import: `import { HookActivity } from "@sinups/ai-kit";`

### When to use

- Showing the hooks that ran for an event such as `PreToolUse` or `Stop`
- Explaining why a hook blocked an action or failed

### When not to use

- Configuring hooks – use `HooksPanel`
- A tool call that was rejected – use `ToolResultNotice`

### Usage

```tsx
import { HookActivity } from "@sinups/ai-kit";

export function Example() {
  return (
    <HookActivity
      event="PreToolUse"
      status="blocked"
      reason="Writes outside the workspace are not allowed: /etc/hosts"
      hooks={[{ name: "./hooks/guard-paths.sh", durationMs: 35 }]}
    />
  );
}
```

### Notes

Show the hooks that ran for an event, such as `PreToolUse`, `PostToolUse` or `Stop`. `status` is `running` (spinner and shimmer title), `done`, `blocked` (orange, with the reason) or `error` (red, with per-hook errors). The row expands to the reason and the list of hooks with their durations; blocked and failed rows start expanded, running rows cannot be expanded. Titles come from function labels (`running`, `done`, `blocked`, `error`), and `getHookActivityTitle` returns the same text for use elsewhere. MessageList renders it automatically for a `{ type: "hook-activity", event, status, hooks?, reason? }` part. To configure hooks rather than display their runs, use HooksPanel.

### Examples

#### Statuses

```tsx
<HookActivity event="PreToolUse" status="running" />
<HookActivity event="PostToolUse" status="done" hooks={[{ name: "npm run lint -- --fix", durationMs: 1_840 }]} />
<HookActivity event="PreToolUse" status="blocked" reason="Writes outside the workspace are not allowed" />
<HookActivity event="Stop" status="error" hooks={[{ name: "./hooks/notify.sh", error: "Command timed out after 5s" }]} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| defaultExpanded | `boolean` |  | Initial expanded state, `true` for blocked and failed hooks by default |
| labels | `Partial<HookActivityLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| event (required) | `string` |  | Hook event name, for example `PreToolUse` |
| status (required) | `HookActivityStatus` |  |  |
| hooks | `HookRun[]` | `[]` |  |
| reason | `string` |  | Why the hooks blocked the action or failed |

### Keyboard

- Enter / Space: When finished and with details: expands or collapses them

### Accessibility

- The outcome is in the title text (`Blocked by PreToolUse hook`), with an icon, not color alone
- The row is a button with `aria-expanded` when it has details; closed details are `inert`

### Motion

- While `running`, a spiral loader turns and the title shimmers
- Details unfold and the chevron turns
- With `prefers-reduced-motion` the loader stays still, the shimmer stops and the unfold is instant

### Responsive behavior

- One row; hook names truncate in the details
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "hook-activity", event, status, hooks?, reason? }`
- `blocked` and `error` rows start expanded; `running` rows cannot be expanded
- Titles come from function labels; `getHookActivityTitle` returns the same text for use elsewhere
