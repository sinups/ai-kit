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

Edit a sent user message in place. Enter resends the trimmed text, Shift+Enter adds a line and Escape cancels; the composer stays open with a loader until `onSubmit` settles. `MessageList` renders it automatically when `messageActions.onEdit` is set and passes its `labels.editMessage` to it. The footer hint is quiet. In the Default look it is the sentence `labels.hint` in small dimmed text, cut with an ellipsis when the row is short. In the Modern look it is one combination, the Enter key followed by `labels.hintSend` ("to send"), and it is hidden when less than 80px is left for it beside the buttons, so the composer keeps its own width in a right-aligned or shrink-to-fit parent. Screen readers hear `labels.hint` in both looks, so translate `hint` and `hintSend` together. In the Modern look the editor is a card with the kit card shadow, 10px corners and 28px buttons, and Cancel is a raised secondary button with a hairline ring like every secondary button of the kit; in the Default look Cancel stays a quiet text button. On touch screens the hint is hidden but keeps its place, because there is no keyboard to press. A failed `onSubmit` keeps the text and shows the error inside the composer.

### Examples

#### Inline edit

```tsx
<EditMessageComposer defaultValue={text} onSubmit={resend} onCancel={cancel} />
```

#### In a conversation with the other message parts

```tsx
<Stack gap="lg" maw={560} data-message-actions-host>
  <Stack gap={6} align="flex-end">
    <UserMessage message={question} />
    <PastedTextAttachment paste={paste} />
  </Stack>
  <Stack gap="xs">
    <Text size="sm">{answer}</Text>
    <MediaPart messageId="a1" index={0} part={chartPart} />
    <TurnSummary durationMs={14_200} tokens={3_400} />
    <MessageActions messageRole="assistant" text={answer} visibility="always" onRetry={retry} feedback={rating} onFeedback={rate} />
  </Stack>
  <EditMessageComposer defaultValue={draft} onSubmit={resend} onCancel={cancel} />
  <ErrorMessage title="Rate limit reached" message="The model is busy. Your message is kept and will be sent again." variant="warning" onRetry={retry} />
</Stack>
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
- In the Modern look the key hint is a `note` that holds `labels.hint` as visually hidden text while the key cap and `labels.hintSend` are hidden from screen readers, so they read the full sentence; in the Default look the same sentence is plain text
- While sending, the textarea is read-only and Cancel is disabled
- A failed send shows an error alert inside the composer
- The hint text and the key cap keep at least 4.5:1 contrast in both looks, light and dark

### Motion

- No motion of its own

### Responsive behavior

- The textarea grows up to `maxRows` (10 by default). In the Default look a long hint is cut with an ellipsis; in the Modern look the key hint is hidden when less than 80px is left for it beside the buttons
- `withHint={false}` drops the hint entirely; on touch screens the hint is hidden but keeps its place
- In the Modern look the editor is a card on the card shadow with the tool radius, 10px × 12px padding and 28px buttons; Cancel is a raised secondary button with a hairline ring; the hint is one Enter key chip followed by "to send" in the muted text color
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `defaultValue` is read once; the composer keeps its own text after that
- `onSubmit` receives the trimmed text; keep the promise pending until the resend starts
- Enter is ignored while an IME composition is active
