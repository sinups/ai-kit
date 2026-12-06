import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "DiffFileList",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { useState } from "react";
import { DiffFileList, type FileChange } from "@sinups/ai-kit";

const changes: FileChange[] = [
  {
    path: "packages/billing/src/invoice.ts",
    status: "modified", // "added" | "modified" | "deleted" | "renamed"
    oldContent: before,
    newContent: after,
  },
  { path: "docs/billing/README.md", previousPath: "docs/billing.md", status: "renamed", additions: 0, deletions: 0 },
  { path: "apps/web/public/logo.png", status: "added", binary: true },
  { path: "notes/todo.md", status: "added", untracked: true, additions: 12, deletions: 0 },
];

export function Example() {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  return (
    <DiffFileList
      changes={changes}
      selectedPath={selectedPath}
      onSelect={(change) => setSelectedPath(change.path)}
      viewedPaths={["packages/billing/src/invoice.ts"]}
      decisions={{ "docs/billing/README.md": "accepted" }}
      defaultView="tree"
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "List the files an agent changed with their status letter (A, M, D, R, or U for untracked), added and removed line counts with a bar against the largest change, a viewed check and the accept or reject decision. Switch between a flat list and a folder tree, filter by path and by status. Each `FileChange` needs `path` and `status`; pass `additions` and `deletions` when you have them, or `oldContent` and `newContent` and the counts are computed. `previousPath` marks a rename, `binary` a file without text, `untracked` a new file not tracked yet. `loading`, `error` with `onRetry` and an empty `changes` array have their own states.",
      },
      {
        type: "example",
        title: "List",
        previewId: "DiffFileList/list",
        code: `<DiffFileList
  changes={changes}
  selectedPath={selectedPath}
  onSelect={(change) => setSelectedPath(change.path)}
  viewedPaths={viewedPaths}
  decisions={decisions}
  view={view}
  onViewChange={setView}
/>`,
      },
      {
        type: "example",
        title: "Folder tree",
        previewId: "DiffFileList/tree",
        code: `<DiffFileList
  changes={changes}
  view="tree"
  onViewChange={setView}
  selectedPath={selectedPath}
  onSelect={(change) => setSelectedPath(change.path)}
/>`,
      },
      {
        type: "example",
        title: "Compact toolbar",
        previewId: "DiffFileList/compact",
        code: `<DiffFileList changes={changes} compact defaultView="tree" selectedPath={selectedPath} onSelect={select} />`,
      },
      {
        type: "example",
        title: "Long paths and deep folders",
        previewId: "DiffFileList/long",
        code: `<DiffFileList changes={deepChanges} defaultView="tree" selectedPath={selectedPath} onSelect={select} />`,
      },
      {
        type: "example",
        title: "A file arrives while the agent works",
        previewId: "DiffFileList/arrival",
        code: `const [changes, setChanges] = useState(initialChanges);
onFileWritten((change) => setChanges((current) => [...current, change]));

<DiffFileList changes={changes} defaultView="tree" />`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "DiffFileList/states",
        code: `<DiffFileList changes={[]} loading />
<DiffFileList changes={[]} error="Could not read the working tree" onRetry={reload} />
<DiffFileList changes={[]} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  DiffFileList: {
    whenToUse: [
      "The files an agent changed, as a list or a folder tree, with status, line counts, search and a status filter",
      "The file pane of a custom review layout next to `DiffFileView`",
      "A side panel that grows while the agent writes files: new files rise into place",
    ],
    whenNotToUse: [
      "A full review with the diff and accept or reject – use `DiffReview`",
      "When and in what order the agent edited files – use `DiffTimeline`",
      "A generic selectable list that is not about changed files – use `EntityList`",
      "Any other hierarchy (agents, tasks) – use `AgentTree` for agents; the kit has no generic tree view",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the search, the view switch, the status filter and the files; the files take one tab stop, on the selected file when it is visible" },
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves between files in the list, or between rows of the tree" },
      { keys: ["Home", "End"], action: "Moves to the first or last file of the list, or the first or last row of the tree" },
      { keys: ["ArrowRight", "ArrowLeft"], action: "In the tree: opens a folder or moves into it; closes a folder or moves to its parent" },
      { keys: ["Enter", "Space"], action: "Opens the focused file; on a folder of the tree, opens or closes it" },
      { keys: ["A–Z"], action: "In the tree: moves to the next row whose name starts with the typed letters" },
    ],
    accessibility: [
      "The list view is a `listbox`; the tree view is a `tree` named by the file count, and each row carries `aria-level`, folders also `aria-expanded`",
      "The view switch is a `radiogroup` named by the two view labels; in `compact` the two buttons carry `aria-pressed`",
      "Status letters A, M, D, R and U are images named by the full status, so they are read as Modified, not as M",
      "Viewed files carry a check named by `labels.viewed`; decisions are written out in a badge; a tree row too narrow for the badge shows a check or a cross image named by the same label",
      "When the search matches nothing, `labels.noMatchingFiles` is announced politely",
      "A long name is cut with an ellipsis and shows in full in a `title` tooltip",
    ],
    motion: [
      "Folder chevrons turn on the kit curve, over 150 ms in Default and 360 ms in Modern; a folder opens and closes without a height animation",
      "The background of a row under the pointer changes over 150 ms; in Modern the guide line of the folder that holds the selected file darkens over 150 ms",
      "Each file has a bar of its added and removed lines against the largest change (in Modern only in the list, not in the tree); the bars grow from the left when they appear and glide when the counts change",
      "A file that joins after the first render rises in out of a soft blur, in the list and in the tree",
      "With `prefers-reduced-motion` every animation and transition is off",
    ],
    responsive: [
      "File names and folders are cut with an ellipsis; deleted files are struck through",
      "Nested folders shift by one step per level (8 px in Default, 16 px in Modern); files without a chevron keep its box, so names of one level line up",
      "On touch screens tree rows, the search and the filter are at least 40 px tall, and the summary and the filter wrap onto two lines instead of cutting the summary",
      "Below 20rem of width the badges of a list row move under its name; below 18rem the bars hide",
      "The file name keeps the room of a tree row: a row narrower than 21rem drops the bar when it has a decision, and below 18rem the bar goes and the decision badge becomes a check or a cross, so no badge is ever cut",
      "When the toolbar is too narrow for `N files changed`, the count drops out whole and the added and removed totals stay; the status filter keeps its full label",
      "`compact` puts search, filter and view toggles in one row",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; Modern draws a thin guide under each open folder",
    ],
    notesForAi: [
      "Pass `selectedPath` and `onSelect` for the selection; `viewedPaths` and `decisions` only show state",
      "Append to `changes` as the agent writes files, keeping the same `path` for the same file, so only the new row animates",
      "Pass `additions` and `deletions` when the tool reports them; otherwise give `oldContent` and `newContent`",
      "The status filter appears only when the files have more than one status",
      "Use `view` with `onViewChange` to remember the layout; `defaultView` sets the first one",
      "The search text and the status filter are internal and reset when the component remounts; the list shows the files you pass in their order",
      "`labels` is the shared diff label set (`DiffLabels`): the same object works for `DiffReview` and `DiffFileView`; `filesChanged` is a function of the count",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "DiffFileList",
      description:
        "Both looks: nested folders of the tree are shifted by their level again (the shift was lost) and a file keeps an empty chevron box, so names of one level line up; tree rows declare `aria-level` and `aria-expanded`, take one tab stop on the selected file, select with Space, toggle folders with Enter and Space, jump with Home, End and typed letters; the focus ring of a tree row sits inside the row; the chevron turns on the kit curve (150 ms as before in Default) and a tree row fades its hover background over 150 ms; a file that arrives later rises into the tree too; long names show in full in a tooltip; a tree row hides its bar first and then turns the decision badge into a check or a cross when the name would be cut; tree rows are 40px tall on touch screens, where the summary and the status filter wrap instead of cutting the summary; the view switch is named, status letters are read as full words, “No matching files” is announced. Modern only: tree rows 28px with a 16px shift per level, 16px chevron box, 13/20 names in the main text color, a neutral selected background instead of the blue one, a 360 ms chevron turn, no bar in the tree, a 3% hover and a thin guide line under each open folder that darkens for the folder of the selected file. Tokens `--ae-diff-file-list-*`",
    },
    {
      name: "DiffFileList",
      description:
        "Fix: in the `compact` header the `N files changed` count drops out whole when it does not fit beside the search and the status filter, instead of being cut mid-word with an ellipsis; the added and removed totals always stay (both looks)",
    },
    {
      name: "DiffFileList",
      description:
        "Fix: in the regular toolbar the `N files changed` count drops out whole when it does not fit beside the status filter, instead of being cut mid-word, and the filter keeps its full label; the added and removed totals always stay (both looks)",
    },
    {
      name: "DiffFileList",
      description:
        "Fix: in the `compact` header the added and removed totals are no longer clipped at `−14` in a narrow panel: the status filter is as wide as its label (120px where the browser cannot size a field to its content), which leaves the totals their room; only when there is truly no room do they drop out whole instead of being cut. The hidden file count no longer peeks under the totals (both looks)",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "diff-file-list": "600px",
  "DiffFileList/list": "600px",
  "DiffFileList/tree": "680px",
  "DiffFileList/compact": "600px",
  "DiffFileList/long": "600px",
  "DiffFileList/arrival": "420px",
  "DiffFileList/states": "380px",
};
