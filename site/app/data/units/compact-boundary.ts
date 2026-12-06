import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "CompactBoundary",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { CompactBoundary } from "@sinups/ai-kit";

export function Example() {
  return (
    <CompactBoundary
      tokensBefore={182_400}
      tokensAfter={12_300}
      summary={"- Migrated the upload client\\n- Tests for backoff are green"}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'A divider in the transcript that marks where earlier history was replaced by a summary. MessageList renders it for a `{ type: "compaction", summary, tokensBefore, tokensAfter, direction, userContext }` part, also inside a system message. The label is picked by `direction` (`History summarized`, `Summarized from here`, `Summarized up to here`) or set with `label`; the token change (`182k → 12.3k tokens`) follows it and stays visible when the label is cut short. `tokensBefore` is shown only together with `tokensAfter`, and a size that is not a finite number is left out. With a `summary` or `userContext` the label is a button that unfolds the summary under the divider; `defaultExpanded` opens it on mount, and `expanded` with `onExpandedChange` hands the state to the host, for example to open the summary from a link. `labels` replaces the texts: `summarized`, `summarizedFrom`, `summarizedUpTo`, `tokens` (a template with `{tokens}`) and `userContext`. In the Modern look the summary is muted 13px text indented under the label, and the chevron is subtle.',
      },
      {
        type: "example",
        title: "With summary",
        previewId: "CompactBoundary/summary",
        code: `<CompactBoundary tokensBefore={182_400} tokensAfter={12_300} summary={summary} />`,
      },
      {
        type: "example",
        title: "Open with kept context",
        previewId: "CompactBoundary/open",
        code: `<CompactBoundary
  tokensBefore={182_400}
  tokensAfter={12_300}
  userContext="Decisions about the upload retry policy"
  summary={summary}
  defaultExpanded
/>`,
      },
      {
        type: "example",
        title: "Without summary",
        previewId: "CompactBoundary/plain",
        code: `<>
  <CompactBoundary tokensAfter={9_800} />
  <CompactBoundary label="History trimmed" />
</>`,
      },
      {
        type: "example",
        title: "Directions",
        previewId: "CompactBoundary/directions",
        code: `<>
  <CompactBoundary direction="up-to" tokensBefore={182_400} tokensAfter={12_300} summary={summary} />
  <CompactBoundary direction="from" tokensAfter={31_000} userContext="Failing test names" />
  <CompactBoundary direction="from" tokensBefore={96_000} tokensAfter={8_200} />
</>`,
      },
      {
        type: "example",
        title: "Long label in a narrow column",
        previewId: "CompactBoundary/long",
        code: `<CompactBoundary
  label="Summarized everything before the migration of the upload client"
  tokensBefore={1_240_000}
  tokensAfter={48_000}
  summary={summary}
/>`,
      },
      {
        type: "example",
        title: "In a chat",
        previewId: "CompactBoundary/in-chat",
        code: `<MessageList
  status="ready"
  messages={[
    {
      id: "s1",
      role: "system",
      parts: [
        {
          type: "compaction",
          summary,
          tokensBefore: 182_400,
          tokensAfter: 12_300,
          direction: "up-to",
          userContext: "Decisions about the upload retry policy",
        },
      ],
    },
    ...rest,
  ]}
/>`,
      },
      {
        type: "example",
        title: "Controlled",
        previewId: "CompactBoundary/controlled",
        code: `const [expanded, setExpanded] = useState(false);

<>
  <Button size="xs" variant="default" onClick={() => setExpanded((open) => !open)}>
    {expanded ? "Hide summary" : "Show summary"}
  </Button>
  <CompactBoundary
    tokensBefore={182_400}
    tokensAfter={12_300}
    summary={summary}
    expanded={expanded}
    onExpandedChange={setExpanded}
  />
</>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  CompactBoundary: {
    whenToUse: [
      "Marking the place in a transcript where earlier history was replaced by a summary",
      "Letting people read the summary and what it was asked to keep, without leaving the chat",
    ],
    whenNotToUse: [
      "Showing how full the context window is – use `ContextUsage`",
      "Showing what fills the context, group by group – use `ContextBreakdown`",
      "Choosing where to summarize – use `RewindDialog` with `onSummarize`",
      "A plain section break without a summary or token change – use Mantine `Divider`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the divider label when there is a summary" },
      { keys: ["Enter", "Space"], action: "On the divider label: shows or hides the summary" },
    ],
    accessibility: [
      "With a summary, the label is a button with `aria-expanded` and `aria-controls` pointing at the summary",
      "The closed summary is `inert` and `aria-hidden`, so Tab and screen readers skip it",
      "The token change is text (`182k → 12.3k tokens`) inside the button name; the chevron is `aria-hidden`",
    ],
    motion: [
      "The summary unfolds on the kit curve `--ae-ease`: height in 420 ms, opacity in 240 ms; the chevron turns in 360 ms",
      "The label color changes in 150 ms on hover with a mouse",
      "With `prefers-reduced-motion` the summary, the chevron and the color switch instantly",
    ],
    responsive: [
      "Only the label truncates in a narrow column; the token change stays whole next to it",
      "On touch screens the label button is at least 40px high",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      'In a chat, emit `{ type: "compaction", summary, tokensBefore, tokensAfter }` – MessageList renders it, also inside a system message',
      "`direction` picks the label (`Summarized from here`, `Summarized up to here`); `userContext` shows what the summary was asked to keep",
      "Pass both `tokensBefore` and `tokensAfter` from the compaction result; `tokensBefore` alone is not shown, and a size that is not a finite number is left out rather than printed as `NaN`",
      "The `userContext` line reads `labels.userContext` followed by a colon and the text; translate the prefix, not the punctuation",
      "To open the summary from elsewhere (a link, a restored session), control it with `expanded` and `onExpandedChange`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "CompactBoundary",
      description:
        "Modern look: the label and the token change keep the 16px line of the kit's small text instead of the computed 16.8px, so the divider sits on the same grid as TurnSummary above it. New token compact-boundary-label-line-height. Default look unchanged",
    },
    {
      name: "CompactBoundary",
      description:
        "Fix: The token change no longer disappears when the label is cut short: only the label truncates. The summary unfolds on the kit curve in 420 ms instead of 150 ms, the chevron turns in 360 ms on the kit curve, the label color fades in 150 ms on hover, and all of it stops under reduced motion. The closed summary is inert, and the button points at it with aria-controls; the summary is rendered on first open. On touch the label button is at least 40px high. New optional props expanded and onExpandedChange. A token size that is not a finite number is left out instead of printed as NaN. In the Modern look the summary is muted text indented under the label, and the chevron is subtle",
    },
  ],
  components: ["CompactBoundary"],
};

export const heights: UnitHeights = {
  "compact-boundary": "300px",
  "CompactBoundary/summary": "300px",
  "CompactBoundary/open": "320px",
  "CompactBoundary/plain": "220px",
  "CompactBoundary/directions": "380px",
  "CompactBoundary/long": "440px",
  "CompactBoundary/in-chat": "400px",
  "CompactBoundary/controlled": "340px",
};
