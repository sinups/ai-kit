# ReviewQueue

A workspace where a person signs off what agents produced, one item at a time.

- Page: https://sinups.github.io/ai-kit/docs/review-queue
- Group: Tools
- Import: `import { ReviewQueue } from "@sinups/ai-kit";`

### When to use

- Human in the loop at volume: a person signs off what agents produced – code changes, migrations, contract edits, refunds, messages – one item after another
- The reviewer has to see why the agent wants it and where it is unsure, not only what it wants
- Review with a service level: the oldest item and the items close to their deadline must stand out

### When not to use

- Approval requests of one agent run, answered with Allow once or Always allow – use `ApprovalQueue`
- A single request in the flow of the chat – use `ToolApprovalCard`
- Reviewing a multi-file diff file by file with accept and reject per file – use `DiffReview`
- A board of background tasks with their status – use `TasksList`
- A plain list with a detail pane and no decisions – use `EntityList` inside `MasterDetail`

### Usage

```tsx
import { ReviewQueue, type ReviewQueueItem } from "@sinups/ai-kit";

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

export function Reviews({ queue }: { queue: Queue }) {
  return (
    <ReviewQueue
      items={queue.items}
      reviewed={queue.reviewedToday}
      onDecide={(item, result) => queue.decide(item.id, result)}
      onUndo={(item) => queue.reopen(item.id)}
      onSkip={(item) => queue.skip(item.id)}
    />
  );
}
```

### Notes

A workspace where a person signs off what agents produced, one item at a time. Pass everything that waits as `items` with stable ids: the queue sorts it (high risk first, then oldest; `order` changes that), counts the filters All, High risk and Unsure, and opens the first item. Each item says what the agent wants (`title`, `kind`), who asks (`agent`, `model`), how risky it is (`risk`, `confidence`) and since when it waits (`createdAt`). The proposal is either a text `body` – a string, or pieces where a `{ text, note, source }` piece marks a span the agent is unsure about – or `files` in the `FileChange` shape of the diff components, shown as file heads with `+N −M` and a `DiffView` that unfolds; `flags` name the expressions of a code change that worry the agent. `sources` become chips at the end. Approve, Edit, Reject and Skip sit in the footer and on single keys A, E, R and S; Reject asks for one of `reasons` (1–9), Edit turns a text body into a field and Approve with edits returns the new `text`. A decided item leaves the queue by itself and `onDecide(item, result)` gets `{ decision, reason?, text? }`; Undo (Z) brings the last one back and calls `onUndo`, so a host that drops decided items from `items` puts it back there. The head counts `reviewed` (decided before, for example today) plus the decisions made here against `total`, and shows how long the oldest item has waited: amber from 75% of `sla`, red past it.

### Examples

#### A text proposal with flagged spans

```tsx
<ReviewQueue items={items} reviewed={24} defaultSelectedId="redline-72" />
```

#### High risk first

```tsx
<ReviewQueue items={items} reviewed={24} defaultFilter="high" />
```

#### Your own rejection reasons

```tsx
// Click Reject or press R: the reasons replace the footer, 1–4 picks one
<ReviewQueue
  items={items}
  reasons={["Wrong amount", "Against policy", "Needs a manager", "Other"]}
  onDecide={(item, { decision, reason }) => save(item.id, decision, reason)}
/>
```

#### Driven by the host

```tsx
const [items, setItems] = useState(initialItems);

<ReviewQueue
  items={items}
  reviewed={12}
  total={17}
  sla={20 * 60_000}
  onDecide={(item) => setItems((list) => list.filter((entry) => entry.id !== item.id))}
  onUndo={(item) => setItems((list) => [...list, item])}
/>
```

#### All caught up

```tsx
<ReviewQueue items={[]} reviewed={32} total={32} height={360} />
```

#### Nothing to review

```tsx
<ReviewQueue items={[]} height={360} />
```

#### Loading

```tsx
<ReviewQueue loading height={420} />
```

#### Could not load

```tsx
<ReviewQueue error="Could not load the review queue" onRetry={reload} height={240} />
```

#### Long titles and overdue items

```tsx
<ReviewQueue items={items} sla={45 * 60_000} />
```

#### Narrow

```tsx
<div style={{ maxWidth: 360 }}>
  <ReviewQueue items={items} reviewed={24} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | `ReviewQueueItem[]` | `EMPTY_ITEMS` | Everything waiting for a person; items decided here hide themselves, so keep ids stable |
| title | `React.ReactNode` |  | Heading of the workspace, `labels.title` by default |
| headingOrder | `2 \| 3 \| 4 \| 5` | `2` | Level of the heading; the title of the open item sits one level below, `2` by default |
| reviewed | `number` | `0` | How many were reviewed before, for example today; the head counts on from here, `0` by default |
| total | `number` |  | Total in the head, reviewed plus waiting by default |
| now | `number` |  | Clock in epoch ms for the waiting times; the real clock, ticking every 10s, by default |
| sla | `number` | `DEFAULT_REVIEW_QUEUE_SLA` | How long an item may wait in ms: its time turns amber at 75% and red past it, 30 minutes by default |
| lowConfidence | `number` | `DEFAULT_REVIEW_QUEUE_LOW_CONFIDENCE` | Below this confidence an item counts as Unsure, `0.7` by default |
| order | `ReviewQueueOrder` | `'risk'` | Order of the queue: high risk first then oldest, oldest first, or as passed; `risk` by default |
| reasons | `string[]` | `DEFAULT_REVIEW_QUEUE_REASONS` | Quick reasons of a rejection, picked with 1–9, `Incorrect`, `Too risky`, `Not allowed`, `Other` by default |
| filter | `ReviewQueueFilter` |  | Filter of the queue, controlled |
| defaultFilter | `ReviewQueueFilter` |  | Filter of the queue at mount, `all` by default |
| onFilterChange | `(filter: ReviewQueueFilter) => void` |  | Called when the filter changes |
| selectedId | `string \| null` |  | Id of the item open in the detail, controlled |
| defaultSelectedId | `string \| null` |  | Id of the item open at mount, the first in the queue by default |
| onSelectedChange | `(id: string \| null) => void` |  | Called when another item opens: by a click, J and K, or after a decision |
| onDecide | `(item: ReviewQueueItem, result: ReviewQueueResult) => void` |  | Approved or rejected; `text` comes only when the reviewer edited the proposal |
| onSkip | `(item: ReviewQueueItem) => void` |  | The reviewer moved on without deciding; the row is marked skipped |
| onUndo | `(item: ReviewQueueItem, result: ReviewQueueResult) => void` |  | The last decision was taken back; put the item back if you dropped it from `items` |
| loading | `boolean` | `false` | Items are being loaded: placeholders in the queue and the detail |
| error | `string` |  | Items could not be loaded: the message replaces the workspace |
| onRetry | `() => void` |  | Adds Retry to the error |
| shortcuts | `boolean` | `true` | Single-key shortcuts while the focus is inside, `true` by default |
| height | `number \| string` |  | Height of the workspace when the queue sits beside the item, `600` by default; narrow, the height follows the content |
| highlighter | `SyntaxHighlighter` |  | Colors the diffs of code changes with this highlighter |
| labels | `Partial<ReviewQueueLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- A: Approve the open item
- E: Edit a text proposal in place
- Mod / Enter: In the editor: approve with the edits
- R: Reject: shows the reasons
- 1 / 9: With the reasons shown: reject with that reason
- S: Skip to the next item without deciding; the row is marked skipped
- J / K: Next and previous item
- F: Focus the next flagged span and show the agent's note
- Z: Undo the last decision (Mod+Z too)
- Escape: Close the reasons, the editor or a note
- ArrowUp / ArrowDown: In the queue: move between rows; Enter or Space opens the row

### Accessibility

- The workspace is a region named by its title, an `h2` by default (`headingOrder` changes it, the open item's title sits one level below); the single keys work while the focus is anywhere inside and not in a text field, and every button carries `aria-keyshortcuts`
- The queue is a listbox; a row is read as its title, kind, risk, confidence and waiting time, and the open row is the selected option
- A flagged span is a focusable mark named `<text> – the agent is unsure`; its note is the description, shown on hover, focus, tap or click and F, and closed by Escape, by leaving the span or by a tap elsewhere
- The reasons are a labelled group (`Why?`); Escape closes them and the focus returns to Approve
- Decisions, skips and undos are announced politely with the new count: `Approved: Merge #511. 25 of 32 reviewed.`
- When the row the focus was on leaves the queue, the focus moves to the next open row; a decision made from the footer keeps the focus on Approve
- Risk and status are words, never a colour alone; in forced colors the open row and the flags keep an outline

### Motion

- A decided row shows a check or a cross where its time was, fades and closes up in 300ms on the kit's easing
- The next item appears in the detail with a short rise, 220ms; an item brought back by Undo rises into its row the same way
- The progress bar glides to the new count in 320ms
- The reasons, the editor and the last decision in the head appear in 200ms; the note opens like every kit dropdown
- With `prefers-reduced-motion` everything changes at once; only colours still fade

### Responsive behavior

- Wide, from 640px of its own width, the queue sits on the left and the item on the right in a workspace of fixed `height` (600 by default); both columns scroll on their own
- Under 640px the queue goes on top, about three rows high (exactly three whole rows in Modern) and scrolling, the item follows with its natural height and the footer buttons share the width
- Under 420px the key hints and the button icons step aside; long paths and titles end with an ellipsis and keep the full text in `title`
- On touch the rows are at least 52px; buttons, Undo, filters, file heads, source links and the flagged expressions under Unsure about take 40px; key hints are hidden

### Notes for AI

- Pass every waiting item with a stable `id`; the component sorts, filters and hides what was decided here. Remove an item from `items` in `onDecide` only if you also add it back in `onUndo`; the decided row still fades out where it stood
- A decided id stays hidden for the life of the component until Undo, even if `items` sends it again. To put a new version of the same thing back in the queue (for example a re-proposal after a rejection), give it a new `id`, or remount the component with a new `key`
- `createdAt` is when the item started waiting (epoch ms), not when the agent run started; `now` is only for tests and fixed screenshots
- For code, pass `files` as `FileChange` (`path`, `status`, `oldContent`, `newContent`, `language`); git diff output works once split into files. Put each worry in `flags` with the exact expression, not a whole line
- For text, pass `body` as pieces and wrap only the spans the agent is genuinely unsure about as `{ text, note, source? }`; Edit works only on `body` and returns the edited text in `result.text`
- `risk` sorts the queue and feeds High risk; `confidence` below `lowConfidence` (0.7) feeds Unsure; leave both out when you do not know them
- Keep `reviewed` as the count decided before this session (for example today); the head adds the decisions made here
- The workspace height is the `height` prop or the `--ae-review-queue-height` token; the Modern look sets the rest through `--ae-review-queue-*` tokens
