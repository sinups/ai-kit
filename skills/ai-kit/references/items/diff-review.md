# DiffReview

DiffReview reviews agent file changes: file list and diff side by side, j/k navigation, viewed marks and accept or reject per file or all.

- Page: https://sinups.github.io/ai-kit/docs/diff-review
- Group: Diff
- Import: `import { DiffReview } from "@sinups/ai-kit";`

### When to use

- Reviewing every file an agent changed, with accept and reject per file or for all
- Switching between change sets – uncommitted changes, each agent turn – with `sources`

### When not to use

- One file's diff inside a tool call – use `DiffView` or `EditTool`
- Only the list of changed files – use `DiffFileList`
- One file outside a review – use `DiffFileView`

### Usage

```tsx
"use client";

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
}
```

### Notes

Review the files an agent changed before applying them. `DiffFileList` and `DiffFileView` sit side by side in `MasterDetail` from 900px of width; narrower, the diff replaces the list. Move between files with Previous/Next or `j`/`k` while focus is inside the review, mark files as viewed with a progress count, and accept or reject each file or all of them; the buttons appear only for the callbacks you pass and show pending state. `DiffReviewModal` shows the same review in a modal that fills small screens.

### Examples

#### Wide

```tsx
<DiffReview
  breakpoint={720}
  changes={changes} decisions={decisions} onAccept={accept} onReject={reject} onAcceptAll={acceptAll} onRejectAll={rejectAll} />
```

#### Narrow

```tsx
<div style={{ width: 360, height: 640 }}>
  <DiffReview changes={changes} decisions={decisions} onAccept={accept} onReject={reject} />
</div>
```

#### Read-only, split view

```tsx
<DiffReview changes={changes} defaultViewedPaths={[changes[0].path]} defaultMode="split" breakpoint={720} />
```

#### Modal

```tsx
<DiffReviewModal opened={opened} onClose={close} changes={changes} decisions={decisions} onAccept={accept} onReject={reject} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| changes | `FileChange[]` |  | Changed files in review order, ignored when `sources` is set |
| sources | `DiffSource[]` |  | Alternative change sets, for example uncommitted changes and each agent turn, switched above the list |
| sourceId | `string` |  | Id of the shown source, controlled |
| defaultSourceId | `string` |  | Initial source id when uncontrolled, the first source by default |
| onSourceChange | `(id: string) => void` |  | Called when another source is picked; the first file of that source is opened |
| selectedPath | `string \| null` |  | Path of the open file, controlled |
| defaultSelectedPath | `string \| null` |  | Initial open file when uncontrolled, the first file by default |
| onSelectedPathChange | `(path: string \| null) => void` |  | Called when another file is opened |
| viewedPaths | `string[]` |  | Paths marked as viewed, controlled |
| defaultViewedPaths | `string[]` | `[]` | Initial viewed paths when uncontrolled |
| onViewedPathsChange | `(paths: string[]) => void` |  | Called when a file is marked or unmarked as viewed |
| decisions | `Record<string, FileDecision>` |  | Accept or reject decision per path, shown in the list and on the buttons |
| onAccept | `FileChangeAction` |  | Accepts one file, renders the Accept button when set |
| onReject | `FileChangeAction` |  | Rejects one file, renders the Reject button when set |
| onAcceptAll | `() => void \| Promise<void>` |  | Accepts every file, renders the Accept all button when set |
| onRejectAll | `() => void \| Promise<void>` |  | Rejects every file, renders the Reject all button when set |
| defaultView | `DiffFileListView` | `'list'` | Initial file list layout, `list` by default; Prev/Next follow the order of the shown layout |
| highlighter | `SyntaxHighlighter` |  | Colors the diff with this highlighter |
| defaultMode | `DiffViewMode` |  | Initial diff layout, `unified` by default |
| header | `React.ReactNode` |  | Content at the start of the first row, on the same inner edge as the controls, for example a panel title |
| compact | `boolean` |  | Lighter controls for side panels: ghost buttons and the file search behind an icon; follows the width when omitted |
| searchAutofocus | `boolean` | `true` | Marks the file search with `data-autofocus` so an enclosing Drawer or Modal focuses it, `true` by default |
| withHotkeys | `boolean` | `true` | Enables `j`/`k` to move between files while focus is inside the review, `true` by default |
| loading | `boolean` |  | Shows skeleton rows in the file list |
| error | `React.ReactNode` |  | Error message shown instead of the file list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| listWidth | `number` | `320` | File list width in px when wide, `320` by default |
| breakpoint | `number` | `900` | Component width in px from which the list and the diff sit side by side, `900` by default |
| labels | `Partial<DiffLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- J: With focus inside the review: opens the next file
- K: With focus inside the review: opens the previous file
- ArrowUp / ArrowDown: In the file list: moves between files
- Enter: In the file list: opens the focused file

### Accessibility

- `j`/`k` are ignored while typing in a field; turn them off with `withHotkeys={false}`
- The file counter is a polite live region and the viewed progress bar is labeled with the count
- Accept and Reject show the decision by filled versus light buttons and by a text badge in the list

### Motion

- It has no motion of its own; loading uses skeleton rows

### Responsive behavior

- From `breakpoint` (900 px) the list and diff sit side by side; below it one pane shows with a back button
- Below the breakpoint, or with `compact`, controls turn into ghost buttons and the search hides behind an icon
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Changes are `{ path, status, oldContent?, newContent?, previousPath?, binary?, language? }`; line counts are computed when omitted
- `decisions` is a map of path to `accepted` or `rejected` – the kit only shows it, your handlers change the files
- `onAccept`, `onReject` and the bulk handlers may return promises; buttons show loaders while they run
- Use `DiffReviewModal` to open it over the chat
