# TaskStatusPill

TaskStatusPill is a compact background task indicator for a status bar, such as 2 running · 1 failed, that opens the task panel.

- Page: https://sinups.github.io/ai-kit/docs/task-status-pill
- Group: Sessions & tasks
- Import: `import { TaskStatusPill } from "@sinups/ai-kit";`

### When to use

- A compact summary of background tasks in a header or status bar, such as "2 running · 1 failed"
- A button that opens the tasks drawer – pass `onOpen`

### When not to use

- The tasks themselves – use `TaskList` or `BackgroundTasksPanel`
- The state of the agent in the current turn – use `AgentStatus`

### Usage

```tsx
import { TaskStatusPill, flattenTaskTree } from "@sinups/ai-kit";

export function Example() {
  return <TaskStatusPill tasks={flattenTaskTree(tasks)} onOpen={openTasks} />;
}
```

### Notes

Summarize background tasks in a status bar or header, for example `2 running · 1 failed`. Pass `flattenTaskTree(tasks)` to count subtasks too, or a precomputed `summary`. The pill is blue while tasks run or wait and neutral otherwise; only the failed count is colored as an error. With `onOpen` the pill is a button, typically opening `BackgroundTasksDrawer`. It renders nothing without tasks unless `showWhenEmpty` is set.

### Examples

#### States

```tsx
<>
  <TaskStatusPill tasks={flattenTaskTree(tasks)} onOpen={openTasks} />
  <TaskStatusPill summary={{ total: 3, queued: 0, running: 0, completed: 3, failed: 0, cancelled: 0 }} />
  <TaskStatusPill tasks={[]} showWhenEmpty />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks | `BackgroundTask[]` |  | Tasks to summarize, nested `children` included |
| countSubtasks | `boolean` | `true` | Counts subtasks from `children` as well as top-level tasks, `true` by default |
| summary | `BackgroundTaskSummary` |  | Precomputed summary, takes precedence over `tasks` |
| onOpen | `() => void` |  | Called on click, renders the pill as a button when set |
| showWhenEmpty | `boolean` | `false` | Renders `pillEmpty` instead of nothing when there are no tasks, `false` by default |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: With `onOpen`: runs it

### Accessibility

- Without `onOpen` it is a badge with `role="status"`, so changes in the counts are announced
- With `onOpen` it is a real button whose name is the summary text
- Failures are written as words ("1 failed") in addition to the danger color, and the spinner is `aria-hidden`

### Motion

- Shows a small spinning loader while any task is running

### Responsive behavior

- Sized for one line; keep it in a toolbar slot that can grow with the text
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the same `tasks` as the panel; subtasks in `children` are counted unless `countSubtasks` is `false`
- With no tasks it renders nothing; set `showWhenEmpty` to show `labels.pillEmpty` instead
- If you already have counts from the server, pass `summary` and skip `tasks`
