import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "DiffTimeline",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { DiffTimeline, type DiffEdit } from "@sinups/ai-kit";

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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "What a coding agent changed in a pull request, edit by edit. Pass every edit of the run as `edits`: `at` is seconds since the run started, then `file`, `added`, `removed` and optional `diff` lines that start with `+`, `-` or a space; mark images and other binary files with `binary`. The chart draws lines added and removed over time with the net as a dashed line; each file gets a row with one bar piece per edit. `elapsed` hides later edits, so the same data replays the run; `live` names the file being edited, twinkles the agent mark and lets the line ends breathe, and before the first edit a single quiet marker waits at zero. The scales come from all edits, so nothing rescales while the run plays. Hover the chart or focus it and press the arrow keys to open an edit with its totals and changed lines; hover a file row or tab to it to mark its edits on the baseline. A finished run without edits says so in place of the file list.",
      },
      {
        type: "example",
        title: "Live run",
        previewId: "DiffTimeline/live",
        code: `<DiffTimeline agent={agent} context="PR #482" edits={edits} elapsed={elapsed} duration={240} live={elapsed < runEnd} />`,
      },
      {
        type: "example",
        title: "A finished run",
        previewId: "DiffTimeline/finished",
        code: `<DiffTimeline agent={agent} context="PR #482" edits={edits} />`,
      },
      {
        type: "example",
        title: "Replay at a moment",
        previewId: "DiffTimeline/moment",
        code: `<Slider min={0} max={runEnd} value={elapsed} onChange={setElapsed} />
<DiffTimeline agent={agent} context="PR #482" edits={edits} elapsed={elapsed} duration={240} />`,
      },
      {
        type: "example",
        title: "Waiting for the first edit",
        previewId: "DiffTimeline/waiting",
        code: `<DiffTimeline agent={agent} context="PR #482" edits={edits} elapsed={3} duration={240} live />`,
      },
      {
        type: "example",
        title: "More files than rows",
        previewId: "DiffTimeline/many-files",
        code: `<DiffTimeline agent={agent} context="PR #517" edits={edits} maxRows={7} />`,
      },
      {
        type: "example",
        title: "More removed than added",
        previewId: "DiffTimeline/net-negative",
        code: `<DiffTimeline agent={agent} context="Remove the legacy client" edits={cleanUp} />`,
      },
      {
        type: "example",
        title: "Nothing changed",
        previewId: "DiffTimeline/empty",
        code: `<DiffTimeline agent={agent} context="PR #520" edits={[]} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "DiffTimeline/narrow",
        code: `<DiffTimeline agent={agent} edits={edits} elapsed={elapsed} live={running} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  DiffTimeline: {
    whenToUse: [
      "Showing how one agent changed a pull request over time: which files, in what order, how many lines per edit",
      "A live panel next to a running coding agent, where the current file and the growing totals matter",
      "Replaying a finished run at a chosen moment with a slider bound to `elapsed`",
    ],
    whenNotToUse: [
      "Reviewing the changes themselves with accept or reject – use `DiffReview`",
      "The final list of changed files with status and line counts, without time – use `DiffFileList`",
      "Only the `+`/`−` totals of a change – use `DiffStats`",
      "The diff of one edit – use `DiffView` or `EditTool`",
      "Timing of tool calls and spans rather than edited lines – use `TraceWaterfall`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Focuses the chart, then each file row" },
      { keys: ["ArrowLeft", "ArrowRight"], action: "Opens the previous or next edit" },
      { keys: ["Home", "End"], action: "Opens the first or last edit" },
      { keys: ["Escape"], action: "Closes the edit" },
      {
        keys: ["Enter", "Space"],
        action: "On a file row: keeps its edits marked on the chart, again to clear",
      },
    ],
    accessibility: [
      "The chart is one focusable group, readable edit by edit with the arrow keys; a tap opens the nearest edit and a second tap closes it",
      "Each file row is a toggle button with `aria-pressed`; hover, keyboard focus or a tap marks its edits on the baseline, Enter keeps them marked",
      "The open edit is one polite live region that stays in place while you step, so only the new file, time, totals and changed lines are read out",
      "The status line is live too, so the file the agent is on is announced while it works",
      "The header totals are read with the net, which the legend only shows",
      "The file list is a labeled list; the bars are decorative and the counts carry the numbers; a finished run without edits shows a row that says so",
      "The chart focus ring is an outline, so it stays visible in forced colors",
    ],
    motion: [
      "While live, the line ends send out a soft halo, the removed one 400ms after the added one, and the agent mark twinkles; before the first edit one quiet marker breathes at zero",
      "Each file's row rises in out of a soft blur when the agent first touches it, its bar grows and every new edit's piece widens into it",
      "A soft wash fades in under the row of the file being edited now and glides along with it",
      "The edit card fades in once at the edit; stepping to the next edit slides the card, the guide line and the line ends there together in 120ms",
      "While live the line ends follow the run without easing, so a replay never flies across the chart",
      "With `prefers-reduced-motion` every animation and transition is off",
    ],
    responsive: [
      "Default: plain lines on a solid grid, monospace figures, 4px bars. Modern: 13px text with a 48px header, filled areas, totals on soft pills, a dashed grid with 11px labels, quiet net line, 6px bars, a popover card for the open edit with tinted changed lines, and a dashed line at the current moment while live",
      "Fills its container; the chart is drawn in pixels of its own width, so the lines stay crisp",
      "Below 440px the totals move under the name, folders hide and counts shorten (4.8K)",
      "On touch screens the file rows are 40px tall",
      "`maxRows` rows are shown before the list scrolls, so the card keeps one height however many files the run touches; the last visible row fades out while more rows wait below",
      "Colors follow the `--ae-diff-*` tokens of the nearest `AiKitProvider`, in light and dark and in both looks",
    ],
    notesForAi: [
      "Pass every edit of the run in `edits`, also the ones after `elapsed`: the scales and the axis come from all of them, so the chart does not rescale while the run plays. Order does not matter, the component sorts by `at`",
      "`at` is seconds since the run started, not a timestamp; convert `Date` values with `(time - runStart) / 1000`",
      "Drive `elapsed` and `live` from the agent's real events (the time of the last tool result, the run state), not from a timer; omit `elapsed` for a finished run",
      "Set `duration` to the expected length of a live run, so the axis does not grow minute by minute; without it the axis is the run rounded up to a minute",
      "`diff` is optional and only the first four lines appear in the edit card; send lines that start with `+`, `-` or a space",
      "For an image or other binary file send `binary: true` with `added: 0` and `removed: 0`",
      "`agent.id` picks the pixel mark, so keep it stable for the same agent",
      "Labels: `waiting`, `editing`, `done(edits, time)`, `across(files)`, `added`, `removed`, `net`, `binary`, `none`, `files`, `chart(agent)`; numbers follow `locale`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "DiffTimeline",
      description:
        "Default: the card takes `--ae-tool-radius` (10px) like the other diff cards instead of the 16px composer radius, and rows fade on `--ae-ease`. Modern look follows the affectUI diff timeline: the card on the tool surface, a 48px header centered on a 12px agent mark with unlit cells hidden at rest, 13px text on a 20px line with 12.5px paths, the context and folders at the muted level so they read at 4.5:1, a darker removed total on its pill, 11px scale and axis labels at the muted level, 1.5px lines with 6px ends in a 1.5px ring, a 1px net line, 20% and 14% fills, a dashed line at the current moment once the first edit lands, 5px marks on the baseline, file rows with a 6px radius and a 7ch count column, zero counts and the binary label at the muted level, a square mark for binary files, a 6px legend under the rows, and the edit card as a popover with a 12px medium path and deltas and changed lines on green and red tints with the sign in its own column. In both looks: before the first edit of a live run one quiet marker waits at zero instead of three colored dots, and a replay no longer sends the line ends flying across the chart; the edit card stays in place and slides with the guide line and the line ends in 120ms when you step, instead of popping in again on every edit; the bar of a hovered or pinned file stays bright unless an edit of it is open; the binary mark is a whole 6px circle; marks on the baseline are red for an edit that only removes lines and gray for a binary file; keyboard focus on a file row marks its edits like hover; a long path in a file row hides its folder before its file name; the net is read with the header totals; a finished run without edits says No files changed; the list fades at the bottom while more rows wait below; the wash under the current file fades in; the live halo and twinkle loop smoothly; file rows are 40px tall on touch screens; the chart focus ring is an outline that shows in forced colors. New label `none`",
    },
  ],
  components: ["DiffTimeline"],
};

export const heights: UnitHeights = {
  "diff-timeline": "800px",
  "DiffTimeline/live": "800px",
  "DiffTimeline/finished": "720px",
  "DiffTimeline/moment": "800px",
  "DiffTimeline/waiting": "720px",
  "DiffTimeline/many-files": "720px",
  "DiffTimeline/net-negative": "640px",
  "DiffTimeline/empty": "480px",
  "DiffTimeline/narrow": "800px",
};
