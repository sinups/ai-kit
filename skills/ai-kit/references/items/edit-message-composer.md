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

Edit a sent user message in place. Enter resends the trimmed text, Shift+Enter adds a line and Escape cancels; the composer stays open with a loader until `onSubmit` settles. `MessageList` renders it automatically when `messageActions.onEdit` is set. In the Modern look the editor is a card with the kit card shadow, 10px corners and 28px buttons; on touch screens the key hint is hidden, because there is no keyboard to press. A failed `onSubmit` keeps the text and shows the error inside the composer.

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

- The textarea is named by `labels.input` and the key hint is visible text
- While sending, the textarea is read-only and Cancel is disabled
- A failed send shows an error alert inside the composer

### Motion

- No motion of its own

### Responsive behavior

- The textarea grows up to `maxRows` (10 by default); the hint truncates first in narrow widths
- `withHint={false}` drops the hint entirely; on touch screens the hint is hidden but keeps its place
- In the Modern look the editor is a card on the card shadow with the tool radius, 10px × 12px padding and 28px buttons
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `defaultValue` is read once; the composer keeps its own text after that
- `onSubmit` receives the trimmed text; keep the promise pending until the resend starts
- Enter is ignored while an IME composition is active
