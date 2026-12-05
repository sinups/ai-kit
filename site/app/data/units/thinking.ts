import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'ThinkingTool',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { ThinkingTool } from "@sinups/ai-kit";

const part = {
  type: "tool-Thinking",
  toolCallId: "think-1",
  state: "output-available",
  input: {
    thought:
      "**Reading the request.** The team wants a two-day offsite in Lisbon.\\n\\n" +
      "**Checking the calendar.** May 21–22 is free for everyone.",
  },
};

export function Example() {
  return <ThinkingTool part={part} />;
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Render model reasoning as one row that opens into steps. The row reads `Thinking` with a running timer while the part streams and `Thought for 4s` once it is complete; the duration is measured from the first render of the part to the moment it finished, and a thought restored from history takes it from `callProviderMetadata.custom` (`startedAt` with `durationMs` or `endedAt`). The text is `part.input.thought` or a string `part.output`. Opened, every paragraph (split at blank lines, code blocks and loose lists kept whole) is one step on a timeline; the step the model is writing now carries an accent mark and its unfinished bold, code or link is closed as it streams, so no raw `**` shows. One paragraph is shown under the mark without the timeline in the default look. In the modern look the row is a 36px button sized to its content, steps are short muted lines and a `Finished thinking` line with a check closes the list once the thought is done, below the scrolled steps so a long thought still ends on it; one paragraph keeps its dot there. `defaultOpen` starts it open; `expanded` with `onToggleExpand` controls it. `labels` takes `thinking`, `thought(duration)` and `finished`; inside `AgentChat` pass the same keys as `labels.thinkingTool`, the units come from `labels.durationUnits`. For a timeline step instead of a part pass `step`, `state` and `onComplete`, or use `ThinkingCollapsed` with `duration` and `elapsed` yourself.',
      },
      {
        type: 'example',
        title: 'Steps while it thinks',
        previewId: 'ThinkingTool/streaming',
        code: `const [open, setOpen] = useState(true);

<ThinkingTool
  part={{ type: "tool-Thinking", toolCallId: "think-2", state: "input-streaming", input: { thought } }}
  expanded={open}
  onToggleExpand={() => setOpen((value) => !value)}
/>`,
      },
      {
        type: 'example',
        title: 'Running',
        previewId: 'ThinkingTool/running',
        code: `<ThinkingTool
  part={{ type: "tool-Thinking", toolCallId: "think-3", state: "input-streaming", input: { thought } }}
  defaultOpen
/>`,
      },
      {
        type: 'example',
        title: 'Finished and opened',
        previewId: 'ThinkingTool/done',
        code: `<ThinkingTool
  part={{
    type: "tool-Thinking",
    toolCallId: "think-4",
    state: "output-available",
    input: { thought },
    callProviderMetadata: { custom: { startedAt, durationMs: 6000 } },
  }}
  defaultOpen
/>`,
      },
      {
        type: 'example',
        title: 'Collapsed',
        previewId: 'ThinkingTool/collapsed',
        code: `<ThinkingTool part={part} />`,
      },
      {
        type: 'example',
        title: 'One paragraph',
        previewId: 'ThinkingTool/single',
        code: `<ThinkingTool
  part={{
    type: "tool-Thinking",
    toolCallId: "think-5",
    state: "output-available",
    input: { thought: "Reviewing component coverage and preview density before answering." },
  }}
  defaultOpen
/>`,
      },
      {
        type: 'example',
        title: 'No text yet',
        previewId: 'ThinkingTool/empty',
        code: `<ThinkingTool
  part={{ type: "tool-Thinking", toolCallId: "think-6", state: "input-streaming", input: { thought: "" } }}
/>`,
      },
      {
        type: 'example',
        title: 'Long reasoning',
        previewId: 'ThinkingTool/long',
        code: `<ThinkingTool part={longPart} defaultOpen />`,
      },
      {
        type: 'example',
        title: 'Custom labels',
        previewId: 'ThinkingTool/labels',
        code: `<ThinkingTool
  part={part}
  labels={{
    thinking: "Reasoning",
    thought: (duration) => (duration ? "Reasoned for " + duration : "Reasoned"),
    finished: "Done reasoning",
  }}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ThinkingTool: {
    whenToUse: [
      'Model reasoning shown as one row – "Thinking" while it runs, "Thought for 4s" after',
      'Transcripts where people open the reasoning only when an answer looks wrong',
      'Reasoning written in short paragraphs – each one becomes a step people can follow',
    ],
    whenNotToUse: [
      'Reasoning mixed with tool calls in one step – use `ToolGroup`',
      'A general "the agent is working" state – use `AgentStatus`',
      'Search results with their sources – use `SearchTool`; the thinking row has no source chips',
      'A plan people approve – use `PlanTool` or `PlanApproval`',
    ],
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Moves to the row once there is reasoning text; a closed panel is skipped',
      },
      { keys: ['Enter', 'Space'], action: 'Opens or closes the reasoning; focus stays on the row' },
    ],
    accessibility: [
      'The row is a real button with `aria-expanded` and `aria-controls` once there is reasoning text; before that it is plain text',
      'A closed panel is `inert` and `aria-hidden`',
      'A polite status announces the finished label, `Thought for 6s`, once a thought seen live completes; a thought restored from history is not announced',
      'The steps are an ordered list; the mark, the dots, the timeline and the modern `Finished thinking` line are `aria-hidden`, the state is in the label',
      'The focus ring follows the visible row with rounded corners, not the full width of the transcript',
      'Step text is `--ae-fg-muted` (4.5:1 or more) in both looks, and the bold lead of a step is never lighter than its text',
    ],
    motion: [
      'A three-by-three mark in the accent color twinkles in a diagonal wave (1.2s on `--ae-ease`) while the model thinks, then settles cell by cell in 420ms',
      "The label shimmers while the model thinks and the elapsed time ticks every second; the newest step's mark stands still, so only one thing loops",
      'Each new step fades up 4px in 380ms; in the modern look the timeline line also draws down to it in 420ms',
      'The panel unfolds in 380ms and the chevron turns in 360ms; on hover the chevron darkens in 160ms, and in the modern look it appears only on hover or focus, while the label dims slightly',
      'In the modern look the finished check pops in and draws itself once the thought completes',
      'With `prefers-reduced-motion` nothing moves: the mark stands at 60%, steps and lines appear at once, the shimmer becomes plain text; the elapsed time keeps counting',
    ],
    responsive: [
      'The opened reasoning scrolls inside a 320px area and its scrollbar takes its own lane instead of covering the text; the finished line stays below it; one paragraph shows without the timeline in the default look',
      'On touch screens the row is at least 40px tall and the chevron is always visible',
      'Long words and paths in a step wrap inside the column at 360px',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'The text is `part.input.thought` or a string `part.output`',
      'A thought restored from history has no live timing – put `startedAt` with `durationMs` or `endedAt` in `part.callProviderMetadata.custom` so the label shows the real duration',
      'Use `expanded` with `onToggleExpand` to control it, or `defaultOpen` to start open. `onToggleExpand` gets no argument: negate your own state in it, `() => setOpen((open) => !open)`',
      'Without any text yet the row is plain text, not a button; it becomes expandable once `input.thought` or a string `output` arrives',
      'Keep it open while the model thinks and close it shortly after it finishes, so the answer takes the focus',
      'Ask the model for short paragraphs separated by blank lines, each starting with a bold lead; each paragraph becomes a step',
      'Translate the closing line with `labels.finished`; it only shows in the modern look',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ThinkingTool',
      description:
        'In the Modern look the row is a 36px button sized to its content with a 16px mark whose squares sit 1.5px apart, a chevron with a 1.1 stroke that shows on hover and focus (always on touch) and a 13px elapsed time; steps are 13/20 muted lines on a 16px timeline column with 5px dots, a square accent mark on the step being written and a `Finished thinking` line with a 16px check after the last step, outside the scrolled area; one paragraph keeps its dot and indent there; the timeline line draws down to a new step. In both looks: an unfinished bold, code span or link in the step being written is closed while it streams instead of showing raw `**`; a finished step keeps the muted text color and its bold lead is no longer lighter than the text; the newest dot no longer pulses; a scrollbar of a long thought no longer covers the text; the mark twinkles in a diagonal wave on the kit curve and settles cell by cell; a finished thought seen live is announced politely. New label `finished`',
    },
    {
      name: 'ToolRowBase',
      description:
        'The focus ring of an expandable row follows the visible row with rounded corners instead of the full-width button; on touch screens an expandable row is 40px tall and its chevron always visible; on hover the chevron darkens. New optional `announcement` prop: a polite status outside the button. New tokens for the height, padding, gap, icon, chevron size and stroke, and button width of a row',
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  'thinking-tool': '500px',
  'ThinkingTool/streaming': '500px',
  'ThinkingTool/running': '380px',
  'ThinkingTool/done': '460px',
  'ThinkingTool/collapsed': '140px',
  'ThinkingTool/single': '200px',
  'ThinkingTool/empty': '120px',
  'ThinkingTool/long': '540px',
};
