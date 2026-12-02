# ChatDropZone

Wrap the whole chat so files dropped anywhere on it are taken, not only on the composer.

- Page: https://sinups.github.io/ai-kit/docs/chat-drop-zone
- Group: Input
- Import: `import { ChatDropZone } from "@sinups/ai-kit";`

### When to use

- Taking files dropped anywhere on the chat, not only on the composer
- Filtering dropped files by type, size and count with one `policy`

### When not to use

- Opening the file dialog – use `AttachmentButton` with `useFileIntake`
- Highlighting only the composer field – pass `isDragOver` to `InputBar`

### Usage

```tsx
import { AgentChat, ChatDropZone, useFileIntake } from "@sinups/ai-kit";

export function Example({ upload }: { upload: (files: File[]) => void }) {
  const intake = useFileIntake({ accept: ["image/*", ".pdf"], maxFiles: 5, onFiles: upload });
  return (
    <ChatDropZone onFiles={intake.onDrop}>
      <AgentChat
        messages={messages}
        status={status}
        onSend={send}
        onStop={stop}
        attachments={{ onAttach: intake.open, onPaste: intake.onPaste }}
        inputBarProps={{ leftActions: intake.input }}
      />
    </ChatDropZone>
  );
}
```

### Notes

Wrap the whole chat so files dropped anywhere on it are taken, not only on the composer. While files are dragged over it, an overlay says `labels.drop` (and `labels.hint` when set) and screen readers hear it once. Moving between child elements does not flicker the overlay, and dragging text or links is ignored. Pass `onFiles`, usually `onDrop` of `useFileIntake`, so the same `accept`, `maxFiles` and `maxFileSize` apply to picked, pasted and dropped files; or give the zone its own `policy` and `onReject`. The overlay already marks the drop, so do not also pass `attachments.isDragOver` to the composer inside it; the function form of `children` gets `isDragOver` for layouts that draw their own highlight instead of the overlay. Dropping is never the only way in: keep the attach button. The kit does not upload; that stays with the host.

### Examples

#### Drop, pick or paste through one policy

```tsx
<ChatDropZone onFiles={intake.onDrop}>
  {({ isDragOver }) => (
    <InputBar
      onAttach={intake.open}
      onPaste={intake.onPaste}
      leftActions={intake.input}
      isDragOver={isDragOver}
      attachedFiles={files}
      {...composer}
    />
  )}
</ChatDropZone>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| onFiles (required) | `(files: File[]) => void` |  | Called with the dropped files the policy accepts, for example `onDrop` of `useFileIntake` |
| policy | `FileIntakePolicy` |  | Which files to take; every file passes when omitted |
| onReject | `(rejections: FileRejection[]) => void` |  | Called with the dropped files the policy rejects |
| disabled | `boolean` | `false` | Ignores drags, for example while the chat cannot take files |
| children (required) | `React.ReactNode \| ((state: { isDragOver: boolean }) => React.ReactNode)` |  | The chat, or a function that gets `isDragOver` for a layout that draws its own highlight instead of the overlay |
| labels | `Partial<ChatDropZoneLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- While files are dragged over it, `labels.drop` is announced through a polite live region
- The visual overlay is `aria-hidden`, so it adds nothing to the reading order
- Dragging is mouse-only – keep an attach button for keyboard and touch users

### Motion

- The overlay appears and disappears without a transition

### Responsive behavior

- Wraps the chat in a flex column; the overlay covers the whole wrapped area
- Colors and radius follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `useFileIntake().onDrop` or your own handler to `onFiles`; only accepted files reach it
- `policy` takes `accept`, `maxFiles`, `maxFileSize` and `current`; rejected files go to `onReject` with a reason
- Pass a function as `children` to get `isDragOver` and forward it to `InputBar`
