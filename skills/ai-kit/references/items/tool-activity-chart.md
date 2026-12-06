# ToolActivityChart

Use ToolActivityChart as a dashboard tile that says which tools an agent reached for, day by day, and how busy it was.

- Page: https://sinups.github.io/ai-kit/docs/tool-activity-chart
- Group: Settings
- Import: `import { ToolActivityChart } from "@sinups/ai-kit";`

### When to use

- Which tools an agent reached for over the last one to three weeks, and how busy it was, at a glance
- A dashboard tile next to `TimeSplit` and `UsagePanel`, live as today's calls come in
- Any count per day and per category with up to eight categories, such as runs by trigger or messages by channel

### When not to use

- The elapsed time and progress at the end of one tool row – use `ToolActivity`
- Which tools an agent may use at all – use `PermissionRulesPanel` or the tool list of `AgentEditor`
- One run's tool calls in order – use `ToolCallLog`, `ToolCallCard` or `TraceWaterfall`
- Where an agent's time went – use `TimeSplit`; tokens and money by model over a period – use `UsagePanel` or `TokenBudget`

### Usage

```tsx
"use client";

import {
  ToolActivityChart,
  toolActivityChartFromCalls,
  type ToolActivityChartCall,
} from "@sinups/ai-kit";

// One entry per tool call from your own logs: ToolPart.toolName and when it ran
declare const calls: ToolActivityChartCall[];

export function ResearchAgentTile() {
  const { tools, days } = toolActivityChartFromCalls(calls, { days: 14 });
  return (
    <div style={{ maxWidth: 500 }}>
      <ToolActivityChart
        tools={tools}
        days={days}
        title="Research agent activity"
        onOpen={() => openAgentReport()}
      />
    </div>
  );
}
```

### Data model

```tsx
interface ToolActivityChartTool {
  id: string;       // key in ToolActivityChartDay.counts
  name: string;     // tooltip and screen readers
  color?: string;   // any CSS color; by default the row's place in eight colors
}

interface ToolActivityChartDay {
  label: string;                   // under the column: "26", "Mon"; unique unless id is set
  counts: Record<string, number>;  // calls per tool id; missing, negative or NaN counts as 0
  id?: string;                     // stable key, label by default; used by activeCell
  title?: string;                  // full name in the tooltip: "Tue, Nov 26"; labels.day(label) by default
}

type ToolActivityChartCell = { toolId: string; day: string }; // day = day.id ?? day.label

// From a flat list of calls, e.g. ToolPart.toolName plus your own timestamps
declare function toolActivityChartFromCalls(
  calls: { toolName: string; at: Date | number | string; count?: number }[],
  // options.tools: every id must equal a toolName in calls, or that row stays at zero
  options?: { days?: number; now?: Date | number; tools?: ToolActivityChartTool[];
              formatLabel?: (date: Date) => string; formatTitle?: (date: Date) => string },
): { tools: ToolActivityChartTool[]; days: ToolActivityChartDay[] };

// The same sums the tile shows, for your own views
declare function layoutToolActivityChart(
  tools: ToolActivityChartTool[],
  days: ToolActivityChartDay[],
): {
  total: number;                  // calls over every day and tool
  today: number;                  // calls on the last day
  dayIds: string[];               // day ids in column order
  peak: Record<string, number>;   // busiest day of every tool, by tool id
  dots: { toolId: string; day: string; column: number; row: number; count: number; strength: number }[];
};
```

### Notes

Use ToolActivityChart as a dashboard tile that says which tools an agent reached for, day by day, and how busy it was. It is a field of dots: one row per tool in `tools`, one column per day in `days` (oldest first, the last one is today). Each dot takes its tool's color and is as strong as that day's calls against the same tool's busiest day, so a quiet tool still reads; a day without calls is a grey dot. On the left sit today's calls in a Today chip, the total over all days and tools, and a line with the number of days and tools. A tool is `{ id, name, color? }`; eight colors repeat after the eighth tool, and `color` fixes one tool's color. A day is `{ label, counts, id?, title? }`: `label` is the short text under the column (`26`, `Mon`), `counts` maps tool ids to calls, `title` names the day in the tooltip and for screen readers (`Tue, Nov 26`, by default `Day 26`), and `id` keys the day when labels repeat (weekdays over three weeks). About four day labels show, always including today. `toolActivityChartFromCalls(calls, { days, now, tools })` builds `tools` and `days` from a flat list of `{ toolName, at, count? }`: it counts calls per local day for the last `days` days (14), drops calls outside that window, orders tools by their calls unless you pass `tools`, and labels days by the day of the month. Calls are counted under their `toolName`, so when you pass `tools` every `id` must be exactly a `toolName` from the calls (`{ id: 'web_search', name: 'Web search' }`); an id that matches no toolName stays at zero. Pointing at a dot with the mouse previews it: it grows, the dots of its day and its tool stay, the rest fade, its day label shows and a tooltip gives tool, day and calls; when the field is under 200px wide there is no tooltip, the left column shows the tool, its calls and the day instead. A click or a tap picks the dot under it (the whole field is the target, which keeps it usable on touch), a second click lets go; with the keyboard the field is one tab stop where the arrow keys walk days and tools, Home and End jump to the first and the last day and Escape lets go. The picked dot is uncontrolled by default and controlled with `activeCell` and `onActiveCellChange` (`{ toolId, day }`, where `day` is the day's `id` or `label`), called on click, tap and keys but never on hover, so a dashboard can filter a call log by the picked tool and day; `defaultActiveCell` sets the first pick when uncontrolled. `icon` replaces the bolt before the heading. `onOpen` adds Open to the header. `formatValue` formats every number (`1,794`, from ten thousand `12.4k`), `labels.unit` names what a count is (`call` / `calls`; with `run` / `runs` and a matching `labels.summary` the rows can be triggers or channels instead of tools). `loading`, `error` with `onRetry` and an empty or all-zero field have their own states; every text goes through `labels`. Not to be confused with `ToolActivity`, the elapsed time at the end of a single tool row.

### Examples

#### Live: today's calls come in

```tsx
const [days, setDays] = useState(initialDays);
useEffect(() => agent.onToolCall((call) => setDays((current) => addToToday(current, call.toolName))), []);

<ToolActivityChart tools={tools} days={days} title="Research agent activity" onOpen={openReport} />
```

#### Picked dot linked to another view

```tsx
const [cell, setCell] = useState<ToolActivityChartCell | null>(null);

<ToolActivityChart tools={tools} days={days} activeCell={cell} onActiveCellChange={setCell} />
<ToolCallLog calls={calls.filter((call) => matches(call, cell))} />
```

#### Something other than tool calls: runs by trigger over three weeks

```tsx
<ToolActivityChart
  title="Runs by trigger, three weeks"
  tools={[
    { id: "schedule", name: "Schedule" },
    { id: "webhook", name: "Webhook" },
    { id: "manual", name: "Manual" },
  ]}
  days={days}  // 21 days with id, label "Mon" and title "Mon, Nov 6"
  labels={{
    unit: (count) => (count === 1 ? "run" : "runs"),
    summary: (days, triggers) => `${days}\u00a0days · ${triggers}\u00a0triggers`,
  }}
/>
```

#### Narrow, 280px – a phone screen of 360px

```tsx
<div style={{ width: 280 }}>
  <ToolActivityChart tools={tools} days={days} title="Research agent activity" onOpen={openReport} />
</div>
```

#### Loading, empty and error

```tsx
<ToolActivityChart tools={[]} days={[]} loading title="Research agent activity" />
<ToolActivityChart tools={tools} days={[]} title="New agent" />
<ToolActivityChart tools={[]} days={[]} title="Research agent activity" error="Could not load the tool activity." onRetry={reload} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tools (required) | `ToolActivityChartTool[]` |  | Tools the agent called, one row each, top to bottom; eight colors before they repeat, `color` fixes a tool's own |
| days (required) | `ToolActivityChartDay[]` |  | Days, oldest first; the last one is today. `counts` holds the calls per tool id |
| title | `React.ReactNode` |  | Heading, `labels.title` by default |
| icon | `React.ReactNode` |  | Mark on the tile before the heading, a bolt by default |
| activeCell | `ToolActivityChartCell \| null` |  | Picked dot, controlled; `null` picks none. A click, a tap, a touch drag, the arrow keys, Home and End pick a dot, Escape lets go; pointing with the mouse only previews |
| defaultActiveCell | `ToolActivityChartCell \| null` |  | Dot picked at first, uncontrolled |
| onActiveCellChange | `(cell: ToolActivityChartCell \| null) => void` |  | Called when the picked dot changes |
| onOpen | `() => void` |  | Shows Open on the top right and calls this when it is pressed |
| formatValue | `(value: number) => string` |  | Formats every number: `1,794`, from ten thousand `12.4k` by default |
| loading | `boolean` | `false` | Shows placeholders while the activity loads |
| error | `string` |  | Message shown instead of the field when the activity could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<ToolActivityChartLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to Open, then into the field of dots as one stop
- ArrowLeft / ArrowRight: Picks the dot of the day before or after; the first arrow starts at today and the first tool
- ArrowUp / ArrowDown: Picks the dot of the tool above or below on the same day
- Home / End: Picks the first or the last day of the same tool; with no dot picked yet, of the first tool
- Escape: Lets go of the picked dot

### Accessibility

- The component is a `section` named by its heading; the total, today's calls and the number of days and tools are plain text
- The field is a `grid` named by the heading, the total and the number of days, with one row per tool and a grid cell per dot; it is a single tab stop and points at the picked dot with `aria-activedescendant`, so screen readers read `Code runner, Nov 23: 22 calls` as the keys move
- The picked cell has `aria-selected`; the tooltip and the day labels repeat the cell's name and are hidden from screen readers
- Every text, including the day labels, keeps a contrast of at least 4.5:1; color only tells the tools apart, and the tooltip names the tool
- The whole field takes clicks and taps and picks the dot nearest to the pointer, so a 7px dot never has to be hit on a touch screen; dragging a finger along the field moves the pick; Open gets 40px from the theme
- While loading the panel is `aria-busy` and carries the hidden text `labels.loading`
- In forced colors the dots keep their colors and the frame and panel get a border; the tooltip is a Mantine Popover dropdown with the border of the theme

### Motion

- Dots appear in a quick diagonal wave: each grows from 30% and fades in over 260ms on `--ae-ease`, 10ms after its neighbour, the last one no later than 200ms
- A dot that lights up for the first time while the tile is open grows in once, without a delay
- The previewed or picked dot grows to 1.5 times in 200ms while the dots off its day and tool fade to 30%; its day label turns dark in 160ms and the tooltip opens with the dropdown motion of the theme; in a narrow field the readout in the left column fades in over 160ms, and not at all with reduced motion
- The arrow in Open nudges 2px on hover
- Reduced motion turns movement off: the dots appear at once and do not grow; only the fades stay

### Responsive behavior

- Fills the width of its container and adapts to that width, not to the window; the numbers and the field always stay side by side, 40% and 60%
- Below 400px of container width the columns get tighter, the total smaller and the dots 6px
- Dots shrink further when the days or tools would make them touch, so 21 days still read at 280px; keep 7 to 21 days and up to eight tools
- In Modern the panel is at least 150px tall while loading, empty and with data, and the oldest days fade out at the left edge; on error the panel gives way to an error row; in Default the panel takes the height of its content
- Below 400px of container width the line with days and tools wraps instead of being cut
- When the dot field is under 200px wide there is no tooltip: the left column swaps today and the total for the picked tool, its calls and the day, so nothing covers the header, the row or the column being read; on touch a drag along the field moves the pick from day to day while a vertical swipe still scrolls the page
- A long heading ends in … with the full text in its title; long numbers shorten (`32k`, `1.3M`)

### Notes for AI

- Pass days oldest first with the last day as today; build them with `toolActivityChartFromCalls(calls, { days: 14 })` from real tool calls (`ToolPart.toolName` plus a timestamp you store), not from random numbers
- Keep tool ids stable and in the same order across renders so every tool keeps its row and its color; pass `color` to pin a tool's color across tiles
- Give every day a `title` such as `Tue, Nov 26` and, when labels repeat (weekdays over several weeks), an `id`
- Use `activeCell` and `onActiveCellChange` to filter a call log by the picked tool and day; it changes on click, tap and keys, never on hover
- To chart something other than tool calls, use the rows for triggers or channels and set both `labels.unit` (`run` / `runs`) and `labels.summary` (`21 days · 3 triggers`); `formatValue` changes the number format; put a non-breaking space (`\u00a0`) between each number and its noun in `labels.summary`, so a narrow tile wraps the line at the dot and not inside `5 tools`. For tokens or cost by model use `UsagePanel` or `TokenBudget` instead
- With `toolActivityChartFromCalls(calls, { tools })` every `tools[].id` must equal a `toolName` in `calls`: counts are keyed by `toolName`, and an id that matches none stays at zero. Colors follow the row index, so removing or reordering a tool recolors the rows after it unless each tool has `color`
- `onOpen` only adds the Open button; the report it opens is yours. Show `loading` while fetching and `error` with `onRetry` on failure instead of an empty tile
- Colors are the component tokens `--ae-tool-activity-chart-color-1` … `-8`, the grey of an unused day is `--ae-tool-activity-chart-off`
- This is not `ToolActivity`: that one is the small elapsed-time text at the end of a tool row in the transcript
