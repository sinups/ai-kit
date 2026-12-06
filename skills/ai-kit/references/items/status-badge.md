# StatusBadge

StatusBadge shows one status vocabulary for servers, agents, tasks and tools: idle, pending, running, success, warning, error, disabled and needs-auth.

- Page: https://sinups.github.io/ai-kit/docs/status-badge
- Group: Primitives
- Import: `import { StatusBadge } from "@sinups/ai-kit";`

### When to use

- The state of a server, agent, task or tool from one shared set: idle, pending, running, success, warning, error, disabled, needs-auth
- Status in lists and headers where all entities should read the same way
- One colored badge at the end of a row, next to a name and a second line

### When not to use

- A count of items, such as unread or `99+` – use Mantine `Badge` with `circle`
- A label of a kind or a plan, such as Beta or Pro – use Mantine `Badge`
- A chip that can be clicked or removed – use Mantine `Chip` or `Pill`; the status badge is not interactive
- A step or a tool call inside a transcript row, where a background would be too heavy – use `StatusMark`
- Background task state with elapsed time – use `TaskStatusPill`
- The agent's live activity in the chat – use `AgentStatus`

### Usage

```tsx
import { Badge, Box, Group, Text } from "@mantine/core";
import { IconClock } from "@tabler/icons-react";
import { StatusBadge } from "@sinups/ai-kit";

export function RunRow() {
  return (
    <Group justify="space-between" wrap="nowrap" gap="sm">
      <Box miw={0} flex={1}>
        <Text size="sm" fw={500} truncate>Sync invoices to billing</Text>
        <Text size="xs" c="dimmed" truncate>Started 2 min ago</Text>
      </Box>
      <Box maw="45%" flex="none">
        <StatusBadge status="running" size="xs" />
      </Box>
    </Group>
  );
}

export function Examples() {
  return (
    <>
      <StatusBadge status="success" label="Done" />
      <StatusBadge status="needs-auth" label="Needs you" />
      <StatusBadge status="pending" label="Scheduled" icon={<IconClock />} />
      <StatusBadge status="running" variant="dot" label="Connecting" />
      <Badge size="xs" circle>6</Badge>
    </>
  );
}
```

### Notes

Show the state of a server, agent, task or tool with one shared vocabulary: `idle`, `pending`, `running`, `success`, `warning`, `error`, `disabled` and `needs-auth`. Each status has a color, a sign and a default label. Map your domain status to it (for example `getMcpAgentUiStatus`) and override the text with `label`. The default look draws an icon for every status and a loader for `pending` and `running`. The Modern look draws the StatusMark sign in the badge, like the pills of AgentTree: a ring for `running`, a check for `success`, a clock for `warning` and `needs-auth`, an exclamation in a circle for `error`, a dashed circle for `idle` and `pending` and a circle with a minus for `disabled`. `variant="dot"` is a dot and muted text without a background, for dense rows. `icon` draws your own sign in both looks in place of the loader, the dot and the halo – a clock for `Scheduled` (with `pending`) or a pause for `Paused` (with `disabled`); the badge sizes the svg. In a list row use `size="xs"`: 18px high with 11px text in the Modern look, the size of a row badge; `sm`, the default, is 20px with 12px text for headers. The badge is not interactive: it takes `className`, `style`, `ref` and any attribute of a `div`, and, when the label is cut with an ellipsis, puts it into `title` on hover so it can still be read; a `title` you pass always wins. A count (`99+`) or a kind (`Beta`) next to it is a Mantine `Badge`, not a status.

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
<Group justify="space-between" wrap="nowrap" gap="sm">
  <Box miw={0} flex={1}>
    <Text size="sm" fw={500} truncate>Sync invoices to billing</Text>
    <Text size="xs" c="dimmed" truncate>Started 2 min ago</Text>
  </Box>
  <Box maw="45%" flex="none">
    <StatusBadge status="running" label="Running" size="xs" />
  </Box>
</Group>
<StatusBadge status="pending" label="Scheduled" icon={<IconClock />} size="xs" />
<StatusBadge status="disabled" label="Paused" icon={<IconPlayerPause />} size="xs" />
```

#### Dense rows with the dot variant

```tsx
<StatusBadge status="error" label="Failed" variant="dot" />
```

#### Sizes, counts and long labels

```tsx
<StatusBadge status="running" size="xs" label="xs" />
<StatusBadge status="success" label="Connected" withIcon={false} />
<StatusBadge status="success" label="3 connected" />
<Box w={150}>
  <StatusBadge status="error" label="Failed to start the language server" />
</Box>
```

#### A status that changes

```tsx
<Group role="status" aria-live="polite">
  <StatusBadge status={status} label={label} />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| status (required) | `AgentUiStatus` |  | Status from the shared vocabulary |
| label | `string` |  | Overrides the default English label of the status |
| variant | `'badge' \| 'dot'` | `'badge'` | `badge` renders a Mantine `Badge`, `dot` renders a colored dot with text, `badge` by default |
| size | `MantineSize` | `'sm'` | Badge and text size, `sm` by default |
| withIcon | `boolean` | `true` | Shows the sign of the status: an icon, a dot or a loader for `pending` and `running`, `true` by default |
| signShape | `'dot' \| 'icon'` | `'dot'` | Sign of the `dot` variant: `dot` a colored dot, `icon` the status icon in the same color; `pending` and `running` keep their loader, `dot` by default |
| staticSign | `boolean` | `false` | Draws a still dot instead of the loader for `pending` and `running`, `false` by default |
| icon | `React.ReactNode` |  | Icon drawn in place of the sign in both looks, for example a clock for a scheduled run or a pause for a paused one; it replaces the loader, the dot and the halo and is sized to the badge |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| ref | `React.Ref<HTMLDivElement>` |  | Ref of the root element |

### Accessibility

- The status is always written out as text, not only shown by color
- Icons, dots and loaders are `aria-hidden`; the text carries the meaning
- The badge is not interactive and never takes focus
- A change of status is not announced by the badge itself: wrap the place where it changes in `role="status"` or announce it with `VisuallyHiddenStatus`
- A label cut with an ellipsis is repeated in `title` when the pointer enters the badge, so it can be read on hover; a label that fits gets no `title`; pass `title` to set it yourself
- In forced colors the dot is drawn in the text color of the system

### Motion

- Default look: `pending` and `running` show a spinning Mantine `Loader`
- Modern look: in the `dot` variant `running` shows a dot with a halo that grows from 1 to 2.6 and fades from 50% to nothing, once in 1.8s on `--ae-ease`, without end, and `pending` is a still dot; the `badge` variant turns the StatusMark ring for `running` and stops it with reduced motion
- With `prefers-reduced-motion` the halo is removed and the loader stops; the dot and the word stay
- A change of status switches at once, without a transition
- Keep one live badge per row and do not put a spinner next to it
- An `icon` never moves: it replaces the loader and the halo
- `withIcon={false}` removes the sign and with it the movement

### Responsive behavior

- Both variants cut a long label with an ellipsis when the parent limits their width; give the badge a wrapper with `max-width` and the name next to it `min-width: 0`
- The height of the badge comes from the theme: 20px in the default look at any `size`; in Modern `sm` is 20px with 12px text and `xs` is 18px with 11px text and a 4px radius. `size` also changes the icon of the badge and the text and dot of the `dot` variant
- Digits are tabular, so a label with a count does not change width when the count does
- Colors follow the tokens of the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Map your own states to the shared `status` values instead of passing colors
- A state outside the vocabulary keeps the nearest status for its color and gets its own sign through `icon`: `status="pending" label="Scheduled" icon={<IconClock />}`, `status="disabled" label="Paused" icon={<IconPlayerPause />}`; the icon is decorative, the label carries the meaning
- At the end of a list row pass `size="xs"`; keep `sm` for headers
- Use `label` to translate or rename a status; the color and the sign stay
- In the `dot` variant `signShape="icon"` draws the status icon (a triangle for `warning`) in place of the dot, in both looks; `pending` and `running` keep their loader
- `staticSign` draws a still dot instead of the loader for `pending` and `running`; use it when something else next to the badge already moves, such as a sweeping progress bar
- Use `variant="dot"` in dense rows and the default `badge` in headers and at the end of a list row
- Put one colored badge in a row; do not pair it with a spinner in the same row
- Drive `status` from real events of the server or the task, not from a timer
- Announce a change of status in the container (`role="status"`), the badge does not do it
- Colors in the Modern look come from the shared state tokens, the same ones `StatusMark`, `TaskStatusPill` and `AgentStatus` use: running is the accent: in the `dot` variant the dot is `--ae-accent` and follows a custom `accent`; the default `badge` variant draws its word, tint and dot in `--ae-accent-text`, which the look sets and a custom `accent` does not change. Success is `--ae-success`, error `--ae-danger`, warning and needs-auth `--ae-warning` for the word and `--ae-warning-mark` for the dot of the `dot` variant, the rest neutral. The Default look keeps the Mantine colors of the status: blue, green, yellow, orange, red and gray
