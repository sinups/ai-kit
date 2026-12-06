import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ContextCompaction",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { ContextCompaction, type ContextCompactionEntry } from "@sinups/ai-kit";

const entries: ContextCompactionEntry[] = [
  { id: "system", kind: "system", label: "System prompt", tokens: 3_400 },
  { id: "tools", kind: "tools", label: "12 tools", tokens: 8_900 },
  {
    id: "summary-1",
    kind: "summary",
    label: "Summary – upload test race found and fixed",
    tokens: 3_100,
    folded: [
      { id: "u1", kind: "user", label: "The upload test fails on CI every few runs", tokens: 500 },
      { id: "f1", kind: "file", label: "src/upload/client.ts", tokens: 17_600 },
      { id: "t3", kind: "tool", label: "run_tests · 31 passed, 1 failed", tokens: 24_800 },
    ],
  },
  { id: "t5", kind: "tool", label: "run_tests · 32 passed", tokens: 26_100 },
  { id: "a4", kind: "assistant", label: "All 32 pass – the race is gone", tokens: 1_000 },
];

export function ContextPanel({ compacting, onCompact }: { compacting: string[]; onCompact: () => Promise<void> }) {
  return (
    <div style={{ maxWidth: 460 }}>
      <ContextCompaction
        entries={entries}
        limit={200_000}
        title="Fix the flaky upload test"
        model="Claude Sonnet"
        compacting={compacting}
        onCompact={onCompact}
      />
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A card of an agent's context window: what sits in it, how close it is to compacting, and what a compaction folded. Pass `entries` oldest first, each `{ id, kind, label, tokens }` with `kind` one of `system`, `tools`, `user`, `assistant`, `tool`, `file` or `summary`, and the window size as `limit`. The header shows `title` (`Context` by default), the `model` tag and the share of the window; the bar has a slice per entry as wide as its tokens, colored by kind, and a dashed mark at `threshold` (0.8 by default), where the agent compacts on its own. From the threshold on the percentage turns amber and a `Near the limit` status appears. `used` overrides the sum of `entries` when the host counts tokens itself. While the agent compacts, pass the ids in `compacting`: the header says `Compacting 11`, those rows and slices are dimmed and the button waits. When the result comes, replace those entries with one `summary` entry whose `folded` lists them (`{ id, kind, label, tokens }`); the rows that were on screen slide up into the summary and fade, their slices shrink, and a screen reader hears `11 entries folded into a summary, 119k → 3.6k`. The summary row shows the number of entries and the struck-through size before (`tokensBefore`, or the sum of `folded`), and opens a card with the folded entries on hover, keyboard focus or a tap; a second click, tap or Enter closes it; it opens again on the next hover, or when keyboard focus leaves the row and comes back. A click focuses a row without opening the card by focus, so it closes as soon as the pointer leaves. `onCompact` adds the footer with the colors and a Compact now button; a returned promise keeps the button busy, and `error` replaces the colors with the reason the last compaction failed. `rows` sets the height of the list in rows (7): the list keeps that height whatever the number of entries, so a streamed entry or a compaction never moves the content below the card, and past that height it scrolls and follows the newest entry. `loading` placeholders and the empty `entries` message (`Nothing in the context yet`) take the same height. `withCard={false}` drops the card surface when the host panel already has one; the rows keep their hover inset and the header, bar, meta and footer move in by the same 8px, so every column lines up. All texts come from `labels`. In the Modern look the card, rows, type and colors follow the affectUI language: a 460px card with a hairline shadow, 32px rows, 13px text and one color per kind as on affectUI – system grey, tool definitions amber, your messages pink with an ink icon, the agent blue, tool results teal, files violet, summaries green – each at 3:1 or more on the card in both schemes, and 2px between the slices of the bar.",
      },
      {
        type: "example",
        title: "Live run",
        previewId: "ContextCompaction/live",
        code: `const [entries, setEntries] = useState<ContextCompactionEntry[]>(base);
const [compacting, setCompacting] = useState<string[]>([]);

async function compact() {
  const ids = entries.filter((entry) => !["system", "tools"].includes(entry.kind)).map((entry) => entry.id);
  setCompacting(ids);
  const summary = await agent.compact(ids);
  setCompacting([]);
  setEntries([...entries.filter((entry) => !ids.includes(entry.id)), summary]);
}

<ContextCompaction
  entries={entries}
  limit={200_000}
  title="Fix the flaky upload test"
  model="Claude Sonnet"
  compacting={compacting}
  onCompact={compact}
/>`,
      },
      {
        type: "example",
        title: "After a compaction",
        previewId: "ContextCompaction/summary",
        code: `<ContextCompaction
  entries={[
    system,
    tools,
    {
      id: "summary-1",
      kind: "summary",
      label: "Summary – upload test race found and fixed, download next",
      tokens: 3_100,
      folded: foldedEntries,
    },
    ...recent,
  ]}
  limit={200_000}
  title="Fix the flaky upload test"
  model="Claude Sonnet"
  onCompact={compact}
/>`,
      },
      {
        type: "example",
        title: "Near the limit",
        previewId: "ContextCompaction/near-limit",
        code: `<ContextCompaction
  entries={entries}
  limit={200_000}
  threshold={0.8}
  title="Fix the flaky upload test"
  model="Claude Sonnet"
  onCompact={() => agent.compact()}
/>`,
      },
      {
        type: "example",
        title: "Compacting",
        previewId: "ContextCompaction/compacting",
        code: `<ContextCompaction
  entries={entries}
  limit={200_000}
  title="Fix the flaky upload test"
  model="Claude Sonnet"
  compacting={["u1", "a1", "t1", "f1", "t2", "a2", "f2", "t3", "a3", "t4"]}
  onCompact={compact}
/>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "ContextCompaction/states",
        code: `<ContextCompaction entries={entries} limit={200_000} loading onCompact={compact} />

<ContextCompaction entries={[]} limit={200_000} onCompact={compact} />

<ContextCompaction
  entries={entries}
  limit={200_000}
  error="Compaction failed: the model timed out. Try again."
  onCompact={compact}
/>`,
      },
      {
        type: "example",
        title: "Narrow, long names",
        previewId: "ContextCompaction/narrow",
        code: `<div style={{ width: 360 }}>
  <ContextCompaction
    entries={entries}
    limit={200_000}
    title="Fix the flaky upload test in the download and upload clients"
    model="Claude Sonnet 4.5 (1M context)"
    rows={5}
    onCompact={compact}
  />
</div>`,
      },
      {
        type: "example",
        title: "Inside a panel",
        previewId: "ContextCompaction/in-panel",
        code: `<Paper withBorder p="md">
  <ContextCompaction entries={entries} limit={200_000} withCard={false} rows={6} />
</Paper>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ContextCompaction: {
    whenToUse: [
      "Showing what fills an agent's context during a long run, entry by entry, and how close it is to compacting",
      "Making auto-compaction visible: which entries went into the summary and how much it saved",
      "A side panel next to an agent chat or a coding agent's log, with a Compact now button",
    ],
    whenNotToUse: [
      "What fills the context by category, with files and tools to remove – use `ContextBreakdown`",
      "A small fill indicator in the composer – use `ContextUsage`",
      "Marking in the transcript where history was summarized – use `CompactBoundary` (the `compaction` message part)",
      "Choosing where to roll back or summarize from – use `RewindDialog` with `onSummarize`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "One stop for the list (on the newest entry), then Compact now" },
      { keys: ["↑", "↓"], action: "The entry before or after; its slice lights up, a summary opens its card" },
      { keys: ["Home", "End"], action: "The first or the newest entry" },
      { keys: ["Enter", "Space"], action: "On a summary: keeps its card open, or closes it when it is kept open; on the button: Compact now" },
      { keys: ["Esc"], action: "Closes the card of a summary" },
    ],
    accessibility: [
      "The card is a region named by its title; the bar is a `meter` that reads `53.9k of 200k tokens`",
      "The entries are a `list` with one tab stop that arrows move – nothing in it is selectable, so no `aria-selected`; every entry reads its kind (left out when the text already names it), its text and its tokens – a summary also the size before and the number of entries, an entry being compacted says so",
      "A summary is described (`aria-describedby`) by every entry it folded, so the content of its card reaches screen readers without opening it",
      "Starting a compaction and folding entries into a summary are announced in a polite live region",
      "The Compact now button stays focusable while a compaction runs (`aria-disabled`), so focus is not lost",
      "Focus rings show for the keyboard only and sit inside the row",
    ],
    motion: [
      "A new entry rises in at the bottom in 260 ms and its slice grows in 420 ms, on the kit curve `--ae-ease`",
      "Folding: the rows slide up into the summary and fade, their slices shrink, in 420 ms",
      "While compacting, the only moving thing is the ring of the status; rows, their icons and slices are dimmed, not shimmering – affectUI sweeps a sheen over them, the kit keeps one movement per area on purpose",
      "Row highlights change in 150 ms, the other slices and the icons of compacting rows dim in 200 ms, the percentage turns amber in 300 ms; the summary card opens with the kit menu motion",
      "Entries that come with the first data after `loading` do not animate; only later ones rise in",
      "With `prefers-reduced-motion` nothing moves: the summary simply takes the place of the entries",
    ],
    responsive: [
      "The card takes the width of its container; give it `maxWidth` (460px in the examples)",
      "Below 400px of card width the colors in the footer and the before-numbers of summaries go, and while a status shows (Compacting, Near the limit) the model tag goes too, so the title stays readable; the token line shortens with an ellipsis",
      "Labels stay on one line with an ellipsis and the full text in a tooltip",
      "On touch screens rows are 40px high and the button is 40px",
    ],
    notesForAi: [
      "Keep entry ids stable: a summary folds the on-screen entries whose ids it lists in `folded`, and only those animate",
      "Put the summary where the first folded entry was, and keep the system prompt and tool definitions out of `folded`",
      "Drive `compacting` from the agent's real compaction start and end events, not from timers; return a promise from `onCompact` for manual compaction",
      "Use `used` when the provider reports the token count; otherwise the sum of `entries` is shown",
      "In the transcript, also emit `{ type: \"compaction\", summary, tokensBefore, tokensAfter }` so `CompactBoundary` marks the place",
      "The list keeps the height of `rows` (7) even with fewer entries; inside a chat turn, where a fixed empty area reads as a gap, pass `rows` near the number of entries you expect",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ContextCompaction",
      description:
        "Modern look: the model tag next to the title is the 18px header chip with 11px text, like the counters and tags of the other chat cards (it was 20px with 12px text). Default look unchanged",
    },
    {
      name: "ContextCompaction",
      description:
        "New: a card of an agent's context window – a bar of slices as wide as their tokens with the auto-compaction mark, the entries in order, a Compacting status, and a summary row that the folded entries slide into, with a card listing them. Compact now button, loading, empty and error states, labels, keyboard navigation and Modern look tokens",
    },
  ],
  components: ["ContextCompaction"],
};

export const heights: UnitHeights = {
  "context-compaction": "540px",
  "ContextCompaction/live": "540px",
  "ContextCompaction/summary": "540px",
  "ContextCompaction/near-limit": "540px",
  "ContextCompaction/compacting": "540px",
  "ContextCompaction/states": "560px",
  "ContextCompaction/narrow": "480px",
  "ContextCompaction/in-panel": "480px",
};
