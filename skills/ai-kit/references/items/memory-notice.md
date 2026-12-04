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

Tell the user that the agent saved something to memory. The collapsed row previews the first line as plain text, without Markdown markers, and expands to the saved text rendered as Markdown and names where it was saved; Open and Undo buttons appear when their callbacks are set, and the notice switches to the removed state once `onUndo` resolves. In the Modern look the title takes the primary text color and the bookmark icon the idle icon color, so the row reads like a memory entry. When `onUndo` rejects, the notice stays saved and shows the error.

### Examples

#### Saved memories

```tsx
<>
  <MemoryNotice content={memory} target="AGENTS.md" onOpen={open} onUndo={undo} />
  <MemoryNotice content="Prefers answers in Russian" />
</>
```

#### Opened

```tsx
<MemoryNotice content={memory} target="AGENTS.md" onOpen={open} onUndo={undo} defaultExpanded />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| content (required) | `string` |  | What was remembered, rendered as Markdown when expanded |
| target | `string` |  | Where the memory was saved, for example `AGENTS.md` |
| onOpen | `() => void` |  | Adds an open button, for example to show the memory file |
| onUndo | `() => void \| Promise<void>` |  | Adds an undo button that removes the memory; the notice switches to the removed state when the promise resolves |
| defaultExpanded | `boolean` | `false` | Initial expanded state, `false` by default |
| labels | `Partial<MemoryNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the row: shows or hides the saved text; on Open or Undo: runs it

### Accessibility

- The row is a button with `aria-expanded`
- After Undo the title changes to `Removed from memory`; an undo error is a `role="alert"`

### Motion

- The chevron turns as the notice opens: 150 ms in the Default look, 360 ms on the kit curve in the Modern look; with `prefers-reduced-motion` it turns instantly

### Responsive behavior

- One row; title and preview truncate
- When the row is narrower than 280px the preview is hidden and the title takes the whole row; the saved text is still shown when the notice is opened
- In the Modern look the title is in the primary text color and the bookmark icon in the idle icon color
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `content` is Markdown; the collapsed preview strips the markers
- `target` names where it was saved, for example a memory file
- Open and Undo render only when `onOpen` and `onUndo` are set; a resolved `onUndo` switches to the removed state
