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
- Work that waits for a person to allow or reject it – use `ToolApprovalCard` or `PlanApproval`; a task has no waiting status, so the board has no Needs you lane

### Usage

```tsx
import { useState } from "react";
import { SegmentedControl, Stack } from "@mantine/core";
import { IconSparkle } from "@tabler/icons-react";
import { TaskList, type BackgroundTask } from "@sinups/ai-kit";

export function AgentInbox({
  tasks,
  stop,
  retry,
  remove,
}: {
  tasks: BackgroundTask[];
  stop: (task: BackgroundTask) => Promise<void>;
  retry: (task: BackgroundTask) => Promise<void>;
  remove: (task: BackgroundTask) => void;
}) {
  const [layout, setLayout] = useState<"board" | "list">("board");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <Stack gap="sm">
      <SegmentedControl
        size="xs"
        variant="tray"
        value={layout}
        onChange={(value) => setLayout(value as "board" | "list")}
        aria-label="Layout"
        data={[
          { value: "board", label: "Board" },
          { value: "list", label: "List" },
        ]}
      />
      <TaskList
        tasks={tasks}
        layout={layout}
        renderIcon={() => <IconSparkle size={16} fill="currentColor" />}
        selectedId={selectedId}
        onSelect={(task) => setSelectedId(task.id)}
        onStop={stop}
        onRetryTask={retry}
        onRemove={remove}
      />
    </Stack>
  );
}
```

### Notes

List background tasks grouped into Running, Queued and Finished, with kind icon, status, live elapsed time, last activity, progress and subtask count. Search and a kind filter (shown when tasks have more than one kind) narrow the list. Stop, Retry and Remove appear only when their callbacks are set and the task status allows them. Handles loading, error and empty states. In the Modern look every task is a card in the lane of its group and ends with a status line: a mark, the status word, the elapsed time, then progress, subtasks and tool calls. `layout="board"` puts the three groups side by side as lanes that wrap under each other below about 300px per lane in Default and 220px in Modern (`--ae-task-list-lane-min-width`); it stays one listbox, so Up and Down run from the end of one lane into the next. `layout="rows"` is a flat list of one-line rows for the dropdown of `TaskStatusPill`: a progress ring colored by status, the title and the current activity, the `progress` fraction (`2/4`, when `max` is a whole number) and a Stop or Retry icon; tasks in `attentionIds` show a `Needs you` chip and an Open button that calls `onSelect` instead. Rows have no groups, search or kind filter, keep `maxVisible` with Show all, and are a plain list of buttons rather than a listbox. A task is `{ id, kind, title, status }`; the row also reads `lastActivity` or `description`, `owner`, `blockedBy`, `startedAt`, `endedAt`, `progress`, `toolUses` and `children`. `renderIcon` replaces the kind icon of a task with your own (one sparkle for every agent, the logo of its tool); it takes the status color in front of the title in Modern and sits on the gray tile in Default; `null` shows no icon. In Modern a board lane header starts with a star mark and ends with a gray count; a look turns the star on or off with the token `task-list-lane-mark-display` (`inline-block` or `none`, the CSS variable `--ae-task-list-lane-mark-display`).

### Examples

#### Board with a list toggle

```tsx
<Group justify="space-between">
  <Breadcrumbs separator="/" miw={0} styles={{ root: { flexWrap: "nowrap" } }}>
    <Anchor href="/agents" c="dimmed" size="sm">Agents</Anchor>
    <Text size="sm" truncate="end">Agent inbox</Text>
  </Breadcrumbs>
  <SegmentedControl
    size="xs"
    variant="tray"
    aria-label="Layout"
    value={layout}
    onChange={(value) => setLayout(value as "board" | "list")}
    data={[
      { value: "board", label: "Board" },
      { value: "list", label: "List" },
    ]}
  />
</Group>
<TaskList
  tasks={tasks}
  layout={layout}
  withSearch={false}
  withKindFilter={false}
  renderIcon={() => <IconSparkle size={16} fill="currentColor" />}
  onStop={stop}
  onRetryTask={retry}
  onRemove={remove}
/>
```

#### Rows for a dropdown, with one that needs you

```tsx
import { TaskList, type BackgroundTask } from "@sinups/ai-kit";

const tasks: BackgroundTask[] = [
  { id: "ingest", kind: "workflow", title: "Ingest pipeline", status: "running", lastActivity: "Embedding chunks", progress: { value: 2, max: 4 } },
  { id: "refund", kind: "agent", title: "Refund review", status: "running", lastActivity: "Approve a $240 refund to Acme Corp" },
  { id: "report", kind: "agent", title: "Weekly report", status: "failed", description: "The charts service timed out", progress: { value: 2, max: 5 } },
  { id: "deps", kind: "shell", title: "Dependency upgrade", status: "queued", blockedBy: ["ingest"], progress: { value: 1, max: 4 } },
];

export function RunningNow({ waiting, openTask, stop, retry }: {
  waiting: string[];
  openTask: (task: BackgroundTask) => void;
  stop: (task: BackgroundTask) => Promise<void>;
  retry: (task: BackgroundTask) => Promise<void>;
}) {
  return (
    <TaskList
      tasks={tasks}
      layout="rows"
      attentionIds={waiting}
      onSelect={openTask}
      onStop={stop}
      onRetryTask={retry}
      announceChanges={false}
    />
  );
}
```

#### Tasks

```tsx
<TaskList tasks={tasks} selectedId={selectedId} onSelect={select} onStop={stop} onRetryTask={retry} onRemove={remove} />
```

#### Owners, a blocked task and one that just finished

```tsx
<TaskList
  tasks={[
    { id: "review", kind: "agent", title: "Review pull request #482", status: "running", startedAt, owner: { name: "reviewer", color: "grape" }, toolUses: 37, progress: { value: 5, max: 8, label: "5 of 8 files" } },
    { id: "deploy", kind: "workflow", title: "Deploy preview", status: "queued", blockedBy: ["review"] },
    { id: "format", kind: "shell", title: "yarn prettier --write", status: "completed", startedAt, endedAt: Date.now() },
  ]}
  selectedId={selectedId}
  onSelect={select}
/>
```

#### Wide: the kind filter becomes segments

```tsx
<TaskList tasks={tasks} selectedId={selectedId} onSelect={select} onStop={stop} onRetryTask={retry} onRemove={remove} />
```

#### A short list with the rest summed up

```tsx
<TaskList tasks={tasks} maxVisible={3} onSelect={select} />
```

#### Compact toolbar

```tsx
<TaskList tasks={tasks} compact onSelect={select} />
```

#### Long titles and paths

```tsx
<TaskList
  tasks={[
    {
      id: "review",
      kind: "agent",
      title: "Review pull request #482 for the billing service and every package that depends on it",
      status: "running",
      lastActivity: "Reading packages/billing/src/invoices/recurring/proration/calculate-prorated-amount-for-plan-change.ts",
    },
  ]}
/>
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
| layout | `'list' \| 'board' \| 'rows'` | `'list'` | `board` lays the Running, Queued and Finished groups side by side as lanes that wrap under each other when narrow; `rows` is one flat line per task in the given order (running, queued, finished with `maxVisible`), without groups, search or filter: a progress ring, the title and the current activity, the `progress` fraction such as `2/4` and a Stop or Retry icon, for the dropdown of `TaskStatusPill`; `list` by default |
| attentionIds | `string[]` |  | `rows` only: ids of tasks that wait for the person; their row shows a `Needs you` chip and an Open button that calls `onSelect` in place of the fraction and the action |
| maxVisible | `number` |  | Shows at most this many tasks, running first, with a summary of the rest and a Show all button; ignored while searching |
| recentWindowMs | `number` | `RECENT_COMPLETION_MS` | Tasks completed within this many ms are highlighted, `30000` by default; `0` turns it off |
| announceChanges | `boolean` | `true` | Tells screen readers how many tasks run, wait and failed whenever the counts change, `true` by default |
| renderIcon | `(task: BackgroundTask) => React.ReactNode` |  | Icon of a task instead of the icon of its kind, for example a sparkle for every agent; it takes the status color in front of the title in the Modern look and sits on the gray tile in Default; return `undefined` to keep the kind icon, `null` to show no icon at all |
| labels | `Partial<BackgroundTaskLabels & TaskListLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves between tasks; in the board layout, from the last task of a lane to the first of the next
- Home / End: Jumps to the first or last task
- Enter / Space: Selects the focused task
- Tab: From the current task: its actions button, where Enter or Space opens Stop, Retry and Remove; other rows keep their button out of the Tab order
- Escape: Closes the actions menu and returns focus to its button; in the search field clears the query
- Tab / Shift+Tab: `rows`: moves through each row and its Stop, Retry or Open button in reading order; Enter or Space presses the focused one

### Accessibility

- Tasks are a `listbox` with `aria-selected`; Running, Queued and Finished are labelled groups
- The star before a Modern board lane header is decoration: screen readers skip it and read only the lane name and count
- Status is text in both looks: a badge on finished tasks in Default, a status line on every task in Modern; subtask and tool call counters are named, and progress bars are labelled
- A polite live region says how many tasks run, wait and failed when the counts change; turn it off with `announceChanges={false}`
- Blocked tasks say "Blocked by" and name the blockers in the description
- A failed action shows a dismissible `Alert` above the list
- When an action moves or removes the focused task, focus stays in the list
- `rows`: a list labelled by `labels.title`; each row is a button with the title, the activity and the status word for screen readers, the current one has `aria-current`; Stop, Retry and Open are named with the task title ("Stop Ingest pipeline"); the ring is decorative

### Motion

- Elapsed time of running tasks ticks every second in tabular figures, so the row does not shift
- A task that finished in the last 30 seconds gets an accent edge; it leaves exactly when the window ends and fades out in 420ms
- Hover is immediate in Default; the Modern card changes its shadow in 150ms: a stronger edge and a soft drop shadow
- One status ring spins in the list, at the first running task; it stands still under `prefers-reduced-motion`, and so do the fades

### Responsive behavior

- `layout="board"`: lanes sit side by side while each gets 300px in Default (a row keeps its tile, time and menu on the title line) and 220px in Modern, and wrap under each other below that
- Default: title and description take one line each, cut by width; elapsed time and progress stay at the end of the row
- Modern: the description takes up to two lines, and the status line stays one line and shortens the status word and time when the row is narrow
- From 480px of its own width the kind filter is a segmented control, below that a select
- `compact` puts search behind an icon and the kind filter in one ghost row, for narrow panes
- On touch screens rows are at least 40px high
- `rows`: the title and the activity end with an ellipsis; the chip, the fraction and the action keep their size; on touch screens Stop, Retry and Open are 40px
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass top-level tasks only; `children` are counted on the row and shown in `TaskDetail`
- `startedAt` and `endedAt` drive the elapsed time – set `endedAt` when a task finishes
- Row actions appear only when allowed and handled: Stop for queued and running tasks, Retry for failed and cancelled, Remove for finished
- `maxVisible` keeps running tasks first and adds a "Show all" button for the rest; it is ignored while searching
- The row shows `lastActivity`, or `description` when there is none; `owner` adds a colored name, `blockedBy` replaces the text with the open blockers, `toolUses` and `progress` show in the status line of the Modern look
- Do not pass a look: the same props render rows in Default and cards in Modern
- For an inbox board pass `layout="board"` and give the list at least 700px; keep `layout` in your state if people switch between Board and List, and draw the switch as `SegmentedControl variant="tray"` (a raised segment in a gray track in Modern)
- `renderIcon` gets each task and returns a node: return `undefined` to keep the kind icon and `null` to show no icon at all (no tile in Default, no mark before the title in Modern); `BackgroundTasksPanel` takes the same prop and also puts the icon on the header of the detail. Pass an icon that draws in `currentColor` (for a tabler icon `fill="currentColor"` for a solid shape), so it takes the status color in Modern; do not pass a colored image there
- The Modern card reads `lastActivity`, or `description` when there is none, in two lines and cuts the rest; write a sentence there, not a log line, and put the counters in `toolUses` and `children`
- For the popover under `TaskStatusPill` pass `layout="rows"` and `announceChanges={false}` (the pill already announces); the ids in `attentionIds` are the tasks you count in the pill's `needsYou`, and their Open button calls `onSelect`, so set it
- `rows` show no menu: Remove is not offered there; translate the chip and the button with `labels.needsYou` and `labels.openTask` (`TaskListLabels`)
- `attentionIds` are ids from `tasks` that wait on the person – derive them from your pending approvals or questions (`approvals.map((approval) => approval.taskId)`), not from a task status: a task has no waiting status
- To open the rows under the pill: `Popover` with `opened`, `position="bottom-end"` and `width={340}`; `TaskStatusPill` with `opened` and `onOpen` inside `Popover.Target`; `TaskList layout="rows"` inside `Popover.Dropdown p={4} maw="calc(100vw - 2rem)"`. The full example is on the `TaskStatusPill` page
- The `2/4` fraction is read by its `progress.label` when set, otherwise by `labels.fractionName(value, max)` (`2 of 4 done`); a row without a whole `max` shows no fraction
