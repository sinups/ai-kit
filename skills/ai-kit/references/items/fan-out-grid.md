# FanOutGrid

Use FanOutGrid when one agent hands a big job to many identical workers – enriching leads, translating pages, labelling tickets, running evals – and you want to watch it fill in.

- Page: https://sinups.github.io/ai-kit/docs/fan-out-grid
- Group: Sessions & tasks
- Import: `import { FanOutGrid } from "@sinups/ai-kit";`

### When to use

- An agent fans one job out to many identical workers – enriching leads, translating pages, labelling tickets, running evals – and you want to watch it fill in
- Batch runs with dozens to thousands of tasks, where retries and failures matter more than any single step
- A live overview next to the log of a run: how far it is, what it costs, how long is left

### When not to use

- A few different tool calls of one step – use `ToolGroup` or `ToolCallCard`
- A handful of agents and who started whom – use `AgentTree`; several lead agents each with sub-agents – use `AgentFleet`
- Where the time of one run goes, step by step – use `TraceWaterfall`
- Background tasks with their output and controls – use `BackgroundTasksPanel` or `TaskList`
- One task tried several ways to keep the best – use `ParallelAttempts`
- Only a running count in a status bar – use `TaskStatusPill`

### Usage

```tsx
"use client";

import { FanOutGrid, type FanOutTask } from "@sinups/ai-kit";

export function LeadEnrichment({ tasks, now }: { tasks: FanOutTask[]; now: number }) {
  return (
    <FanOutGrid
      tasks={tasks}
      now={now}
      workers={12}
      job="Enrich 240 leads"
      onRetryFailed={(ids) => retryTasks(ids)}
      onSelect={(task) => task && openTaskRun(task.id)}
    />
  );
}

const tasks: FanOutTask[] = [
  {
    id: "lead-1",
    title: "silverwind.co",
    status: "completed",
    worker: "Researcher 4",
    startedAt: 0,
    endedAt: 725,
    cost: 0.012,
    result: "Series A · 62 people · Head of Data found",
  },
  { id: "lead-2", title: "bluewind.com", status: "running", worker: "Researcher 2", startedAt: 300 },
  { id: "lead-3", title: "northpeak.io", status: "retrying", attempts: 2 },
  { id: "lead-4", title: "lumen.dev", status: "failed", error: "The site answered 403 three times" },
  { id: "lead-5", title: "oakline.ai", status: "queued" },
];
```

### Notes

Use FanOutGrid when one agent hands a big job to many identical workers – enriching leads, translating pages, labelling tickets, running evals – and you want to watch it fill in. Every task is one small cell, in the order of `tasks`, tinted by its `status`: `queued` gray, `running` blue with a shine that sweeps across, `retrying` amber, `completed` green, `failed` red, `cancelled` darker gray. The header names the job (`title`, `Fan-out` by default, then `job`) and sums it up on the right: completed out of all (`60 / 240`), the total cost through `formatCost`, and the time left (`~14s left`) – worked out from the average time of the completed tasks once three of them have `startedAt` and `endedAt`, divided by `workers` (the running and retrying tasks by default); once nothing is queued, running or retrying it turns into `Finished in 26s`. Under the grid a legend counts each status; a key is a toggle that shows only that status and fades the other cells (`filter`, `defaultFilter`, `onFilterChange`). With `onRetryFailed`, a `Retry failed` button appears as soon as a task has failed and gets the ids of every failed task. Hovering a cell, or walking the cells with the arrow keys, opens a small window with the task's `title`, its status, `worker`, duration, `cost`, `attempt N` when `attempts` is 2 or more, and its `result` – or its `error` in red. A click, Enter or Space pins a task: its cell keeps a ring, its window stays open and `onSelect` gets the task (and `null` when it is let go); control it with `selectedId`. Times may be timestamps or ms from the start of the job – only differences are used; pass `now` in the same clock to show the running time of a running task and refine the time left. The data is `FanOutTask`: `{ id, title, status, worker?, startedAt?, endedAt?, cost?, attempts?, result?, error? }`. States: `loading` shows a placeholder panel, an empty `tasks` says no tasks yet, `error` with `onRetry` shows a row with Retry. Every text goes through `labels` (`DEFAULT_FAN_OUT_GRID_LABELS`).

### Examples

#### Open a task's run

```tsx
const [selected, setSelected] = useState<FanOutTask | null>(tasks[3]);

<FanOutGrid
  tasks={tasks}
  now={now}
  workers={12}
  job="Enrich 240 leads"
  selectedId={selected?.id ?? null}
  onSelect={setSelected}
/>
```

#### Credits instead of dollars

```tsx
<FanOutGrid
  tasks={pages}
  now={now}
  workers={8}
  title="Translate"
  job="Translate 120 help pages to German"
  formatCost={(amount) => `${Math.round(amount * 1000).toLocaleString("en-US")} credits`}
/>
```

#### Finished with failures, showing only the failed

```tsx
const [filter, setFilter] = useState<FanOutTaskStatus | null>("failed");

<FanOutGrid
  tasks={tasks}
  job="Enrich 240 leads"
  filter={filter}
  onFilterChange={setFilter}
  onRetryFailed={(ids) => retryTasks(ids)}
/>
```

#### Narrow: smaller cells, numbers on their own line

```tsx
<div style={{ width: 360 }}>
  <FanOutGrid tasks={evals} now={now} workers={12} title="Evals" job="Run 64 evals on the new prompt" />
</div>
```

#### Long job, names and results

```tsx
<FanOutGrid
  tasks={articles}
  job="Migrate every article of the customer success and onboarding knowledge base to the new help center"
  defaultSelectedId="long-1"
/>
```

#### Loading, empty and error

```tsx
<FanOutGrid tasks={[]} job="Enrich 240 leads" loading />
<FanOutGrid tasks={[]} job="Enrich 240 leads" />
<FanOutGrid
  tasks={[]}
  job="Enrich 240 leads"
  error="Could not load the tasks: the run service did not answer."
  onRetry={reload}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks (required) | `FanOutTask[]` |  | Every task of the job, one cell each, in the order the cells should show; pass them all again whenever one changes |
| job | `React.ReactNode` |  | What the whole job does, next to the title, for example `Enrich 240 leads` |
| title | `React.ReactNode` |  | Heading of the grid, `labels.title` (`Fan-out`) by default |
| icon | `React.ReactNode` |  | Mark before the title, a 16px icon; split arrows by default |
| workers | `number` |  | Workers that run at once; the time left is worked out from it, the running and retrying tasks by default |
| now | `number \| Date` |  | Clock in the same units as `startedAt`, for the running time in the details and a finer time left |
| formatCost | `(amount: number) => string` | `defaultFormatFanOutCost` | Formats every cost, US dollars by default |
| selectedId | `string \| null` |  | Controlled id of the pinned task whose details stay open; `null` for none |
| defaultSelectedId | `string \| null` |  | Id of the task pinned at first in uncontrolled mode |
| onSelect | `(task: FanOutTask \| null) => void` |  | Called when a task is pinned with a click, Enter or Space, and with `null` when it is let go |
| filter | `FanOutTaskStatus \| null` |  | Controlled status the legend shows alone, the other cells fade; `null` shows every status |
| defaultFilter | `FanOutTaskStatus \| null` |  | Status shown alone at first in uncontrolled mode |
| onFilterChange | `(filter: FanOutTaskStatus \| null) => void` |  | Called when a legend key is pressed, with `null` when it is pressed again |
| onRetryFailed | `(ids: string[]) => void` |  | Shows `Retry failed` while tasks have failed and gets their ids |
| loading | `boolean` | `false` | Shows a placeholder grid while the tasks load |
| error | `string` |  | Message shown instead of the grid when the tasks could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<FanOutGridLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves into the grid (one stop) on the pinned or the first cell and shows its details, then to the legend keys and Retry failed
- ArrowLeft / ArrowRight: Moves to the previous or the next cell and shows its details
- ArrowUp / ArrowDown: Moves a row up or down
- Home / End: Jumps to the first or the last cell
- Enter / Space: Pins the cell and keeps its details open, or lets it go
- Escape: Lets go of the details and of the pinned cell

### Accessibility

- The grid is a `section` named by its title; the cells form one listbox with a single tab stop, named "240 tasks – arrow keys move, Enter keeps the details"; every cell is an option named by its title and status ("lumen.dev, Done"), the pinned one is `aria-selected`
- The arrow keys move `aria-activedescendant`, so a screen reader reads the cell it lands on; its details window is a tooltip the grid points at with `aria-describedby`
- The legend is a group named "Show only"; its keys are toggle buttons with `aria-pressed`
- Progress is announced politely in steps of ten percent and once more when the job finishes, with the failures and the cost
- Status is never color alone: the details spell it out and the legend counts every status with a word; muted text keeps a contrast of 4.5:1, and legend keys that are off fade only their swatch
- In forced colors the cells keep their colors and the active or pinned cell gets an outline

### Motion

- Cells appear in one quick wave (220ms each, 2ms apart, the whole wave within 460ms, on `--ae-ease`); cells that are already completed or failed when the grid mounts come in with the same wave
- Running cells carry one shine that sweeps across (1.3s, each a little out of step) – the only endless motion of the grid; retrying cells stay still in amber
- A cell that turns completed or failed while you watch lands once (260ms from 70% scale, no overshoot)
- The active cell grows to 130% (160ms) with a ring in its status color; the details window opens from it with the dropdown motion of the kit
- Retry failed fades up (260ms) when the first task fails; legend keys change color in 150ms
- With reduced motion nothing moves: no wave, no shine, no landing, no growth – only colors change

### Responsive behavior

- Adapts to the width of its container, not to the window: the cells wrap into as many columns as fit
- Under 520px the cells shrink from 12px to 10px, the panel gets tighter, the progress, cost and time move to a line of their own and the legend stands in two columns
- On touch screens the legend keys and Retry failed are 40px tall. The cells stay small, so a tap goes to the nearest cell within 20px, and dragging a finger sideways across the grid scrubs through the cells with their details open; lifting the finger pins the last one (a plain tap on the pinned cell lets it go). Vertical drags still scroll the page. A pinned details window takes the pointer, so its error or result can be selected and copied; hover effects only run with a mouse
- Long job names end in … with the full text on hover; in the details a title takes up to two lines and a result or error up to four, long words wrap

### Notes for AI

- Pass every task every time something changes – ids keep cells in place, and a cell lands when its status turns completed or failed after the grid mounted; drive it from the real events of the workers, not from a timer
- Use `completed` (not `done`) for a finished task, as in `BackgroundTask`; `retrying` while a worker waits to try again, `cancelled` for tasks dropped when the job was stopped
- A retried task keeps its id – raise `attempts` and set `status` back to `running`
- `startedAt` and `endedAt` can be timestamps or ms from the start of the job; pass `now` in the same clock, and `workers` with the real concurrency for an honest time left – it needs three completed tasks with both times
- Put what the task works on in `title` (a domain, a file, a ticket), the worker name in `worker`, its output in one or two lines in `result` and the reason of a failure in `error`
- `onRetryFailed` gets the ids of every failed task; re-queue them and pass the tasks again. `onRetry` is only for the load `error` of the whole grid
- Use `onSelect` with `selectedId` to open the run of one task elsewhere; use `filter` with `onFilterChange` to sync the legend with a filter outside
- Use `formatCost` for credits or another currency and `labels` for every text, for example `labels={{ completed: "ok", retryFailed: "Try failed again" }}`
- Not in this version: grouping cells by worker and a per-cell progress; show those in the run detail you open with `onSelect`
