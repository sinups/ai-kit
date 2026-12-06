# RewindDialog

RewindDialog returns an agent conversation to an earlier user message and can also restore code changes.

- Page: https://sinups.github.io/ai-kit/docs/rewind-dialog
- Group: Messages
- Import: `import { RewindDialog } from "@sinups/ai-kit";`

### When to use

- Returning the conversation to an earlier user message
- Restoring code along with the conversation, when the host can do that
- Summarizing part of the conversation from a chosen point with `onSummarize`

### When not to use

- Editing one message – use `EditMessageComposer`
- Starting over completely – start a new session from `SessionList`
- A plain yes or no – use `ConfirmDialog`

### Usage

```tsx
import { RewindDialog } from "@sinups/ai-kit";

export function Example() {
  return (
    <RewindDialog
      opened={opened}
      onClose={close}
      messages={messages}
      defaultMessageId={rewindTarget}
      onRewind={({ messageId, mode }) => agent.rewind(messageId, { restoreCode: mode === "conversation-and-code" })}
    />
  );
}
```

### Notes

Return the conversation to an earlier user message. User messages become rewind points with their time and the number of messages that will be removed; the user chooses whether to restore only the conversation or the conversation and code (`modes`). The dialog closes when `onRewind` resolves and shows the error when it rejects. In the Modern look the dialog has a 15px title, a quiet 28px close cross in line with it and tighter padding, and on touch screens it opens as a bottom sheet. In both looks the close cross, Escape and Cancel close the dialog, and in the Modern look a click outside does too. While an action is in progress the dialog cannot be closed. On touch screens the Default close button keeps the kit's 40px touch area around its 28px box.

### Examples

#### Rewind

```tsx
<RewindDialog opened={opened} onClose={close} messages={messages} onRewind={rewind} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the dialog is open |
| onClose (required) | `() => void` |  | Closes the dialog |
| messages (required) | `ChatMessage[]` |  | Conversation messages; user messages become rewind points |
| onRewind (required) | `(request: RewindRequest) => void \| Promise<void>` |  | Rewinds the conversation; the dialog closes when the promise resolves and shows the error when it rejects |
| onSummarize | `(request: SummarizeRequest) => void \| Promise<void>` |  | Summarizes the conversation from or up to the selected point; the summarize actions are shown only when set, the dialog closes when the promise resolves |
| defaultMessageId | `string` |  | Point selected when the dialog opens, the newest message by default |
| modes | `RewindMode[]` | `['conversation', 'conversation-and-code']` | Restore modes offered, both by default; with a single mode the choice is hidden |
| labels | `Partial<RewindDialogLabels>` |  | Overrides of the default English labels |

### Keyboard

- ArrowDown / ArrowUp: Moves between rewind points
- Home / End: Jumps to the first or last point
- Enter / Space: Selects the focused point
- Escape: Closes the dialog, unless an action is in progress

### Accessibility

- A Mantine `Modal` titled by `labels.title`
- The header close button is named by `labels.close` (`Close`), so it does not share the name of the footer Cancel button
- On open, focus goes to the start of the dialog body rather than the close button; Tab moves to the list
- Points are a `listbox` of `option`s with `aria-selected`, grouped by time with labelled groups
- The restore mode is a radio group with a label and a description per option
- Errors from `onRewind` or `onSummarize` show in an alert inside the dialog

### Motion

- Opens with the Mantine `Modal` transition; under the kit theme `prefers-reduced-motion` makes it instant

### Responsive behavior

- A large modal; a search field appears above the list when there are more than five points
- Each point shows one line of the message and the number of later messages
- On touch screens the close button keeps the kit's 40px touch area around its 28px box
- In the Modern look the title is 15px and the close cross is a 28px button with a 15px icon in subtle ink, 6px corners and a 3% fill under the pointer, centred on the title line 13px from the top and 12px from the right edge; the header padding is 13px top, 12px right and 20px left, and the body padding is 1px top, 20px sides and 16px bottom, so the description still starts 4px under the title
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the full `messages`; user messages become rewind points
- `onRewind` receives `{ messageId, mode }`; the dialog closes when it resolves and shows the error when it rejects
- Pass `defaultMessageId` when opening from a message's rewind action; pass `modes={["conversation"]}` if code cannot be restored
