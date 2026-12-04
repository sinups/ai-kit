# DiffTimeline

DiffTimeline shows what a coding agent changed in a pull request, edit by edit: lines added and removed over time, a diff bar per file and every edit's diff on hover or with the arrow keys.

- Page: https://sinups.github.io/ai-kit/docs/diff-timeline
- Group: Diff
- Import: `import { DiffTimeline } from "@sinups/ai-kit";`

### When to use

- Showing what a coding agent did to a pull request – live while it works, or as a replay afterwards
- Review screens where people want to see when the big changes happened and which files they touched

### When not to use

- Reviewing the changes line by line with accept and reject – use `DiffReview`
- Hundreds of edits or files – the rows get too thin; group them by folder first
- Comparing more than one agent – it shows one run

### Usage

```tsx
import { DiffTimeline, type DiffEdit } from "@sinups/ai-kit";

export function PullRequestRun({
  edits,
  elapsed,
  running,
}: {
  edits: DiffEdit[];
  elapsed: number;
  running: boolean;
}) {
  return (
    <DiffTimeline
      agent={{ id: "billing-agent", name: "Billing agent" }}
      context="PR #482"
      edits={edits}
      elapsed={elapsed}
      live={running}
    />
  );
}
```

### Notes

What a coding agent changed in a pull request, edit by edit. Pass every edit of the run as `edits`: `at` is seconds since the run started, then `file`, `added`, `removed` and optional `diff` lines that start with `+`, `-` or a space; mark images and other binary files with `binary`. The chart draws lines added and removed over time with the net as a dashed line; each file gets a row with one bar piece per edit. `elapsed` hides later edits, so the same data replays the run; `live` names the file being edited, twinkles the agent mark and lets the line ends breathe, and before the first edit a single quiet marker waits at zero. The scales come from all edits, so nothing rescales while the run plays. Hover the chart or focus it and press the arrow keys to open an edit with its totals and changed lines; hover a file row or tab to it to mark its edits on the baseline. A finished run without edits says so in place of the file list.

### Examples

#### Live run

```tsx
<DiffTimeline agent={agent} context="PR #482" edits={edits} elapsed={elapsed} duration={240} live={elapsed < runEnd} />
```

#### A finished run

```tsx
<DiffTimeline agent={agent} context="PR #482" edits={edits} />
```

#### Replay at a moment

```tsx
<Slider min={0} max={runEnd} value={elapsed} onChange={setElapsed} />
<DiffTimeline agent={agent} context="PR #482" edits={edits} elapsed={elapsed} duration={240} />
```

#### Waiting for the first edit

```tsx
<DiffTimeline agent={agent} context="PR #482" edits={edits} elapsed={3} duration={240} live />
```

#### More files than rows

```tsx
<DiffTimeline agent={agent} context="PR #517" edits={edits} maxRows={7} />
```

#### More removed than added

```tsx
<DiffTimeline agent={agent} context="Remove the legacy client" edits={cleanUp} />
```

#### Nothing changed

```tsx
<DiffTimeline agent={agent} context="PR #520" edits={[]} />
```

#### Narrow

```tsx
<DiffTimeline agent={agent} edits={edits} elapsed={elapsed} live={running} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agent (required) | `DiffTimelineAgent` |  | The agent that made the edits |
| context | `string` |  | Quiet text after the name, for example the pull request |
| edits (required) | `DiffEdit[]` |  | Every edit of the run; the scales come from all of them, so nothing rescales while the run plays |
| elapsed | `number` |  | Seconds since the run started, the last edit by default; later edits stay hidden |
| live | `boolean` | `false` | The agent is still writing: the mark twinkles, the line ends breathe and the status names the file |
| duration | `number` |  | Length of the time axis in seconds, the run rounded up to a minute by default |
| maxRows | `number` | `7` | File rows shown before the list scrolls, `7` by default |
| locale | `string` |  | Locale of the numbers, the locale of the runtime by default |
| labels | `Partial<DiffTimelineLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Focuses the chart, then each file row
- ArrowLeft / ArrowRight: Opens the previous or next edit
- Home / End: Opens the first or last edit
- Escape: Closes the edit
- Enter / Space: On a file row: keeps its edits marked on the chart, again to clear

### Accessibility

- The chart is one focusable group, readable edit by edit with the arrow keys; a tap opens the nearest edit and a second tap closes it
- Each file row is a toggle button with `aria-pressed`; hover, keyboard focus or a tap marks its edits on the baseline, Enter keeps them marked
- The open edit is one polite live region that stays in place while you step, so only the new file, time, totals and changed lines are read out
- The status line is live too, so the file the agent is on is announced while it works
- The header totals are read with the net, which the legend only shows
- The file list is a labeled list; the bars are decorative and the counts carry the numbers; a finished run without edits shows a row that says so
- The chart focus ring is an outline, so it stays visible in forced colors

### Motion

- While live, the line ends send out a soft halo, the removed one 400ms after the added one, and the agent mark twinkles; before the first edit one quiet marker breathes at zero
- Each file's row rises in out of a soft blur when the agent first touches it, its bar grows and every new edit's piece widens into it
- A soft wash fades in under the row of the file being edited now and glides along with it
- The edit card fades in once at the edit; stepping to the next edit slides the card, the guide line and the line ends there together in 120ms
- While live the line ends follow the run without easing, so a replay never flies across the chart
- With `prefers-reduced-motion` every animation and transition is off

### Responsive behavior

- Default: plain lines on a solid grid, monospace figures, 4px bars. Modern: 13px text with a 48px header, filled areas, totals on soft pills, a dashed grid with 11px labels, quiet net line, 6px bars, a popover card for the open edit with tinted changed lines, and a dashed line at the current moment while live
- Fills its container; the chart is drawn in pixels of its own width, so the lines stay crisp
- Below 440px the totals move under the name, folders hide and counts shorten (4.8K)
- On touch screens the file rows are 40px tall
- `maxRows` rows are shown before the list scrolls, so the card keeps one height however many files the run touches; the last visible row fades out while more rows wait below
- Colors follow the `--ae-diff-*` tokens of the nearest `AiKitProvider`, in light and dark and in both looks

### Notes for AI

- Build `edits` from the agent's real file writes: one entry per write with the seconds since the run started, the path and the added and removed line counts
- Drive `elapsed` from the run's clock while it works and set `live` until the run ends; leave `elapsed` out for a finished run
- Keep the whole list of edits in `edits` and move `elapsed` to replay; do not slice the array, or the scales jump
- Pass `diff` with a few changed lines per edit so the edit card shows what changed
