# ApprovalQueue

Every approval request of one agent run in one block.

- Page: https://sinups.github.io/ai-kit/docs/approval-queue
- Group: Tools
- Import: `import { ApprovalQueue } from "@sinups/ai-kit";`

### When to use

- A run stopped on several requests for approval and a person answers them one by one, seeing what still waits and what was already decided
- An Approvals panel next to the chat or in the inspector of a run: one block per run
- The host already keeps requests in `ToolApprovalsProvider`: pass the tool parts and the queue gathers them

### When not to use

- A single request in the flow of the chat – use `ToolApprovalCard`
- Approval under the card of a tool call – use `ToolApprovalFooter` through `ToolApprovalSlot`
- Setting what an agent may do without asking – use `PermissionModeSelector` and the permission rules
- Requests of many runs or agents in one place – a queue is one run; list the runs and open a queue per run
- Several yes / no decisions that wait on a person – use `DecisionInbox`

### Usage

```tsx
import { ApprovalQueue, DiffView, type ApprovalQueueItem } from "@sinups/ai-kit";

const items: ApprovalQueueItem[] = [
  {
    id: "call_7",
    tool: { name: "Edit" },
    title: "Change prices in pricing.ts",
    agent: "Coder",
    reason: "Changes what customers pay from Monday",
    params: { file: "src/billing/pricing.ts" },
    details: <DiffView oldText={before} newText={after} language="ts" />,
    holds: ["Deploy to production", "Post to #launch"],
    decision: null,
  },
];

export function RunApprovals({ run }: { run: Run }) {
  return (
    <ApprovalQueue
      items={run.approvals}
      task={run.title}
      live={run.status === "running"}
      onDecide={(id, decision) => run.answer(id, decision)}
    />
  );
}
```

### Notes

Every approval request of one agent run in one block. Pass all requests of the run as `items`, in the order they came up: the ones without a `decision` form a stack with the one to decide now on top, the decided ones move to the Decided list and never leave it. The card on top is a `ToolApprovalCard`, so it answers with Decline, Allow once and Always allow (`allowAlways: false` leaves the last one out) and keeps the same keys: Esc, Mod+Enter and Shift+Mod+Enter. `onDecide(id, decision)` gets the answer; return a promise and the pressed button waits with a spinner, a rejection gives the buttons back. Leave `decision` out of the items and the queue remembers answers itself; set it to `null` and the request stays open until your data says otherwise. Counters on top read how many wait, how many are decided and what the run is doing; `holds` names the steps that wait for the request on top. With `ToolApprovalsProvider` already in place pass `parts` instead of `items`: the queue shows the requests the provider holds for those calls and answers through their `onApprove` and `onReject`.

### Examples

#### One request left

```tsx
<ApprovalQueue items={items} task="Announce the new plans" onDecide={decide} />
```

#### Everything decided

```tsx
<ApprovalQueue items={decidedItems} task="Launch the new pricing page" />
```

#### From ToolApprovalsProvider

```tsx
<ToolApprovalsProvider approvals={approvals}>
  <ApprovalQueue parts={toolParts} task="Ship the pricing change" live />
</ToolApprovalsProvider>
```

#### Nothing to approve

```tsx
<ApprovalQueue items={[]} task="Launch the new pricing page" live />
```

#### Loading

```tsx
<ApprovalQueue loading task="Launch the new pricing page" />
```

#### Could not load

```tsx
<ApprovalQueue items={[]} error="Could not load the approvals of this run" onRetry={reload} />
```

#### Long names and many requests

```tsx
<ApprovalQueue items={manyItems} task="Move the enterprise customers to monthly billing" live />
```

#### Narrow

```tsx
<ApprovalQueue items={items} task="Launch the new pricing page" onDecide={decide} live />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | `ApprovalQueueItem[]` |  | Every request of the run in the order they came up: open ones form the stack, decided ones the Decided list |
| parts | `ToolPart[]` | `EMPTY_PARTS` | Tool calls of the run; without `items` the queue shows the requests `ToolApprovalsProvider` holds for them and answers through their callbacks |
| title | `React.ReactNode` |  | Heading of the block, `labels.title` by default |
| task | `React.ReactNode` |  | What the run is about, shown muted next to the heading |
| live | `boolean` | `false` | The run is still going: with nothing open the block reads Running instead of Done |
| onDecide | `(id: string, decision: ApprovalQueueDecision) => void \| Promise<unknown>` |  | Called with the answer to a request. Return a promise to keep its button waiting: a rejection gives the buttons back |
| currentId | `string \| null` |  | Id of the open request shown on top of the stack, controlled |
| defaultCurrentId | `string \| null` |  | Id of the open request shown on top at mount, the first open one by default |
| onCurrentChange | `(id: string \| null) => void` |  | Called when another request comes on top: by the pager, the arrow keys or after a decision |
| loading | `boolean` | `false` | Requests are being loaded: placeholders instead of the counters and the stack |
| error | `string` |  | Requests could not be loaded: the message replaces the stack |
| onRetry | `() => void` |  | Adds Retry to the error |
| shortcuts | `boolean` | `true` | Keyboard shortcuts of the card on top: Esc, Mod+Enter, Shift+Mod+Enter, `true` by default |
| locale | `string` |  | Locale of numbers and dates in the arguments |
| labels | `Partial<ApprovalQueueLabels>` |  | Overrides of the default English labels |
| cardLabels | `Partial<ToolApprovalCardLabels>` |  | Labels of the card on top, see `ToolApprovalCard` |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ArrowLeft / ArrowRight: With the focus in the stack: the previous or next open request, the focus moves to its Allow once
- Tab: Through the card on top, the pager and the decided rows
- Escape: On the card on top: Decline
- Mod / Enter: Allow once
- Shift / Mod / Enter: Always allow
- Enter / Space: On a decided row: open or close what was asked

### Accessibility

- The stack is a group named by how many requests wait and which one is on top: `2 requests waiting, 1 of 2`; the cards that peek out behind it are decorative and hidden from screen readers
- After a decision the focus moves to Allow once of the next request, or to the done message when nothing is left, so it never drops to the page
- Every decision is announced politely: the outcome, what was asked and how many requests are left
- A decided row is a button with `aria-expanded` and `aria-controls`; its details are `inert` while closed
- Status is a word, never a color alone: Waiting on you, Not loaded, Allowed once, Always allowed, Declined
- In forced colors the cards keep a visible border

### Motion

- Paging slides the next request in from the side it comes from, 12px over 260ms
- After a decision the next request rises 6px into place and the decided one appears on top of the Decided list, both in 260ms
- The stack follows the height of the request on top in 280ms, so the lines under it move smoothly instead of jumping
- A decided row unfolds its details with the kit's unfold and turns its chevron in 320ms
- With `prefers-reduced-motion` everything appears in place; only colors still change

### Responsive behavior

- No layer of its own around it: the summary, the stack and the rows share one width; Modern stops at 560px, Default fills the container
- At 440px of container and below the task next to the heading is left out, the Run counter moves to its own row and the decided rows drop the agent name and the time, so the title keeps at least half of the row
- Narrow, the card on top stacks its buttons the way `ToolApprovalCard` does, and the steps a request holds stay on one line with an ellipsis; the whole list is in the tooltip
- On touch the pager arrows and the decided rows have 40px targets and the key hints of the card are hidden

### Notes for AI

- Add an item as open (`decision: null`) the moment the agent asks, with `holds` for the steps of the run that wait for it; set `decision` when your backend confirms the answer
- Never remove a decided item: the Decided list is the record of what the person allowed or declined
- Keep `title` to what exactly happens (`Email 1,284 trial users`) and `reason` to why it needs a person, in one line each. The card on top reads like the request itself: a muted line with the agent, the tool and `at`, the title as written in place of the sentence `Agent wants to use tool`, then `reason`, the `params` and `details`. They go to the `meta`, `title` and `description` of `ToolApprovalCard`. A `cardLabels.sentence` of the host wins over the title; the line above it then keeps only `at`
- The pager shows only while two or more requests are open
- Put the change itself in `details`: a `DiffView` for a file, a `Markdown` block for a message; `params` are read like in `ToolApprovalCard`
- Return the request promise from `onDecide` so the button waits; do not fake the wait with a timer
- With `ToolApprovalsProvider` pass `parts` instead of `items`; Always allow is offered only when the request has an `always` approve option
- `live` says the run goes on: with nothing open the block then reads Running instead of Done
- With `error` the status reads `labels.failed` (Not loaded) and every counter reads `labels.unknown` (–), which screen readers hear as `labels.unknownSpoken` (Unknown): the block never claims Done or Nothing waits on you about requests it could not load. `loading` wins over `error`
- How far the cards behind peek out is `--ae-approval-queue-peek`, how much narrower each is `--ae-approval-queue-peek-inset`
