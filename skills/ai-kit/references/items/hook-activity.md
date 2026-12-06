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
- A tool call that was rejected by the person – use `ToolResultNotice`
- A permission prompt waiting for an answer – use `ToolApproval`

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

Show the hooks that ran for an event, such as `PreToolUse`, `PostToolUse` or `Stop`. `status` is `running` (a spiral loader and a shimmering title, the row cannot be opened), `done`, `blocked` (shield icon and the reason in the warning color) or `error` (warning icon, the reason and per-hook errors in the danger color). A finished row with a `reason` or `hooks` is a button that unfolds them: each hook shows its name, cut with an ellipsis and a `title`, its duration and its error. Blocked and failed rows open on their own, also when the same row first rendered as `running` and then turned `blocked` or `error`; `defaultExpanded` overrides that, and `expanded` with `onExpandedChange` controls it. Titles come from function labels (`running`, `done`, `blocked`, `error`); with no `hooks` the finished title is `Ran Stop hooks` rather than a count of zero, and `getHookActivityTitle` returns the same text for use elsewhere. In the Modern look the row shares the grid of ThinkingTool and other tool rows (32px, 16px icon, chevron on hover or focus), the details line up with the title on a thin rail at 12% ink that runs down from the hook icon, and each duration sits at the end of its row in tabular figures. In Default the duration follows the hook name. MessageList renders it automatically for a `{ type: "hook-activity", event, status, hooks?, reason? }` part. To configure hooks rather than display their runs, use HooksPanel.

### Examples

#### Statuses

```tsx
<HookActivity event="PreToolUse" status="running" />
<HookActivity
  event="PostToolUse"
  status="done"
  hooks={[
    { name: "npm run lint -- --fix", durationMs: 1_840 },
    { name: "./scripts/format.sh", durationMs: 420 },
  ]}
/>
<HookActivity
  event="PreToolUse"
  status="blocked"
  reason="Writes outside the workspace are not allowed: /etc/hosts"
  hooks={[{ name: "./hooks/guard-paths.sh", durationMs: 35 }]}
/>
<HookActivity
  event="Stop"
  status="error"
  hooks={[{ name: "./hooks/notify.sh", durationMs: 5_000, error: "Command timed out after 5s" }]}
/>
```

#### Running, then blocked

```tsx
const [run, setRun] = useState(0);
const [status, setStatus] = useState<HookActivityStatus>("running");

useEffect(() => {
  const id = window.setTimeout(() => setStatus("blocked"), 1600);
  return () => window.clearTimeout(id);
}, [run]);

<Stack gap="md">
  <Button
    size="compact-sm"
    variant="default"
    disabled={status === "running"}
    onClick={() => {
      setStatus("running");
      setRun((value) => value + 1);
    }}
  >
    Run the hook again
  </Button>
  <HookActivity
    key={run}
    event="PreToolUse"
    status={status}
    reason={status === "blocked" ? "Writes outside the workspace are not allowed: /etc/hosts" : undefined}
    hooks={[{ name: "./hooks/guard-paths.sh", durationMs: 35 }]}
  />
</Stack>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| defaultExpanded | `boolean` |  | Initial expanded state, `true` for blocked and failed hooks by default |
| expanded | `boolean` |  | Controlled expanded state |
| onExpandedChange | `(expanded: boolean) => void` |  | Called with the new expanded state when the row is toggled or opens on a block or failure |
| labels | `Partial<HookActivityLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| event (required) | `string` |  | Hook event name, for example `PreToolUse` |
| status (required) | `HookActivityStatus` |  | `running`, `done`, `blocked` or `error`; `blocked` and `error` open the details |
| hooks | `HookRun[]` | `[]` | Hooks that ran, with their time and error |
| reason | `string` |  | Why the hooks blocked the action or failed |

### Keyboard

- Tab: When finished and with details: moves to the row
- Enter / Space: When finished and with details: expands or collapses them

### Accessibility

- The outcome is in the title text (`Blocked by PreToolUse hook`), with an icon, not color alone
- The row is a button with `aria-expanded` when it has details; closed details are `inert`
- A cut hook name keeps the full name in its `title`
- The blocked reason uses the warning color and errors the danger color; both keep at least 4.5:1 on the surface in light and dark

### Motion

- While `running`, a spiral loader turns and the title shimmers
- Details unfold in 380ms and the chevron turns, both on `--ae-ease`
- With `prefers-reduced-motion` the loader stays still, the shimmer stops and the unfold is instant

### Responsive behavior

- One row; hook names cut with an ellipsis, reasons and errors wrap and break long words
- On touch screens an expandable row is at least 40px tall
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "hook-activity", event, status, hooks?, reason? }` and update the same part when the hook ends
- `blocked` and `error` rows open on their own, also after `running`; pass `defaultExpanded={false}` to keep them closed
- `running` rows cannot be expanded; send `hooks` with `durationMs` when they finish
- Titles come from function labels; `getHookActivityTitle` returns the same text for use elsewhere
