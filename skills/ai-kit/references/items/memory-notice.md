# MemoryNotice

MemoryNotice tells the user the agent saved something to memory, with the saved text, open and undo actions.

- Page: https://sinups.github.io/ai-kit/docs/memory-notice
- Group: Messages
- Import: `import { MemoryNotice } from "@sinups/ai-kit";`

### When to use

- Telling people that the agent saved something to memory
- Offering Open and Undo right where the save happened

### When not to use

- Browsing and editing memory files – use `MemoryPanel`
- Showing that memory was loaded into context – use `ContextEventRow` with `kind="memory"`

### Usage

```tsx
import { MemoryNotice } from "@sinups/ai-kit";

export function Example() {
  return (
    <MemoryNotice
      content="Use **yarn**, not npm, in this repository."
      target="AGENTS.md"
      onOpen={() => openFile("AGENTS.md")}
      onUndo={() => api.removeMemory(memoryId)}
    />
  );
}
```

### Notes

Tell the user that the agent saved something to memory. The collapsed row previews the first line as plain text, without Markdown markers, and expands to the saved text rendered as Markdown and names where it was saved; Open and Undo buttons appear when their callbacks are set, and the notice switches to the removed state once `onUndo` resolves. It starts closed unless `defaultExpanded`, or is controlled with `expanded` and `onExpandedChange`. In the Modern look the title takes the primary text color and the bookmark icon the idle icon color, so the row reads like a memory entry. When `onUndo` rejects, the notice stays saved and shows the error.

### Examples

#### Saved memories

```tsx
<>
  <MemoryNotice content={memory} target="AGENTS.md" onOpen={open} onUndo={undo} />
  <MemoryNotice content="Prefers answers in Russian" />
</>
```

#### Opened, removed, undo failed

```tsx
<MemoryNotice content={memory} target="AGENTS.md" onOpen={open} onUndo={undo} defaultExpanded />
<MemoryNotice content="Prefers answers in Russian" onUndo={undo} />
<MemoryNotice content={rule} target="AGENTS.md" onUndo={undoThatFails} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| content (required) | `string` |  | What was remembered, rendered as Markdown when expanded |
| target | `string` |  | Where the memory was saved, for example `AGENTS.md` |
| onOpen | `() => void` |  | Adds an open button, for example to show the memory file |
| onUndo | `() => void \| Promise<void>` |  | Adds an undo button that removes the memory; the notice switches to the removed state when the promise resolves |
| defaultExpanded | `boolean` | `false` | Initial expanded state in uncontrolled mode, `false` by default |
| expanded | `boolean` |  | Controlled expanded state |
| onExpandedChange | `(expanded: boolean) => void` |  | Called when the person opens or closes the saved text |
| labels | `Partial<MemoryNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the row: shows or hides the saved text; on Open or Undo: runs it

### Accessibility

- The row is a button with `aria-expanded`
- After Undo the title changes to `Removed from memory`; an undo error is a `role="alert"`

### Motion

- In the Default look the saved text unfolds and fades in over 150 ms and the chevron turns over 150 ms
- In the Modern look the saved text unfolds over 380 ms and fades in over 260 ms after an 80 ms pause, and the chevron turns over 360 ms, all on the kit curve
- With `prefers-reduced-motion` the text opens and the chevron turns instantly

### Responsive behavior

- One row; title and preview truncate
- On touch screens the row is at least 40px high, so the toggle is a full touch target
- When the row is narrower than 280px the preview is hidden and the title takes the whole row; the saved text is still shown when the notice is opened
- In the Modern look the title is in the primary text color and the bookmark icon in the idle icon color
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `content` is Markdown; the collapsed preview strips the markers
- `target` names where it was saved, for example a memory file
- Open and Undo render only when `onOpen` and `onUndo` are set; a resolved `onUndo` switches to the removed state
