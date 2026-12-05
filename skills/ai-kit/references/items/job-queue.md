# JobQueue

Use JobQueue as the operations view of a job queue that agents work through: how many jobs wait, which worker runs what, how fast the backlog drains, and the controls to pause the queue or change the number of workers.

- Page: https://sinups.github.io/ai-kit/docs/job-queue
- Group: Sessions & tasks
- Import: `import { JobQueue } from "@sinups/ai-kit";`

### When to use

- A job queue in an agent product: how many tasks wait, which worker or model runs what, and how fast the backlog drains
- Watching backpressure live: a provider rate-limits, the workers hold, the queue builds up and drains again
- An operations view next to `BackgroundTasksPanel` where people pause the queue, add or remove workers, move a job to the front or cancel it

### When not to use

- Background tasks with their output, logs and results – use `BackgroundTasksPanel`, `TaskList` or `TaskDetail`
- Several agents side by side over time, or where the time of one run goes – use `AgentFleet` or `TraceWaterfall`
- The steps of one agent run – use `AgentLoop` or `TurnSummary`
- Recurring jobs on a schedule – use the scheduled runs component, not a live queue

### Usage

```tsx
"use client";

import { useState } from "react";
import { JobQueue, type QueueJob, type QueueWorker } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandOpenai } from "@tabler/icons-react";

const POOL: QueueWorker[] = [
  { id: "sonnet", model: { id: "sonnet", name: "Sonnet", version: "5.5", icon: <IconAsterisk /> } },
  { id: "gpt", model: { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> } },
  { id: "haiku", model: { id: "haiku", name: "Haiku", version: "5", icon: <IconAsterisk /> } },
];

interface QueueClient {
  setPaused: (paused: boolean) => void;
  setConcurrency: (workers: number) => void;
  promote: (jobId: string) => void;
  cancel: (jobId: string) => void;
}

export function AgentJobs({ jobs, queue }: { jobs: QueueJob[]; queue: QueueClient }) {
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(2);
  return (
    <JobQueue
      name="agent-jobs"
      jobs={jobs}
      workers={POOL.slice(0, count)}
      backpressure={12}
      paused={paused}
      onPausedChange={(next) => {
        setPaused(next);
        queue.setPaused(next);
      }}
      onConcurrencyChange={(next) => {
        setCount(next);
        queue.setConcurrency(next);
      }}
      maxConcurrency={POOL.length}
      onPromote={(job) => queue.promote(job.id)}
      onCancel={(job) => queue.cancel(job.id)}
    />
  );
}
```

### Notes

Use JobQueue as the operations view of a job queue that agents work through: how many jobs wait, which worker runs what, how fast the backlog drains, and the controls to pause the queue or change the number of workers. Pass `jobs` – waiting, running and recently finished ones – and `workers`, the slots that take them. A job (`QueueJob`) has an `id`, a `name`, a `status` of `queued`, `running`, `done` or `failed`, the moment it was `enqueuedAt` and, once taken, `startedAt`, the `workerId` that runs it and `endedAt` when it finished. Optional fields: `kind` (`llm`, `tool`, `agent`, `human`) tints its mark violet, green, grey or blue (`--ae-chart-4`, `--ae-chart-5`, `--ae-fg-muted`, `--ae-chart-2`); `progress` (0–100) or `estimate` (expected ms) draws the bar a running job grows in its slot; `priority` (`high` jumps the line, `low` goes to the back); `attempt` and `maxAttempts` show a Retry tag and `1 of 3` in the card; `detail` names the source (`HubSpot`); `error` explains a failure. A worker (`QueueWorker`) has an `id`, an optional `name` and a `model` (`ModelOption`) whose `icon` goes on the tile of its slot; running jobs sit in the slot named by `workerId` or in the first free one. The header shows the title, the queue `name` and the state: Live while jobs wait or run, Idle when nothing does, Paused, or Rate limited with a countdown while one of `rateLimits` (`{ from, until, label }`) is in force. Under it four numbers: Waiting (amber above `backpressure`), Running out of the worker count, Throughput per minute and Wait p95 – both computed from `jobs` over `window` (2 minutes by default) or taken from `throughput` and `waitP95` when the host measures them. Job times read in seconds with one decimal under ten seconds (`0.4s`, `5.2s`), then whole seconds and minutes (`24s`, `1m 9s`); change it with `labels.duration`. The flow shows up to `maxVisibleQueued` (3) queued jobs in line order with their wait, the rest as small marks with a count; one slot per worker with its model and its running job (Idle when free; Paused while the queue is held); and Done and Failed counts, from `totals` when `jobs` only keeps recent ones. The chart plots the queue depth over the window – from `depth` samples or rebuilt from the enqueue and start times – with the `backpressure` line dashed and the rate-limited stretches shaded. Every job is a button: clicking, tapping, Enter or Space opens its card with the wait, run time, worker, priority and attempt, plus Move to front (`onPromote`, queued jobs) and Cancel (`onCancel`); the open card is controlled with `openJobId` and `onOpenJobChange` or uncontrolled with `defaultOpenJobId`. Pause / Resume appears with `onPausedChange` and the `− N +` stepper with `onConcurrencyChange` (within `minConcurrency` and `maxConcurrency`); the host owns `paused` and adds or removes `workers`. Without `now` the component ticks every second while jobs wait or run; pass `now` to drive it from your own clock. States: `loading` shows placeholders, an empty `workers` list an empty state (Pause and the stepper stay, so with `minConcurrency={0}` a person can add the first worker back), `error` with `onRetry` a row with Retry. Every text goes through `labels`.

### Examples

#### A rate limit and backpressure

```tsx
<JobQueue
  name="support-bot"
  jobs={jobs}
  workers={workers}
  backpressure={6}
  rateLimits={[{ from: limitedAt, until: limitedAt + 9000, label: "Token limit 2M/min" }]}
  paused={paused}
  onPausedChange={setPaused}
  onConcurrencyChange={setConcurrency}
/>
```

#### Controlled job card with actions

```tsx
const [open, setOpen] = useState<string | null>(null);

<JobQueue
  name="agent-jobs"
  jobs={jobs}
  workers={workers}
  depth={depthSamples}
  totals={{ done: 137, failed: 3 }}
  throughput={83}
  openJobId={open}
  onOpenJobChange={(id) => setOpen(id)}
  onPromote={(job) => queue.promote(job.id)}
  onCancel={(job) => queue.cancel(job.id)}
/>
```

#### Loading, nothing waiting, no workers and error

```tsx
<JobQueue jobs={[]} workers={workers} loading />
<JobQueue jobs={[]} workers={workers} name="nightly-evals" />
<JobQueue jobs={[]} workers={[]} name="nightly-evals" />
<JobQueue jobs={[]} workers={workers} error="Could not reach the queue broker." onRetry={reload} />
```

#### Narrow and paused

```tsx
<div style={{ width: 360 }}>
  <JobQueue
    name="agent-jobs"
    jobs={jobs}
    workers={workers}
    backpressure={8}
    paused
    onPausedChange={setPaused}
    onConcurrencyChange={setConcurrency}
  />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| jobs (required) | `QueueJob[]` |  | Waiting, running and recently finished jobs; finished ones only feed the counters, throughput and the depth chart |
| workers (required) | `QueueWorker[]` |  | Worker slots in the order they show; their number is the concurrency |
| title | `React.ReactNode` |  | Heading; `labels.title`, `Queue`, by default |
| name | `string` |  | Name of the queue, muted after the heading: `agent-jobs` |
| now | `number` |  | The clock in ms, on the same scale as the job times; without it the component ticks every second while jobs wait or run |
| window | `number` | `DEFAULT_WINDOW` | How far back throughput, wait p95 and the depth chart look, in ms; `120000` by default |
| depth | `QueueDepthPoint[]` |  | Samples of the queue depth for the chart; computed from the enqueue and start times of `jobs` when left out |
| backpressure | `number` |  | Depth that means trouble: a dashed line on the chart, and Waiting turns amber above it |
| rateLimits | `QueueRateLimit[]` |  | Stretches when the provider refused calls; while one is active the header counts down and running jobs show as held |
| totals | `JobQueueTotals` |  | Counts since the start, when `jobs` only holds the recent ones |
| throughput | `number` |  | Jobs per minute, when the host measures it; computed from `jobs` in `window` when left out |
| waitP95 | `number` |  | 95th percentile of the wait in ms, when the host measures it; computed from `jobs` in `window` when left out |
| paused | `boolean` | `false` | The queue is paused: workers take no new jobs |
| onPausedChange | `(paused: boolean) => void` |  | Shows the Pause / Resume button; called with the next paused state |
| onConcurrencyChange | `(workers: number) => void` |  | Shows the − N + stepper for the number of workers; called with the next count |
| minConcurrency | `number` | `1` | Lowest worker count of the stepper; `1` by default |
| maxConcurrency | `number` | `8` | Highest worker count of the stepper; `8` by default |
| maxVisibleQueued | `number` | `3` | Queued jobs shown as rows; the rest are small marks with a count; `3` by default |
| openJobId | `string \| null` |  | Controlled id of the job whose card is open; `null` closes it |
| defaultOpenJobId | `string \| null` | `null` | Id of the job whose card is open at mount, when `openJobId` is not given |
| onOpenJobChange | `(id: string \| null, job?: QueueJob) => void` |  | Called when a job card opens or closes |
| onPromote | `(job: QueueJob) => void` |  | Shows Move to front in the card of a queued job |
| onCancel | `(job: QueueJob) => void` |  | Shows Cancel in the card of a queued or running job |
| loading | `boolean` | `false` | Shows placeholders while the queue loads |
| error | `string` |  | Message shown instead of the queue when it could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<JobQueueLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to Pause and the worker stepper in the header, then into the jobs (one job is in the tab order)
- ArrowUp / ArrowDown / ArrowLeft / ArrowRight: Walks in reading order: the queue from the front, then the running jobs slot by slot
- Home / End: Jumps to the first job in line or the running job of the last busy worker
- Enter / Space: Opens or closes the card of the focused job
- Escape: Closes the card; the focus returns to its job

### Accessibility

- The component is a `section` named by its title; the state is a polite live region (“Queue paused”, “Rate limited – workers paused”, “14 jobs waiting, above the backpressure line”) that does not repeat the countdown every second
- Every job is a button named by its name, kind, place in line, waited or run time, priority and attempt: “Embed 240 docs, Tool call, 2nd in line, 3.4s, high priority”; one job is in the tab order (roving focus)
- The job card is a dialog named by the job with a Close button; focus is trapped inside while it is open and returns to the job on Escape or Close
- Pause is an action button whose name follows what it does next (“Pause the queue”, then “Resume the queue”), without `aria-pressed`, so a screen reader never hears “Resume, pressed”; the state itself is in the live region; the stepper is a group named Workers with “One worker less” and “One worker more” and a live count
- The chart is an image with a text summary: “Queue depth: 4 waiting now, peak 11, average 6”; the marks of overflow jobs are hidden and the list item reads “+12”
- Kinds are told by icon as well as tint; every text keeps 4.5:1, Wait p95 and Waiting use colour only on top of the number
- Touch: job buttons, Pause and the stepper buttons have 40px targets drawn outside the control, so the header and the 28px job chips keep their size; queued chips get enough gap that the targets do not overlap; forced colors draw borders around jobs, slots and bins

### Motion

- A new queued job comes in from 4px below (220ms on `--ae-ease`); a job that enters a worker does the same in its slot; overflow marks pop (220ms)
- The bar of a running job follows its progress (width 320ms); while the queue is paused it turns grey and during a rate limit amber (colour 150ms)
- The Done and Failed counts swap in place when they change (160ms); the status dot stands still, nothing in the card moves without a change in the data
- The job card grows from its job as every kit popover
- Reduced motion turns movement off: jobs, marks and counts appear in place and the bar jumps to its value; colour changes stay

### Responsive behavior

- Fills the width of its container and adapts to that width, not to the window
- Above 600px the flow runs left to right: queue, workers (2× wider) and the Done and Failed bins
- At 600px and below it stacks: queue on top, then the workers with only their model tile so the running job gets the room, then Done and Failed side by side as one-line bins (icon, count, word) with tighter padding so `188 DONE` fits a 360px screen
- At 440px and below the four numbers wrap to two columns and Pause and the stepper get a row of their own
- Long job and worker names end in … with the full name on hover and for screen readers

### Notes for AI

- Feed `jobs` from the real queue (BullMQ, SQS, a database table) on every change: keep queued and running jobs, and finished ones for at least `window` so throughput, wait p95 and the depth chart stay right; pass `totals` with the all-time counts
- Set `startedAt` and `workerId` when a worker takes a job and `endedAt` with `done` or `failed` when it ends; for a retry put the job back to `queued` with a new `enqueuedAt` and `attempt + 1`
- Report `progress` (0–100) when the job knows it, otherwise give `estimate` in ms; never fake progress with a timer
- One worker per concurrency slot; `onConcurrencyChange(next)` must really resize the pool, then pass the new `workers`
- Wire `onPausedChange` to the queue's pause call and pass back `paused`; add the provider's 429 windows to `rateLimits` with `until` from its Retry-After header
- Set `backpressure` to the depth at which you alert; pass `throughput` and `waitP95` when your metrics system already has them
- Omit `onPromote` and `onCancel` when the queue cannot do it – the buttons disappear
- Use `labels` for another language: `duration`, `limitedFor`, `ago`, `more`, `attemptOf`, `workerCount`, `jobLabel`, `chartSummary` and `announceBackpressure` take values
- The depth chart is rebuilt from `jobs` on a fixed grid of `window / 120` (1s for the default 2 minutes), so the curve does not wobble as the clock ticks; pass `depth` samples when the broker keeps its own history
