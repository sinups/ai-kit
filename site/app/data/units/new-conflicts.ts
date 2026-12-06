import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ConflictMatrix",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use ConflictMatrix when several coding agents work on their own branches of one repository at the same time and a person must see where they collide before anything is merged. Pass `agents` – one column each, with `name` (what the agent works on), an optional `model` (`ModelOption`: its `icon` goes on the column tile) and `branch`, and a `status` of `running`, `done` or `failed` (`running` when left out) – and `files` – one row each, with the `path` and one `edit` per agent that changed it. An edit carries the `agentId`, the changed lines (`startLine`, `endLine`) and, when it collides with another agent's edit in the same file, `conflict: true` and an `approach`: one sentence on how this agent solved it. A file is a conflict when two or more of its edits are flagged. Cells show a bar: blue for changed, amber for a conflict linked across the agents that collide, green for the edit that was kept and a short grey bar for the edits that lost; an empty cell is a dot. Each column head is a button: pointing at it, clicking, tapping or pressing Enter on it opens a card with the agent's model, branch, state and its counts of files, conflicts and kept edits; a failed agent's tile carries a red dot. Pointing at a bar shows its lines and whom it overlaps. Below the matrix the ways of the active conflict are radio cards – Pick a way, the file and its line range, then one card per agent with its sentence. Picking one keeps that agent's version (`onResolve(path, agentId, resolutions)`; controlled with `resolutions` or uncontrolled with `defaultResolutions`), marks it Kept and quiets the others; the panel stays on the settled file and another conflict opens from its row (`activeFile`, `defaultActiveFile`, `onActiveFileChange`; `null` shows none). The first open conflict is shown when nothing is chosen. The header sums up the run: `N conflicts to settle`, then `Waiting for N agents` while any still runs, and finally Merge N branches – shown only with `onMerge`, which gets the kept agent per conflict; `merging` keeps it busy. Failed agents stay visible and are left out of the merge: their edits count as changed only, never as a conflict, so they cannot block Merge and their way cannot be kept. While nothing collides the panel says it is watching the agents. `readOnly` shows the decisions of a past run without letting anyone pick. States: `loading` shows placeholder rows, empty `files` an empty state, `error` with `onRetry` a row with Retry. Every text goes through `labels`.",
      },
      {
        type: "example",
        title: "A run as it happens",
        previewId: "ConflictMatrix/live",
        code: `const [resolutions, setResolutions] = useState<ConflictResolutions>({});
const changedFiles: ConflictFile[] = trackedFiles.filter((file) => file.edits.length > 0);

<ConflictMatrix
  agents={agents}
  files={changedFiles}
  resolutions={resolutions}
  onResolve={(_path, _agentId, next) => setResolutions(next)}
  onMerge={merge}
  merging={merging}
/>`,
      },
      {
        type: "example",
        title: "Settle both conflicts and merge",
        previewId: "ConflictMatrix/settle",
        code: `<ConflictMatrix agents={doneAgents} files={files} onMerge={merge} merging={merging} />`,
      },
      {
        type: "example",
        title: "Controlled resolutions and active file",
        previewId: "ConflictMatrix/controlled",
        code: `const [resolutions, setResolutions] = useState<ConflictResolutions>({ "src/checkout/payment.ts": "stripe" });
const [active, setActive] = useState<string | null>("src/checkout/payment.ts");

<ConflictMatrix
  agents={doneAgents}
  files={files}
  resolutions={resolutions}
  onResolve={(_path, _agentId, next) => setResolutions(next)}
  activeFile={active}
  onActiveFileChange={setActive}
  onMerge={merge}
/>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "ConflictMatrix/states",
        code: `<ConflictMatrix agents={agents} files={[]} loading />
<ConflictMatrix agents={agents} files={[]} />
<ConflictMatrix
  agents={agents}
  files={[]}
  error="Could not read the branches of this run."
  onRetry={reload}
/>`,
      },
      {
        type: "example",
        title: "Narrow, with a failed agent and a long path",
        previewId: "ConflictMatrix/narrow",
        code: `<div style={{ width: 360 }}>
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
</div>`,
      },
      {
        type: "example",
        title: "Read-only report of a past run",
        previewId: "ConflictMatrix/read-only",
        code: `<ConflictMatrix
  title="Merged on Dec 5"
  agents={doneAgents}
  files={files}
  resolutions={{ "src/checkout/payment.ts": "stripe", "tests/checkout.spec.ts": "retries" }}
  readOnly
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ConflictMatrix: {
    whenToUse: [
      "Several coding agents work on their own branches of the same repository at once, and people need to see where they overlap before anything is merged",
      "Agents solved the same part of a file in different ways and someone has to keep one version per file",
      "A merge step after a parallel run: Merge is offered only once every conflict is settled and every agent is done",
    ],
    whenNotToUse: [
      "The agents try the same task and the best result simply wins – use `ParallelAttempts`",
      "One agent's changes reviewed file by file with accept and reject – use `DiffReview` or `DiffFileList`",
      "The order and timing of the agents' work matters more than the files – use `TraceWaterfall` or `AgentFleet`",
      "The commits of one branch – use `CommitTrail`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through Merge, the agent column heads, the conflict rows (their file buttons) and then the ways of the open conflict" },
      { keys: ["Enter", "Space"], action: "On an agent column head: opens or closes its card. On a conflict row: shows its ways below the matrix. On a way: keeps it. On Merge: merges" },
      { keys: ["Escape"], action: "Closes the card of an agent column head" },
      { keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"], action: "Inside the ways: moves to the next way and keeps it at once, as in any radio group. A pick is only stored, nothing merges until Merge is pressed, and another arrow press changes the pick back" },
    ],
    accessibility: [
      "The component is a `section` named by its title; the matrix is a table named “Files changed by each agent”, with a column header per agent that also reads its state (“Stripe v2, Working”) and a row header per file",
      "Every cell reads its state in words, with lines and overlaps: “Conflict, Lines 52–80 · overlaps Checkout, Retries”, “Changed, Lines 12–30”, “Kept”, “Not changed”; the bars, dots and links are hidden from screen readers",
      "A conflict row has a button named “Show the ways to settle <path>” with `aria-pressed` for the open one; the ways are a radio group labelled “Pick a way” or “Settled” and described by the file and its lines",
      "The header status is a polite live region: “2 conflicts to settle”, “Waiting for 1 agent”, “3 branches ready to merge”",
      "After a pick the focus stays on the kept way: the panel does not jump to the next conflict, and the settled row drops its link line, keeping only the green kept bar and the short grey bars",
      "Each agent column head is a button named by the agent with `aria-expanded`; its card (model, branch, state, counts) opens on hover, click, tap, Enter or Space and closes on Escape, so keyboard, touch and screen-reader users reach the same information",
      "Hover cards on bars repeat information that is already in the cell text and are hidden from screen readers; colour never carries meaning alone (a conflict is also linked across its agents, a kept edit sits in a settled row, a lost edit is a shorter bar, a failed agent has a dot on its tile), every muted text keeps 4.5:1 and in Default every bar has a ring of its full colour, at least 3:1 against the surface",
      "Touch: conflict rows, ways and agent column heads are at least 40px tall (at 440px and below an agent column on a touch screen widens from 32px to 40px, so its head is a 40×40 target); forced colors give the bars a border and the open row an outline",
    ],
    motion: [
      "Bars pop in when an agent touches a file (220ms on `--ae-ease`); their colour, width and ring change in 320ms when a conflict appears or is settled, and the dot of the file follows",
      "The ways of a newly opened conflict come in from 4px below (220ms); the Kept tag pops (220ms)",
      "The header status and Merge swap in place (160ms); hover cards grow from their anchor as every kit dropdown",
      "Reduced motion turns movement off: bars, ways and tags appear at once; colour changes stay",
    ],
    responsive: [
      "Fills the width of its container and adapts to that width, not to the window",
      "Above 440px the file column takes 44%, the legend sits in the head row, agent heads show their names and the ways stand side by side",
      "At 440px and below folders drop out of the paths, agent columns narrow to 32px with 20px bars and keep only their tiles (`--ae-conflict-matrix-narrow-agent-width`, `--ae-conflict-matrix-narrow-mark-width`), (40px on touch screens), so a file name keeps its room, the legend moves under the matrix and the ways stack in one column with a one-line sentence (the full sentence is in its title)",
      "Long paths end in … with the full path on hover and for screen readers; long agent names end in …",
      "Touch screens get 40px rows for conflicts, 40px agent columns and heads, 40px ways and a 40px Merge button",
      "At 440px and below a divider separates the legend under the matrix from Pick a way",
    ],
    notesForAi: [
      "Keep one ConflictMatrix per parallel run and pass every agent from the start, `status: \"running\"`; flip each to `done` or `failed` from real events of its run, not from a timer",
      "Add an edit to a file as soon as the agent writes to it; set `conflict: true` on both edits when your merge check (for example `git merge-tree`) reports overlapping hunks, and fill `approach` with one short sentence per agent written from its diff",
      "Give `startLine` and `endLine` of the changed hunk; they show in the hover cards, the cell text and the head of the ways",
      "Store the picks in `onResolve` (or pass `resolutions` when the host owns them) and apply them in `onMerge`, which only receives the conflicts; files without a conflict merge as they are",
      "Pass `merging` while the merge runs and replace the component with the merge result when it is done; use `readOnly` with the stored `resolutions` for a past run",
      "Set `status: \"failed\"` for an agent whose run broke: its edits stop counting as conflicts and drop out of `onMerge`, so do not leave a failed agent as `done`",
      "Do not invent agents for files nobody changed; an empty `files` shows the empty state while the agents start",
      "Use `labels` for another language: `toSettle`, `waiting`, `merge` and `ready` take numbers, `lines` takes the range",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ConflictMatrix",
      description:
        "New matrix of parallel agents on their own branches: a row per file, a column per agent, bars for changed, conflicting and kept edits with a link across the agents that collide, hover cards with each agent's model, branch, state and counts. The ways of a conflict are radio cards with each agent's approach in a sentence; Merge N branches appears once every conflict is settled and no agent runs. Controlled or uncontrolled resolutions and active file, `readOnly`, `merging`, loading, empty and error states, labels for every text and 60 component tokens; Modern follows the affectUI conflict radar: 52px header with a status pill, zebra rows of 36px, 32×8 tinted bars with a hairline ring, 18px tiles on a ringed plate, ways on a grey well where the kept way rises onto the plain surface and the others fade",
    },
  ],
  components: ["ConflictMatrix"],
};

export const heights: UnitHeights = {
  "conflict-matrix": "max(600px, min(780px, calc((1000px - 100vw) * 100)))",
  "ConflictMatrix/live": "max(640px, min(820px, calc((1000px - 100vw) * 100)))",
  "ConflictMatrix/settle": "max(600px, min(750px, calc((1000px - 100vw) * 100)))",
  "ConflictMatrix/controlled": "max(600px, min(770px, calc((1000px - 100vw) * 100)))",
  "ConflictMatrix/states": "max(700px, min(750px, calc((1000px - 100vw) * 100)))",
  "ConflictMatrix/narrow": "660px",
  "ConflictMatrix/read-only": "max(560px, min(730px, calc((1000px - 100vw) * 100)))",
};
