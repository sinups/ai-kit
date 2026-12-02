# StatusBadge

StatusBadge shows one status vocabulary for servers, agents, tasks and tools: idle, pending, running, success, warning, error, disabled and needs-auth.

- Page: https://sinups.github.io/ai-kit/docs/status-badge
- Group: Primitives
- Import: `import { StatusBadge } from "@sinups/ai-kit";`

### When to use

- The state of a server, agent, task or tool from one shared set: idle, pending, running, success, warning, error, disabled, needs-auth
- Status in lists and headers where all entities should read the same way

### When not to use

- Background task state with elapsed time – use `TaskStatusPill`
- The agent's live activity in the chat – use `AgentStatus`

### Usage

```tsx
import { StatusBadge } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      <StatusBadge status="success" label="Connected" />
      <StatusBadge status="running" variant="dot" label="Connecting" />
      <StatusBadge status="needs-auth" />
    </>
  );
}
```

### Notes

Show the state of a server, agent, task or tool with one shared vocabulary: `idle`, `pending`, `running`, `success`, `warning`, `error`, `disabled` and `needs-auth`. Each status has a color, an icon and a default label; `pending` and `running` show a loader. Map your domain status to it (for example `getMcpAgentUiStatus`) and override the text with `label`. `variant="dot"` fits dense rows.

### Examples

#### All statuses

```tsx
import { AGENT_UI_STATUSES, StatusBadge } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      {AGENT_UI_STATUSES.map((status) => <StatusBadge key={status} status={status} />)}
      {AGENT_UI_STATUSES.map((status) => <StatusBadge key={status} status={status} variant="dot" />)}
    </>
  );
}
```

#### In rows

```tsx
<StatusBadge status="error" label="Failed to start" variant="dot" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| status (required) | `AgentUiStatus` |  | Status from the shared vocabulary |
| label | `string` |  | Overrides the default English label of the status |
| variant | `'badge' \| 'dot'` | `'badge'` | `badge` renders a Mantine `Badge`, `dot` renders a colored dot with text, `badge` by default |
| size | `MantineSize` | `'sm'` | Badge and text size, `sm` by default |
| withIcon | `boolean` | `true` | Shows the status icon, or a loader for `pending` and `running`, `true` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- The status is always written out as text, not only shown by color
- Icons and loaders are `aria-hidden`; the text carries the meaning

### Motion

- `pending` and `running` show a spinning Mantine `Loader`; turn it off with `withIcon={false}`

### Responsive behavior

- The `dot` variant cuts long labels with an ellipsis
- Colors follow the Mantine theme of the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Map your own states to the shared `status` values instead of passing colors
- Use `label` to translate or rename a status; the color and icon stay
- Use `variant="dot"` in dense rows and the default `badge` in headers
