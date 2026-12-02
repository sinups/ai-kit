# TaskList

TaskList groups background tasks into running, queued and finished with live elapsed time, progress, search, kind filter and stop, retry and remove actions.

- Page: https://sinups.github.io/ai-kit/docs/task-list
- Group: Sessions & tasks
- Import: `import { TaskList } from "@sinups/ai-kit";`

### When to use

- A list of background tasks grouped into Running, Queued and Finished, with live elapsed time
- The list half of your own task screen when you lay out the detail yourself

### When not to use

- List and detail together – use `BackgroundTasksPanel`
- A tree of an agent and its sub-agents – use `AgentTree`
- A one-line summary for a header – use `TaskStatusPill`

### Usage

```tsx
import { TaskList } from "@sinups/ai-kit";

export function Example() {
  return (
    <TaskList
      tasks={tasks}
      selectedId={selectedId}
      onSelect={(task) => setSelectedId(task.id)}
      onStop={stop}
      onRetryTask={retry}
      onRemove={remove}
    />
  );
}
```

### Notes

List background tasks grouped into Running, Queued and Finished, with kind icon, status, live elapsed time, last activity, progress and subtask count. Search and a kind filter (shown when tasks have more than one kind) narrow the list. Stop, Retry and Remove appear only when their callbacks are set and the task status allows them. Handles loading, error and empty states.

### Examples

#### Tasks

```tsx
<TaskList tasks={tasks} selectedId={selectedId} onSelect={select} onStop={stop} onRetryTask={retry} onRemove={remove} />
```

#### Loading, error and empty

```tsx
<>
  <TaskList tasks={[]} loading />
  <TaskList tasks={[]} error="Could not reach the task runner" onRetry={reload} />
  <TaskList tasks={[]} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks (required) | `BackgroundTask[]` |  | Top-level tasks, subtasks are counted on the row and shown in `TaskDetail` |
| selectedId | `string \| null` |  | Id of the selected task |
| onSelect | `(task: BackgroundTask) => void` |  | Called when a task is clicked or chosen with Enter |
| onStop | `TaskAction` |  | Stops a queued or running task, the action is shown only when set |
| onRetryTask | `TaskAction` |  | Retries a failed or cancelled task, the action is shown only when set |
| onRemove | `TaskAction` |  | Removes a finished task from the list, the action is shown only when set |
| loading | `boolean` |  | Shows skeleton rows |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| withSearch | `boolean` | `true` | Shows the search input, `true` by default |
| searchAutofocus | `boolean` | `false` | Marks the search input with `data-autofocus` so an enclosing Drawer or Modal focuses it on open |
| compact | `boolean` | `false` | One ghost toolbar row: search behind an icon and the kind filter without a border |
| withKindFilter | `boolean` | `true` | Shows the kind filter when tasks have more than one kind, `true` by default |
| maxVisible | `number` |  | Shows at most this many tasks, running first, with a summary of the rest and a Show all button; ignored while searching |
| recentWindowMs | `number` | `RECENT_COMPLETION_MS` | Tasks completed within this many ms are highlighted, `30000` by default; `0` turns it off |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves between tasks
- Home / End: Jumps to the first or last task
- Enter / Space: Selects the focused task
- Enter / Space: On a row's actions button: opens Stop, Retry and Remove

### Accessibility

- Tasks are a `listbox` with `aria-selected`; Running, Queued and Finished are labelled groups
- Finished tasks show a status badge with text, the subtask counter has an `aria-label`, and progress bars are labelled
- Blocked tasks say "Blocked by" and name the blockers in the description
- A failed action shows a dismissible `Alert` above the list

### Motion

- Elapsed time of running tasks ticks every second
- A task that finished in the last 30 seconds gets an accent edge that fades out over 1.2 s; this fade is not turned off by `prefers-reduced-motion`

### Responsive behavior

- Titles and descriptions are cut to one line; elapsed time and progress stay at the end of the row
- `compact` puts search behind an icon and the kind filter in one ghost row, for narrow panes
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass top-level tasks only; `children` are counted on the row and shown in `TaskDetail`
- `startedAt` and `endedAt` drive the elapsed time – set `endedAt` when a task finishes
- Row actions appear only when allowed and handled: Stop for queued and running tasks, Retry for failed and cancelled, Remove for finished
- `maxVisible` keeps running tasks first and adds a "Show all" button for the rest; it is ignored while searching
