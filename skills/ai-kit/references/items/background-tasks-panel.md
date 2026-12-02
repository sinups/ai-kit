# BackgroundTasksPanel

BackgroundTasksPanel monitors agent background tasks with a grouped task list and a detail pane with output logs and subtasks, also available as a drawer.

- Page: https://sinups.github.io/ai-kit/docs/background-tasks-panel
- Group: Sessions & tasks
- Import: `import { BackgroundTasksPanel } from "@sinups/ai-kit";`

### When to use

- One screen for everything running in the background: shell jobs, sub-agents, remote and workflow tasks
- A drawer or side panel where people check progress, read output, stop or retry tasks and steer a running agent

### When not to use

- A small indicator in a header or status bar – use `TaskStatusPill`
- Only the tree of an agent and its sub-agents – use `AgentTree`
- Tool calls of the current turn – use `ToolGroup` or `SubagentTool` in the transcript

### Usage

```tsx
import { BackgroundTasksPanel, type BackgroundTask } from "@sinups/ai-kit";

export function Tasks({ tasks }: { tasks: BackgroundTask[] }) {
  return (
    <div style={{ height: 600 }}>
      <BackgroundTasksPanel
        tasks={tasks}
        onStop={(task) => runner.stop(task.id)}
        onRetryTask={(task) => runner.retry(task.id)}
        onRemove={(task) => runner.remove(task.id)}
      />
    </div>
  );
}
```

### Notes

Monitor background work of an agent session: shell commands, subagents, remote jobs and workflows. `TaskList` and `TaskDetail` sit side by side in `MasterDetail` from 720px of width; narrower, the detail replaces the list with a back action. The selected task can be a subtask, controlled with `selectedId` or uncontrolled with `defaultSelectedId`. `BackgroundTasksDrawer` opens the same panel in a drawer that slides from the bottom on small screens, usually from a `TaskStatusPill`.

### Examples

#### Wide

```tsx
<BackgroundTasksPanel tasks={tasks} onStop={stop} onRetryTask={retry} onRemove={remove} defaultSelectedId="review-agent" />
```

#### Narrow

```tsx
<div style={{ width: 360, height: 600 }}>
  <BackgroundTasksPanel tasks={tasks} onStop={stop} onRetryTask={retry} onRemove={remove} />
</div>
```

#### Drawer from a status pill

```tsx
<>
  <TaskStatusPill tasks={flattenTaskTree(tasks)} onOpen={open} />
  <BackgroundTasksDrawer opened={opened} onClose={close} tasks={tasks} onStop={stop} onRetryTask={retry} onRemove={remove} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks (required) | `BackgroundTask[]` |  | Top-level tasks with nested `children` |
| selectedId | `string \| null` |  | Id of the task shown in the detail, controlled; may point at a subtask |
| defaultSelectedId | `string \| null` | `null` | Initial selected task id when uncontrolled |
| onSelectedIdChange | `(id: string \| null) => void` |  | Called when the selected task changes |
| onStop | `TaskAction` |  | Stops a queued or running task |
| onRetryTask | `TaskAction` |  | Retries a failed or cancelled task |
| onRemove | `TaskAction` |  | Removes a finished task |
| loading | `boolean` |  | Shows skeleton rows in the list |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| onSteer | `(taskId: string, text: string) => void \| Promise<void>` |  | Sends an instruction to a running agent task from its detail |
| maxVisible | `number` |  | Shows at most this many tasks in the list with a summary of the rest |
| searchAutofocus | `boolean` |  | Marks the task search input with `data-autofocus` so an enclosing Drawer or Modal focuses it on open |
| header | `React.ReactNode` |  | Content at the start of the first row, on the same inner edge as the list, for example a panel title |
| compact | `boolean` |  | Ghost list toolbar with the search behind an icon; follows the width when omitted |
| listWidth | `number` | `340` | List pane width in px when wide, `340` by default |
| breakpoint | `number` |  | Component width in px from which list and detail sit side by side, `720` by default |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves between tasks in the list
- Enter / Space: Opens the focused task in the detail pane
- Enter: In the steer field: sends the instruction; Shift+Enter adds a line

### Accessibility

- The list is a `listbox` labelled by `labels.title`, grouped into Running, Queued and Finished
- Task status is a text badge with an icon, and progress bars carry an `aria-label`
- In the narrow layout a Back button returns from a task, or from a subtask to its parent

### Motion

- Elapsed times tick every second while a task runs, and a task that just finished is marked for 30 seconds
- Running tasks show an animated progress bar and a live output log in the detail

### Responsive behavior

- List and detail sit side by side from 720 px of the panel's width (`breakpoint`) and stack below that
- Below the breakpoint the list switches to a compact toolbar with search behind an icon; force it with `compact`
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `tasks` is the top level only; subtasks go in each task's `children` and open from the Subtasks tab
- Give the panel a height – both panes scroll inside it
- `selectedId` may point at a subtask; control it with `selectedId` and `onSelectedIdChange` to open a task from elsewhere
- `onSteer` shows the instruction field only for running tasks of kind `agent`
