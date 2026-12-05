# ParallelAttempts

Use ParallelAttempts when an agent tries one task several ways at once – different models, prompts or approaches – and keeps the best result.

- Page: https://sinups.github.io/ai-kit/docs/parallel-attempts
- Group: Sessions & tasks
- Import: `import { ParallelAttempts } from "@sinups/ai-kit";`

### When to use

- An agent tries one task several ways at once – different models, prompts or approaches – and the best result wins
- Best-of-N runs where people want to watch the attempts race, compare their scores and keep the last word on which one is used
- Code fixes, drafts or plans that are cheap to try in parallel and easy to score

### When not to use

- One run and where its time goes – use `TaskDetail` or `ToolCallCard`
- Many different subtasks spread over workers – use `AgentTree`, `TaskList` or `BackgroundTasksPanel`
- A single decision the agent cannot take alone – use `ToolApprovalCard` or `ApprovalQueue`
- Choosing a model before anything runs – use `ModelPicker`
- The steps of one research run – use `ResearchProgress`

### Usage

```tsx
"use client";

import { ParallelAttempts, type ParallelAttempt } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandGoogle, IconBrandOpenai } from "@tabler/icons-react";

const attempts: ParallelAttempt[] = [
  {
    id: "opus",
    model: { id: "opus", name: "Opus", version: "5.5", icon: <IconAsterisk color="var(--mantine-color-orange-6)" /> },
    approach: "Add a retry with backoff",
    status: "running",
    progress: 39,
    step: "Writing the retry",
    cost: 0.12,
  },
  {
    id: "gpt",
    model: { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> },
    approach: "Mock the payment API",
    status: "done",
    score: 94,
    note: "20/20 runs green · suite 30% faster",
    startedAt: Date.parse("2026-12-05T12:00:00Z"),
    endedAt: Date.parse("2026-12-05T12:02:06Z"),
    cost: 0.27,
  },
  {
    id: "gemini",
    model: { id: "gemini", name: "Gemini 3.8 Pro", icon: <IconBrandGoogle color="var(--mantine-color-blue-6)" /> },
    approach: "Wait for the network to settle",
    status: "failed",
    progress: 62,
    note: "Still flaky – 3 of 20 runs failed",
    cost: 0.18,
  },
];

export function BestOfThree() {
  return (
    <ParallelAttempts
      attempts={attempts}
      task="Fix the flaky checkout test"
      onPick={(attempt) => agent.apply(attempt.id)}
    />
  );
}
```

### Notes

Use ParallelAttempts when an agent tries one task several ways at once – different models, prompts or approaches – and keeps the best result. The header names the run (`Best of 3` by default, or `title`), the `task` they all try, the number of finished attempts and the total cost. Every attempt is a card: the model on a small tile (`model.icon`, or its first letter) with its name and version, the `approach` after a dot, and under them one live line – the `step` while it runs, the `note` once it ends. The bar shows `progress` (0–100) and turns green for `done`, red where a `failed` one stopped and grey for `cancelled`; `queued` and `cancelled` attempts step back. On the right a running attempt shows its percentage and its cost so far; a finished one shows its `score`, and its time (from `startedAt` and `endedAt`) with its cost. Once no attempt runs or waits, the done attempt with the highest score is tagged Best and, unless you pass `picked`, is put in use on its own (`autoPick={false}` turns that off): it gets a soft green wash and the tiles and bars of the others fade back until they are pointed at, while their text stays readable. Pointing at or focusing a finished attempt swaps its time and cost for Use this one, which calls `onPick`; the pick works controlled (`picked`, with `null` for none) or uncontrolled (`defaultPicked`; an id that is not a done attempt waits, and the best one is used meanwhile). `readOnly` keeps the mark of the attempt in use without the buttons, for run reports. States: `loading` shows three placeholder cards, an empty `attempts` says that nothing started yet, `error` with `onRetry` shows a row with Retry. Costs go through `formatCost` (US dollars by default) and every text through `labels`.

### Examples

#### Settled, the best one in use

```tsx
<ParallelAttempts attempts={attempts} task="Fix the flaky checkout test" />
```

#### Your own pick

```tsx
const [picked, setPicked] = useState<string | null>(null);

<ParallelAttempts
  attempts={attempts}
  task="Fix the flaky checkout test"
  picked={picked}
  onPick={(attempt) => setPicked(attempt.id)}
/>
```

#### Loading, empty and error

```tsx
<ParallelAttempts attempts={[]} loading task="Draft the release notes" />
<ParallelAttempts attempts={[]} task="Draft the release notes" />
<ParallelAttempts
  attempts={[]}
  task="Draft the release notes"
  error="Could not load the attempts of this run."
  onRetry={reload}
/>
```

#### Narrow, waiting and stopped attempts

```tsx
<div style={{ width: 360 }}>
  <ParallelAttempts
    task="Make the config parser handle partial input without crashing"
    attempts={[
      { id: "opus", model: opus, approach: "Rewrite the parser as a streaming state machine", status: "running", progress: 64, step: "Running the parser fixtures", cost: 0.42 },
      { id: "gpt", model: gpt, approach: "Patch the tokenizer", status: "done", score: 81, note: "All 214 fixtures pass", cost: 0.19 },
      { id: "llama", model: llama, approach: "Port the grammar", status: "cancelled", progress: 22, note: "Stopped after the budget ran out", cost: 0.05 },
      { id: "gemini", model: gemini, approach: "Add a fallback", status: "queued" },
    ]}
  />
</div>
```

#### Read-only run report

```tsx
<ParallelAttempts
  attempts={attempts}
  title="Run report"
  task="Fix the flaky checkout test"
  defaultPicked="opus"
  readOnly
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| attempts (required) | `ParallelAttempt[]` |  | Every attempt at the task, in the order the rows show |
| task | `string` |  | What all of the attempts try to do, shown next to the heading |
| title | `React.ReactNode` |  | Heading; `labels.title` with the number of attempts, `Best of 3`, by default |
| picked | `string \| null` |  | Controlled id of the attempt in use; `null` for none |
| defaultPicked | `string \| null` |  | Id of the attempt in use in uncontrolled mode; without it, or while it is not a done attempt, the best one is picked once all are settled |
| onPick | `(attempt: ParallelAttempt) => void` |  | Called with the attempt picked with Use this one |
| autoPick | `boolean` | `true` | Picks the best finished attempt on its own when nothing is picked, `true` by default |
| readOnly | `boolean` | `false` | Hides Use this one; the attempt in use is still marked |
| formatCost | `(amount: number) => string` | `defaultFormatCost` | Formats every cost, US dollars by default |
| loading | `boolean` | `false` | Shows placeholder rows while the attempts load |
| error | `string` |  | Message shown instead of the rows when the attempts could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<ParallelAttemptsLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Use this one and In use of the finished attempts, in the order of the cards
- Enter / Space: Puts the focused attempt in use; focus stays on the button, which turns into In use and does nothing more

### Accessibility

- The component is a `section` named by its title; the attempts are an ordered list with the same name
- Use this one is a button named with the model and the score: "Use GPT-6 Sol, score 94"; once the attempt is in use it stays focusable as "Using GPT-6 Sol, score 94" with `aria-disabled`, so nobody is offered a toggle that cannot be undone
- The bars are hidden from screen readers: what they show is in the text beside them, read as "progress 39%" and "score 94"
- The number of finished attempts is a polite live region; the total cost next to it is not announced on every tick
- Colour never carries meaning alone: Best, Failed, Stopped and In use are words; attempts that step back fade only their tile and bar, their text keeps a contrast of 4.5:1 and the reason of a failure stays at full strength
- Use this one shows on focus and stays visible on touch screens with a 40px touch target; in forced colors every card gets a border and the attempt in use an outline

### Motion

- Cards come in one after another (260ms each on `--ae-ease`, 70ms apart, from 4px below)
- Bars grow to their new length in 420ms; when an attempt ends its bar turns green, red or grey in 320ms and the live line is replaced by the outcome in place (160ms); from 560px cards never change height, below it the outcome note may take more lines than the step did
- Best pops in (220ms); the attempt in use gets its wash and the others fade back in 320ms; time and cost swap with Use this one in 160ms
- There is no shine running over the bars: one area moves one thing at a time
- Reduced motion turns it off: cards and tags appear at once and bars jump to their length

### Responsive behavior

- Fills the width of its container and adapts to that width, not to the window
- From 560px of container width the name, the bar and the score sit in one line
- Below 560px the bar moves under the name, the approach drops out and the summary goes to its own line, finished count on the left and total cost on the right
- Touch screens show Use this one in place of the time and cost, with a 40px touch target
- Long names, approaches and steps end in … with the full text on hover; below 560px the note of a finished attempt wraps to up to three lines, so touch screens can read why it won or failed

### Notes for AI

- Keep one `ParallelAttempts` per best-of-N run and pass every attempt from the start; add attempts as `queued` before they run
- Update `progress`, `step` and `cost` from the real events of each attempt, not from a timer; set `status` to `done` with a `score` (0–100) and a one-line `note` when it ends, or to `failed` with the error in `note`
- Put the model in `model` as a `ModelOption` (`id`, `name`, `version`, `icon` as a 16px logo SVG); write `approach` as a short imperative ("Mock the payment API")
- Set `startedAt` and `endedAt` so finished attempts show their time
- Apply the chosen attempt in `onPick`; pass `picked` when the host decides which result is in use, or `autoPick={false}` when nothing should be applied without a click
- Use `readOnly` for a past run in a report; use `formatCost` for another currency and `labels` for other languages
