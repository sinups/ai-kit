# DiffFileList

DiffFileList lists changed files as a list or folder tree with status, line counts, viewed marks, decisions, search and a status filter.

- Page: https://sinups.github.io/ai-kit/docs/diff-file-list
- Group: Diff
- Import: `import { DiffFileList } from "@sinups/ai-kit";`

### When to use

- A list or folder tree of changed files with status, line counts, search and a status filter
- The file pane of a custom review layout

### When not to use

- A full review with diff and accept/reject – use `DiffReview`
- A generic selectable list – use `EntityList`

### Usage

```tsx
import { DiffFileList } from "@sinups/ai-kit";

export function Example() {
  return (
    <DiffFileList
      changes={changes}
      selectedPath={selectedPath}
      onSelect={(change) => setSelectedPath(change.path)}
      viewedPaths={viewedPaths}
      decisions={decisions}
    />
  );
}
```

### Notes

List changed files with their status (added, modified, deleted, renamed), added and removed line counts, a viewed check and the accept or reject decision. Switch between a flat list and a folder tree, search by path and filter by status. Handles loading and error states.

### Examples

#### List

```tsx
<DiffFileList changes={changes} selectedPath={selectedPath} onSelect={select} viewedPaths={viewedPaths} decisions={decisions} />
```

#### Folder tree

```tsx
<DiffFileList changes={changes} view={view} onViewChange={setView} selectedPath={selectedPath} onSelect={select} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| changes (required) | `FileChange[]` |  | Changed files |
| selectedPath | `string \| null` |  | Path of the selected file |
| onSelect | `(change: FileChange) => void` |  | Called when a file is clicked or chosen with Enter |
| viewedPaths | `string[]` |  | Paths marked as viewed, shown with a check |
| decisions | `Record<string, FileDecision>` |  | Accept or reject decision per path |
| view | `DiffFileListView` |  | Layout, controlled |
| defaultView | `DiffFileListView` | `'list'` | Initial layout when uncontrolled, `list` by default |
| onViewChange | `(view: DiffFileListView) => void` |  | Called when the user switches between list and tree |
| compact | `boolean` | `false` | One toolbar row: search behind an icon, ghost status filter and view toggles |
| searchAutofocus | `boolean` | `false` | Marks the search field, or the search button when compact, with `data-autofocus` for an enclosing Drawer or Modal |
| loading | `boolean` |  | Shows skeleton rows |
| error | `React.ReactNode` |  | Error message shown instead of the files |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| labels | `Partial<DiffLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ArrowUp / ArrowDown: Moves between files, or between rows of the tree
- Home / End: In the list view: moves to the first or last file
- ArrowRight / ArrowLeft: In the tree view: opens or closes a folder
- Enter: Opens the focused file

### Accessibility

- The list view is a `listbox`; the tree view is a labeled `tree` named by the file count
- Status letters A, M, D, R and U are labeled with the full status name
- Viewed files carry a labeled check; decisions are written out in a badge
- List and tree toggles carry `aria-pressed`

### Motion

- Folder chevrons turn over 150 ms; this has no `prefers-reduced-motion` override

### Responsive behavior

- File names and folders are cut with an ellipsis; deleted files are struck through
- `compact` puts search, filter and view toggles in one row
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `selectedPath` and `onSelect` for the selection; `viewedPaths` and `decisions` only show state
- The status filter appears only when the files have more than one status
