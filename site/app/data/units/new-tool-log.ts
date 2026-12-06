import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'ToolCallLog',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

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
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          "Use ToolCallLog to debug an agent run call by call, like the Network tab of the browser developer tools. Every LLM completion and every tool invocation is one `ToolCallLogCall` with times in ms from the start of the run (`start`, and `end` once it finished): the model or the full tool name in `name`, what it was for in `detail`, `kind` (`llm` or `tool`) and `status` (`queued`, `running`, `success`, `error`). The chips filter by All, LLM, Tools, Errors and Retries and show their counts; the search matches the name, the detail, the agent and the code. The columns are Name, Agent (`agentId` → `agents`, drawn with `AgentAvatar`), Size (tokens for LLM calls from `tokensIn` + `tokensOut`, bytes for tool calls from `bytes`), Time and Waterfall, and every head sorts. The overview strip above the table shows the whole run, one line per call. Clicking a row, or Enter on it, opens its details next to the list: Request (`request` as pretty-printed JSON in `CodeBlock`, or against the tool's input schema in `SchemaValues` when you pass `requestSchema`), Response (the `error` sentence and `response`), Timing (the start offset and the `phases`: queued, waiting for the first token, streaming or tool execution) and Retries (the earlier `retries`). A failed call shows its `code` as a badge on the row, a retried one `×N`. Running calls end at `now`; pass `now` from your own run clock, or `startedAt` and the log keeps its own clock while calls run. The footer sums the calls, failures, tokens (only while an LLM call is shown) and run time of what is shown and says Live while anything runs (`live` overrides it). The filter, the search, the sort and the open call work controlled or uncontrolled; `rows` sets how many rows show before the list scrolls, and the height never changes. States: `loading` shows skeleton rows, an empty `calls` says that there are no calls yet, a filter without results offers Clear filters, `error` with `onRetry` shows an error row with Retry. Durations and offsets read like every tool duration in the kit (`formatToolDuration`: `400ms`, `7.5s`, `12s`, `1m 5s`), so a call shows the same time here, in `ToolCallCard` and in `TraceWaterfall`; `labels.units` changes the suffixes. `toolCallLogCallFromPart(part, { start, end, agentId })` turns an AI SDK tool part into a row; `labels` changes every text.",
      },
      {
        type: 'example',
        title: 'Live run',
        previewId: 'ToolCallLog/live',
        code: `const [calls, setCalls] = useState<ToolCallLogCall[]>([]);
const [now, setNow] = useState(0);

agent.on("call:start", (call) => setCalls((list) => [...list, { ...call, status: "running" }]));
agent.on("call:end", (done) => setCalls((list) => list.map((call) => (call.id === done.id ? done : call))));
agent.on("tick", (ms) => setNow(ms));

<ToolCallLog calls={calls} agents={agents} now={now} title="Release run" />`,
      },
      {
        type: 'example',
        title: 'Failures and retries',
        previewId: 'ToolCallLog/failures',
        code: `<ToolCallLog
  calls={calls}
  agents={agents}
  defaultFilter="error"
  defaultOpenId="c16"
  rows={8}
/>`,
      },
      {
        type: 'example',
        title: 'Controlled filter and details',
        previewId: 'ToolCallLog/controlled',
        code: `const [filter, setFilter] = useState<ToolCallLogFilter>("llm");
const [openId, setOpenId] = useState<string | null>("c14");

<ToolCallLog
  calls={calls}
  agents={agents}
  filter={filter}
  onFilterChange={setFilter}
  openId={openId}
  onOpenChange={(id) => setOpenId(id)}
/>`,
      },
      {
        type: 'example',
        title: 'Loading, empty and error',
        previewId: 'ToolCallLog/states',
        code: `<ToolCallLog calls={[]} loading rows={5} />
<ToolCallLog calls={[]} rows={5} />
<ToolCallLog calls={[]} rows={5} error="Could not load the calls of this run." onRetry={reload} />`,
      },
      {
        type: 'example',
        title: 'Narrow, long names',
        previewId: 'ToolCallLog/narrow',
        code: `<div style={{ width: 360 }}>
  <ToolCallLog calls={calls} agents={agents} rows={8} />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ToolCallLog: {
    whenToUse: [
      'Debugging an agent run call by call – every LLM and tool call as a row, like the Network tab of the browser developer tools',
      'Finding the slow, failed or retried calls: filter to errors or retries, sort by time or size, and open one for its request, response and timing',
      'Watching a run live – new calls appear at the bottom and running calls grow until they finish',
    ],
    whenNotToUse: [
      'A single tool call inside a chat message – use `ToolCallCard` or `ToolGroup`',
      'Who called whom, as a tree of agents and subagents – use `AgentTree`',
      'What an agent changed in other systems, with undo – use `ChangeLedger`',
      'Asking for permission before a call runs – use `ToolApprovalCard` or `ApprovalQueue`',
      'Totals of tokens and cost without the calls – use `UsagePanel` or `ContextUsage`',
    ],
    keyboard: [
      {
        keys: ['Tab'],
        action:
          'Moves from the filter chips to the search, the column heads, the list (one stop for all rows) and the open details',
      },
      {
        keys: ['←', '→'],
        action:
          'Pick a filter chip; in the details, move between Request, Response, Timing and Retries',
      },
      {
        keys: ['↑', '↓'],
        action: 'Move to the previous or next row; with the details open they follow the row',
      },
      { keys: ['PageUp', 'PageDown'], action: 'Move by the rows in view' },
      { keys: ['Home', 'End'], action: 'Move to the first or the last row' },
      {
        keys: ['Enter', 'Space'],
        action: 'Open the details of the focused row; on a column head, sort by it',
      },
      {
        keys: ['Esc'],
        action: 'Close the details and put focus back on the row; in the search field, clear it',
      },
    ],
    accessibility: [
      'The list is a `grid` named by `title`; the column heads are `columnheader` with `aria-sort` and a button inside',
      'Only one row is in the tab order; each row reads as one line – "shell.run npm test -- billing, Tool call by Test Runner, Failed exit 1, Retried once, 9.8s" – and the open row is `aria-selected`',
      'The filter chips are a radio group named "Filter calls by kind" with their counts in the names',
      'The details are a region named by the call; their tabs are Mantine tabs, the bodies are focusable code blocks with a Copy button',
      'A hidden status line announces the shown and total calls and the failures when they change; the ticking run time is not announced',
      'The details title is not a heading, so the log adds nothing to the outline of the host page',
      'Colour never carries meaning alone: a failed row shows its code and says Failed, a retried row says Retried; the overview strip and the bars are hidden from screen readers',
      'Focus rings show only for the keyboard; rows, chips, sort heads and Close have a 40px touch target on touch screens; in forced colors the card, the strip and the open row get real borders',
    ],
    motion: [
      'A call that arrives fades in from 4px below (220ms on `--ae-ease`) and its bar grows from its start (320ms); the rows of the first render do not move',
      'The details slide in from 8px on the right while fading in (260ms)',
      'The selected filter glides to the picked chip (theme, 320ms); row hover and the open row change colour in 140ms on `--ae-ease`',
      'The only endless motion is the Live mark in the footer; running bars do not shimmer',
      'Reduced motion turns it off: rows, bars and the details appear at once, the Live mark stands still',
    ],
    responsive: [
      'Fills the width of its container and never scrolls sideways; the list height is fixed by `rows`, so nothing jumps while calls stream in',
      'Narrower than 700px the Agent column goes; narrower than 520px the Size column and the detail text go, Time and Waterfall take fixed narrow tracks so the name keeps the rest, the chips close up to fit all five with counts and the search takes its own row; narrower than 260px the chip counts go; narrower than 300px the Waterfall column goes too (the overview strip still shows the run) and only the name and the time stay; a time label of the overview strip that does not fit before its end is left out whole, the tick line stays',
      'From 640px the details open next to the list (2 : 3, the list at least 340px); with the details open the list keeps Name and Agent, or Name and Time when it is narrower than 400px, and a name never shrinks below 6 characters',
      'Narrower than 640px the details take the whole width and Close or Esc brings the list back',
      'On touch screens rows grow to 40px; narrower than 460px the footer drops the tokens total and stays on one line',
      'Long names end in … with the full name on hover; sizes and tokens shorten to `24.8 KB` and `65.9k`',
    ],
    notesForAi: [
      'Add one `ToolCallLogCall` per LLM completion or tool invocation with a stable `id` and times in ms from the start of the run; leave `end` out while it runs and pass the run clock as `now`',
      'Give LLM calls the model as `name` and what it was for as `detail`; give tool calls the full tool name, e.g. `github.search_code`, and the argument as `detail`',
      'Fill `tokensIn` and `tokensOut` for LLM calls and `bytes` for tool calls; set `phases.waiting` to the time to the first token when you have it',
      'Keep `request` and `response` as the real payloads – objects or JSON strings are pretty-printed – and put one human sentence in `error`',
      'Put earlier attempts in `retries` (oldest first) instead of separate rows; set `code` to the HTTP status or the exit code',
      'For AI SDK tool parts use `toolCallLogCallFromPart(part, { start, end, agentId })`; pass `requestSchema` (the MCP `inputSchema`) to show the arguments against their schema',
      'Use one log per run; for a single call in the transcript use `ToolCallCard`',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ToolCallLog',
      description:
        'Fix: In both looks a time label of the overview strip that has no room before the end of the strip is left out whole instead of cut at the edge (at 360px the last `1m` or `30s` was clipped); its tick line stays',
    },
    {
      name: 'ToolCallLog',
      description:
        'New log of every LLM and tool call of an agent run, like the Network tab of DevTools: filter chips All / LLM / Tools / Errors / Retries with counts, a search, an overview strip of the run, sortable columns Name, Agent, Size, Time and Waterfall, and the details of the open call – request and response in `CodeBlock` or `SchemaValues`, timing phases and retries. Controlled or uncontrolled filter, search, sort and open call; live runs through `now` or `startedAt`; loading, empty, no-match and error states; `toolCallLogCallFromPart` for AI SDK tool parts; labels for every text and 35 component tokens. Modern follows the affectUI tool calls network: a 14px card, 28px rows, 18px logo tiles, a 52px overview well, 12px bars with a hairline, teal tool calls and the detail tabs in a tray that stays on one line at 360',
    },
    {
      name: 'ToolCallLog',
      description:
        'Default change: Times follow the kit tool duration format (`formatToolDuration`), the one ToolCallCard and TraceWaterfall use: `7.5s` instead of `7.4s` (rounded, not cut), `6s` instead of `6.0s`, `1m 5s` instead of `1m 05s`, `1h 2m` instead of `1h 02m`. The same call no longer shows two different times in the card and in the log',
    },
  ],
  components: ['ToolCallLog'],
};

export const heights: UnitHeights = {
  'tool-call-log': 'clamp(620px, calc(713px - 7.7vw), 685px)',
  'ToolCallLog/live': 'clamp(620px, calc(713px - 7.7vw), 685px)',
  'ToolCallLog/failures': 'clamp(620px, calc(713px - 7.7vw), 685px)',
  'ToolCallLog/controlled': 'clamp(680px, calc(709px - 2.4vw), 700px)',
  'ToolCallLog/states': 'clamp(1420px, calc(1520px - 8.3vw), 1490px)',
  'ToolCallLog/narrow': 'clamp(610px, calc(724px - 9.5vw), 690px)',
};
