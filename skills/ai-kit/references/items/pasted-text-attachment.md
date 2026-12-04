# PastedTextAttachment

A chip for a large paste that was collapsed out of the composer.

- Page: https://sinups.github.io/ai-kit/docs/pasted-text-attachment
- Group: Input
- Import: `import { PastedTextAttachment } from "@sinups/ai-kit";`

### When to use

- A long paste folded out of the composer into a chip, with a read-only preview
- Custom composers that collapse pastes the way `InputBar` does

### When not to use

- Inside `InputBar` – it collapses pastes and renders these chips itself; tune it with `pasteCollapseThreshold`
- Files picked from disk – use `FileAttachment`

### Usage

```tsx
import { PastedTextAttachment, type PastedText } from "@sinups/ai-kit";

export function Example({ paste, remove }: { paste: PastedText; remove: () => void }) {
  return (
    <PastedTextAttachment
      paste={paste}
      labels={{ name: "Paste #{id}", lines: "{lines} lines" }}
      onRemove={remove}
    />
  );
}
```

### Notes

A chip for a large paste that was collapsed out of the composer. It looks like a file attachment, shows `Pasted text #1` and the line count, opens a read-only preview on click and has a remove button when `onRemove` is set. InputBar does this automatically: pastes at or above `pasteCollapseThreshold` (10,000 characters or 50 lines by default, `false` to turn off) become a `[Pasted text #N]` placeholder plus this chip, and `onSend` receives the expanded text. Render the chip yourself only in a custom composer, together with the helpers `shouldCollapsePaste`, `insertPastePlaceholder`, `expandPastedText`, `prunePastes`, `removePastePlaceholder` and `formatPasteLabel`.

### Examples

#### Chips

```tsx
{pastes.map((paste) => (
  <PastedTextAttachment key={paste.id} paste={paste} onRemove={() => remove(paste.id)} />
))}
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| paste (required) | `PastedText` |  | Collapsed paste |
| onRemove | `() => void` |  | Renders the remove button when set |
| labels | `Partial<PastedTextAttachmentLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter / Space: On the chip: opens the preview
- Escape: Closes the preview

### Accessibility

- The chip is a `group` named by the paste name; inside it a button with `aria-haspopup="dialog"` shows the name and the line count
- The preview is a Mantine `Modal` titled with the paste name; the remove button is labeled by `labels.remove` and described by the paste name

### Motion

- The remove button fades in on hover or keyboard focus in the Default look; in the Modern look and on touch screens it is always visible

### Responsive behavior

- Uses the chip layout of `FileAttachment`; the preview scrolls past 70% of the viewport height
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `paste` is `{ id, text, lines }`; `labels.name` and `labels.lines` replace `{id}` and `{lines}`
- Leave out `onRemove` to show the chip without a remove button, for example while the composer is disabled
