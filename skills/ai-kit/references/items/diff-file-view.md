# DiffFileView

DiffFileView renders one file diff in unified or split layout with word highlights, collapsible unchanged lines and states for binary, deleted and renamed files.

- Page: https://sinups.github.io/ai-kit/docs/diff-file-view
- Group: Diff
- Import: `import { DiffFileView } from "@sinups/ai-kit";`

### When to use

- The diff of one changed file, unified or side by side, with word changes highlighted
- The detail pane of a custom review layout

### When not to use

- A diff inside a tool call in the transcript – use `DiffView` or `EditTool`
- Reviewing many files – use `DiffReview`

### Usage

```tsx
import { DiffFileView } from "@sinups/ai-kit";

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
}
```

### Notes

Show the diff of one file as unified or split rows with word-level highlights of what changed inside a line. The header carries the file icon, the status letter, the path (folder dimmed, name strong) with a Copy path button, the `+N −M` counts, the layout switch and your `headerActions`. Unchanged runs longer than `contextLines` collapse and expand on click; they collapse again when the content of the file changes. The split layout is available from `splitMinWidth` (720px of width). Binary, deleted, empty, untracked, too large and renamed-without-changes files get dedicated states; deleted, untracked and too large files can be revealed. In the Modern look the file is a card with a soft ring instead of a border, a 36px header, 20px code rows and collapsed lines on a soft well.

### Examples

#### Unified and split

```tsx
<DiffFileView change={invoiceChange} headerActions={viewedCheckbox} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <DiffFileView change={typesChange} />
</div>
```

#### Deleted, renamed and binary files

```tsx
<>
  <DiffFileView change={deletedChange} />
  <DiffFileView change={renamedChange} />
  <DiffFileView change={binaryChange} />
</>
```

#### Too large and untracked files

```tsx
<>
  <DiffFileView change={fixturesChange} maxBytes={200} />
  <DiffFileView change={{ path: "src/discount.ts", status: "added", untracked: true, newContent }} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| change (required) | `FileChange` |  | File change to show |
| mode | `DiffViewMode` |  | Layout, controlled |
| defaultMode | `DiffViewMode` | `'unified'` | Initial layout when uncontrolled, `unified` by default |
| onModeChange | `(mode: DiffViewMode) => void` |  | Called when the user switches the layout |
| contextLines | `number` | `3` | Unchanged lines kept around each change, `3` by default |
| splitMinWidth | `number` | `720` | Component width in px from which the split layout is available, `720` by default |
| highlighter | `SyntaxHighlighter` |  | Colors the code with this highlighter; the language is `change.language` or the file extension |
| maxBytes | `number` | `512_000` | Files larger than this many bytes show a stub with a Show anyway button, `512000` by default |
| headerActions | `React.ReactNode` |  | Content rendered at the end of the header, for example a Viewed checkbox |
| labels | `Partial<DiffLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Copy path, the layout switch, your header actions and the Show unchanged lines buttons
- Enter / Space: On Show N unchanged lines: reveals them and focuses the first revealed line. On Show content or Show anyway: reveals the file and focuses its first line
- ArrowLeft / ArrowRight: In the layout switch: Unified or Split

### Accessibility

- Added and removed lines carry hidden `Added line` and `Removed line` text and the `+`/`−` signs are hidden from screen readers, so the change is read, not only colored
- Word changes use `ins` and `del` elements
- The Copy path button changes its label to `labels.pathCopied` after copying
- The layout switch is a segmented control: arrow keys move between Unified and Split
- After `Show N unchanged lines`, `Show content` or `Show anyway` focus moves to the first revealed line, so it does not fall to the page

### Motion

- It has no motion of its own

### Responsive behavior

- The split layout is offered only from `splitMinWidth` (720 px) of its own width; narrower it falls back to unified
- The header wraps: the counts and actions move under the path; a long path is cut from the start and its full text is in `title`. Modern lets the path give way to 12rem before wrapping, so the header of a file in a 500px review pane stays one 36px row
- Long lines wrap instead of scrolling sideways
- Default: a bordered panel with the tool radius and 16px code rows. Modern: a card with a soft ring, a 36px header, 20px code rows, line numbers in the secondary text color and collapsed lines on a soft well
- Colors follow the `--ae-diff-*` tokens of the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `oldContent` and `newContent`; leave one out for added or deleted files and set `binary` for binary files and `untracked` for files not tracked yet
- Files over `maxBytes` (500 KB) show a stub with a Show anyway button; deleted and untracked files show a stub with Show content
- Expanded unchanged runs reset when the path or the content of the file changes
- Pass a `highlighter` for syntax colors; the language comes from `change.language` or the file extension
- `mode` and `onModeChange` control the layout; `defaultMode` sets the first one
