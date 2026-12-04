# TaskElapsed

Small pieces of task metadata for your own task rows.

- Page: https://sinups.github.io/ai-kit/docs/task-elapsed
- Group: Sessions & tasks
- Import: `import { TaskElapsed } from "@sinups/ai-kit";`

### When to use

- Showing how long a task has run, or ran, inside your own task row or header
- A live timer that ticks only while the task is running

### When not to use

- Elapsed time of a whole agent turn – use `TurnSummary`
- A full task row with status and actions – use `TaskList`

### Usage

```tsx
import { Group, Text } from "@mantine/core";
import { TaskElapsed, TaskKindIcon, type BackgroundTask } from "@sinups/ai-kit";

export function TaskRow({ task }: { task: BackgroundTask }) {
  return (
    <Group gap="sm" wrap="nowrap">
      <TaskKindIcon kind={task.kind} size="sm" />
      <Text size="sm" flex={1}>{task.title}</Text>
      <Text size="xs" c="dimmed" style={{ fontVariantNumeric: "tabular-nums" }}>
        <TaskElapsed task={task} />
      </Text>
    </Group>
  );
}
```

### Notes

Small pieces of task metadata for your own task rows. TaskElapsed prints the time between `startedAt` and `endedAt`, for example `1m 26s`. States: a `running` task without `endedAt` ticks every second and carries `data-live`; a task with `endedAt` shows the final time; a task under one second shows `0s`; a task without `startedAt` (queued) renders nothing. It is a bare `span`: wrap it in `Text` for size and color, and give the wrapper `font-variant-numeric: tabular-nums` so the digits do not shift while it ticks. Always set `endedAt` when a task finishes. TaskKindIcon shows the icon of a task kind (`shell`, `agent`, `remote`, `workflow`) in a small ThemeIcon, `size` is a Mantine size, `md` by default. TaskList, TaskDetail and AgentTree use both; the helpers are `getTaskElapsedMs`, `toTimestamp` and `useNow`.

### Examples

#### Running, finished and queued

```tsx
<Group gap="sm" wrap="nowrap">
  <TaskKindIcon kind="shell" size="sm" />
  <Text size="sm" flex={1}>yarn test --watch</Text>
  <Text size="xs" c="dimmed" style={{ fontVariantNumeric: "tabular-nums" }}>
    <TaskElapsed task={{ status: "running", startedAt }} />
  </Text>
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| task (required) | `Pick<BackgroundTask, 'status' \| 'startedAt' \| 'endedAt'>` |  | Task whose `startedAt`/`endedAt` give the elapsed time |

### Accessibility

- Plain text in a `span`, so it reads as part of the surrounding label
- A running timer carries `data-live`; it is not a live region, so screen readers don't announce every second

### Motion

- No animation; the text updates once a second while the task runs

### Responsive behavior

- Inline text that takes the font of its parent; give the parent `font-variant-numeric: tabular-nums` so the digits do not shift while it ticks

### Notes for AI

- Pass an object with `status`, `startedAt` and optional `endedAt`; timestamps are numbers or `Date`s
- It ticks only while `status` is `running` and `endedAt` is unset – always set `endedAt` when the task finishes, a finished task without it is measured to the current time on every render
- Renders nothing when `startedAt` is missing
- Use the interface font with tabular digits, not a monospace font
