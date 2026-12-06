import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'ChangeLedger',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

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
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Use ChangeLedger to list what an agent changed outside the chat – a merged pull request, a deploy, a new price, a sent email – and to take those changes back one by one. Each row shows the logo of the system (`icon`, or the first letter of `system`), the verb and the object (`action`, `target`), the value before (struck) → after (`change`) or one line of `detail`, and the age and the system. The newest change comes first. Pointing at or focusing Undo marks what goes with it: changes that build on it (`dependsOn`) and can be undone get the flag "Also undone", the ones that cannot (`reversible: false`) get "Can\'t undo" and stay as they are. A click calls `onUndo` with the change and its dependents in the order they are undone; the rows are struck through one after another and show "Undone" with Redo, which calls `onRedo` with the undone changes it builds on first. Undo and Redo show only when you pass `onUndo` and `onRedo`; without them the ledger is a read-only audit trail. A rejected promise keeps the rows as they were and shows its message under the ledger. The undone ids work controlled (`undone` + `onUndoneChange`) or uncontrolled (`defaultUndone`); `pointAt` lights up a chain for a walkthrough. States: `loading` shows three skeleton rows, an empty `entries` says that nothing was changed yet, `error` with `onRetry` shows a row with Retry. Times are relative and compact (`40s ago`, `2m ago`; the short form in other locales) and refresh every 30 seconds unless you pass `now`; `formatTime` and `locale` change their wording, `labels` every text.',
      },
      {
        type: 'example',
        title: 'Changes as they happen',
        previewId: 'ChangeLedger/live',
        code: `const [entries, setEntries] = useState<ChangeLedgerEntry[]>(initial);

agent.on("change", (change) => setEntries((current) => [...current, change]));

<ChangeLedger entries={entries} agent="Launch agent" onUndo={undo} onRedo={redo} />`,
      },
      {
        type: 'example',
        title: 'What goes with an undo',
        previewId: 'ChangeLedger/chain',
        code: `<ChangeLedger
  entries={entries}
  agent="Launch agent"
  pointAt="merge"
  onUndo={undo}
  onRedo={redo}
/>`,
      },
      {
        type: 'example',
        title: 'Controlled, with a failing undo',
        previewId: 'ChangeLedger/controlled',
        code: `const [undone, setUndone] = useState<string[]>(["coupon"]);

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
/>`,
      },
      {
        type: 'example',
        title: 'Loading, empty and error',
        previewId: 'ChangeLedger/states',
        code: `<ChangeLedger entries={[]} loading />
<ChangeLedger entries={[]} />
<ChangeLedger entries={[]} error="Could not load the changes of this run." onRetry={reload} />`,
      },
      {
        type: 'example',
        title: 'Narrow, long text',
        previewId: 'ChangeLedger/narrow',
        code: `<div style={{ width: 360 }}>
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
</div>`,
      },
      {
        type: 'example',
        title: 'Read-only audit trail',
        previewId: 'ChangeLedger/read-only',
        code: `<ChangeLedger entries={entries} title="Audit trail" agent="Launch agent" defaultUndone={["deploy", "post"]} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ChangeLedger: {
    whenToUse: [
      'Listing the side effects an agent caused in other systems – merges, deploys, prices, posts, emails – with what each one changed',
      "Letting people take an agent's change back after the fact, and see beforehand what else goes with it",
      'A read-only audit trail of one run, without Undo, next to the transcript or in a run report',
    ],
    whenNotToUse: [
      'Asking for permission before the change is made – use `ToolApprovalCard` or `ApprovalQueue`',
      'One change that was just made, with an Undo for a few seconds – use `MemoryNotice` or a notification',
      'Every tool call with its input and output – use `ToolCallCard` or `ToolGroup`',
      'Edits to files of a code base over time – use `DiffTimeline` or `DiffFileList`',
      'A plan of what the agent is going to do – use `Plan` or `ProgressTracker`',
    ],
    keyboard: [
      {
        keys: ['Tab'],
        action:
          'Moves through the Undo and Redo buttons, newest change first; a focused Undo marks the changes that go with it',
      },
      {
        keys: ['Enter', 'Space'],
        action:
          'Undoes or redoes the change; while it runs the button stays focusable and is marked busy, then focus stays on it as it turns into Redo or Undo',
      },
    ],
    accessibility: [
      'The ledger is a `section` named by its title; the changes are an ordered list with the same name',
      'Undo is named with the change and the number of changes that build on it ("Undo: Merged PR 482 Pricing page v2, and 1 change that builds on it"); Redo is named with the change',
      'Before and after are read as "pricing-v2 to main"; the arrow and the strike line are hidden from screen readers',
      'The number of changes and of undone ones is a polite live region; a failed undo is announced as an alert',
      'A running Undo or Redo is `aria-busy` with a spinner instead of disabled, so focus never drops to the page; when a change is undone and has no Redo, focus moves to its row',
      'Colour never carries meaning alone: flags say "Also undone" and "Can\'t undo" with a lock, undone rows say Undone',
      'Undo is reachable on touch screens and for the keyboard, not only on hover; its touch target is 40px; in forced colors marked rows get an outline',
    ],
    motion: [
      'A change that arrives grows in from zero height (380ms on `--ae-ease`) and its content fades in after it, without moving; the rows of the first render do not animate',
      'Undo strikes the rows through from left to right (320ms), one after another at most 110ms apart and within 140ms for the whole chain, so it ends by 460ms; their text and logo grey out with them',
      'Undo, the age, the flags and the marked rows fade in and out (150–160ms); the number of undone changes fades in when it changes',
      'Reduced motion turns it off: rows appear, the strike line is there at once, nothing fades',
    ],
    responsive: [
      'Fills the width of its container; the time, Undo and the flags share one slot at the end of the row',
      'Below 480px of container width the summary moves under the title, the system name hides and Undo shows only its icon',
      'Touch screens show Undo and Redo all the time instead of the age, with a 40px touch target',
      'Long verbs, objects and values end in … with the full text on hover; the value before keeps at least part of the row',
      'Broken data holds: a bad date sorts last, a missing logo shows the first letter of the system, an unknown id in `dependsOn` and a cycle are ignored',
    ],
    notesForAi: [
      "Add a row only after the change really happened in the other system, with a stable `id`, the real time in `at` and the system's name",
      'Write `action` as a short past-tense verb with its object ("Changed price") and `target` as the thing changed ("Pro plan")',
      'Fill `change` with the value before and after when there is one, otherwise one line of `detail`',
      'Put the brand logo of the system in `icon` (an SVG node of about 16px); without it the tile shows the first letter of `system`',
      'Set `reversible: false` on what cannot be taken back – a sent email, a published post – and `dependsOn` on changes that rely on another one',
      'Make `onUndo` and `onRedo` really revert the changes and reject with a readable message when they fail; do not pass them when you cannot revert',
      'Use one ledger per run or per task, not one per change',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ChangeLedger',
      description:
        'New ledger of the side effects of an agent: a row per change with the logo of the system, verb and object, before (struck) → after or a detail line, the age and the system, and Undo on hover. Pointing at Undo marks the changes that are undone with it and the ones that cannot be undone; Undo strikes the chain through one row after another and turns into Redo. Controlled or uncontrolled undone ids, `pointAt` for walkthroughs, loading, empty and error states, labels for every text and 14 component tokens; Modern follows the affectUI agent ledger: 56px rows, 28px logo tiles, hairlines between rows and a 108px end slot',
    },
    {
      name: 'ChangeLedger',
      description:
        'Fix: `formatTime` is no longer called with a date that does not parse; the row shows no time instead',
    },
  ],
  components: ['ChangeLedger'],
};

export const heights: UnitHeights = {
  'change-ledger': '580px',
  'ChangeLedger/live': '600px',
  'ChangeLedger/chain': '650px',
  'ChangeLedger/controlled': '470px',
  'ChangeLedger/states': '410px',
  'ChangeLedger/narrow': '490px',
  'ChangeLedger/read-only': '580px',
};
