# TraceWaterfall

Use TraceWaterfall to show where the time and the money of one agent run went.

- Page: https://sinups.github.io/ai-kit/docs/trace-waterfall
- Group: Sessions & tasks
- Import: `import { TraceWaterfall } from "@sinups/ai-kit";`

### When to use

- Debugging an agent run: how long each step took, where the time and the money went, which call is slow
- A run view next to a chat or a log – every LLM call, tool call and sub-agent as a bar on one timeline
- Live runs, where people watch spans start, grow and finish while the agent works
- What a run cost and which steps spent it – with the cost axis, or `view="cost"` for In, Out, Cost and Time per step and the most expensive step on top
- Whether a run keeps to its plan, which step made it late and when it will really finish – `view="plan"` with `plannedStart` and `plannedEnd` per step

### When not to use

- Who started whom, with status and the last activity – use `AgentTree`
- Background tasks with progress and output – use `TaskList` or `BackgroundTasksPanel`
- One tool call with its arguments and result – use `ToolCallCard`
- Spend and limits over days and weeks – use `UsagePanel`
- How full the context window is – use `ContextUsage` or `ContextBreakdown`
- Edits to files over time – use `DiffTimeline`
- Reviewing or editing a plan before it runs – use `PlanTool` or `PlanApproval`; `view="plan"` is for a plan that is already running
- Several agents working side by side over time – use `AgentLanes`

### Usage

```tsx
"use client";

import { TraceWaterfall, type TraceSpan } from "@sinups/ai-kit";
import { IconBrandGithub, IconSearch } from "@tabler/icons-react";

const run: TraceSpan = {
  id: "run",
  title: "Orchestrator",
  kind: "agent",
  status: "running",
  model: "Opus 5.5",
  input: "Launch the new pricing page by Friday",
  start: 0,
  children: [
    {
      id: "plan",
      title: "Plan the launch",
      kind: "llm",
      status: "completed",
      model: "Opus 5.5",
      start: 900,
      end: 7800,
      cost: 0.12,
      tokensIn: 3200,
      tokensOut: 880,
    },
    {
      id: "research",
      title: "Researcher",
      kind: "subagent",
      status: "running",
      model: "Sonnet 5.5",
      start: 8100,
      children: [
        {
          id: "search",
          title: "web_search",
          kind: "tool",
          status: "completed",
          detail: "Linear pricing",
          icon: <IconSearch />,
          start: 9000,
          end: 14400,
          cost: 0.005,
        },
        {
          id: "branch",
          title: "Create branch",
          kind: "tool",
          status: "running",
          detail: "GitHub",
          icon: <IconBrandGithub />,
          start: 15800,
        },
      ],
    },
  ],
};

export function RunTrace({ startedAt }: { startedAt: number }) {
  return <TraceWaterfall root={run} startedAt={startedAt} />;
}
```

### Notes

Use TraceWaterfall to show where the time and the money of one agent run went. Pass the whole run as one tree in `root`: every span has an `id`, a `title`, a `kind` (`agent`, `subagent`, `llm`, `tool`) and a `status` (`running`, `completed`, `failed`, `cancelled`), and `start` and `end` in milliseconds from the start of the run – leave `end` out while the span runs. The header shows the task of the run (`root.input`, or its title), the run status (Live, Done or Failed, announced politely) and the totals: Duration, Cost, Tokens, LLM calls, Tool calls and Errors. Each span is a row of a tree – name, `detail` or `model`, a tile with your `icon` or a glyph of its kind (a robot for agents, sparkles for model calls, a wrench for tools) – and a bar on the axis with `6.9s · $0.12` next to it: after the bar when there is room, inside a long bar near the end of the axis, before a short one; agents are neutral, LLM calls violet, tool calls blue (cyan in Modern), failed spans red, and the slowest finished call gets a Slowest tag right after its label – after the end of the bar when the label sits inside it, before the bar only when there is no room at the end – never over the bar (`markSlowest`), or a dot by its duration in the narrow layout. `cost`, `tokensIn` and `tokensOut` are the span's own: agents add their children up. While something runs the bars grow into "now" and a now line crosses the axis; drive the clock with `now` (ms from the start, for a replay) or give `startedAt` and the waterfall ticks by itself; when nothing runs the axis settles on the last end. The axis is at least `minRange` long and grows in round steps. `measure="cost"` (or the Time / Cost switch from `withMeasureSwitch`) lays the bars out by money instead: each call steps across from where the previous one ended, so the longest bar is where the money went. The cost axis keeps the time layout: there are no tokens in / out columns and no top-spender tag, the tokens of each call are in its details. A click, Enter or Space opens the details of a span – duration, start, cost, tokens in and out, input, output and the error – in a dialog under the row, aligned to its end so the names stay visible. Folding a span (its chevron, or ArrowLeft) closes its rows and draws its calls as small marks on its bar with `+N` next to the name. The folded ids, the open span and the axis work controlled or uncontrolled (`collapsed`, `openId`, `measure` and their `default*` and `on*Change`). `loading`, an empty `root` and `error` with `onRetry` have their own states; `formatCost`, `formatDuration` and `labels` change every text.

`view` picks one of three views of the same tree. `view="trace"` (the default) is everything above. `view="cost"` is the cost waterfall of the run: the root is the run itself (its `input` sits next to the title, it is not a row), the summary shows Total cost, Total tokens with `64.3k in · 6.2k out` and Most expensive – a button that unfolds and opens that step – and every step gets In, Out, Cost and Time columns next to a bar that steps across from where the step before it ended; the Cost / Tokens switch (`measures`, on by default here) lays the bars out by tokens instead, the output tokens a denser part at the end of each bar, and the call with the highest cost gets a Top tag – by cost also on the tokens axis. `view="plan"` is plan against actual: give every step `plannedStart` and `plannedEnd` (ms from the start of the run, like `start` and `end`) and each row shows a dashed planned bar, the bar of what really ran over it with the part past the plan in amber, and `52s` with `+12s` or `−4s`; a step that has not started is `status: "queued"` and shows a grey bar where it is now expected – its planned start moved by the slip of the steps planned to end before it, never before now. The header reads `Time 1m 8s / 2m 55s` and `Cost $0.54 / $1.03` (`budget.cost`, and `budget.duration` instead of the end of the plan) and a verdict – On plan, `3s ahead` or `+38s behind` – announced politely; a dashed line marks the planned finish and a solid line the expected one, with the gap between them tinted, and the footer carries the legend and the Plan and ETA chips, each at its finish line – when the two lines are close or near an edge the chips move apart so they never overlap, and when the lane cannot hold both they sit side by side at the end. The plan axis steps in clock units: 1m, 2m, 3m. Steps without a plan show only what ran.

### Examples

#### A live run

```tsx
const [root, setRoot] = useState<TraceSpan | null>(null);

agent.on("span", (tree) => setRoot(tree));

<TraceWaterfall root={root} startedAt={run.startedAt} />
```

#### A finished run with a failed and a cancelled call

```tsx
{/* run.children[1].children[1] = { id: "frames", title: "Read pricing frames", kind: "tool", status: "cancelled", detail: "Figma", start: 12_500, end: 17_600 } */}
<TraceWaterfall root={run} />
```

#### Where the money went

```tsx
<TraceWaterfall root={run} title="Run cost" withMeasureSwitch defaultMeasure="cost" />
```

#### Fold finished branches

```tsx
<TraceWaterfall root={run} defaultCollapsed={["research", "writer"]} />
```

#### Open a span from outside

```tsx
const [openId, setOpenId] = useState<string | null>(null);

<Button onClick={() => setOpenId("usage")}>Open the failed query</Button>
<TraceWaterfall root={run} openId={openId} onOpenChange={(id) => setOpenId(id)} />
```

#### Credits instead of dollars

```tsx
<TraceWaterfall
  root={run}
  formatCost={(amount) => `${Math.round(amount * 1000)} cr`}
  labels={{ cost: "Credits" }}
/>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <TraceWaterfall root={run} />
</div>
```

#### Plan against actual, live

```tsx
const run: TraceSpan = {
  id: "ship",
  title: "Orchestrator",
  kind: "agent",
  status: "running",
  input: "Ship the pricing page",
  start: 0,
  children: [
    { id: "brief", title: "Read the brief", kind: "llm", status: "completed", start: 0, end: 16_000, plannedStart: 0, plannedEnd: 20_000 },
    { id: "copy", title: "Draft the copy", kind: "llm", status: "running", start: 16_000, plannedStart: 20_000, plannedEnd: 60_000 },
    { id: "tests", title: "Write the tests", kind: "llm", status: "queued", start: 0, plannedStart: 60_000, plannedEnd: 90_000 },
  ],
};

<TraceWaterfall view="plan" root={run} now={elapsedMs} budget={{ cost: 1.03 }} />
```

#### A finished run that ran late

```tsx
<TraceWaterfall view="plan" root={finishedRun} budget={{ cost: 1.03 }} />
```

#### Ahead of plan

```tsx
<TraceWaterfall view="plan" root={run} now={24_000} budget={{ cost: 1.03 }} />
```

#### Plan against actual, narrow

```tsx
<div style={{ width: 360 }}>
  <TraceWaterfall view="plan" root={run} now={150_000} budget={{ cost: 1.03 }} />
</div>
```

#### Cost waterfall

```tsx
<TraceWaterfall view="cost" root={run} />
```

#### Cost waterfall by tokens

```tsx
const [measure, setMeasure] = useState<TraceMeasure>("tokens");

<TraceWaterfall view="cost" root={run} measure={measure} onMeasureChange={setMeasure} />
```

#### Cost waterfall, narrow

```tsx
<div style={{ width: 360 }}>
  <TraceWaterfall view="cost" root={run} defaultCollapsed={["researcher"]} />
</div>
```

#### Loading, empty and error

```tsx
<TraceWaterfall loading />
<TraceWaterfall root={null} />
<TraceWaterfall error="Could not load the trace of this run." onRetry={reload} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| root | `TraceSpan \| null` |  | The whole run as a tree of spans; pass it again on every change, ids keep rows in place |
| view | `TraceWaterfallView` | `'trace'` | What the waterfall shows: `trace` every span on a time axis with the totals of the run, `cost` the steps of the run stepping across to its cost or tokens with In, Out, Cost and Time columns, `plan` every step over its dashed planned bar with the expected finish; `trace` by default |
| measure | `TraceMeasure` |  | Axis of the bars when controlled: `time` lays them out by start and end, `cost` and `tokens` step them across to the total; `view="plan"` always uses `time` |
| defaultMeasure | `TraceMeasure` |  | Axis of the bars when uncontrolled, `time` by default and `cost` in `view="cost"` |
| onMeasureChange | `(measure: TraceMeasure) => void` |  | Called when the axis is switched |
| withMeasureSwitch | `boolean` | `view === 'cost'` | Shows the switch between `measures` in the header; `true` by default in `view="cost"` |
| measures | `TraceMeasure[]` |  | Options of the switch, `['time', 'cost']` by default and `['cost', 'tokens']` in `view="cost"` |
| budget | `TraceBudget` |  | Time and money the run may take, shown against the run in the header of `view="plan"`; the time is the end of the plan by default |
| now | `number` |  | Clock of the run in ms from its start, for a replay or a faster demo; wins over `startedAt` |
| startedAt | `number \| Date` |  | When the run started; without `now` the waterfall ticks its own clock from here while a span runs |
| collapsed | `string[]` |  | Ids of folded spans when controlled; pair it with `onCollapsedChange` |
| defaultCollapsed | `string[]` |  | Ids of folded spans when uncontrolled |
| onCollapsedChange | `(collapsed: string[]) => void` |  | Called with the ids of folded spans when a span is folded or opened |
| openId | `string \| null` |  | Id of the span whose details are open, when controlled |
| defaultOpenId | `string \| null` |  | Id of the span whose details are open, when uncontrolled |
| onOpenChange | `(id: string \| null, span?: TraceSpan) => void` |  | Called when the details open, with the span, or close |
| markSlowest | `boolean` | `true` | Marks the slowest finished model or tool call with a small tag, `true` by default |
| minRange | `number` | `10_000` | Shortest time the axis shows in ms, `10000` by default; it grows in round steps as the run gets longer |
| formatCost | `(amount: number) => string` | `formatTraceCost` | Formats every cost, dollars such as `$0.042` by default |
| formatDuration | `(ms: number) => string` | `formatTraceDuration` | Formats every duration, `900ms`, `6.9s`, `38s`, `1m 5s` by default |
| title | `React.ReactNode` |  | Heading of the waterfall, `labels.title` by default; the input or the name of the root span follows it |
| loading | `boolean` | `false` | Shows placeholder rows while the trace loads |
| error | `string` |  | Message shown instead of the spans when the trace could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<TraceWaterfallLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves into the waterfall – one row is in the tab order – and on to the details; in `view="cost"` it stops first on the Cost / Tokens switch and on Most expensive (Enter opens that step)
- ArrowUp / ArrowDown: Moves between the visible rows
- Home / End: Jumps to the first and the last row
- ArrowRight: Opens a folded span, or moves to its first child
- ArrowLeft: Folds an open span, or moves to its parent
- Enter / Space: Opens or closes the details of the focused span
- Escape: Closes the details and returns focus to the row

### Accessibility

- The spans are a `tree` named by the title; every row is a `treeitem` with its level, position and `aria-expanded` on spans with children, named with name, kind, status, duration, cost and Slowest on the slowest call ("Plan the launch, LLM call, Done, 6.9s · $0.12, Slowest")
- Roving focus: only one row is in the tab order, so the waterfall is a single stop
- The details are a `dialog` named by the span, with a Close button; focus moves into it and back to the row when it closes
- The run status (Live, Done, Failed) is a polite live region; the totals are a description list
- Ticks, grid lines, the now line, the bars and the marks of folded calls are hidden from assistive tech – the same values are in the row names
- A folded row says how many spans it hides; colour never carries meaning alone: failed rows have an error mark, the slowest call a word
- Rows are at least 40px on touch screens and the chevron has a 40px target; in forced colors bars get a border and the now line uses Highlight
- In `view="plan"` a row reads its plan in words – "Draft the copy, Done, 52s, planned 40s, 12s late", "Write the tests, Queued, planned 30s, expected at 1m 30s" – and the verdict (On plan, 3s ahead, +38s behind) is the polite live region; the planned bars, the finish lines and the legend are hidden from assistive tech
- In `view="cost"` a row adds its tokens ("3.2k in · 880 out") and Top to its name, and a step that cost nothing leaves the amount out (the columns show –); the In, Out, Cost and Time columns are hidden from assistive tech because the name carries them; the Cost / Tokens switch is a labelled radio group

### Motion

- A new span fades in and rises 4px (240ms on `--ae-ease`) and its bar grows from its start (380ms); the rows of the first render do not animate
- Running bars grow with the clock and the now line follows (320ms); when the run outgrows the axis the range moves to the next round value and bars and ticks glide with it
- Folding closes the rows of the children by their height (380ms) and draws their calls as marks on the parent; the chevron turns (360ms)
- The Slowest tag pops in (220ms); the details open from the row with the theme's menu motion
- One endless motion per waterfall: the halo of the Live dot. Running rows show a still ring
- Reduced motion turns it off: rows, bars and marks appear at once, folding and the clock jump, colour changes stay
- In `view="plan"` queued bars and planned bars glide to their new place (320ms) when a step runs over or finishes early, the finish lines, the tinted gap and the chips follow (320ms), the part past the plan grows with the bar and the `+12s` tag pops in (220ms); no sheen or glow – the growing bar is the one live motion
- In `view="cost"` switching Cost and Tokens glides every bar to its new place and length (320ms) and the Top tag pops in (220ms)

### Responsive behavior

- Built on a container query: wide, the span tree sits on the left and the timeline on the right
- Under 560px of container width each row stacks – name and duration on one line, the bar across the whole width under it, the slowest call marked with a dot by its duration; the totals wrap to three columns with less padding so their labels stay whole
- Under 360px the muted detail after each name drops out, so names keep their room
- `view="cost"`: under 720px the In and Out columns step aside; under 560px rows stack like the trace and the step keeps its cost or tokens by its name (– when it cost nothing), the task drops out of the header, the summary wraps to two columns with Most expensive under them
- `view="plan"`: under 560px Time and Cost move under the title, the task drops out, rows stack with the duration and `+12s` at the end of the name line and the bars across the width under it – the planned-finish line, the ETA line, the gap and the now line are drawn in each bar lane, not over the names – and the legend sits over the Plan and ETA chips
- The Plan chip ends at the dashed planned-finish line and the ETA chip starts at the ETA line (the earlier one sits before its line, the later one after); near an edge a chip stops at the edge
- Long names and details end in … with the full text on hover; numbers use tabular figures

### Notes for AI

- Pass the whole tree every time something changes – ids keep rows in place, new ids slide in and their bars grow
- `start` and `end` are milliseconds from the start of the run, not timestamps – subtract the run's start time from your span times
- `cost`, `tokensIn` and `tokensOut` are the span's own; do not pre-sum agents, the waterfall adds their children up
- A retried call is a new span with its own id – keep the failed one with `status: "failed"` and `error`
- For a live run pass `startedAt` (the component ticks every 200ms) or drive `now` yourself from real events; once nothing runs the axis settles on the last end
- Put the model in `model` and a few words such as the query or the system in `detail`; a brand logo of about 16px goes in `icon`, without one the tile shows a glyph of the kind
- Use `measure="cost"` or `withMeasureSwitch` when money matters more than time; `formatCost` for credits or another currency
- Top and Most expensive always mean money: the call with the highest `cost`, also when the switch shows tokens – a step with many cheap tokens can have the longest bar and no Top
- The plan axis steps in clock units (15s, 30s, 1m, 5m …) and its ticks use `formatDuration`
- For a cost page use `view="cost"`: the root is the run (put the task in `root.input`), its children are the steps; fill `tokensIn`, `tokensOut` and `cost` on each call as they arrive – sub-agents add them up; `defaultMeasure="tokens"` or `measures` to change the switch
- For plan against actual use `view="plan"` and give every step `plannedStart` and `plannedEnd` in ms from the start of the run, taken from your plan before it runs; a step that has not started is `status: "queued"` (its `start` is ignored), then `running` with `start`, then `completed` with `end`
- There are no dependencies between steps: a queued step is expected at its planned start moved by the largest slip of the steps planned to end before it – order your plan so that steps that wait for others are planned after them
- Pass `budget={{ cost }}` for the money the run may spend and `budget={{ duration }}` when the deadline is not the end of the plan; drive `now` from your clock while the run goes on so the expected finish moves
- Every new word has a label: `costTitle`, `planTitle`, `totalCost`, `totalTokens`, `tokensSplit`, `mostExpensive`, `top`, `columnIn`, `columnOut`, `columnTime`, `time`, `onPlan`, `ahead`, `behind`, `late`, `early`, `planned`, `expectedAt`, `planFinish`, `eta`, `legendPlan`, `legendActual`, `legendOver`, `plannedDuration`, `statusQueued`, `measureTokens`
