# ConflictMatrix

Use ConflictMatrix when several coding agents work on their own branches of one repository at the same time and a person must see where they collide before anything is merged.

- Page: https://sinups.github.io/ai-kit/docs/conflict-matrix
- Group: Diff
- Import: `import { ConflictMatrix } from "@sinups/ai-kit";`

### When to use

- Several coding agents work on their own branches of the same repository at once, and people need to see where they overlap before anything is merged
- Agents solved the same part of a file in different ways and someone has to keep one version per file
- A merge step after a parallel run: Merge is offered only once every conflict is settled and every agent is done

### When not to use

- The agents try the same task and the best result simply wins – use `ParallelAttempts`
- One agent's changes reviewed file by file with accept and reject – use `DiffReview` or `DiffFileList`
- The order and timing of the agents' work matters more than the files – use `TraceWaterfall` or `AgentFleet`
- The commits of one branch – use `CommitTrail`

### Usage

```tsx
"use client";

import { useState } from "react";
import {
  ConflictMatrix,
  type ConflictAgent,
  type ConflictFile,
  type ConflictResolutions,
} from "@sinups/ai-kit";
import { IconAsterisk, IconBrandOpenai, IconBrandX } from "@tabler/icons-react";

const agents: ConflictAgent[] = [
  { id: "checkout", name: "Checkout", model: { id: "opus", name: "Opus", version: "5.5", icon: <IconAsterisk /> }, branch: "fix/flaky-checkout", status: "done" },
  { id: "stripe", name: "Stripe v2", model: { id: "gpt", name: "GPT-5", icon: <IconBrandOpenai /> }, branch: "chore/stripe-v2", status: "running" },
  { id: "retries", name: "Retries", model: { id: "grok", name: "Grok 4", icon: <IconBrandX /> }, branch: "feat/payment-retry", status: "done" },
];

const files: ConflictFile[] = [
  {
    path: "src/checkout/payment.ts",
    edits: [
      { agentId: "checkout", startLine: 40, endLine: 64, conflict: true, approach: "Waits for the charge to settle before the receipt renders" },
      { agentId: "stripe", startLine: 52, endLine: 80, conflict: true, approach: "Moves to PaymentIntents.confirm with an idempotency key" },
      { agentId: "retries", startLine: 44, endLine: 70, conflict: true, approach: "Wraps the charge in three retries with backoff" },
    ],
  },
  { path: "src/checkout/receipt.tsx", edits: [{ agentId: "checkout", startLine: 12, endLine: 30 }, { agentId: "retries", startLine: 88, endLine: 96 }] },
  { path: "src/lib/stripe.ts", edits: [{ agentId: "stripe", startLine: 1, endLine: 120 }] },
];

export function ParallelBranches({ onMerge }: { onMerge: (kept: ConflictResolutions) => void }) {
  const [resolutions, setResolutions] = useState<ConflictResolutions>({});
  return (
    <ConflictMatrix
      agents={agents}
      files={files}
      resolutions={resolutions}
      onResolve={(_path, _agentId, next) => setResolutions(next)}
      onMerge={onMerge}
    />
  );
}
```

### Notes

Use ConflictMatrix when several coding agents work on their own branches of one repository at the same time and a person must see where they collide before anything is merged. Pass `agents` – one column each, with `name` (what the agent works on), an optional `model` (`ModelOption`: its `icon` goes on the column tile) and `branch`, and a `status` of `running`, `done` or `failed` (`running` when left out) – and `files` – one row each, with the `path` and one `edit` per agent that changed it. An edit carries the `agentId`, the changed lines (`startLine`, `endLine`) and, when it collides with another agent's edit in the same file, `conflict: true` and an `approach`: one sentence on how this agent solved it. A file is a conflict when two or more of its edits are flagged. Cells show a bar: blue for changed, amber for a conflict linked across the agents that collide, green for the edit that was kept and a short grey bar for the edits that lost; an empty cell is a dot. Each column head is a button: pointing at it, clicking, tapping or pressing Enter on it opens a card with the agent's model, branch, state and its counts of files, conflicts and kept edits; a failed agent's tile carries a red dot. Pointing at a bar shows its lines and whom it overlaps. Below the matrix the ways of the active conflict are radio cards – Pick a way, the file and its line range, then one card per agent with its sentence. Picking one keeps that agent's version (`onResolve(path, agentId, resolutions)`; controlled with `resolutions` or uncontrolled with `defaultResolutions`), marks it Kept and quiets the others; the panel stays on the settled file and another conflict opens from its row (`activeFile`, `defaultActiveFile`, `onActiveFileChange`; `null` shows none). The first open conflict is shown when nothing is chosen. The header sums up the run: `N conflicts to settle`, then `Waiting for N agents` while any still runs, and finally Merge N branches – shown only with `onMerge`, which gets the kept agent per conflict; `merging` keeps it busy. Failed agents stay visible and are left out of the merge: their edits count as changed only, never as a conflict, so they cannot block Merge and their way cannot be kept. While nothing collides the panel says it is watching the agents. `readOnly` shows the decisions of a past run without letting anyone pick. States: `loading` shows placeholder rows, empty `files` an empty state, `error` with `onRetry` a row with Retry. Every text goes through `labels`.

### Examples

#### A run as it happens

```tsx
const [resolutions, setResolutions] = useState<ConflictResolutions>({});
const changedFiles: ConflictFile[] = trackedFiles.filter((file) => file.edits.length > 0);

<ConflictMatrix
  agents={agents}
  files={changedFiles}
  resolutions={resolutions}
  onResolve={(_path, _agentId, next) => setResolutions(next)}
  onMerge={merge}
  merging={merging}
/>
```

#### Settle both conflicts and merge

```tsx
<ConflictMatrix agents={doneAgents} files={files} onMerge={merge} merging={merging} />
```

#### Controlled resolutions and active file

```tsx
const [resolutions, setResolutions] = useState<ConflictResolutions>({ "src/checkout/payment.ts": "stripe" });
const [active, setActive] = useState<string | null>("src/checkout/payment.ts");

<ConflictMatrix
  agents={doneAgents}
  files={files}
  resolutions={resolutions}
  onResolve={(_path, _agentId, next) => setResolutions(next)}
  activeFile={active}
  onActiveFileChange={setActive}
  onMerge={merge}
/>
```

#### Loading, empty and error

```tsx
<ConflictMatrix agents={agents} files={[]} loading />
<ConflictMatrix agents={agents} files={[]} />
<ConflictMatrix
  agents={agents}
  files={[]}
  error="Could not read the branches of this run."
  onRetry={reload}
/>
```

#### Narrow, with a failed agent and a long path

```tsx
<div style={{ width: 360 }}>
  <ConflictMatrix
    agents={[...doneAgents, { id: "docs", name: "Docs rewrite", model: gemini, status: "failed" }]}
    files={[
      ...files,
      {
        path: "docs/payments/idempotency-keys-and-retries-for-the-checkout-flow.md",
        edits: [
          { agentId: "docs", startLine: 3, endLine: 40, conflict: true, approach: "Rewrites the page around the new PaymentIntents flow" },
          { agentId: "retries", startLine: 12, endLine: 18, conflict: true, approach: "Adds a short section on retries" },
        ],
      },
    ]}
    onMerge={merge}
  />
</div>
```

#### Read-only report of a past run

```tsx
<ConflictMatrix
  title="Merged on Dec 5"
  agents={doneAgents}
  files={files}
  resolutions={{ "src/checkout/payment.ts": "stripe", "tests/checkout.spec.ts": "retries" }}
  readOnly
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agents (required) | `ConflictAgent[]` |  | Agents working in parallel, one column each, in the order the columns show |
| files (required) | `ConflictFile[]` |  | Files the agents changed, one row each, in the order the rows show |
| title | `React.ReactNode` |  | Heading; `labels.title`, `Parallel work`, by default |
| resolutions | `ConflictResolutions` |  | Controlled agent id kept for each settled conflict, keyed by file path |
| defaultResolutions | `ConflictResolutions` |  | Kept agent ids at mount when `resolutions` is not given |
| onResolve | `(path: string, agentId: string, resolutions: ConflictResolutions) => void` |  | Called when a way is picked, with the file path, the kept agent id and every resolution after the pick |
| activeFile | `string \| null` |  | Controlled path of the conflict whose ways are shown; `null` shows none; without it the first open conflict is shown |
| defaultActiveFile | `string \| null` |  | Path of the conflict shown at mount when `activeFile` is not given |
| onActiveFileChange | `(path: string) => void` |  | Called with the path of the conflict row a person opens |
| onMerge | `(resolutions: ConflictResolutions) => void` |  | Shows Merge once every conflict is settled and no agent runs; called with the resolutions of the conflicts |
| merging | `boolean` | `false` | Keeps Merge busy while the branches are merged |
| readOnly | `boolean` | `false` | Shows the ways and the kept one without letting anyone pick |
| loading | `boolean` | `false` | Shows placeholder rows while the files load |
| error | `string` |  | Message shown instead of the matrix when the files could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<ConflictMatrixLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Merge, the agent column heads, the conflict rows (their file buttons) and then the ways of the open conflict
- Enter / Space: On an agent column head: opens or closes its card. On a conflict row: shows its ways below the matrix. On a way: keeps it. On Merge: merges
- Escape: Closes the card of an agent column head
- ArrowUp / ArrowDown / ArrowLeft / ArrowRight: Inside the ways: moves to the next way and keeps it at once, as in any radio group. A pick is only stored, nothing merges until Merge is pressed, and another arrow press changes the pick back

### Accessibility

- The component is a `section` named by its title; the matrix is a table named “Files changed by each agent”, with a column header per agent that also reads its state (“Stripe v2, Working”) and a row header per file
- Every cell reads its state in words, with lines and overlaps: “Conflict, Lines 52–80 · overlaps Checkout, Retries”, “Changed, Lines 12–30”, “Kept”, “Not changed”; the bars, dots and links are hidden from screen readers
- A conflict row has a button named “Show the ways to settle <path>” with `aria-pressed` for the open one; the ways are a radio group labelled “Pick a way” or “Settled” and described by the file and its lines
- The header status is a polite live region: “2 conflicts to settle”, “Waiting for 1 agent”, “3 branches ready to merge”
- After a pick the focus stays on the kept way: the panel does not jump to the next conflict, and the settled row drops its link line, keeping only the green kept bar and the short grey bars
- Each agent column head is a button named by the agent with `aria-expanded`; its card (model, branch, state, counts) opens on hover, click, tap, Enter or Space and closes on Escape, so keyboard, touch and screen-reader users reach the same information
- Hover cards on bars repeat information that is already in the cell text and are hidden from screen readers; colour never carries meaning alone (a conflict is also linked across its agents, a kept edit sits in a settled row, a lost edit is a shorter bar, a failed agent has a dot on its tile), every muted text keeps 4.5:1 and in Default every bar has a ring of its full colour, at least 3:1 against the surface
- Touch: conflict rows, ways and agent column heads are at least 40px tall (at 440px and below an agent column on a touch screen widens from 32px to 40px, so its head is a 40×40 target); forced colors give the bars a border and the open row an outline

### Motion

- Bars pop in when an agent touches a file (220ms on `--ae-ease`); their colour, width and ring change in 320ms when a conflict appears or is settled, and the dot of the file follows
- The ways of a newly opened conflict come in from 4px below (220ms); the Kept tag pops (220ms)
- The header status and Merge swap in place (160ms); hover cards grow from their anchor as every kit dropdown
- Reduced motion turns movement off: bars, ways and tags appear at once; colour changes stay

### Responsive behavior

- Fills the width of its container and adapts to that width, not to the window
- Above 440px the file column takes 44%, the legend sits in the head row, agent heads show their names and the ways stand side by side
- At 440px and below folders drop out of the paths, agent columns narrow to 32px with 20px bars and keep only their tiles (`--ae-conflict-matrix-narrow-agent-width`, `--ae-conflict-matrix-narrow-mark-width`), (40px on touch screens), so a file name keeps its room, the legend moves under the matrix and the ways stack in one column with a one-line sentence (the full sentence is in its title)
- Long paths end in … with the full path on hover and for screen readers; long agent names end in …
- Touch screens get 40px rows for conflicts, 40px agent columns and heads, 40px ways and a 40px Merge button
- At 440px and below a divider separates the legend under the matrix from Pick a way

### Notes for AI

- Keep one ConflictMatrix per parallel run and pass every agent from the start, `status: "running"`; flip each to `done` or `failed` from real events of its run, not from a timer
- Add an edit to a file as soon as the agent writes to it; set `conflict: true` on both edits when your merge check (for example `git merge-tree`) reports overlapping hunks, and fill `approach` with one short sentence per agent written from its diff
- Give `startLine` and `endLine` of the changed hunk; they show in the hover cards, the cell text and the head of the ways
- Store the picks in `onResolve` (or pass `resolutions` when the host owns them) and apply them in `onMerge`, which only receives the conflicts; files without a conflict merge as they are
- Pass `merging` while the merge runs and replace the component with the merge result when it is done; use `readOnly` with the stored `resolutions` for a past run
- Set `status: "failed"` for an agent whose run broke: its edits stop counting as conflicts and drop out of `onMerge`, so do not leave a failed agent as `done`
- Do not invent agents for files nobody changed; an empty `files` shows the empty state while the agents start
- Use `labels` for another language: `toSettle`, `waiting`, `merge` and `ready` take numbers, `lines` takes the range
