# MemoryFileDetail

One memory file on its own: file name, scope badge, path, relative update time and the content rendered as Markdown.

- Page: https://sinups.github.io/ai-kit/docs/memory-file-detail
- Group: Settings
- Import: `import { MemoryFileDetail } from "@sinups/ai-kit";`

### When to use

- One memory file in your own layout: name, scope, path and rendered Markdown, with an inline editor
- A detail pane next to your own file list

### When not to use

- The full memory screen with the file list – use `MemoryPanel`
- The transcript notice for a saved memory – use `MemoryNotice`

### Usage

```tsx
"use client";

import { useState } from "react";
import { MemoryFileDetail, type MemoryFile } from "@sinups/ai-kit";

export function Example({
  file,
  save,
}: {
  file: MemoryFile;
  save: (file: MemoryFile, content: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <MemoryFileDetail
      file={file}
      editing={editing}
      onEdit={() => setEditing(true)}
      onCancelEdit={() => setEditing(false)}
      onSave={save}
      onSaved={() => setEditing(false)}
    />
  );
}
```

### Notes

One memory file on its own: file name, scope badge, path, relative update time and the content rendered as Markdown. Use it where MemoryPanel is too much, for example after a Saved to memory notice. Editing is controlled: `editing` switches to a text editor that starts from `file.content`; the Edit button appears when both `onEdit` and `onSave` are set. Save calls `onSave` and shows a loader; a rejection keeps the editor open with the message, success calls `onSaved`. `onDirtyChange` reports unsaved edits so you can confirm before leaving. An empty file shows `This file is empty.`. `now` and `locale` control the relative update time.

### Examples

#### View and edit

```tsx
<MemoryFileDetail
  file={file}
  editing={editing}
  onEdit={startEditing}
  onCancelEdit={stopEditing}
  onSave={save}
  onSaved={stopEditing}
  onOpenLocation={reveal}
/>
```

#### Editing: change the text and save to see a failed save

```tsx
<MemoryFileDetail
  file={file}
  editing={editing}
  onEdit={() => setEditing(true)}
  onCancelEdit={() => setEditing(false)}
  onSave={async () => {
    throw new Error("AGENTS.md is read-only on this machine");
  }}
  onSaved={() => setEditing(false)}
/>
```

#### An empty file

```tsx
<MemoryFileDetail file={{ ...file, content: "" }} onOpenLocation={reveal} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| file (required) | `MemoryFile` |  | File to show |
| editing | `boolean` | `false` | Renders the editor instead of the rendered Markdown; the editor starts from `file.content` when it mounts |
| onEdit | `(file: MemoryFile) => void` |  | Opens the editor, the Edit button is shown only when set together with `onSave` |
| onCancelEdit | `() => void` |  | Closes the editor without saving |
| onSave | `(file: MemoryFile, content: string) => void \| Promise<void>` |  | Saves the edited content; the editor stays open and shows the rejection message when the promise rejects |
| onSaved | `() => void` |  | Called after a successful save |
| onDirtyChange | `(dirty: boolean) => void` |  | Reports whether the editor holds unsaved changes |
| onOpenLocation | `(file: MemoryFile) => void` |  | Shows the Open location button |
| now | `number` |  | Current time used for the relative update time, `Date.now()` by default |
| locale | `string` | `'en'` | Locale of the relative update time, `en` by default |
| labels | `Partial<MemoryFileDetailLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Edit, Open location, Cancel or Save: runs the action

### Accessibility

- The file name is a heading, and the scope is a text badge
- The editor is a labelled `Textarea`; Save stays disabled until the content changes
- When `editing` turns on, focus moves into the editor; when it turns off, focus returns to Edit unless the person has already moved it elsewhere
- A failed save shows an `Alert` with the message under the editor; it is cleared the next time the editor opens

### Motion

- No motion of its own

### Responsive behavior

- Long paths wrap instead of overflowing and the editor grows with its content; a long file name wraps in the Default look and stays on one line with an ellipsis in the Modern look, with the full name in its `title`
- In the Modern look the file icon sits in a small framed tile beside a 15px title, the pane has more padding, and headings in the file content are 13px semibold so they never outweigh the 15px file title
- When the path is only the file name, as with a project `AGENTS.md`, the Modern look hides the path line instead of repeating the title; the Default look keeps it
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The host owns edit mode: set `editing`, open it from `onEdit`, close it from `onCancelEdit` and `onSaved`
- Each time `editing` turns on, the editor starts again from `file.content` and the previous save error is cleared – no `key` remount needed
- Edit is shown only when both `onEdit` and `onSave` are passed
- Use `onDirtyChange` to warn before people leave with unsaved changes
