# DiffStats

Building blocks of the diff file rows, exported for summaries outside DiffReview, such as a turn summary or a commit dialog.

- Page: https://sinups.github.io/ai-kit/docs/diff-stats
- Group: Diff
- Import: `import { DiffStats } from "@sinups/ai-kit";`

### When to use

- `+N −M` line counts next to a file name, a turn summary or a review header

### When not to use

- The full diff – use `DiffFileView` or `DiffView`
- A summary of what an agent turn did – use `TurnSummary`

### Usage

```tsx
import { Group, Text } from "@mantine/core";
import { DiffStats, FileIcon, FileStatusBadge, type FileChangeStatus } from "@sinups/ai-kit";

const statusLabels: Record<FileChangeStatus, string> = {
  added: "Added",
  modified: "Modified",
  deleted: "Deleted",
  renamed: "Renamed",
};

export function ChangedFileRow({
  path,
  status,
  additions,
  deletions,
}: {
  path: string;
  status: FileChangeStatus;
  additions: number;
  deletions: number;
}) {
  return (
    <Group gap="sm" wrap="nowrap">
      <FileIcon path={path} />
      <Text size="sm" ff="monospace" flex={1} truncate>{path}</Text>
      <DiffStats additions={additions} deletions={deletions} />
      <FileStatusBadge status={status} label={statusLabels[status]} />
    </Group>
  );
}
```

### Notes

Building blocks of the diff file rows, exported for summaries outside DiffReview, such as a turn summary or a commit dialog. DiffStats prints `+N −M` in green and red monospace; `size` is the text size, `xs` by default. FileStatusBadge is a one-letter badge (A, M, D, R) colored by status, with the full `label` in a tooltip and as the accessible name; `untracked` shows a teal U instead. FileIcon shows a file type icon for TypeScript, JavaScript and JSON files and a generic file icon otherwise; `size` is in px. `getFileStatusLabel` picks the status label from diff labels, and `computeFileStats` / `summarizeChanges` count lines for you.

### Examples

#### File rows

```tsx
<Group gap="sm" wrap="nowrap">
  <FileIcon path="src/upload/upload-queue.ts" />
  <Text size="sm" ff="monospace" flex={1} truncate>src/upload/upload-queue.ts</Text>
  <DiffStats additions={42} deletions={7} />
  <FileStatusBadge status="modified" label="Modified" />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| additions (required) | `number` |  | Added lines |
| deletions (required) | `number` |  | Removed lines |
| size | `MantineSize` | `'xs'` | Text size, `xs` by default |
| max | `number` |  | Largest change in the list; with it a bar in front of the counts shows this change against it |

### Accessibility

- The `+` and `−` signs carry the meaning, not only the green and red colors
- It renders plain text, so give it a nearby label when the numbers alone are unclear

### Motion

- Without `max` it has no motion; with `max` the bar grows from the left on mount and glides to new counts, and stands still under `prefers-reduced-motion`

### Responsive behavior

- Stays on one line, in a monospace font in the Default look and the body font in Modern; the bar hides when its list is narrower than 18rem
- In Modern a zero count is grey, so a file that only adds or only removes reads at a glance
- Colors follow the `--ae-diff-added-text` and `--ae-diff-removed-text` tokens of the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass numbers for `additions` and `deletions`; it doesn't compute them from contents
