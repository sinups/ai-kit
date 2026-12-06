import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "CheckpointTrail",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { CheckpointTrail, ConfirmDialog, type Checkpoint } from "@sinups/ai-kit";
import { IconBrandGithub, IconBrandNotion, IconBrandSlack } from "@tabler/icons-react";

const checkpoints: Checkpoint[] = [
  { id: "brief", title: "Read the brief", icon: <IconBrandSlack color="var(--mantine-color-grape-6)" />, at: 9_000 },
  { id: "scaffold", title: "Scaffolded the pricing page", icon: <IconBrandGithub color="var(--ae-fg)" />, at: 30_000, files: 4, cost: 0.06 },
  { id: "copy", title: "Wrote the plan copy", icon: <IconBrandNotion color="var(--ae-fg)" />, at: 47_000, files: 1, cost: 0.04 },
  { id: "tests", title: "Tests failing – 4 of 12", icon: <IconBrandGithub color="var(--ae-fg)" />, at: 88_000, status: "stopped" },
  { id: "elements", title: "Switched to Stripe Elements", parentId: "scaffold", at: 126_000, files: 3 },
];

export function RunCheckpoints() {
  const [picked, setPicked] = useState<Checkpoint | null>(null);
  return (
    <>
      <CheckpointTrail
        checkpoints={checkpoints}
        task="Ship the pricing page"
        onRewind={setPicked}
      />
      <ConfirmDialog
        opened={picked !== null}
        title={\`Rewind to “\${picked?.title}”?\`}
        onConfirm={() => agent.rewindTo(picked!.id)}
        onClose={() => setPicked(null)}
      />
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use CheckpointTrail to keep the saved states of an agent run in view: every `Checkpoint` is a row on a rail with a dot, its source on a small tile (`icon`, for example the logo of the tool the step used), its `title`, the number of changed `files` and the time since the start of the run (`at`, formatted by `formatTime` as `1:05`). The header names the trail (`title`, `Checkpoints` by default), the `task` of the run and a polite summary: the number of checkpoints, of attempts once there are two, and the total `cost` (through `formatCost`, dollars by default). Pass the checkpoints in the order they were saved; each one follows the checkpoint before it unless `parentId` names another, and `parentId: null` starts a new root. A checkpoint whose parent already has a later one opens a new attempt: it gets its own lane on the rail, an `Attempt 2` chip, and the attempt it left turns grey and fades back but stays readable. `head` is the checkpoint the agent stands on (the last one by default): its dot is larger and coloured, the way to it is drawn, everything off it is marked left behind. Statuses: `running` shimmers the title while the agent works toward it, `failed` adds a Failed badge, `stopped` marks a step a rewind interrupted. With `onRewind` the trail becomes interactive: pointing at a row, focusing it or tapping it on a touch screen swaps its files and time for Rewind, and Enter does the same from the keyboard; by default the head and the step in progress offer no Rewind, `canRewind` decides otherwise. Rewind only reports the checkpoint – confirm it in `RewindDialog` (or your own dialog) and then add the next checkpoint with the picked one as `parentId`. A trail of a conversation comes straight from `checkpointsFromRewindPoints(buildRewindPoints(messages), labels.untitled)`. Past `maxRows` (14) the list scrolls inside the card and keeps the head in view. `loading`, an empty list and `error` with `onRetry` have their own states; every text goes through `labels`.",
      },
      {
        type: "code",
        title: "Checkpoint",
        content: `type CheckpointStatus = "running" | "done" | "failed" | "stopped";

interface Checkpoint {
  id: string;                 // stable id; from checkpointsFromRewindPoints it is the user message id
  title: string;              // what the agent had done when it saved the checkpoint
  parentId?: string | null;   // checkpoint this one follows: the one before it by default, null starts a new root;
                              // a checkpoint whose parent already has a later one opens a new attempt
  status?: CheckpointStatus;  // "done" by default; "running" shimmers, "failed" adds a badge, "stopped" marks a step a rewind interrupted
  icon?: React.ReactNode;     // logo of the tool or app the step used on a small tile; the tile sizes it, a colour set on it is kept; a commit mark by default
  at?: number;                // milliseconds since the start of the run, shown through formatTime
  files?: number;             // number of files the step changed
  cost?: number;              // money spent on the step; the header shows the total through formatCost
}

// untitled: title of a user message without text, labels.untitled ("Message without text") by default
declare function checkpointsFromRewindPoints(points: RewindPoint[], untitled?: string): Checkpoint[];`,
      },
      {
        type: "example",
        title: "A run as it happens",
        previewId: "CheckpointTrail/live",
        code: `// a checkpoint is added when the agent saves one; Run again only restarts this demo
<CheckpointTrail
  checkpoints={checkpoints}
  head={head}
  task="Ship the pricing page"
  maxRows={8}
  onRewind={rewind}
/>`,
      },
      {
        type: "example",
        title: "After a rewind",
        previewId: "CheckpointTrail/forked",
        code: `<CheckpointTrail
  checkpoints={[
    { id: "brief", title: "Read the brief", icon: <IconBrandSlack color="var(--mantine-color-grape-6)" />, at: 9_000 },
    { id: "scaffold", title: "Scaffolded the pricing page", icon: <IconBrandGithub color="var(--ae-fg)" />, at: 30_000, files: 4 },
    { id: "copy", title: "Wrote the plan copy", icon: <IconBrandNotion color="var(--ae-fg)" />, at: 47_000, files: 1 },
    { id: "table", title: "Built the pricing table", icon: <IconBrandFigma color="var(--mantine-color-orange-6)" />, at: 81_000, files: 3 },
    { id: "checkout", title: "Added Stripe checkout", icon: <IconBrandStripe color="var(--mantine-color-indigo-6)" />, at: 122_000, files: 5 },
    { id: "failing", title: "Tests failing – 4 of 12", icon: <IconBrandGithub color="var(--ae-fg)" />, at: 148_000, status: "stopped" },
    { id: "elements", title: "Switched to Stripe Elements", parentId: "scaffold", icon: <IconBrandStripe color="var(--mantine-color-indigo-6)" />, at: 186_000, files: 3 },
    { id: "pass", title: "Tests pass – 12 of 12", icon: <IconBrandGithub color="var(--ae-fg)" />, at: 210_000 },
    { id: "pr", title: "Opened the pull request", icon: <IconBrandGithub color="var(--ae-fg)" />, at: 221_000, files: 1, status: "failed" },
  ]}
  task="Ship the pricing page"
  onRewind={(checkpoint) => openRewind(checkpoint)}
/>`,
      },
      {
        type: "example",
        title: "A conversation, confirmed in RewindDialog",
        previewId: "CheckpointTrail/conversation",
        code: `const checkpoints = useMemo(
  () => checkpointsFromRewindPoints(buildRewindPoints(messages)),
  [messages]
);
const [pending, setPending] = useState<Checkpoint | null>(null);

<CheckpointTrail
  checkpoints={checkpoints}
  head={head}
  title="Conversation"
  task="Pricing page"
  onRewind={setPending}
/>
<RewindDialog
  opened={pending !== null}
  onClose={() => setPending(null)}
  messages={messages}
  defaultMessageId={pending?.id}
  onRewind={({ messageId, mode }) => agent.rewind(messageId, mode)}
/>`,
      },
      {
        type: "example",
        title: "Read-only history",
        previewId: "CheckpointTrail/read-only",
        code: `<CheckpointTrail checkpoints={researchCheckpoints} task="Literature review: retrieval for code" />`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "CheckpointTrail/states",
        code: `<CheckpointTrail checkpoints={[]} loading task="Ship the pricing page" />
<CheckpointTrail checkpoints={[]} task="Ship the pricing page" />
<CheckpointTrail
  checkpoints={[]}
  task="Ship the pricing page"
  error="Could not load the checkpoints of this run."
  onRetry={reload}
/>`,
      },
      {
        type: "example",
        title: "Narrow, long run that scrolls",
        previewId: "CheckpointTrail/narrow",
        code: `<div style={{ width: 360 }}>
  <CheckpointTrail
    checkpoints={migrationCheckpoints}
    task="Move the API to the new auth middleware"
    maxRows={6}
    onRewind={openRewind}
  />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  CheckpointTrail: {
    whenToUse: [
      "Long agent runs that save their state step by step, where a wrong turn should not cost the whole run – rewind to the last good checkpoint and let the agent try again",
      "Showing that nothing is lost after a rewind: the attempt that was left stays in the trail, faded, and can be returned to",
      "Coding agents, research agents and anything else that keeps a saved state per step",
      "A conversation the user may return to an earlier message of, next to the transcript",
    ],
    whenNotToUse: [
      "Steps that have not happened yet – use `PlanTool` or `TaskList`",
      "Picking the exact message to return to and what to restore – use `RewindDialog`; CheckpointTrail opens it, it does not replace it",
      "Where the time of a run went – use `TraceWaterfall`",
      "Several agents working at once – use `AgentTree`",
      "Several attempts started at the same time to keep the best – use `ParallelAttempts`",
      "How the files changed over the run – use `DiffTimeline`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves into the trail once, onto the checkpoint the agent stands on or the one focused last" },
      { keys: ["↑", "↓"], action: "Moves to the previous or the next checkpoint" },
      { keys: ["Home", "End"], action: "Jumps to the first or the last checkpoint" },
      { keys: ["Enter", "Space"], action: "Rewinds to the focused checkpoint when it offers Rewind" },
    ],
    accessibility: [
      "The component is a `section` named by its title; the checkpoints are an ordered list with the same name and one tab stop, the arrow keys move between them",
      'Each row is a list item that holds its own text, read as one sentence: its title, its attempt, its status, whether it is current or left behind, its files and time, and "press Enter to rewind here" when it can be rewound to. The sentence is visually hidden text inside the item, not an `aria-label`, so it is read in browse mode too; the visible title, chips and meta are hidden from screen readers so nothing is read twice. The checkpoint the agent stands on has `aria-current="step"`',
      "Rewind is a pointer shortcut and is hidden from screen readers; Enter on the row does the same. A click on Rewind leaves focus on its row, so a dialog it opens returns focus there",
      "The summary in the header is a polite live region and announces new checkpoints and attempts",
      "Status is never colour alone: Failed is a badge, Stopped is a word, the current checkpoint and the ones left behind are said in the row; text of rows left behind keeps a contrast of 4.5:1, only their icon, folder glyph and dot fade",
      "Touch screens get 40px rows and a 40px hit area around the smaller Rewind; in forced colours the rail and the dots use system colours and the current dot is highlighted",
    ],
    motion: [
      "A new checkpoint rises in (220ms, 4px), its dot pops (220ms) and the line to it draws itself down (320ms) on `--ae-ease`; checkpoints that were there on mount do not animate",
      "A rewind bends a new lane out of the picked checkpoint and draws it down to the new attempt (420ms); the rows of the attempt left behind turn grey and fade their icons in 320ms; the rows move right to make room for the lane in 320ms",
      "Files and time give way at once and Rewind fades in in their place in 160ms, growing from 96%; a long title ends in … before it instead of running under it",
      "While the agent works toward a checkpoint its title shimmers – the only endless motion in the trail",
      "Reduced motion turns it off: rows, dots and lines appear at once, the title does not shimmer, Rewind only fades",
    ],
    responsive: [
      "Fills the width of its container and adapts to that width, not to the window",
      "Every row has a fixed height, so nothing jumps when a checkpoint finishes or fails – Rewind takes the place of files and time",
      "Below 420px of container width the task, the file counts and the number of attempts in the header give way and the heading keeps at least its first letters; long titles end in … with the full text on hover",
      "Past `maxRows` checkpoints (14) the list scrolls inside the card and keeps the current checkpoint in view",
      "Touch screens get 40px rows; tapping a row shows its Rewind",
      "Under `dir=\"rtl\"` the rail, the dots and the lanes move to the right edge and branch to the left",
    ],
    notesForAi: [
      "Never remove checkpoints after a rewind: add the new one with the rewound-to checkpoint as `parentId`; the attempt left behind stays and fades by itself",
      "Mark the checkpoint the agent was working toward when the rewind happened as `status: \"stopped\"`; mark a step in progress as `running` and set it to `done` or `failed` from the real event, not from a timer",
      "Lanes come from parent links alone: the first child keeps its parent's lane, every later child opens a new attempt; leave `parentId` out for a straight run",
      "Set `at` in milliseconds since the start of the run, `files` to the number of files the step changed and `icon` to the logo of the tool or app the step used; the tile sets its size, so pass no `size`, a full-colour logo (`<img>` or an SVG with its own fills) is kept as it is, and a one-colour glyph takes the `color` prop of the icon (`<IconBrandSlack color=\"var(--mantine-color-grape-6)\" />`), never a static `style`",
      "Use `onRewind` to open `RewindDialog` with `defaultMessageId={checkpoint.id}` (or your own confirmation) and only then rewind the agent and move `head`; without `onRewind` the trail is read-only",
      "For a chat, build the checkpoints with `checkpointsFromRewindPoints(buildRewindPoints(messages))`; ids are the user message ids",
      "Use `formatTime` (default `m:ss`, `h:mm:ss` past an hour) and `formatCost` (default US dollars) for other formats and `labels` for other languages; pass `labels.untitled` as the second argument of `checkpointsFromRewindPoints` too",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "CheckpointTrail",
      description:
        "New always-visible trail of the checkpoints of an agent run: a dot rail, the source icon, the title, the changed files and the time; Rewind on hover, focus or tap (Enter from the keyboard); a rewind opens a new attempt on its own lane while the attempt it left fades back but stays. Head, running, failed and stopped checkpoints, a polite summary with checkpoints, attempts and total cost, scrolling past `maxRows`, loading, empty and error states, `checkpointsFromRewindPoints` for conversations with `RewindDialog` as the confirmation step, labels for every text and 11 component tokens; Modern follows the affectUI agent checkpoints: 30px rows, 18px tiles, a 1.5px rail with lanes 14px apart",
    },
    {
      name: 'CheckpointTrail',
      description:
        'New token `--ae-checkpoint-trail-mark-color` for the branch icon of the header; Modern sets it to the accent, like the marks of TraceWaterfall, FindingsFeed and ChangeLedger. Default keeps its colour',
    },
  ],
  components: ["CheckpointTrail"],
};

export const heights: UnitHeights = {
  "checkpoint-trail": "470px",
  "CheckpointTrail/live": "510px",
  "CheckpointTrail/forked": "560px",
  "CheckpointTrail/conversation": "340px",
  "CheckpointTrail/read-only": "340px",
  "CheckpointTrail/states": "690px",
  "CheckpointTrail/narrow": "420px",
};
