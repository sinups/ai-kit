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
      <Text size="xs" c="dimmed" ff="monospace">
        <TaskElapsed task={task} />
      </Text>
    </Group>
  );
}
```

### Notes

Small pieces of task metadata for your own task rows. TaskElapsed prints the time between `startedAt` and `endedAt` (for example `1m 23s`) and ticks every second while the task is `running` and has no end time; it renders nothing for a task that has not started. It renders a bare `span`, so wrap it in Text for size and color. TaskKindIcon shows the icon of a task kind (`shell`, `agent`, `remote`, `workflow`) in a light gray ThemeIcon; `size` is a Mantine size, `md` by default. TaskList, TaskDetail and AgentTree use both. The underlying helpers are `getTaskElapsedMs`, `toTimestamp` and the `useNow` hook.

### Examples

#### Kinds and elapsed time

```tsx
<Group gap="sm" wrap="nowrap">
  <TaskKindIcon kind="shell" size="sm" />
  <Text size="sm" flex={1}>yarn test --watch</Text>
  <Text size="xs" c="dimmed" ff="monospace">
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

- Inline text that takes the font of its parent; wrap it in an element with `font-variant-numeric: tabular-nums` to stop digits shifting

### Notes for AI

- Pass an object with `status`, `startedAt` and optional `endedAt`; timestamps are numbers or `Date`s
- It ticks only while `status` is `running` and `endedAt` is unset – set `endedAt` when the task finishes
- Renders nothing when `startedAt` is missing
