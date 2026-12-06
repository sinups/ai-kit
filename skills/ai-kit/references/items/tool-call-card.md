# ToolCallCard

ToolCallCard shows one agent tool call on one line – name, summary, live timer and status – and opens to the arguments and result with copy, retry on errors and a group that sums the calls up.

- Page: https://sinups.github.io/ai-kit/docs/tool-call-card
- Group: Tools
- Import: `import { ToolCallCard, ToolCallGroup } from "@sinups/ai-kit";`

### When to use

- Tool calls in a run log or a developer view – what was called, with what, and what came back
- Calls you hold as plain data (name, status, args, result) rather than AI SDK parts
- Several calls of one turn – wrap them in `ToolCallGroup` so the answer is not buried under cards

### When not to use

- Tool parts of a chat transcript – `ToolRenderer` picks `BashTool`, `EditTool`, `McpTool` and the rest
- Tool rows folded inside a chat answer – `ToolGroup` collapses the rows `ToolRenderer` draws; `ToolCallGroup` only counts `ToolCallCard`
- People who never read JSON – a `GenericTool` row says what happened in one line
- Megabytes of output – trim it first; the card renders the whole string

### Usage

```tsx
import { ToolCallCard, ToolCallGroup } from "@sinups/ai-kit";

export function ToolCalls({ calls }: { calls: Call[] }) {
  return (
    <ToolCallGroup>
      {calls.map((call) => (
        <ToolCallCard
          key={call.id}
          name={call.name}
          summary={call.summary}
          status={call.status}
          args={call.args}
          result={call.result}
          error={call.error}
          startedAt={call.startedAt}
          duration={call.durationMs}
          onRetry={() => retryToolCall(call.id)}
        />
      ))}
    </ToolCallGroup>
  );
}
```

### Notes

One tool call on one line: the tool name in mono, a short summary and the status – a spinner with a timer that counts whole seconds from `0s`, a check with the duration in the tool format (`formatToolDuration`: tenths under ten seconds, `1.5s`, as in the tool rows), or Failed. The header opens the card to the arguments and the result, each a `CodeBlock` with copy and Show more; pass `highlighter` to color the JSON. A call that fails opens on its own and shows the error once, as one row with Retry when `onRetry` is set. `ToolCallGroup` folds the calls of one turn into a single line – Used 3 tools · 2s – and reads the icon, status and duration of the `ToolCallCard` elements inside it. Unlike `McpTool`, it takes plain props rather than an AI SDK part, so it fits run logs and developer views.

### Status and opening

`status` is `"running"`, `"success"` or `"error"`. While a call runs and has no `result`, the body says `Waiting for result…`. With `openOnError` (on by default) the card opens when `status` changes to `"error"` and closes again on the next run, unless the person toggled it in between. A card that is mounted already failed stays closed, so a restored log does not open every failure. In controlled mode (`open` is set) the card cannot open itself: it calls `onOpenChange(true)` on failure and `onOpenChange(false)` on the next run, and the owner decides.

### ToolCallGroup props

`children` – `ToolCallCard` elements, directly or inside fragments; anything else is rendered in the list and not counted. `label?: string` – the header once nothing runs, `labels.used(count)` by default. `duration?: number` – total time in ms; without it the group takes the time from the first `startedAt` to the last end, the sum of the card durations when a start is missing, or the time it measured while running. `defaultOpen?: boolean` – `false` by default. `open?: boolean` and `onOpenChange?: (open: boolean) => void` – controlled expansion. `labels?: Partial<ToolCallGroupLabels>`. `className?: string` and `style?: React.CSSProperties` go to the root element.

### Labels

`ToolCallCard` `labels` (`Partial<ToolCallCardLabels>`): `arguments` – `Arguments`; `result` – `Result`; `copyArguments` – `Copy arguments`; `copyResult` – `Copy result`; `copied` – `Copied`; `waiting` – `Waiting for result…`; `empty` – `No arguments or result.`; `failed` – `Failed`; `errorTitle` – `The tool call failed`, shown and announced when `error` is not set; `retry` – `Retry`; `announceRunning` – `{name} running`; `announceSuccess` – `{name} finished`; `announceError` – `{name} failed: {error}`. `ToolCallGroup` `labels` (`Partial<ToolCallGroupLabels>`): `used: (count: number) => string` – `Used 3 tools`; `running: string` – `Using tools…`; `failed: (count: number) => string` – `2 failed`. Units of the durations come from `durationUnits` of `ChatLabelsProvider`.

### Examples

#### A turn: the question, then its tool calls in a group

```tsx
import { IconFileText, IconSearch } from "@tabler/icons-react";
import { ToolCallCard, ToolCallGroup, UserMessage, type ChatMessage } from "@sinups/ai-kit";

const question: ChatMessage = {
  id: "q1",
  role: "user",
  parts: [{ type: "text", text: "Compare CRM pricing for our 10-person team and check open deals." }],
};

<>
  <UserMessage message={question} />
  <ToolCallGroup defaultOpen>
    <ToolCallCard
      name="search_web"
      icon={<IconSearch size={14} />}
      summary="Searched the web for “CRM pricing 10 seats”"
      status="success"
      duration={1500}
      args={{ query: "CRM pricing 10 seats", limit: 5 }}
      result={hits}
    />
    <ToolCallCard
      name="fetch_page"
      icon={<IconFileText size={14} />}
      summary="Reading hubspot.com/pricing"
      status={fetchCall.status}
      startedAt={fetchCall.startedAt}
      duration={fetchCall.duration}
      args={{ url: "https://www.hubspot.com/pricing/sales", timeout_ms: 8000 }}
      error="Request timed out after 8s – hubspot.com didn't respond."
      onRetry={() => retryToolCall(fetchCall.id)}
    />
  </ToolCallGroup>
</>
```

#### Live

```tsx
<ToolCallCard
  name="fetch_page"
  summary="pipedrive.com/en/pricing"
  status={call.status}
  startedAt={call.startedAt}
  duration={call.duration}
  args={{ url: "https://www.pipedrive.com/en/pricing" }}
  error="Request timed out after 10s (ETIMEDOUT)"
  onRetry={retry}
/>
```

#### States

```tsx
<ToolCallCard
  name="search_web"
  summary="Searching for “CRM pricing 2026”"
  status="running"
  startedAt={startedAt}
  args={{ query: "CRM pricing 2026", limit: 5 }}
/>
```

#### Group

```tsx
<ToolCallGroup defaultOpen>
  <ToolCallCard name="search_web" status="success" duration={1400} />
  <ToolCallCard name="fetch_page" status="running" startedAt={startedAt} />
  <ToolCallCard name="read_file" status="running" startedAt={startedAt} />
</ToolCallGroup>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| name (required) | `string` |  | Tool name as the agent calls it, shown in mono, for example `search_web` |
| summary | `React.ReactNode` |  | Short human summary after the name; truncates with an ellipsis |
| icon | `React.ReactNode` |  | Icon before the name, a wrench by default |
| status (required) | `ToolCallStatus` |  | `running` shows a spinner and a live timer, `success` a check and the duration, `error` a mark and `labels.failed` |
| args | `unknown` |  | Arguments: objects are pretty-printed, JSON strings are parsed; the block is hidden when undefined |
| result | `unknown` |  | What the tool returned, read like `args`; other strings are shown as text |
| error | `string` |  | Error message shown in the body when `status` is `error` |
| startedAt | `number` |  | Start of the call in ms since epoch; the live timer counts from here |
| duration | `number` |  | Final duration in ms; otherwise the time measured while the card was running |
| defaultOpen | `boolean` | `false` | Initial expanded state in uncontrolled mode, `false` by default |
| open | `boolean` |  | Controlled expanded state |
| onOpenChange | `(open: boolean) => void` |  | Called when the person toggles the card, and when `openOnError` opens or closes a controlled card |
| openOnError | `boolean` | `true` | Opens the card when `status` changes to `error` and closes it on the next run unless it was toggled by hand, `true` by default; a card mounted as failed stays closed, and a controlled card is asked through `onOpenChange` |
| onRetry | `() => void` |  | Shows a Retry button next to the error; focus returns to the header of the card when it is pressed |
| collapsedLines | `number \| false` | `12` | Lines of arguments and result shown before "Show more", `12` by default, `false` shows all |
| highlighter | `SyntaxHighlighter` |  | Highlights arguments and result, the same highlighter as `CodeBlock` takes |
| labels | `Partial<ToolCallCardLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the header of a card or a group, then to Retry, the copy buttons and Show more of an open card; a closed body is skipped
- Enter / Space: Opens or closes the card or the group; presses Retry, a copy button or Show more

### Accessibility

- The header is a button with `aria-expanded` and `aria-controls`; a closed body is `inert`, so its buttons are skipped by Tab
- A polite live region announces `search_web running`, `finished` or `failed: …`; the group announces `Using tools…` and `Used 3 tools, 1 failed`
- Copy buttons are named `Copy arguments` and `Copy result` and switch to `Copied`
- A failure is the word Failed and a mark, not only red; the error text is shown once, in the body
- Pressing Retry moves focus to the header of the card, so it is not lost when the error row goes away
- The spinner, the check and the marks are `aria-hidden`; the state is in the text

### Motion

- The body grows with `grid-template-rows` 0fr → 1fr on `--ae-ease` in 380ms and fades in; the chevron turns in 360ms
- A new status rises 3px out of a blur; the success check draws itself, in the modern look on a disc that grows in; the spinner turns while the call runs
- One thing moves per card: `Waiting for result…` is plain text under the spinning header. In a running group only `Using tools…` shimmers and the spinners of its cards stand still
- Nothing shifts while a call runs: the timer shows `0s` from the first tick in tabular figures
- Copy morphs into a check; the group's tool icons pop in
- With `prefers-reduced-motion` the body, the chevron, the status and the icons switch at once, the spinner stands still and the shimmer becomes plain text; the timer keeps counting

### Responsive behavior

- Fills its container; the name takes at most 55% and the summary truncates first, the status never wraps – works down to 320px
- Arguments and result wrap long lines instead of scrolling sideways and stop after `collapsedLines` with Show more
- Touch screens get 40px headers, 52px in the modern look; Retry and the group header are 40px tall, the copy buttons 36px
- Default and modern looks, light and dark, follow the nearest `AiKitProvider`; the modern look draws the arguments and the result as flat panels with the label above

### Notes for AI

- Map tool events 1:1: `running` when the call starts, `success` or `error` with its result; pass `startedAt` from the event for an exact timer
- Write `summary` in the progressive while running (Searching…) and in the past once done (Searched…)
- Pass `args` and `result` as objects – do not stringify them; redact secrets first
- Put `ToolCallCard` elements straight into `ToolCallGroup` or into fragments; a wrapper component around a card hides it from the count, the status and the time of the header
- `ToolCallGroup` takes `children`, `label`, `duration`, `defaultOpen`, `open`, `onOpenChange`, `labels`, `className` and `style` – nothing else
- Pass `error` with the real message; the card shows it once and announces it. Wire `onRetry` to the call that runs the tool again and set `status` back to `running`
- When you control `open`, handle `onOpenChange`: the card asks through it to open on failure
- Pass the same `highlighter` you give `CodeBlock` to color arguments and results; the card has no highlighting of its own
- Size the `icon` however you like – the card draws it at its own size
- In a chat answer show the question first (`UserMessage`), then one `ToolCallGroup` for the calls of the turn with `defaultOpen`, then the answer; the group header sums them up (`Used 2 tools · 1 failed · 2.7s`), so do not add a summary line or a Run again button of your own
