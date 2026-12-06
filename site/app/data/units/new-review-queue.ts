import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ReviewQueue",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { ReviewQueue, type ReviewQueueItem } from "@sinups/ai-kit";

const items: ReviewQueueItem[] = [
  {
    id: "merge-511",
    title: "Merge #511 – retries for webhook delivery",
    kind: "Code change",
    agent: { name: "coder", displayName: "Coder", color: "blue" },
    model: "GPT-6 Sol",
    risk: "high",
    confidence: 0.41,
    createdAt: Date.parse("2026-12-05T11:32:00Z"),
    reason: "Deliveries time out under load – I added retries with backoff.",
    files: [{ path: "src/webhooks/deliver.ts", status: "modified", oldContent, newContent, language: "ts" }],
    flags: [{ text: "i < 10", note: "The last wait is longer than the worker's 60s timeout" }],
    sources: [{ label: "PR #511", href: pullRequestUrl }],
  },
  {
    id: "redline-72",
    title: "Redline §7.2 Limitation of liability",
    kind: "Contract clause",
    agent: { name: "legal", displayName: "Legal agent", color: "orange" },
    risk: "high",
    confidence: 0.58,
    createdAt: Date.parse("2026-12-05T11:42:00Z"),
    body: [
      "Liability is limited to the fees paid in the ",
      { text: "12 months", note: "Their last two deals were signed at 24", source: "Legal playbook §4" },
      " before the claim.",
    ],
  },
];

export function Reviews({ reviewedToday }: { reviewedToday: number }) {
  return (
    <ReviewQueue
      items={items}
      reviewed={reviewedToday}
      onDecide={(item, result) => api.decide(item.id, result)}
      onUndo={(item) => api.reopen(item.id)}
      onSkip={(item) => api.skip(item.id)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A workspace where a person signs off what agents produced, one item at a time. Pass everything that waits as `items` with stable ids: the queue sorts it (high risk first, then oldest; `order` changes that), counts the filters All, High risk and Unsure, and opens the first item. Each item says what the agent wants (`title`, `kind`), who asks (`agent`, `model`), how risky it is (`risk`, `confidence`) and since when it waits (`createdAt`). The proposal is either a text `body` – a string, or pieces where a `{ text, note, source }` piece marks a span the agent is unsure about – or `files` in the `FileChange` shape of the diff components, shown as file heads with `+N −M` and a `DiffView` that unfolds; `flags` name the expressions of a code change that worry the agent. `sources` become chips at the end. Approve, Edit, Reject and Skip sit in the footer and on single keys A, E, R and S; Reject asks for one of `reasons` (1–9), Edit turns a text body into a field and Approve with edits returns the new `text`. A decided item leaves the queue by itself and `onDecide(item, result)` gets `{ decision, reason?, text? }`; Undo (Z) brings the last one back and calls `onUndo`, so a host that drops decided items from `items` puts it back there. The head counts `reviewed` (decided before, for example today) plus the decisions made here against `total`, and shows how long the oldest item has waited: amber from 75% of `sla`, red past it.",
      },
      {
        type: "example",
        title: "A text proposal with flagged spans",
        previewId: "ReviewQueue/text",
        code: `<ReviewQueue items={items} reviewed={24} defaultSelectedId="redline-72" />`,
      },
      {
        type: "example",
        title: "High risk first",
        previewId: "ReviewQueue/high-risk",
        code: `<ReviewQueue items={items} reviewed={24} defaultFilter="high" />`,
      },
      {
        type: "example",
        title: "Your own rejection reasons",
        previewId: "ReviewQueue/reasons",
        code: `// Click Reject or press R: the reasons replace the footer, 1–4 picks one
<ReviewQueue
  items={items}
  reasons={["Wrong amount", "Against policy", "Needs a manager", "Other"]}
  onDecide={(item, { decision, reason }) => save(item.id, decision, reason)}
/>`,
      },
      {
        type: "example",
        title: "Driven by the host",
        previewId: "ReviewQueue/host",
        code: `const [items, setItems] = useState(initialItems);

<ReviewQueue
  items={items}
  reviewed={12}
  total={17}
  sla={20 * 60_000}
  onDecide={(item) => setItems((list) => list.filter((entry) => entry.id !== item.id))}
  onUndo={(item) => setItems((list) => [...list, item])}
/>`,
      },
      {
        type: "example",
        title: "All caught up",
        previewId: "ReviewQueue/done",
        code: `<ReviewQueue items={[]} reviewed={32} total={32} height={360} />`,
      },
      {
        type: "example",
        title: "Nothing to review",
        previewId: "ReviewQueue/empty",
        code: `<ReviewQueue items={[]} height={360} />`,
      },
      {
        type: "example",
        title: "Loading",
        previewId: "ReviewQueue/loading",
        code: `<ReviewQueue loading height={420} />`,
      },
      {
        type: "example",
        title: "Could not load",
        previewId: "ReviewQueue/error",
        code: `<ReviewQueue error="Could not load the review queue" onRetry={reload} height={240} />`,
      },
      {
        type: "example",
        title: "Long titles and overdue items",
        previewId: "ReviewQueue/long",
        code: `<ReviewQueue items={items} sla={45 * 60_000} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "ReviewQueue/narrow",
        code: `<div style={{ maxWidth: 360 }}>
  <ReviewQueue items={items} reviewed={24} />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ReviewQueue: {
    whenToUse: [
      "Human in the loop at volume: a person signs off what agents produced – code changes, migrations, contract edits, refunds, messages – one item after another",
      "The reviewer has to see why the agent wants it and where it is unsure, not only what it wants",
      "Review with a service level: the oldest item and the items close to their deadline must stand out",
    ],
    whenNotToUse: [
      "Approval requests of one agent run, answered with Allow once or Always allow – use `ApprovalQueue`",
      "A single request in the flow of the chat – use `ToolApprovalCard`",
      "Reviewing a multi-file diff file by file with accept and reject per file – use `DiffReview`",
      "A board of background tasks with their status – use `TasksList`",
      "A plain list with a detail pane and no decisions – use `EntityList` inside `MasterDetail`",
    ],
    keyboard: [
      { keys: ["A"], action: "Approve the open item" },
      { keys: ["E"], action: "Edit a text proposal in place" },
      { keys: ["Mod", "Enter"], action: "In the editor: approve with the edits" },
      { keys: ["R"], action: "Reject: shows the reasons" },
      { keys: ["1", "9"], action: "With the reasons shown: reject with that reason" },
      { keys: ["S"], action: "Skip to the next item without deciding; the row is marked skipped" },
      { keys: ["J", "K"], action: "Next and previous item" },
      { keys: ["F"], action: "Focus the next flagged span and show the agent's note" },
      { keys: ["Z"], action: "Undo the last decision (Mod+Z too)" },
      { keys: ["Escape"], action: "Close the reasons, the editor or a note" },
      {
        keys: ["ArrowUp", "ArrowDown"],
        action: "In the queue: move between rows; Enter or Space opens the row",
      },
    ],
    accessibility: [
      "The workspace is a region named by its title, an `h2` by default (`headingOrder` changes it, the open item's title sits one level below); the single keys work while the focus is anywhere inside and not in a text field, and every button carries `aria-keyshortcuts`",
      "The queue is a listbox; a row is read as its title, kind, risk, confidence and waiting time, and the open row is the selected option",
      "A flagged span is a focusable mark named `<text> – the agent is unsure`; its note is the description, shown on hover, focus, tap or click and F, and closed by Escape, by leaving the span or by a tap elsewhere",
      "The reasons are a labelled group (`Why?`); Escape closes them and the focus returns to Approve",
      "Decisions, skips and undos are announced politely with the new count: `Approved: Merge #511. 25 of 32 reviewed.`",
      "When the row the focus was on leaves the queue, the focus moves to the next open row; a decision made from the footer keeps the focus on Approve",
      "Risk and status are words, never a colour alone; in forced colors the open row and the flags keep an outline",
    ],
    motion: [
      "A decided row shows a check or a cross where its time was, fades and closes up in 300ms on the kit's easing",
      "The next item appears in the detail with a short rise, 220ms; an item brought back by Undo rises into its row the same way",
      "The progress bar glides to the new count in 320ms",
      "The reasons, the editor and the last decision in the head appear in 200ms; the note opens like every kit dropdown",
      "With `prefers-reduced-motion` everything changes at once; only colours still fade",
    ],
    responsive: [
      "Wide, from 640px of its own width, the queue sits on the left and the item on the right in a workspace of fixed `height` (600 by default); both columns scroll on their own",
      "Under 640px the queue goes on top, about three rows high (exactly three whole rows in Modern) and scrolling, the item follows with its natural height and the footer buttons share the width",
      "Under 420px the key hints and the button icons step aside; long paths and titles end with an ellipsis and keep the full text in `title`",
      "On touch the rows are at least 52px; buttons, Undo, filters, file heads, source links and the flagged expressions under Unsure about take 40px; key hints are hidden",
    ],
    notesForAi: [
      "Pass every waiting item with a stable `id`; the component sorts, filters and hides what was decided here. Remove an item from `items` in `onDecide` only if you also add it back in `onUndo`; the decided row still fades out where it stood",
      "A decided id stays hidden for the life of the component until Undo, even if `items` sends it again. To put a new version of the same thing back in the queue (for example a re-proposal after a rejection), give it a new `id`, or remount the component with a new `key`",
      "`createdAt` is when the item started waiting (epoch ms), not when the agent run started; `now` is only for tests and fixed screenshots",
      "For code, pass `files` as `FileChange` (`path`, `status`, `oldContent`, `newContent`, `language`); git diff output works once split into files. Put each worry in `flags` with the exact expression, not a whole line",
      "For text, pass `body` as pieces and wrap only the spans the agent is genuinely unsure about as `{ text, note, source? }`; Edit works only on `body` and returns the edited text in `result.text`",
      "`risk` sorts the queue and feeds High risk; `confidence` below `lowConfidence` (0.7) feeds Unsure; leave both out when you do not know them",
      "Keep `reviewed` as the count decided before this session (for example today); the head adds the decisions made here",
      "The workspace height is the `height` prop or the `--ae-review-queue-height` token; the Modern look sets the rest through `--ae-review-queue-*` tokens",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ReviewQueue',
      description:
        'Modern look: the panel takes the 10px panel radius (`--ae-tool-radius`) and the 44px header of the other review and ops panels – FindingsFeed, DecisionInbox, TraceWaterfall – instead of 12px and 48px',
    },
    {
      name: "ReviewQueue",
      description:
        "New: a review workspace – the queue of what agents want to do sorted by risk beside the item to decide now, with flagged spans, Approve, Edit, Reject and Skip on single keys, and Undo of the last decision",
    },
    {
      name: 'ReviewQueue',
      description:
        "Refactor: Waiting times come from one age formatter shared with FindingsFeed and CommitTrail; `formatReviewAge` returns the same text as before. The usage code passes its own `items` instead of an undeclared queue type",
    },
  ],
  components: ["ReviewQueue"],
};

const step = (narrow: number, wide: number) =>
  `clamp(${wide}px, calc((720px - 100vw) * 1000), ${narrow}px)`;

export const heights: UnitHeights = {
  "review-queue": step(1144, 706),
  "ReviewQueue/text": step(900, 706),
  "ReviewQueue/high-risk": step(1073, 706),
  "ReviewQueue/reasons": step(830, 740),
  "ReviewQueue/host": step(1208, 754),
  "ReviewQueue/done": step(618, 466),
  "ReviewQueue/empty": step(604, 466),
  "ReviewQueue/loading": step(765, 526),
  "ReviewQueue/error": "346px",
  "ReviewQueue/long": step(973, 706),
  "ReviewQueue/narrow": "1144px",
};
