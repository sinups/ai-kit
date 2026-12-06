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
- A standalone upload area with a file list and progress – the kit has no such component; build it from `FileAttachment` chips

### Usage

```tsx
import { AgentChat, ChatDropZone, useFileIntake } from "@sinups/ai-kit";

export function Example({ upload }: { upload: (files: File[]) => void }) {
  const intake = useFileIntake({ accept: ["image/*", ".pdf"], maxFiles: 5, onFiles: upload });
  return (
    <ChatDropZone onFiles={intake.onDrop} labels={{ hint: "Images and PDF · up to 5 files" }}>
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

Wrap the whole chat so files dropped anywhere on it are taken, not only on the composer. While files are dragged over it, an overlay covers the chat with an upload icon, `labels.drop` and, when set, `labels.hint` (what files are accepted), and screen readers hear `labels.drop` once. Moving between child elements does not flicker the overlay, and dragging text or links is ignored. Pass `onFiles`, usually `onDrop` of `useFileIntake`, so the same `accept`, `maxFiles` and `maxFileSize` apply to picked, pasted and dropped files; or give the zone its own `policy` and `onReject`. With `disabled` the overlay never shows and a dropped file is refused, so the browser does not open it in place of the chat; a drop target inside the zone that accepts the drag itself still gets it. The overlay already marks the drop, so do not also pass `attachments.isDragOver` to the composer inside it; the function form of `children` gets `isDragOver` for layouts that draw their own highlight instead of the overlay. Dropping is never the only way in: keep the attach button. The kit does not upload; that stays with the host.

In Default the overlay is a translucent page-colored layer with a dashed outline and a round icon. In Modern the chat underneath fades out and the overlay is transparent, so it sits 8px inside the chat edge directly on the host surface tinted with the accent, with a dashed accent outline, the tool radius (`--ae-tool-radius`, follows the provider radius), the icon on a small raised tile in the accent color, centered lines, and it fades in over 200ms. The chat is hidden only visually: drop targets inside the zone keep receiving files.

### Examples

#### Drop, pick or paste through one policy

```tsx
<ChatDropZone onFiles={intake.onDrop} disabled={busy}>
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

#### While files are dragged over, with a hint

```tsx
<ChatDropZone
  onFiles={intake.onDrop}
  labels={{ hint: "Images, PDF and text · up to 4 files" }}
>
  {chat}
</ChatDropZone>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| onFiles (required) | `(files: File[]) => void` |  | Called with the dropped files the policy accepts, for example `onDrop` of `useFileIntake` |
| policy | `FileIntakePolicy` |  | Which files to take; every file passes when omitted |
| onReject | `(rejections: FileRejection[]) => void` |  | Called with the dropped files the policy rejects |
| disabled | `boolean` | `false` | Shows no overlay and refuses dropped files so the browser does not open them, for example while the chat cannot take files; drop targets inside the zone keep working |
| children (required) | `React.ReactNode \| ((state: { isDragOver: boolean }) => React.ReactNode)` |  | The chat, or a function that gets `isDragOver` for a layout that draws its own highlight instead of the overlay |
| labels | `Partial<ChatDropZoneLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Passes through: the zone takes no focus and the overlay is `aria-hidden`, so keyboard users attach with `AttachmentButton`

### Accessibility

- While files are dragged over it, `labels.drop` is announced through a polite live region
- The visual overlay is `aria-hidden`, so it adds nothing to the reading order
- Dragging is mouse-only – keep an attach button for keyboard and touch users
- With `disabled` a dropped file is refused (`dropEffect: none`) instead of being opened by the browser

### Motion

- Default: the overlay appears and disappears at once
- Modern: the overlay fades in over 200ms on the kit curve and disappears at once; under `prefers-reduced-motion` it appears at once

### Responsive behavior

- Wraps the chat in a flex column; the overlay covers the whole wrapped area (8px inside its edge in Modern)
- The overlay content is centered and wraps on narrow chats; in Default wrapped lines start-align, in Modern each line is centered
- Colors and radius follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `useFileIntake().onDrop` or your own handler to `onFiles`; only accepted files reach it
- `policy` takes `accept`, `maxFiles`, `maxFileSize` and `current`; rejected files go to `onReject` with a reason
- Put the accepted types in `labels.hint`, for example `Images and PDF · up to 5 files`
- Set `disabled` while the chat cannot take files (no upload target, read-only session); drops are then refused, not lost to the browser
- Pass a function as `children` to get `isDragOver` and forward it to `InputBar`
