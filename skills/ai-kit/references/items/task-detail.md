# TaskDetail

TaskDetail shows one background task with stats, progress, error, a live output log with copy and follow, and its subtasks.

- Page: https://sinups.github.io/ai-kit/docs/task-detail
- Group: Sessions & tasks
- Import: `import { TaskDetail } from "@sinups/ai-kit";`

### When to use

- Everything about one background task: status, stats, current activity, error, output log, subtasks and messages between agents
- The detail half of your own task screen next to `TaskList`

### When not to use

- List and detail together – use `BackgroundTasksPanel`
- Terminal output alone – use `ShellOutput`
- A tree of agents without the detail of one – use `AgentTree`
- A one-line summary of all tasks in a header or composer – use `TaskStatusPill`
- Pause, approval and a step list with durations for one agent – the kit has no such controls in `TaskDetail`; for a card of one agent at work put `TaskDetail` in a 380px `Paper variant="card"` and keep Stop and Retry

### Usage

```tsx
import { Paper } from "@mantine/core";
import { TaskDetail, type BackgroundTask } from "@sinups/ai-kit";

const task: BackgroundTask = {
  id: "review-agent",
  kind: "agent",
  title: "Review pull request #482",
  status: "running",
  startedAt: Date.now() - 252_000,
  tokens: 48_230,
  toolUses: 37,
  lastActivity: "Reading src/billing/invoice.ts",
  progress: { value: 5, max: 8, label: "5 of 8 files" },
  output: "▶ Fetching pull request #482",
  children: [],
};

export function AgentCard({
  stop,
  retry,
  openTask,
}: {
  stop: (id: string) => Promise<void>;
  retry: (id: string) => Promise<void>;
  openTask: (id: string) => void;
}) {
  return (
    <Paper variant="card" p="md" w={380} maw="100%">
      <TaskDetail
        task={task}
        onStop={(task) => stop(task.id)}
        onRetryTask={(task) => retry(task.id)}
        onSelectSubtask={(subtask) => openTask(subtask.id)}
        outputLines={6}
        outputHeight={160}
      />
    </Paper>
  );
}
```

### Notes

Show one background task. The header names the task with its kind tile, status, elapsed time, tokens and tool uses, with Stop for queued and running tasks and Retry for failed and cancelled ones. Under it come the description, the current activity (`lastActivity` while running, the unfinished `blockedBy` tasks while queued), the progress bar and the failure. Tabs hold the output log, the subtasks from `children` and the messages between agents; a tab without content is not shown. A task is `{ id, kind, title, status }` with `kind` one of `shell`, `agent`, `remote`, `workflow` and `status` one of `queued`, `running`, `completed`, `failed`, `cancelled`; optional fields are `description`, `startedAt`, `endedAt`, `progress` (`{ value, max, label }`), `tokens`, `toolUses`, `lastActivity`, `output`, `error`, `exitCode`, `blockedBy`, `owner`, `messages` and `children`. In the Modern look the current activity sits in a tinted line with the elapsed time on its right, above the progress bar. It adapts to its own width: in a 360–400px `Paper variant="card"` it is the card of one agent at work (pass a small `outputLines` and `outputHeight`), in a pane it fills the pane.

### Examples

#### Running agent with subtasks

```tsx
<TaskDetail task={reviewAgent} onStop={stop} onSelectSubtask={select} outputHeight={220} />
```

#### Failed task

```tsx
<TaskDetail task={migration} onRetryTask={retry} outputHeight={220} />
```

#### Queued behind another task

```tsx
<TaskDetail task={{ ...deploy, blockedBy: ["review-agent"] }} allTasks={tasks} onStop={stop} />
```

#### Completed command

```tsx
<TaskDetail task={{ ...lint, exitCode: 0 }} onRetryTask={retry} />
```

#### Instructions and messages between agents

```tsx
<TaskDetail
  task={reviewAgent}
  onStop={stop}
  onSteer={(taskId, text) => runner.steer(taskId, text)}
/>
```

#### Long log

```tsx
<TaskDetail task={devServer} onStop={stop} outputLines={8} outputHeight={220} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <TaskDetail task={reviewAgent} onStop={stop} />
</div>
```

#### No output yet

```tsx
<TaskDetail task={{ id: "smoke", kind: "workflow", title: "Smoke tests", status: "queued" }} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| task (required) | `BackgroundTask` |  | Task to show |
| onStop | `(task: BackgroundTask) => void \| Promise<void>` |  | Stops the task, the button is shown for queued and running tasks when set |
| onRetryTask | `(task: BackgroundTask) => void \| Promise<void>` |  | Retries the task, the button is shown for failed and cancelled tasks when set |
| onSelectSubtask | `(task: BackgroundTask) => void` |  | Called when a subtask is chosen in the Subtasks tab |
| defaultTab | `TaskDetailTab` | `'output'` | Tab opened first and again when another task is shown, `output` by default |
| tab | `TaskDetailTab` |  | Open tab, makes the tabs controlled; a tab without content falls back to `output` |
| onTabChange | `(tab: TaskDetailTab) => void` |  | Called when a tab is chosen |
| outputHeight | `number \| string` | `320` | Maximum height of the expanded output log, `320` by default |
| outputLines | `number` | `20` | Output lines shown from the end before "Show all", `20` by default |
| allTasks | `BackgroundTask[]` |  | Every task of the tree, used to name the tasks in `blockedBy` |
| onSteer | `(taskId: string, text: string) => void \| Promise<void>` |  | Sends an instruction to a running agent task, renders the instruction field when set |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| outputLabels | `Partial<ShellOutputLabels>` |  | Labels of the output log that take a number: `moreLines`, `showAll`, `exitCode`, `timeout`, and `showLess`; the rest come from `labels` |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Stop or Retry, the steer field and Send, the tab list and the log controls
- Left / Right: On the tab list: moves between Output, Subtasks and Messages
- Home / End: On the tab list: moves to the first or the last tab
- Enter: In the steer field: sends the instruction; Shift+Enter adds a line
- Enter / Space: On Stop or Retry: runs the action; focus then moves to the action that replaces it, or to the detail itself

### Accessibility

- The root is a region named by the task title, which is a level 3 heading
- Status is a badge with a word next to its sign, never color alone; a status change is announced once through a polite live region
- The progress bar is named by the task title; its visible label is read as text, not repeated as the name
- After Stop or Retry the button that took its place gets focus, so keyboard focus never falls back to the page
- The steer field is labelled by its placeholder text; a failed action shows a dismissible `Alert`

### Motion

- The summary fades in by 4px over 220 ms when the detail opens or shows another task
- A new current activity and a new action (Stop becoming Retry) fade in by 2px over 220 ms on the kit curve
- While the task runs, only the status sign moves and the elapsed time ticks every second; the progress bar is still and the log does not repeat the running state
- With `prefers-reduced-motion` the fades are off; the sign of the status badge follows `StatusBadge`

### Responsive behavior

- Fills its pane and adapts to its own width, not the window
- Under 416px of width Stop and Retry move to their own line under the title; the stats wrap without a dot at the start of a line
- The output log shows the last `outputLines` lines before "Show all"; expanded, it is held at `outputHeight` and follows new lines until scrolled up
- On touch screens Stop, Retry, the tabs and "Show all" are 40px tall and the copy button has a 40px hit area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Subtasks come from `task.children` and messages from `task.messages`; their tabs appear only when non-empty
- Pass `allTasks` so `blockedBy` ids are shown as task titles in the current activity line
- `onSteer` is called with the task id and the text; the field shows only for running tasks of kind `agent`
- Showing another task resets the tab to `defaultTab` and clears the steer draft; a `key` is not needed
- Use `tab` and `onTabChange` to keep the open tab in your own state, for example in the URL
- `labels` translates the words of the log; the log labels that take a number (`moreLines`, `showAll`, `exitCode`, `timeout`) and `showLess` go in `outputLabels`, typed as `ShellOutputLabels`
- For a compact card wrap it in `Paper variant="card" w={380}` and pass `outputLines` around 6 and `outputHeight` around 160; the actions move under the title by themselves under 416px
- Update `task` from real runner events (status, `lastActivity`, `output`, `tokens`); do not simulate progress with timers
