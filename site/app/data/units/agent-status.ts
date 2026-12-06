import type {
  UnitChangelog,
  UnitDocs,
  UnitGuides,
  UnitHeights,
} from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "AgentStatus",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { AgentStatus } from "@sinups/ai-kit";

export function Example() {
  return (
    <AgentStatus
      startedAt={turnStartedAt}
      tokens={receivedTokens}
      lastActivityAt={lastChunkAt}
      labels={{ stalled: "Waiting for response" }}
      onStop={stop}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'Show that the agent is working: a shimmering label, live elapsed time and received tokens. Update `lastActivityAt` on every streamed chunk; when nothing arrives for `stallAfterMs` (3 seconds by default) the line turns into a quiet notice — a warning-tinted plate with its own icon, not red error text, because waiting is a hint and not a failure. `labels.stalled` writes the sentence, `onStop` puts the Stop button inside the plate and `stalledActions` adds your own buttons next to it, for example "Ask again". The plate keeps the height of the working line (`--ae-status-row-height`), so the transcript does not jump when one replaces the other. Set `paused` while tools run, since silence is expected then. Change `label` as the agent moves between phases (tool calls, retrieval, writing): the old label rolls up and out, the new one rolls in and the line glides to its new width. Set `done` when the first token arrives: the spinner turns into a check and the label into `labels.done` (`Thought for {duration}`, or `labels.doneShort` without `startedAt`); the text is frozen at that moment. `variant="pill"` puts the status in a small card that sizes to its label, for the line under a question; a pill shows no ticking time or tokens, so it never changes width on its own, and the time appears once in the done label — `withMeta` brings both back. `size="sm"` makes the pill 26px with 12px text for a line inside a message. `withSpinner={false}` drops the spinner. The line never grows past its container: the token count gives way first, then the label ends with "…" and shows its full text as a `title`; the time, Stop and your actions keep their size.',
      },
      {
        type: "example",
        title: "Under the question",
        previewId: "AgentStatus/under-message",
        code: `const phases = ["Thinking", "Searching the web", "Reading sources", "Writing response"];

<UserMessage message={question} />
<AgentStatus
  variant="pill"
  label={phases[phase]}
  startedAt={startedAt}
  paused
  done={firstTokenArrived}
/>`,
      },
      {
        type: "example",
        title: "Live and stalled",
        previewId: "AgentStatus/live",
        code: `<AgentStatus
  startedAt={startedAt}
  tokens={tokens}
  lastActivityAt={lastActivityAt}
  labels={{ stalled: "Waiting for response" }}
  onStop={stop}
/>`,
      },
      {
        type: "example",
        title: "Phases, then done",
        previewId: "AgentStatus/phases",
        code: `<AgentStatus
  variant="pill"
  size="md"
  label={phases[phase]}
  startedAt={startedAt}
  paused
  done={firstTokenArrived}
/>`,
      },
      {
        type: "example",
        title: "States",
        previewId: "AgentStatus/states",
        code: `<AgentStatus variant="pill" label="Searching the web" />
<AgentStatus variant="pill" size="sm" label="Reading sources" />
<AgentStatus variant="pill" startedAt={startedAt} paused done />
<AgentStatus label="Thinking" startedAt={startedAt} tokens={1840} paused />
<AgentStatus label="Writing response" withSpinner={false} paused />
<AgentStatus
  startedAt={startedAt}
  lastActivityAt={lastChunkAt}
  tokens={1840}
  labels={{ stalled: "Waiting for response" }}
  onStop={stop}
/>`,
      },
      {
        type: "example",
        title: "Your actions while stalled",
        previewId: "AgentStatus/stalled-actions",
        code: `<AgentStatus
  startedAt={startedAt}
  lastActivityAt={lastChunkAt}
  labels={{ stalled: "No reply for a while" }}
  onStop={stop}
  stalledActions={
    <Button size="compact-xs" variant="subtle" color="gray" onClick={askAgain}>
      Ask again
    </Button>
  }
/>`,
      },
      {
        type: "example",
        title: "Long labels and narrow widths",
        previewId: "AgentStatus/narrow",
        code: `<NarrowFrame>
  <AgentStatus variant="pill" label="Reading the quarterly revenue workbook and the notes from the last review" />
  <AgentStatus label="Reading the quarterly revenue workbook…" startedAt={startedAt} tokens={12_400} paused />
  <AgentStatus
    startedAt={startedAt}
    lastActivityAt={lastChunkAt}
    tokens={1640}
    labels={{ stalled: "Waiting for response" }}
    onStop={stop}
  />
</NarrowFrame>`,
      },
      {
        type: "example",
        title: "Paused while tools run",
        previewId: "AgentStatus/paused",
        code: `<AgentStatus label="Running tools" startedAt={startedAt} paused />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  AgentStatus: {
    whenToUse: [
      "The working line while the agent thinks or streams: label, elapsed time and tokens",
      "Walking through real phases of a turn – thinking, a tool call, reading, writing – and settling on a check",
      "A small pill under the question while the answer has not started, with the time said once when it is done",
      "Telling people when nothing has arrived for a while, with Stop and your own actions",
    ],
    whenNotToUse: [
      "The summary after a turn – use `TurnSummary`",
      "A label that only needs to shimmer – use `TextShimmer`",
      "Status of background tasks – use `TaskStatusPill`",
      "Progress with known steps the person should see all at once – use `ProgressTracker`",
      "A failed request – use `ErrorMessage`; the stalled plate is a hint that may still resolve, not an error",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action:
          "Moves to Stop and to your stalled actions; the status itself is not focusable",
      },
      { keys: ["Enter", "Space"], action: "On Stop: calls `onStop`" },
    ],
    accessibility: [
      'The label sits in a polite `role="status"`: each new phase and the done label are read once; the label rolling out is `aria-hidden` and with reduced motion it is not rendered at all',
      "The spinner and the check are `aria-hidden`; elapsed time and tokens too, so ticking seconds are not read",
      "The stalled state shows a warning icon, a tinted plate and its own text in `labels.stalled`, not color alone",
      'A label cut with "…" carries its full text as a `title`; screen readers always get the full text',
      "On touch screens Stop and the kit buttons in `stalledActions` are at least 40px tall",
    ],
    motion: [
      "Eight rays fade one after another in 800ms, so the spinner turns without rotating",
      "A light sweeps over the label in 1.6s while it works; several shimmers on screen share one phase",
      "A new label rolls up and blurs out the old one in 320–460ms on `--ae-ease`, and the line glides to its new width in 460ms",
      "Done: the spinner turns a little and shrinks away, the check grows in and draws itself in 360ms, the shimmer stops",
      "The plate fades its tint and its text color in together in 150ms on `--ae-ease` when the status stalls",
      "With `prefers-reduced-motion` labels switch instantly, the rays stand still at an even tint, the shimmer stops and the check appears drawn",
    ],
    responsive: [
      "Keeps the height of `--ae-status-row-height`, so swapping the working line and the stalled plate doesn't move the transcript",
      'Never grows past its container: the token count gives way first, then the label ends with "…" and shows its full text in a tooltip; the time, Stop and your actions keep their size',
      "The pill sizes to its label and does not change width while it works; it changes only when the label changes",
      "Default look: the pill is a card on `--ae-bg` with the control radius and 14px text. Modern look: a white card on the tool surface, 8px corners, 13/20 text with slightly tighter tracking and the accent blue of the look",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Map `label` to real events – tool calls, retrieval, the first token – not to a timer",
      "Set `done` when the first token arrives, then swap the line for the streamed message shortly after",
      "Update `lastActivityAt` on every streamed chunk; `stallAfterMs` (3000 by default) is measured from it",
      "Set `paused` while tools run, since silence is expected then",
      'Use `variant="pill"` under the user\'s question and the plain line at the end of a transcript; pass `withMeta` only when the pill must tick',
      'Use `size="sm"` for a status inside a message bubble or next to a button',
      "Pass it as `workingRow` of `AgentChat` to replace the default working line",
      "The rays and the check are `--ae-accent`, the same color as every running sign of the kit; the stalled icon is `--ae-warning-mark` (the warning color when the look does not set it). Elapsed time is printed by `formatElapsedTime`: `7s`, `1m 12s`, nothing under a second",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "AgentStatus",
      description:
        "Modern look: the stalled warning icon is `--ae-warning-mark`, the color of every other waiting sign of the kit. Default unchanged (the token is unset there)",
    },
    {
      name: "AgentStatus",
      description:
        'Fix: The line no longer spills out of narrow containers (in both looks): it is never wider than its parent, the time, Stop and stalled actions keep their size, the token count gives way first and a long label ends with "…" instead of being cut mid-letter; the full text is a title only when the label is cut. The stalled plate keeps its 28px height at 360px instead of wrapping to two lines. The elapsed time and the token count use the muted text color, which reaches 4.5:1, instead of the subtle one (about 2.5:1 in light). The text color of the stalled plate now arrives with its tint in 150ms instead of 2 seconds. With reduced motion the leaving label is not kept in the page and all spinner rays stand at one even tint. The pill no longer ticks time and tokens (`withMeta` brings them back), so it does not jump in width after the first second; new `size="sm"` (26px, 12px text). The spinner and the check are drawn with thinner strokes, the spinner turns a little as it gives way to the check and labels roll a little further. In the Modern look the pill sits on the tool surface with 8px corners and the text has slightly tighter tracking. Tokens --ae-agent-status-letter-spacing, -pill-radius and -pill-bg',
    },
    {
      name: "AgentStatus",
      description:
        "Fix: A finished status stops listening to the clock: a transcript of done lines no longer re-renders every 500ms. The stalled plate fades in on `--ae-ease` instead of the browser ease",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "agent-status": "420px",
  "AgentStatus/under-message": "260px",
  "AgentStatus/live": "200px",
  "AgentStatus/phases": "240px",
  "AgentStatus/states": "340px",
  "AgentStatus/stalled-actions": "160px",
  "AgentStatus/narrow": "240px",
  "AgentStatus/paused": "160px",
};
