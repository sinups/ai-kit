# TaskDetail

TaskDetail shows one background task with stats, progress, error, a live output log with copy and follow, and its subtasks.

- Page: https://sinups.github.io/ai-kit/docs/task-detail
- Group: Sessions & tasks
- Import: `import { TaskDetail } from "@sinups/ai-kit";`

### When to use

- Everything about one background task: status, stats, error, output log, subtasks and messages between agents
- The detail half of your own task screen next to `TaskList`

### When not to use

- List and detail together – use `BackgroundTasksPanel`
- Terminal output alone – use `ShellOutput`

### Usage

```tsx
import { TaskDetail } from "@sinups/ai-kit";

export function Example() {
  return (
    <TaskDetail
      task={task}
      onStop={stop}
      onRetryTask={retry}
      onSelectSubtask={(subtask) => setSelectedId(subtask.id)}
    />
  );
}
```

### Notes

Show one background task: header with kind, status, elapsed time, tokens and tool uses, progress, the failure message, and tabs for the output log and subtasks. The log follows new output while scrolled to the bottom, offers a jump to the latest line otherwise, and can be copied. Stop is shown for queued and running tasks, Retry for failed and cancelled ones.

### Examples

#### Running agent

```tsx
<TaskDetail task={reviewAgent} onStop={stop} onSelectSubtask={select} outputHeight={220} />
```

#### Failed task

```tsx
<TaskDetail task={migration} onRetryTask={retry} outputHeight={220} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| task (required) | `BackgroundTask` |  | Task to show |
| onStop | `(task: BackgroundTask) => void \| Promise<void>` |  | Stops the task, the button is shown for queued and running tasks when set |
| onRetryTask | `(task: BackgroundTask) => void \| Promise<void>` |  | Retries the task, the button is shown for failed and cancelled tasks when set |
| onSelectSubtask | `(task: BackgroundTask) => void` |  | Called when a subtask is chosen in the Subtasks tab |
| defaultTab | `'output' \| 'subtasks' \| 'messages'` | `'output'` | Tab opened first, `output` by default |
| outputHeight | `number \| string` | `320` | Maximum height of the expanded output log, `320` by default |
| outputLines | `number` | `20` | Output lines shown from the end before "Show all", `20` by default |
| allTasks | `BackgroundTask[]` |  | Every task of the tree, used to name the tasks in `blockedBy` |
| onSteer | `(taskId: string, text: string) => void \| Promise<void>` |  | Sends an instruction to a running agent task, renders the instruction field when set |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right: On the tab list: moves between Output, Subtasks and Messages
- Enter: In the steer field: sends the instruction; Shift+Enter adds a line
- Enter / Space: On Stop or Retry: runs the action

### Accessibility

- Status is a badge with text and an icon, not color alone
- The progress bar carries an `aria-label` from `progress.label` or the task title
- The steer field is labelled by its placeholder text; a failed action shows a dismissible `Alert`

### Motion

- While the task runs, the elapsed time ticks every second and the progress bar is animated
- Inside `AiKitProvider` Mantine transitions switch instantly with `prefers-reduced-motion`

### Responsive behavior

- Fills its pane; the title wraps, and stats wrap onto more lines when narrow
- The output log shows the last `outputLines` lines before "Show all"; expanded, it is held at `outputHeight` and follows new lines until scrolled up
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Subtasks come from `task.children` and messages from `task.messages`; their tabs appear only when non-empty
- Pass `allTasks` so `blockedBy` ids are shown as task titles
- `onSteer` is called with the task id and the text; the field shows only for running tasks of kind `agent`
- Use `key={task.id}` when switching tasks so the tab and the steer draft reset
