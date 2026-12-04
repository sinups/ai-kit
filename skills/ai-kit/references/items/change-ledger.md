# ChangeLedger

Use ChangeLedger to list what an agent changed outside the chat – a merged pull request, a deploy, a new price, a sent email – and to take those changes back one by one.

- Page: https://sinups.github.io/ai-kit/docs/change-ledger
- Group: Tools
- Import: `import { ChangeLedger } from "@sinups/ai-kit";`

### When to use

- Listing the side effects an agent caused in other systems – merges, deploys, prices, posts, emails – with what each one changed
- Letting people take an agent's change back after the fact, and see beforehand what else goes with it
- A read-only audit trail of one run, without Undo, next to the transcript or in a run report

### When not to use

- Asking for permission before the change is made – use `ToolApprovalCard` or `ApprovalQueue`
- One change that was just made, with an Undo for a few seconds – use `MemoryNotice` or a notification
- Every tool call with its input and output – use `ToolCallCard` or `ToolGroup`
- Edits to files of a code base over time – use `DiffTimeline` or `DiffFileList`
- A plan of what the agent is going to do – use `Plan` or `ProgressTracker`

### Usage

```tsx
"use client";

import { ChangeLedger, type ChangeLedgerEntry } from "@sinups/ai-kit";
import { IconBrandGithub, IconBrandStripe, IconBrandVercel } from "@tabler/icons-react";

const entries: ChangeLedgerEntry[] = [
  {
    id: "merge",
    action: "Merged PR 482",
    target: "Pricing page v2",
    system: "GitHub",
    icon: <IconBrandGithub />,
    at: "2026-12-04T11:57:00Z",
    change: ["pricing-v2", "main"],
  },
  {
    id: "deploy",
    action: "Deployed",
    target: "northwind.app",
    system: "Vercel",
    icon: <IconBrandVercel />,
    at: "2026-12-04T11:58:00Z",
    change: ["build 481", "build 483 in production"],
    dependsOn: ["merge"],
  },
  {
    id: "price",
    action: "Changed price",
    target: "Pro plan",
    system: "Stripe",
    icon: <IconBrandStripe />,
    at: "2026-12-04T11:59:00Z",
    change: ["$29 / month", "$34 / month"],
  },
  {
    id: "email",
    action: "Sent email",
    target: "3,812 customers",
    system: "HubSpot",
    at: "2026-12-04T12:00:00Z",
    detail: "New price and the code LAUNCH20",
    reversible: false,
    dependsOn: ["price"],
  },
];

export function LaunchLedger() {
  return (
    <ChangeLedger
      entries={entries}
      agent="Launch agent"
      onUndo={(ids) => api.undo(ids)}
      onRedo={(ids) => api.redo(ids)}
    />
  );
}
```

### Notes

Use ChangeLedger to list what an agent changed outside the chat – a merged pull request, a deploy, a new price, a sent email – and to take those changes back one by one. Each row shows the logo of the system (`icon`, or the first letter of `system`), the verb and the object (`action`, `target`), the value before (struck) → after (`change`) or one line of `detail`, and the age and the system. The newest change comes first. Pointing at or focusing Undo marks what goes with it: changes that build on it (`dependsOn`) and can be undone get the flag "Also undone", the ones that cannot (`reversible: false`) get "Can't undo" and stay as they are. A click calls `onUndo` with the change and its dependents in the order they are undone; the rows are struck through one after another and show "Undone" with Redo, which calls `onRedo` with the undone changes it builds on first. Undo and Redo show only when you pass `onUndo` and `onRedo`; without them the ledger is a read-only audit trail. A rejected promise keeps the rows as they were and shows its message under the ledger. The undone ids work controlled (`undone` + `onUndoneChange`) or uncontrolled (`defaultUndone`); `pointAt` lights up a chain for a walkthrough. States: `loading` shows three skeleton rows, an empty `entries` says that nothing was changed yet, `error` with `onRetry` shows a row with Retry. Times are relative and compact (`40s ago`, `2m ago`; the short form in other locales) and refresh every 30 seconds unless you pass `now`; `formatTime` and `locale` change their wording, `labels` every text.

### Examples

#### Changes as they happen

```tsx
const [entries, setEntries] = useState<ChangeLedgerEntry[]>(initial);

agent.on("change", (change) => setEntries((current) => [...current, change]));

<ChangeLedger entries={entries} agent="Launch agent" onUndo={undo} onRedo={redo} />
```

#### What goes with an undo

```tsx
<ChangeLedger
  entries={entries}
  agent="Launch agent"
  pointAt="merge"
  onUndo={undo}
  onRedo={redo}
/>
```

#### Controlled, with a failing undo

```tsx
const [undone, setUndone] = useState<string[]>(["coupon"]);

<ChangeLedger
  entries={entries}
  title="Pricing launch"
  undone={undone}
  onUndo={async (ids) => {
    await api.undo(ids);
    setUndone((current) => [...new Set([...current, ...ids])]);
  }}
  onRedo={async (ids) => {
    await api.redo(ids);
    setUndone((current) => current.filter((id) => !ids.includes(id)));
  }}
/>
```

#### Loading, empty and error

```tsx
<ChangeLedger entries={[]} loading />
<ChangeLedger entries={[]} />
<ChangeLedger entries={[]} error="Could not load the changes of this run." onRetry={reload} />
```

#### Narrow, long text

```tsx
<div style={{ width: 360 }}>
  <ChangeLedger
    entries={[
      ...entries,
      {
        id: "contract",
        action: "Updated contract terms for enterprise customers",
        target: "Northwind Traders International Holdings",
        system: "Salesforce",
        at: now,
        change: ["Net 30 payment terms with manual renewal", "Net 45 payment terms with automatic renewal every year"],
      },
    ]}
    agent="Launch agent with a very long name"
    onUndo={undo}
    onRedo={redo}
  />
</div>
```

#### Read-only audit trail

```tsx
<ChangeLedger entries={entries} title="Audit trail" agent="Launch agent" defaultUndone={["deploy", "post"]} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| entries (required) | `ChangeLedgerEntry[]` |  | Every change the agent made, in any order; the newest is shown first and new ids slide in at the top |
| title | `React.ReactNode` |  | Heading of the ledger; `labels.title` by default |
| agent | `React.ReactNode` |  | Who made the changes, shown next to the heading |
| undone | `string[]` |  | Controlled ids of the undone changes |
| defaultUndone | `string[]` |  | Ids of the undone changes in uncontrolled mode |
| onUndoneChange | `(undone: string[]) => void` |  | Called with the new ids of the undone changes after an undo or a redo succeeds |
| onUndo | `(ids: string[]) => void \| Promise<void>` |  | Reverts the change and its reversible dependents; adds Undo to every reversible change. The row is marked undone once the promise resolves; a rejection is shown under the list |
| onRedo | `(ids: string[]) => void \| Promise<void>` |  | Reapplies the change and the undone changes it builds on; adds Redo to undone changes |
| pointAt | `string \| null` |  | Lights up a change and what builds on it, as if its Undo were pointed at, for a walkthrough |
| now | `SessionDate` |  | Reference time of "2m ago"; the current time, refreshed every 30 seconds, by default |
| locale | `string` | `'en'` | Locale of the relative times, `en` by default; English uses the narrow form `2m ago` |
| formatTime | `(at: Date, now: Date) => string` |  | Formats the time of a change instead of the relative time |
| loading | `boolean` | `false` | Shows placeholder rows while the changes load |
| error | `string` |  | Message shown instead of the list when the changes could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<ChangeLedgerLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the Undo and Redo buttons, newest change first; a focused Undo marks the changes that go with it
- Enter / Space: Undoes or redoes the change; while it runs the button stays focusable and is marked busy, then focus stays on it as it turns into Redo or Undo

### Accessibility

- The ledger is a `section` named by its title; the changes are an ordered list with the same name
- Undo is named with the change and the number of changes that build on it ("Undo: Merged PR 482 Pricing page v2, and 1 change that builds on it"); Redo is named with the change
- Before and after are read as "pricing-v2 to main"; the arrow and the strike line are hidden from screen readers
- The number of changes and of undone ones is a polite live region; a failed undo is announced as an alert
- A running Undo or Redo is `aria-busy` with a spinner instead of disabled, so focus never drops to the page; when a change is undone and has no Redo, focus moves to its row
- Colour never carries meaning alone: flags say "Also undone" and "Can't undo" with a lock, undone rows say Undone
- Undo is reachable on touch screens and for the keyboard, not only on hover; its touch target is 40px; in forced colors marked rows get an outline

### Motion

- A change that arrives grows in from zero height (380ms on `--ae-ease`) and its content fades in after it, without moving; the rows of the first render do not animate
- Undo strikes the rows through from left to right (320ms), one after another at most 110ms apart and within 140ms for the whole chain, so it ends by 460ms; their text and logo grey out with them
- Undo, the age, the flags and the marked rows fade in and out (150–160ms); the number of undone changes fades in when it changes
- Reduced motion turns it off: rows appear, the strike line is there at once, nothing fades

### Responsive behavior

- Fills the width of its container; the time, Undo and the flags share one slot at the end of the row
- Below 480px of container width the summary moves under the title, the system name hides and Undo shows only its icon
- Touch screens show Undo and Redo all the time instead of the age, with a 40px touch target
- Long verbs, objects and values end in … with the full text on hover; the value before keeps at least part of the row
- Broken data holds: a bad date sorts last, a missing logo shows the first letter of the system, an unknown id in `dependsOn` and a cycle are ignored

### Notes for AI

- Add a row only after the change really happened in the other system, with a stable `id`, the real time in `at` and the system's name
- Write `action` as a short past-tense verb with its object ("Changed price") and `target` as the thing changed ("Pro plan")
- Fill `change` with the value before and after when there is one, otherwise one line of `detail`
- Put the brand logo of the system in `icon` (an SVG node of about 16px); without it the tile shows the first letter of `system`
- Set `reversible: false` on what cannot be taken back – a sent email, a published post – and `dependsOn` on changes that rely on another one
- Make `onUndo` and `onRedo` really revert the changes and reject with a readable message when they fail; do not pass them when you cannot revert
- Use one ledger per run or per task, not one per change
