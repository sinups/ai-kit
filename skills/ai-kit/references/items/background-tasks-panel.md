# BackgroundTasksPanel

BackgroundTasksPanel monitors agent background tasks with a grouped task list and a detail pane with output logs and subtasks, also available as a drawer.

- Page: https://sinups.github.io/ai-kit/docs/background-tasks-panel
- Group: Sessions & tasks
- Import: `import { BackgroundTasksPanel } from "@sinups/ai-kit";`

### When to use

- One screen for everything running in the background: shell jobs, sub-agents, remote and workflow tasks
- A drawer or side panel where people check progress, read output, stop or retry tasks and steer a running agent

### When not to use

- A board of lanes without a detail pane, like an agent inbox – use `TaskList` with `layout="board"`
- A small indicator in a header or status bar – use `TaskStatusPill`
- Only the tree of an agent and its sub-agents – use `AgentTree`
- Tool calls of the current turn – use `ToolGroup` or `SubagentTool` in the transcript
- Work that waits for a person to allow or reject it – use `ToolApprovalCard` or `PlanApproval`; a task has no waiting status

### Usage

```tsx
import { BackgroundTasksPanel, type BackgroundTask } from "@sinups/ai-kit";

declare const runner: {
  stop: (taskId: string) => Promise<void>;
  retry: (taskId: string) => Promise<void>;
  remove: (taskId: string) => void;
};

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

Monitor background work of an agent session: shell commands, subagents, remote jobs and workflows. `TaskList` and `TaskDetail` sit side by side in `MasterDetail` from 720px of width; narrower, the detail replaces the list with a back action. The selected task can be a subtask, controlled with `selectedId` or uncontrolled with `defaultSelectedId`. `BackgroundTasksDrawer` opens the same panel in a drawer that slides from the bottom on small screens, usually from a `TaskStatusPill`; it takes every prop of the panel plus `opened`, `onClose`, `title`, `size` (720 by default) and `narrowQuery`. A task is `{ id, kind, title, status }` with `kind` one of `shell`, `agent`, `remote`, `workflow` and `status` one of `queued`, `running`, `completed`, `failed`, `cancelled`; optional fields are `description`, `startedAt`, `endedAt`, `progress`, `tokens`, `toolUses`, `lastActivity`, `output`, `error`, `exitCode`, `blockedBy`, `owner`, `messages` and `children`.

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

#### A failed task opened from outside

```tsx
<div style={{ width: 360, height: 560 }}>
  <BackgroundTasksPanel
    tasks={tasks}
    selectedId={selectedId}
    onSelectedIdChange={setSelectedId}
    onStop={stop}
    onRetryTask={retry}
  />
</div>
```

#### Header, a short list and instructions to a running agent

```tsx
<BackgroundTasksPanel
  tasks={tasks}
  defaultSelectedId="review-agent"
  maxVisible={4}
  header={<Text size="sm" fw={500}>Background tasks</Text>}
  onStop={stop}
  onRetryTask={retry}
  onRemove={remove}
  onSteer={(taskId, text) => runner.steer(taskId, text)}
/>
```

#### Loading, error and empty

```tsx
<>
  <BackgroundTasksPanel tasks={[]} loading />
  <BackgroundTasksPanel tasks={[]} error="Could not reach the task runner" onRetry={reload} />
  <BackgroundTasksPanel tasks={[]} />
</>
```

#### Drawer from a status pill

```tsx
<>
  <TaskStatusPill tasks={tasks} onOpen={open} />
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
| announceChanges | `boolean` |  | Tells screen readers how many tasks run, wait and failed whenever the counts change, `true` by default; turn it off when a `TaskStatusPill` next to the panel already does |
| searchAutofocus | `boolean` |  | Marks the task search input with `data-autofocus` so an enclosing Drawer or Modal focuses it on open |
| header | `React.ReactNode` |  | Content at the start of the first row, on the same inner edge as the list, for example a panel title |
| compact | `boolean` |  | Ghost list toolbar with the search behind an icon; follows the width when omitted |
| listWidth | `number` | `340` | List pane width in px when wide, `340` by default |
| breakpoint | `number` |  | Component width in px from which list and detail sit side by side, `720` by default |
| renderIcon | `(task: BackgroundTask) => React.ReactNode` |  | Icon of a task instead of the icon of its kind, in the list and in the header of its detail, see `TaskList`; return `undefined` to keep the kind icon, `null` to show none in the list (the detail then keeps the kind tile) |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| outputLabels | `Partial<ShellOutputLabels>` |  | Labels of the output log in the detail that take a number, see `TaskDetail` |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves between tasks in the list
- Home / End: Jumps to the first or last task
- Enter / Space: Opens the focused task in the detail pane
- Tab: From the current task: its actions button, then the detail; other rows keep their button out of the Tab order
- Escape: Narrow layout: returns from a subtask to its parent, then to the list; a field, an open menu and a drawer keep Escape for themselves
- Enter: In the steer field: sends the instruction; Shift+Enter adds a line

### Accessibility

- The list is a `listbox` labelled by `labels.title`, grouped into Running, Queued and Finished
- Task status is always text next to its mark, and progress bars carry an `aria-label`
- A polite live region says how many tasks run, wait and failed when the counts change; `BackgroundTasksDrawer` leaves that to its status pill
- Narrow layout: opening a task moves focus to the Back button, and going back returns it to the row that was opened
- Opening a subtask keeps focus in the detail instead of dropping it to the page

### Motion

- Elapsed times tick every second while a task runs, and a task that just finished is marked for 30 seconds
- One status ring spins in the list, at the first running task; it stands still under `prefers-reduced-motion`
- Rows answer the pointer at once: the Modern card changes its shadow in 150ms

### Responsive behavior

- List and detail sit side by side from 720 px of the panel's width (`breakpoint`) and stack below that
- Below the breakpoint the list switches to a compact toolbar with search behind an icon; force it with `compact`
- On touch screens the Back button and the rows are at least 40px high
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `tasks` is the top level only; subtasks go in each task's `children` and open from the Subtasks tab
- Give the panel a height – both panes scroll inside it
- `selectedId` may point at a subtask; control it with `selectedId` and `onSelectedIdChange` to open a task from elsewhere
- `onSteer` shows the instruction field only for running tasks of kind `agent`
- A task needs `id`, `kind` (`shell`, `agent`, `remote`, `workflow`), `title` and `status` (`queued`, `running`, `completed`, `failed`, `cancelled`); set `startedAt` and `endedAt` from real events, not timers
- Set `announceChanges={false}` when a `TaskStatusPill` with `onOpen` for the same tasks is on screen, so the counts are not read twice
- Translate with `labels` (`BackgroundTaskLabels`) and `outputLabels` (`ShellOutputLabels`, the log labels that take a number); `BackgroundTasksDrawer` passes both through
- `renderIcon` works as in `TaskList` and also draws the icon on the header of the opened task; when it returns `null` the list shows no icon but the header of the detail still shows the kind tile, because the header is laid out around a tile; `false` and `''` work like `undefined` there
