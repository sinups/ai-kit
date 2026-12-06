# UserMessage

UserMessage renders the human turn of an agent chat with avatar, text, attachments, and file chips - supports markdown and inline images.

- Page: https://sinups.github.io/ai-kit/docs/user-message
- Group: Messages
- Import: `import { UserMessage } from "@sinups/ai-kit";`

### When to use

- One user bubble with text, attached images and file chips
- A custom transcript that renders messages one by one

### When not to use

- A whole transcript – `MessageList` already renders user messages with this component
- Answer text – use `Markdown`; user text is shown as plain text, not parsed
- Files waiting in the composer – use `FileAttachment` through `InputBar`

### Usage

```tsx
import { UserMessage } from "@sinups/ai-kit";
import type { ChatMessage } from "@sinups/ai-kit";

const message: ChatMessage = {
  id: "user-1",
  role: "user",
  parts: [{ type: "text", text: "Share the latest status." }],
};

export function Example() {
  return <UserMessage message={message} />;
}
```

### Notes

Render a single user bubble. Supports text, image parts (image/data-image/image file), and file attachments.

### Examples

#### Text only

```tsx
const message: ChatMessage = {
  id: "user-1",
  role: "user",
  parts: [{ type: "text", text: "Share the latest status." }],
};

<UserMessage message={message} />
```

#### With image

```tsx
const message: ChatMessage = {
  id: "user-2",
  role: "user",
  parts: [
    { type: "text", text: "Here is the screenshot." },
    { type: "data-image", data: { url: imageUrl } },
  ],
};

<UserMessage message={message} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| message (required) | `ChatMessage` |  | Message of role `user`; its `text`, `image` and `file` parts are shown |
| className | `string` |  | Class name added to the root element |
| enableImagePreview | `boolean` | `true` | Opens an attached image in a fullscreen lightbox on click, plain thumbnails when `false`; `true` by default |
| commands | `SlashCommandInfo[]` |  | Known slash commands. Text that starts with one of them, for example `/review src/auth`, is shown as a command chip with its arguments; unknown `/…` text such as a file path stays plain. |
| longMessageThreshold | `LongTextThreshold \| boolean` | `false` | Shows the head and tail of a text longer than the threshold with a button that expands it; `true` uses `{ chars: 2000, lines: 30 }`, `false` by default |
| labels | `Partial<UserMessageLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter / Space: On an attached image: opens it in `ImageLightbox`; on the expand button: shows or hides the full text

### Accessibility

- Clickable images are buttons named by `labels.openImage`; their `alt` comes from the file name through `labels.imageAlt`
- The expand button of a long message has `aria-expanded`
- A known slash command renders as a `CommandChip` with its arguments as text

### Motion

- No motion of its own beyond hover color fades; the lightbox opens without animation

### Responsive behavior

- The bubble is right-aligned and takes up to 95% of the column; long words break
- Thumbnails are capped at 184 × 120px
- In the Modern look the bubble is a quiet well: 8px corners, 6px × 10px padding and a hairline ring; attached images lose the grey frame and sit on the card shadow with 8px corners
- In forced colors the bubble keeps an outline, so it stays visible without its fill
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass a `ChatMessage` with `text` and `file` parts; legacy `experimental_attachments` images are read too
- `longMessageThreshold` collapses long pasted text to its head and tail; `true` uses 2000 characters or 30 lines
- Pass `commands` so `/review src/auth` shows as a chip; unknown `/…` text stays plain
- Renders nothing when the message has no text, images or files; text of only spaces counts as no text
