import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "DiffReview",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { DiffReview, type FileChange, type FileDecision } from "@sinups/ai-kit";

export function Review({ changes }: { changes: FileChange[] }) {
  const [decisions, setDecisions] = useState<Record<string, FileDecision>>({});
  return (
    <div style={{ height: 640 }}>
      <DiffReview
        changes={changes}
        decisions={decisions}
        onAccept={async (change) => {
          await agent.applyFile(change.path);
          setDecisions((current) => ({ ...current, [change.path]: "accepted" }));
        }}
        onReject={async (change) => {
          await agent.revertFile(change.path);
          setDecisions((current) => ({ ...current, [change.path]: "rejected" }));
        }}
        onAcceptAll={() => agent.applyAll()}
      />
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Review the files an agent changed before applying them. `DiffFileList` and `DiffFileView` sit side by side in `MasterDetail` from 900px of width; narrower, the diff replaces the list. The toolbar sums the review up: Previous/Next (also `j`/`k` while focus is inside the review), the viewed count with its bar, and Reject all / Accept all, of which only Accept all is filled. Mark files as viewed and accept or reject each file; the buttons appear only for the callbacks you pass, show a spinner while their promise runs, keep the other decision of that file locked meanwhile and expose the decision with `aria-pressed`. A failed action shows in an alert you can dismiss. `loading`, `error` with `onRetry` and an empty `changes` are shown in the file list; while loading or failed the toolbar hides the viewed count. The component draws no card of its own: put it in a panel, a page or `DiffReviewModal`. In the Modern look the toolbar is 48px tall and the bar of viewed files sits before the count, as in a review queue; Accept and Reject of the open file are neutral surface buttons until a decision is made, so Accept all stays the only filled action, and compact keeps the count above its bar.",
      },
      {
        type: "example",
        title: "Wide",
        previewId: "DiffReview/wide",
        code: `<DiffReview
  breakpoint={720}
  changes={changes} decisions={decisions} onAccept={accept} onReject={reject} onAcceptAll={acceptAll} onRejectAll={rejectAll} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "DiffReview/narrow",
        code: `<div style={{ width: 360, height: 640 }}>
  <DiffReview changes={changes} decisions={decisions} onAccept={accept} onReject={reject} />
</div>`,
      },
      {
        type: "example",
        title: "Side panel with a title",
        previewId: "DiffReview/panel",
        code: `<DiffReview
  compact
  header={<Text size="sm" fw={500}>Changes</Text>}
  changes={changes}
  defaultViewedPaths={[changes[1].path]}
  decisions={decisions}
  searchAutofocus={false}
/>`,
      },
      {
        type: "example",
        title: "Loading, error and no changes",
        previewId: "DiffReview/states",
        code: `<DiffReview loading />
<DiffReview error="Could not read the working tree" onRetry={reload} />
<DiffReview changes={[]} onAcceptAll={acceptAll} />`,
      },
      {
        type: "example",
        title: "Read-only, split view",
        previewId: "DiffReview/read-only",
        code: `<DiffReview changes={changes} defaultViewedPaths={[changes[0].path]} defaultMode="split" breakpoint={720} />`,
      },
      {
        type: "example",
        title: "Modal",
        previewId: "DiffReview/modal",
        code: `<DiffReviewModal opened={opened} onClose={close} changes={changes} decisions={decisions} onAccept={accept} onReject={reject} />`,
      },
    ],
  },
  {
    name: "DiffFileView",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { DiffFileView } from "@sinups/ai-kit";

export function Example() {
  return (
    <DiffFileView
      change={{
        path: "src/invoice.ts",
        status: "modified",
        oldContent: previousSource,
        newContent: nextSource,
      }}
      defaultMode="unified"
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Show the diff of one file as unified or split rows with word-level highlights of what changed inside a line. The header carries the file icon, the status letter, the path (folder dimmed, name strong) with a Copy path button, the `+N −M` counts, the layout switch and your `headerActions`. Unchanged runs longer than `contextLines` collapse and expand on click; they collapse again when the content of the file changes. The split layout is available from `splitMinWidth` (720px of width). Binary, deleted, empty, untracked, too large and renamed-without-changes files get dedicated states; deleted, untracked and too large files can be revealed. In the Modern look the file is a card with a soft ring instead of a border, a 36px header, 20px code rows and collapsed lines on a soft well.",
      },
      {
        type: "example",
        title: "Unified and split",
        previewId: "DiffFileView/wide",
        code: `<DiffFileView change={invoiceChange} headerActions={viewedCheckbox} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "DiffFileView/narrow",
        code: `<div style={{ width: 360 }}>
  <DiffFileView change={typesChange} />
</div>`,
      },
      {
        type: "example",
        title: "Deleted, renamed and binary files",
        previewId: "DiffFileView/stubs",
        code: `<>
  <DiffFileView change={deletedChange} />
  <DiffFileView change={renamedChange} />
  <DiffFileView change={binaryChange} />
</>`,
      },
      {
        type: "example",
        title: "Too large and untracked files",
        previewId: "DiffFileView/hidden",
        code: `<>
  <DiffFileView change={fixturesChange} maxBytes={200} />
  <DiffFileView change={{ path: "src/discount.ts", status: "added", untracked: true, newContent }} />
</>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  DiffReview: {
    whenNotToUse: [
      "One file's diff inside a tool call – use `DiffView` or `EditTool`",
      "Only the list of changed files – use `DiffFileList`",
      "One file outside a review – use `DiffFileView`",
      "How the edits of a run unfolded over time – use `DiffTimeline`",
    ],
    keyboard: [
      { keys: ["J"], action: "With focus inside the review and not in a field: opens the next file" },
      { keys: ["K"], action: "With focus inside the review and not in a field: opens the previous file" },
      { keys: ["ArrowUp", "ArrowDown"], action: "In the file list: moves between files" },
      { keys: ["Enter"], action: "In the file list: opens the focused file" },
      { keys: ["Tab"], action: "Moves through the toolbar, the file list and the header of the open file" },
    ],
    accessibility: [
      "`j`/`k` are ignored while typing in a field; turn them off with `withHotkeys={false}`",
      "The viewed count is a polite live region and the viewed progress bar is labeled with the count",
      "Accept and Reject carry `aria-pressed` for the decision of the open file, besides the filled versus light buttons and the text badge in the list",
      "While one decision of a file is pending, the other one is disabled, so two decisions never run at once",
      "Opening a file, from the list or with Previous/Next, scrolls the top of its diff into view; mounting the review does not scroll the page",
    ],
    motion: [
      "It has no motion of its own; loading uses skeleton rows of `DiffFileList`, and the file list brings its own row motion",
    ],
    responsive: [
      "From `breakpoint` (900 px) the list and diff sit side by side; below it one pane shows with a back button",
      "Below the breakpoint, or with `compact`, controls turn into ghost buttons and the search hides behind an icon; `header` then shares the first row with the controls",
      "The source switcher is a segmented control from 560 px with up to four sources, a select otherwise",
      "On touch screens the buttons are 40px tall (theme)",
      "Default: the viewed count above a 96px bar. Modern: a 48px toolbar with an 80px bar before the count; compact keeps the count above a 64px bar so a `header` fits at 360 px",
    ],
    notesForAi: [
      "Changes are `{ path, status, oldContent?, newContent?, previousPath?, binary?, untracked?, language? }`; line counts are computed when omitted",
      "`decisions` is a map of path to `accepted` or `rejected` – the kit only shows it, your handlers change the files and then update `decisions`",
      "`onAccept`, `onReject` and the bulk handlers may return promises; buttons show loaders while they run and a rejected promise shows its message in an alert",
      "Pass `loading` while the changes are read and `error` with `onRetry` when reading failed; do not pass an empty `changes` while loading",
      "`selectedPath`/`onSelectedPathChange`, `viewedPaths`/`onViewedPathsChange` and `sourceId`/`onSourceChange` are controlled pairs; the `default*` props set the first value only",
      "Use `DiffReviewModal` to open it over the chat; in a side panel pass `compact` and a `header` with the panel title",
    ],
  },
  DiffFileView: {
    keyboard: [
      { keys: ["Tab"], action: "Moves through Copy path, the layout switch, your header actions and the Show unchanged lines buttons" },
      {
        keys: ["Enter", "Space"],
        action:
          "On Show N unchanged lines: reveals them and focuses the first revealed line. On Show content or Show anyway: reveals the file and focuses its first line",
      },
      { keys: ["ArrowLeft", "ArrowRight"], action: "In the layout switch: Unified or Split" },
    ],
    accessibility: [
      "Added and removed lines carry hidden `Added line` and `Removed line` text and the `+`/`−` signs are hidden from screen readers, so the change is read, not only colored",
      "Word changes use `ins` and `del` elements",
      "The Copy path button changes its label to `labels.pathCopied` after copying",
      "The layout switch is a segmented control: arrow keys move between Unified and Split",
      "After `Show N unchanged lines`, `Show content` or `Show anyway` focus moves to the first revealed line, so it does not fall to the page",
    ],
    responsive: [
      "The split layout is offered only from `splitMinWidth` (720 px) of its own width; narrower it falls back to unified",
      "The header wraps: the counts and actions move under the path; a long path is cut from the start and its full text is in `title`. Modern lets the path give way to 12rem before wrapping, so the header of a file in a 500px review pane stays one 36px row",
      "Long lines wrap instead of scrolling sideways",
      "Default: a bordered panel with the tool radius and 16px code rows. Modern: a card with a soft ring, a 36px header, 20px code rows, line numbers in the secondary text color and collapsed lines on a soft well",
      "Colors follow the `--ae-diff-*` tokens of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `oldContent` and `newContent`; leave one out for added or deleted files and set `binary` for binary files and `untracked` for files not tracked yet",
      "Files over `maxBytes` (500 KB) show a stub with a Show anyway button; deleted and untracked files show a stub with Show content",
      "Expanded unchanged runs reset when the path or the content of the file changes",
      "Pass a `highlighter` for syntax colors; the language comes from `change.language` or the file extension",
      "`mode` and `onModeChange` control the layout; `defaultMode` sets the first one",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "DiffReview",
      description:
        "Fix: in the compact layout without a `header` no divider splits the review toolbar from the file list toolbar, so the two rows read as one toolbar above the list; the wide layout keeps its divider (both looks)",
    },
    {
      name: "DiffFileView",
      description:
        "Modern look: the file is a card on the tool surface with the soft card ring instead of a border and the tool radius, a 36px header, 20px code rows with 8px above the first row, every line number in the secondary text color (added and removed ones too; the `+`/`−` column keeps the diff color, as in DiffView), collapsed unchanged lines and the empty half of a split row on a soft well with the button in the body font, 4px word highlights and a hairline between the split sides. Unchanged runs you expanded now collapse again when the content of the same path changes, instead of keeping stale positions. In forced colors the card keeps a border; the path gives way before the header wraps, so a file in a 500px review pane keeps a one-row header. Default: the card takes `--ae-tool-radius` (10px) like every diff and tool card, instead of the 8px of a Mantine `md` paper. In both looks: after Show N unchanged lines, Show content or Show anyway focus moves to the first revealed line instead of falling to the page",
    },
    {
      name: "DiffReview",
      description:
        "Modern look: a 48px toolbar with an 80px bar of viewed files before the count, as in a review queue. In both looks: mounting the review no longer scrolls the page to the diff, only opening another file does; while Accept or Reject of a file is pending the other one is disabled; Accept and Reject expose the decision with `aria-pressed`; opening a file from the narrow list scrolls its diff into view again. Modern: Accept and Reject of the open file are neutral surface buttons until decided and keep the same width when one of them is locked, compact Accept all is filled ink like the wide one, and the compact toolbar keeps the count above its bar. In both looks the viewed count and its bar are hidden while `loading` or `error` is set, instead of reading 0 / 0 viewed",
    },
  ],
  components: ["DiffFileView", "DiffReview"],
};

export const heights: UnitHeights = {
  "DiffReview/states": "460px",
  "DiffReview/panel": "620px",
  "diff-file-view": "clamp(1010px, calc(2750px - 268vw), 1780px)",
  "DiffFileView/wide": "clamp(1010px, calc(2750px - 268vw), 1780px)",
  "DiffFileView/stubs": "clamp(720px, calc(860px - 15vw), 800px)",
  "DiffFileView/hidden": "clamp(560px, calc(660px - 10vw), 620px)",
};
