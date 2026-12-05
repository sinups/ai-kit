# EditMessageComposer

EditMessageComposer edits a sent user message inline: Enter resends, Shift+Enter adds a line, Escape cancels.

- Page: https://sinups.github.io/ai-kit/docs/edit-message-composer
- Group: Messages
- Import: `import { EditMessageComposer } from "@sinups/ai-kit";`

### When to use

- Editing a sent user message in place and sending it again
- A custom transcript that needs the same inline editor

### When not to use

- Writing a new message – use `InputBar`
- Inside `MessageList` – set `messageActions.onEdit` and the list swaps it in

### Usage

```tsx
import { EditMessageComposer } from "@sinups/ai-kit";

export function Example() {
  return (
    <EditMessageComposer
      defaultValue={message.text}
      onSubmit={(text) => resendEdited(message.id, text)}
      onCancel={stopEditing}
    />
  );
}
```

### Notes

Edit a sent user message in place. Enter resends the trimmed text, Shift+Enter adds a line and Escape cancels; the composer stays open with a loader until `onSubmit` settles. `MessageList` renders it automatically when `messageActions.onEdit` is set. The footer hint shows the three keys as separate combinations – Send ↵, New line ⇧↵, Cancel Esc – through `ShortcutHint`; a combination that does not fit is hidden whole instead of being cut, and screen readers hear `labels.hint` as one sentence. Passing your own `labels.hint` shows it as plain text instead, so an old translation keeps working; translate `hintSend`, `hintNewLine` and `hintCancel` to keep the keys. In the Modern look the editor is a card with the kit card shadow, 10px corners and 28px buttons, and each combination is one key chip; on touch screens the key hint is hidden, because there is no keyboard to press. A failed `onSubmit` keeps the text and shows the error inside the composer.

### Examples

#### Inline edit

```tsx
<EditMessageComposer defaultValue={text} onSubmit={resend} onCancel={cancel} />
```

#### Failed save, no hint

```tsx
<EditMessageComposer defaultValue={text} onSubmit={resendThatFails} onCancel={cancel} />
<EditMessageComposer defaultValue={text} withHint={false} onSubmit={resend} onCancel={cancel} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| defaultValue (required) | `string` |  | Text the editor starts with, usually the original message |
| onSubmit (required) | `(text: string) => void \| Promise<void>` |  | Saves and resends the edited text, trimmed; the composer stays open and shows a loader until the promise settles |
| onCancel (required) | `() => void` |  | Leaves editing without saving |
| maxRows | `number` | `10` | Maximum number of rows before the editor scrolls, `10` by default |
| withHint | `boolean` | `true` | Shows the keyboard hint, `true` by default |
| labels | `Partial<EditMessageComposerLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter: Sends the trimmed text
- Shift / Enter: Adds a line
- Escape: Cancels, unless a send is in progress

### Accessibility

- The textarea is named by `labels.input`
- The key hint is a `note` named by `labels.hint`, so screen readers hear one sentence instead of the key caps; a custom `labels.hint` is shown as plain text
- While sending, the textarea is read-only and Cancel is disabled
- A failed send shows an error alert inside the composer
- Hint text and key caps keep at least 4.5:1 contrast in both looks, light and dark

### Motion

- No motion of its own

### Responsive behavior

- The textarea grows up to `maxRows` (10 by default); in a narrow composer the key combinations drop from the end, Cancel Esc first, and none is ever cut in the middle
- `withHint={false}` drops the hint entirely; on touch screens the hint is hidden but keeps its place
- In the Modern look the editor is a card on the card shadow with the tool radius, 10px × 12px padding and 28px buttons; a key combination is one 20px chip in the interface font, the hint row is 28px
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `defaultValue` is read once; the composer keeps its own text after that
- `onSubmit` receives the trimmed text; keep the promise pending until the resend starts
- Enter is ignored while an IME composition is active
