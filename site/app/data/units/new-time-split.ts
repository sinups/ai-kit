import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "TimeSplit",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { TimeSplit, type TimeSplitPart } from "@sinups/ai-kit";

const HOUR = 3_600_000;
const MINUTE = 60_000;

const week: TimeSplitPart[] = [
  { id: "working", kind: "working", ms: 24 * HOUR + 35 * MINUTE },
  { id: "tools", kind: "tools", ms: 6 * HOUR + 15 * MINUTE },
  { id: "waiting", kind: "waiting", ms: 10 * HOUR + 41 * MINUTE },
  { id: "idle", kind: "idle", ms: 3 * HOUR + 39 * MINUTE },
];

export function AgentWeek() {
  return (
    <div style={{ maxWidth: 500 }}>
      <TimeSplit parts={week} title="Support agent this week" onOpen={() => openAgentReport()} />
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use TimeSplit as a dashboard tile that says where an agent's time went over a day, a week or a run. The total sits on top in large type; under it a thin strip is split into the `parts` in the order you pass them, and under the strip every part shows its time and its share of the total. A part is `{ id, ms, kind?, label?, color? }`: `ms` is the time in milliseconds, `kind` (`working`, `tools`, `waiting`, `idle`) gives the default name from `labels` (`Working`, `Tool calls`, `Waiting on you`, `Idle`), `label` names any other part, and `color` overrides the part's color. When every part shown has its own `kind`, the color follows the kind (Working first, Tool calls second, Waiting on you third, Idle fourth), so the same kind keeps its color across tiles and orders; otherwise parts are colored by position. Shares are whole percents that always add up to 100; a part too small to round to 1% reads `<1%`. Past four parts the three largest stay in their places and the rest join one `Other (n)` part at the end. The strip has `ticks` ticks (60, between 12 and 160) and every part with time gets at least one. With `live` the agent is at work right now: the last tick of `livePart` (the first part by default) shimmers and the part is read as at work now. Every part is a toggle button. Pointing at a part with the mouse or focusing it with Tab previews it: it stays bright while the other parts, ticks and legend entries step back. A click, a tap, Enter or Space selects the part and keeps it highlighted after the pointer or the focus leaves; pressing it again or Escape clears it. The selection is uncontrolled by default and controlled with `activePart` and `onActivePartChange` (called only when the selection changes, never on hover), so a dashboard can filter another view by the selected part; `defaultActivePart` sets the first selection when uncontrolled. `icon` replaces the stopwatch before the heading. `onOpen` adds an Open button to the header. `formatDuration` formats every time (by default `45h 10m`, and days past 100 hours: `4d 12h`). `loading`, `error` with `onRetry` and an empty or all-zero `parts` have their own states; every text goes through `labels`.",
      },
      {
        type: "code",
        title: "TimeSplitPart",
        content: `type TimeSplitKind = "working" | "tools" | "waiting" | "idle";

interface TimeSplitPart {
  id: string;            // stable id; used by livePart, activePart and as the key
  ms: number;            // time in this part in milliseconds; negative or NaN counts as nothing
  kind?: TimeSplitKind;  // gives the default label: Working, Tool calls, Waiting on you, Idle
  label?: string;        // name of the part; wins over kind; the id when neither is set
  color?: string;        // any CSS color; by default the color of the kind, or of the position (1–4)
}

// The merged rest past the three largest parts has the id TIME_SPLIT_OTHER_ID ("__other");
// activePart set to the id of a merged part selects Other.
// The same split, for your own views; percents of the slices add up to 100:
declare function layoutTimeSplit(
  parts: TimeSplitPart[],
  ticks?: number,
  labels?: TimeSplitLabels,
): { total: number; ticks: number; slices: TimeSplitSlice[] };
// TimeSplitSlice: { id, partIds, label, ms, ratio, percent, ticks, start, tone, color? }`,
      },
      {
        type: "example",
        title: "Live: the agent is at work",
        previewId: "TimeSplit/live",
        code: `const [parts, setParts] = useState(week);
useEffect(() => agent.onTimeReport((report) => setParts(toParts(report))), []);

<TimeSplit parts={parts} title="Support agent today" live={agent.isWorking} onOpen={openReport} />`,
      },
      {
        type: "example",
        title: "Your own parts, more than four",
        previewId: "TimeSplit/many-parts",
        code: `<TimeSplit
  title="Research agent, last run"
  parts={[
    { id: "reading", label: "Reading sources", ms: 19_200_000 },
    { id: "search", label: "Web search", ms: 7_500_000 },
    { id: "writing", label: "Writing the report", ms: 13_200_000 },
    { id: "review", label: "Waiting for review", ms: 4_200_000 },
    { id: "compaction", label: "Compaction", ms: 1_500_000 },
    { id: "retries", label: "Retries", ms: 720_000 },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Selection linked to another view",
        previewId: "TimeSplit/linked",
        code: `const [active, setActive] = useState<string | null>("waiting");

<TimeSplit parts={week} activePart={active} onActivePartChange={setActive} />
<SessionList filter={active} />`,
      },
      {
        type: "example",
        title: "Narrow, 280px – a phone screen of 360px",
        previewId: "TimeSplit/narrow",
        code: `<div style={{ width: 280 }}>
  <TimeSplit parts={week} title="Support agent this week" onOpen={openReport} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "TimeSplit/states",
        code: `<TimeSplit parts={[]} loading title="Support agent this week" />
<TimeSplit parts={[]} title="New agent" />
<TimeSplit parts={[]} title="Support agent this week" error="Could not load the time of this agent." onRetry={reload} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  TimeSplit: {
    whenToUse: [
      "Where an agent's time went over a day, a week or a run: working, tool calls, waiting on you, idle",
      "How long an agent waited on people, to find where the team holds the agent up",
      "A dashboard tile next to other agent cards such as `UsagePanel`",
    ],
    whenNotToUse: [
      "Where the time of one run went, step by step – use `TraceWaterfall`",
      "The duration of one turn in the transcript – use `TurnSummary`",
      "Tokens and money by model – use `UsagePanel`; how full the context is – use `ContextUsage`",
      "How long the current task has been running – use `TaskElapsed` or `AgentStatus`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to Open and through the parts; the focused part is previewed while the rest step back" },
      { keys: ["Enter", "Space"], action: "On a part selects it or clears it again; on Open presses it" },
      { keys: ["Escape"], action: "On a part clears the selected part" },
    ],
    accessibility: [
      "The component is a `section` named by its heading; the parts are a list named by the heading and the total",
      "Each part is a list item holding one toggle button, read as one sentence from visually hidden text: `Working: 24h 35m, 54%`, with `at work now` for the live part; `aria-pressed` tells whether it is selected",
      "While a part has the keyboard focus, the mouse does not move the highlight away from it, so the focus ring and the highlight never point at different parts",
      "The strip and the legend repeat the parts and are hidden from screen readers",
      "Shares always add up to 100, so no part is lost to rounding; a tiny share reads `<1%`, not `0%`",
      "Time, share and name are text in the kit's muted color with a contrast of at least 4.5:1, and a kept selection never fades them: only the ticks, the squares and the part lines of the other parts step back. The text of the other parts fades only during a short preview under the mouse or the focus; color only tells the parts apart",
      "Touch screens get 40px parts; in forced colors the strip, the squares and the part lines keep their colors and the frame gets a border",
    ],
    motion: [
      "The strip draws itself from left to right when it appears (420ms on `--ae-ease`)",
      "When the time changes, the parts slide to their new widths in 320ms",
      "Previewing a part fades the other ticks, legend entries and parts in 200ms; a kept selection fades only the other ticks, squares and part lines, the text stays",
      "While the agent is at work the last tick of its part shimmers – the only endless motion in the tile",
      "Reduced motion turns it off: the strip appears at once, nothing slides or shimmers, only the fade stays",
    ],
    responsive: [
      "Fills the width of its container and adapts to that width, not to the window",
      "Below 420px of container width the legend steps aside and every part carries its own name after its share; the total and the times get smaller, and the columns size to their times so no time is cut",
      "Long names or more than four parts do the same at any width when the legend would not fit next to the total; the total is never squeezed",
      "When even then the four times do not fit side by side, the parts stack into two columns of two",
      "Names after the share end in … and the full part reads in its title. In Modern the panel keeps its 150px height while loading and when empty; in Default loading has the shape of the data and empty is shorter. An error replaces the panel with one error row and Retry, so it never sits as a box inside a box",
    ],
    notesForAi: [
      "Pass `ms` per part in milliseconds and the parts in reading order; the component sums the total, rounds the shares and merges the rest past four parts by itself",
      "For the four standard parts set `kind` (`working`, `tools`, `waiting`, `idle`) and leave `label` out – the names come from `labels` and translate with them",
      "Put the part the agent is in first or name it with `livePart`, and set `live` from the real agent state, not from a timer; update `parts` from real time reports",
      "Use `activePart` and `onActivePartChange` to filter another view by the selected part; it changes on click, tap, Enter, Space or Escape, not on hover or focus; the merged rest has the id `TIME_SPLIT_OTHER_ID`",
      "Set `kind` on every standard part so each kind keeps one color across several tiles; parts without a kind are colored by position",
      "Use `formatDuration` for other time formats and `labels` for other languages – `labels.retry` names the Retry button of `error` (left out, it comes from the chat labels of `ErrorMessage`); `onOpen` only adds the Open button, the report it opens is yours",
      "Colors are the component tokens `--ae-time-split-color-1` … `-4` (by kind: working, tools, waiting, idle) and `--ae-time-split-color-other`; set a single part's color with `color`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TimeSplit",
      description:
        "New dashboard tile with where an agent's time went: the total, a strip split into working, tool calls, waiting on you and idle (or your own parts, past four the three largest and Other), and every part's time and share; shares add up to 100 with `<1%` for tiny parts, days past 100 hours, a live part whose last tick shimmers, colors by kind, a preview on hover or focus and a selection on click, tap, Enter or Space (controlled with `activePart`), Open, loading, empty and error states, labels for every text and 39 component tokens; Modern follows the affectUI agent time split: a frame with a 48px header and a 28px tile, a 150px panel, an 18px total and 60 ticks of 20px",
    },
  ],
  components: ["TimeSplit"],
};

export const heights: UnitHeights = {
  "time-split": "300px",
  "TimeSplit/live": "340px",
  "TimeSplit/many-parts": "300px",
  "TimeSplit/linked": "340px",
  "TimeSplit/narrow": "330px",
  "TimeSplit/states": "900px",
};
