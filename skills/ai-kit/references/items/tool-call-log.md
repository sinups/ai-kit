# ToolCallLog

Use ToolCallLog to debug an agent run call by call, like the Network tab of the browser developer tools.

- Page: https://sinups.github.io/ai-kit/docs/tool-call-log
- Group: Tools
- Import: `import { ToolCallLog } from "@sinups/ai-kit";`

### When to use

- Debugging an agent run call by call – every LLM and tool call as a row, like the Network tab of the browser developer tools
- Finding the slow, failed or retried calls: filter to errors or retries, sort by time or size, and open one for its request, response and timing
- Watching a run live – new calls appear at the bottom and running calls grow until they finish

### When not to use

- A single tool call inside a chat message – use `ToolCallCard` or `ToolGroup`
- Who called whom, as a tree of agents and subagents – use `AgentTree`
- What an agent changed in other systems, with undo – use `ChangeLedger`
- Asking for permission before a call runs – use `ToolApprovalCard` or `ApprovalQueue`
- Totals of tokens and cost without the calls – use `UsagePanel` or `ContextUsage`

### Usage

```tsx
"use client";

import { ToolCallLog, type ToolCallLogAgent, type ToolCallLogCall } from "@sinups/ai-kit";
import { IconBrandGithub, IconTerminal2 } from "@tabler/icons-react";

const agents: ToolCallLogAgent[] = [
  { id: "researcher", name: "researcher", displayName: "Researcher", color: "violet" },
  { id: "runner", name: "test-runner", displayName: "Test Runner", color: "orange" },
];

const calls: ToolCallLogCall[] = [
  {
    id: "c1",
    name: "claude-opus-5.5",
    detail: "find the rounding bug",
    kind: "llm",
    status: "success",
    agentId: "researcher",
    start: 0,
    end: 4600,
    tokensIn: 3800,
    tokensOut: 600,
    phases: { queued: 40, waiting: 900 },
    request: { model: "claude-opus-5.5", messages: [{ role: "user", content: "find the rounding bug" }] },
    response: { stop_reason: "end_turn" },
  },
  {
    id: "c2",
    name: "github.search_code",
    detail: "round( in billing/",
    kind: "tool",
    status: "success",
    agentId: "researcher",
    start: 4800,
    end: 6100,
    bytes: 18_841,
    icon: <IconBrandGithub />,
    request: { q: "round( path:billing/" },
  },
  {
    id: "c3",
    name: "shell.run",
    detail: "npm test -- billing",
    kind: "tool",
    status: "error",
    code: "exit 1",
    agentId: "runner",
    start: 6400,
    end: 16_200,
    bytes: 65_741,
    icon: <IconTerminal2 />,
    error: "2 of 312 tests failed",
    retries: [{ start: 6000, duration: 380, code: 503, error: "Runner was busy" }],
  },
];

export function RunInspector() {
  return <ToolCallLog calls={calls} agents={agents} title="Run 42" />;
}
```

### Notes

Use ToolCallLog to debug an agent run call by call, like the Network tab of the browser developer tools. Every LLM completion and every tool invocation is one `ToolCallLogCall` with times in ms from the start of the run (`start`, and `end` once it finished): the model or the full tool name in `name`, what it was for in `detail`, `kind` (`llm` or `tool`) and `status` (`queued`, `running`, `success`, `error`). The chips filter by All, LLM, Tools, Errors and Retries and show their counts; the search matches the name, the detail, the agent and the code. The columns are Name, Agent (`agentId` → `agents`, drawn with `AgentAvatar`), Size (tokens for LLM calls from `tokensIn` + `tokensOut`, bytes for tool calls from `bytes`), Time and Waterfall, and every head sorts. The overview strip above the table shows the whole run, one line per call. Clicking a row, or Enter on it, opens its details next to the list: Request (`request` as pretty-printed JSON in `CodeBlock`, or against the tool's input schema in `SchemaValues` when you pass `requestSchema`), Response (the `error` sentence and `response`), Timing (the start offset and the `phases`: queued, waiting for the first token, streaming or tool execution) and Retries (the earlier `retries`). A failed call shows its `code` as a badge on the row, a retried one `×N`. Running calls end at `now`; pass `now` from your own run clock, or `startedAt` and the log keeps its own clock while calls run. The footer sums the calls, failures, tokens (only while an LLM call is shown) and run time of what is shown and says Live while anything runs (`live` overrides it). The filter, the search, the sort and the open call work controlled or uncontrolled; `rows` sets how many rows show before the list scrolls, and the height never changes. States: `loading` shows skeleton rows, an empty `calls` says that there are no calls yet, a filter without results offers Clear filters, `error` with `onRetry` shows an error row with Retry. Durations and offsets read like every tool duration in the kit (`formatToolDuration`: `400ms`, `7.5s`, `12s`, `1m 5s`), so a call shows the same time here, in `ToolCallCard` and in `TraceWaterfall`; `labels.units` changes the suffixes. `toolCallLogCallFromPart(part, { start, end, agentId })` turns an AI SDK tool part into a row; `labels` changes every text.

### Examples

#### Live run

```tsx
const [calls, setCalls] = useState<ToolCallLogCall[]>([]);
const [now, setNow] = useState(0);

agent.on("call:start", (call) => setCalls((list) => [...list, { ...call, status: "running" }]));
agent.on("call:end", (done) => setCalls((list) => list.map((call) => (call.id === done.id ? done : call))));
agent.on("tick", (ms) => setNow(ms));

<ToolCallLog calls={calls} agents={agents} now={now} title="Release run" />
```

#### Failures and retries

```tsx
<ToolCallLog
  calls={calls}
  agents={agents}
  defaultFilter="error"
  defaultOpenId="c16"
  rows={8}
/>
```

#### Controlled filter and details

```tsx
const [filter, setFilter] = useState<ToolCallLogFilter>("llm");
const [openId, setOpenId] = useState<string | null>("c14");

<ToolCallLog
  calls={calls}
  agents={agents}
  filter={filter}
  onFilterChange={setFilter}
  openId={openId}
  onOpenChange={(id) => setOpenId(id)}
/>
```

#### Loading, empty and error

```tsx
<ToolCallLog calls={[]} loading rows={5} />
<ToolCallLog calls={[]} rows={5} />
<ToolCallLog calls={[]} rows={5} error="Could not load the calls of this run." onRetry={reload} />
```

#### Narrow, long names

```tsx
<div style={{ width: 360 }}>
  <ToolCallLog calls={calls} agents={agents} rows={8} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| calls (required) | `ToolCallLogCall[]` |  | Every LLM and tool call of the run, in any order |
| agents | `ToolCallLogAgent[]` | `[]` | Names and colours of the agents that `agentId` points to |
| filter | `ToolCallLogFilter` |  | Controlled chip filter |
| defaultFilter | `ToolCallLogFilter` |  | Chip filter in uncontrolled mode, `all` by default |
| onFilterChange | `(filter: ToolCallLogFilter) => void` |  | Called when a chip is picked |
| query | `string` |  | Controlled text of the search field; it matches the name, the detail, the agent and the code |
| defaultQuery | `string` |  | Text of the search field in uncontrolled mode |
| onQueryChange | `(query: string) => void` |  | Called when the search text changes |
| sort | `ToolCallLogSort` |  | Controlled sort |
| defaultSort | `ToolCallLogSort` |  | Sort in uncontrolled mode, by start (the Waterfall column) ascending by default |
| onSortChange | `(sort: ToolCallLogSort) => void` |  | Called when a column head is pressed |
| openId | `string \| null` |  | Controlled id of the call whose details are open, `null` for none |
| defaultOpenId | `string \| null` |  | Id of the open call in uncontrolled mode |
| onOpenChange | `(id: string \| null, call?: ToolCallLogCall) => void` |  | Called with the id of the opened call and the call, or `null` when the details close |
| now | `number` |  | Clock of the run in ms from its start; running calls end here |
| startedAt | `number \| Date` |  | Epoch of the run start; without `now` the component keeps its own clock while calls run |
| live | `boolean` |  | Whether the run still goes, which shows Live in the footer; true while a call is queued or running by default |
| rows | `number` | `DEFAULT_ROWS` | Rows shown before the list scrolls, `12` by default; the height stays fixed |
| title | `string` |  | Names the list for screen readers, `labels.title` by default |
| loading | `boolean` | `false` | Shows placeholder rows while the calls load |
| error | `string` |  | Message shown instead of the rows when the calls could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| highlighter | `SyntaxHighlighter` |  | Highlighter for the request and response bodies |
| labels | `Partial<ToolCallLogLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves from the filter chips to the search, the column heads, the list (one stop for all rows) and the open details
- ← / →: Pick a filter chip; in the details, move between Request, Response, Timing and Retries
- ↑ / ↓: Move to the previous or next row; with the details open they follow the row
- PageUp / PageDown: Move by the rows in view
- Home / End: Move to the first or the last row
- Enter / Space: Open the details of the focused row; on a column head, sort by it
- Esc: Close the details and put focus back on the row; in the search field, clear it

### Accessibility

- The list is a `grid` named by `title`; the column heads are `columnheader` with `aria-sort` and a button inside
- Only one row is in the tab order; each row reads as one line – "shell.run npm test -- billing, Tool call by Test Runner, Failed exit 1, Retried once, 9.8s" – and the open row is `aria-selected`
- The filter chips are a radio group named "Filter calls by kind" with their counts in the names
- The details are a region named by the call; their tabs are Mantine tabs, the bodies are focusable code blocks with a Copy button
- A hidden status line announces the shown and total calls and the failures when they change; the ticking run time is not announced
- The details title is not a heading, so the log adds nothing to the outline of the host page
- Colour never carries meaning alone: a failed row shows its code and says Failed, a retried row says Retried; the overview strip and the bars are hidden from screen readers
- Focus rings show only for the keyboard; rows, chips, sort heads and Close have a 40px touch target on touch screens; in forced colors the card, the strip and the open row get real borders

### Motion

- A call that arrives fades in from 4px below (220ms on `--ae-ease`) and its bar grows from its start (320ms); the rows of the first render do not move
- The details slide in from 8px on the right while fading in (260ms)
- The selected filter glides to the picked chip (theme, 320ms); row hover and the open row change colour in 140ms on `--ae-ease`
- The only endless motion is the Live mark in the footer; running bars do not shimmer
- Reduced motion turns it off: rows, bars and the details appear at once, the Live mark stands still

### Responsive behavior

- Fills the width of its container and never scrolls sideways; the list height is fixed by `rows`, so nothing jumps while calls stream in
- Narrower than 700px the Agent column goes; narrower than 520px the Size column and the detail text go, Time and Waterfall take fixed narrow tracks so the name keeps the rest, the chips close up to fit all five with counts and the search takes its own row; narrower than 260px the chip counts go; narrower than 300px the Waterfall column goes too (the overview strip still shows the run) and only the name and the time stay; a time label of the overview strip that does not fit before its end is left out whole, the tick line stays
- From 640px the details open next to the list (2 : 3, the list at least 340px); with the details open the list keeps Name and Agent, or Name and Time when it is narrower than 400px, and a name never shrinks below 6 characters
- Narrower than 640px the details take the whole width and Close or Esc brings the list back
- On touch screens rows grow to 40px; narrower than 460px the footer drops the tokens total and stays on one line
- Long names end in … with the full name on hover; sizes and tokens shorten to `24.8 KB` and `65.9k`

### Notes for AI

- Add one `ToolCallLogCall` per LLM completion or tool invocation with a stable `id` and times in ms from the start of the run; leave `end` out while it runs and pass the run clock as `now`
- Give LLM calls the model as `name` and what it was for as `detail`; give tool calls the full tool name, e.g. `github.search_code`, and the argument as `detail`
- Fill `tokensIn` and `tokensOut` for LLM calls and `bytes` for tool calls; set `phases.waiting` to the time to the first token when you have it
- Keep `request` and `response` as the real payloads – objects or JSON strings are pretty-printed – and put one human sentence in `error`
- Put earlier attempts in `retries` (oldest first) instead of separate rows; set `code` to the HTTP status or the exit code
- For AI SDK tool parts use `toolCallLogCallFromPart(part, { start, end, agentId })`; pass `requestSchema` (the MCP `inputSchema`) to show the arguments against their schema
- Use one log per run; for a single call in the transcript use `ToolCallCard`
