# MediaPart

A picture reaches the transcript from both sides, and both sides work without you: `UserMessage` draws the `file` parts of a question as thumbnails in the bubble, and the list draws the ones that come with an answer the same way — an image that opens fullscreen, anything else a file chip.

- Page: https://sinups.github.io/ai-kit/docs/media-part
- Group: Messages
- Import: `import { MediaPart } from "@sinups/ai-kit";`

### When to use

- `file` parts of an answer that need a larger image, the native audio or video player, or `onOpenFile`
- A custom message layout that renders file parts itself

### When not to use

- Files attached by the person – `UserMessage` handles them
- Files waiting in the composer – use `FileAttachment`
- A document or code the answer produced – use `ArtifactPanel`

### Usage

```tsx
import { AgentChat, createMediaPartRenderers } from "@sinups/ai-kit";
import "@sinups/ai-kit/styles/MediaPart.css";

const media = createMediaPartRenderers({ onOpenFile: (part) => openFile(part) });

export function Chat(props: ChatProps) {
  return <AgentChat {...props} partRenderers={media} />;
}
```

### Notes

A picture reaches the transcript from both sides, and both sides work without you: `UserMessage` draws the `file` parts of a question as thumbnails in the bubble, and the list draws the ones that come with an answer the same way — an image that opens fullscreen, anything else a file chip. That holds for a human who writes beside the agent as well: give the message of an operator or a teammate the `assistant` role and what they attached renders like any other answer. These renderers are the fuller treatment on top of that: a larger image, audio and video in their native players, and `onOpenFile` for a file your app opens itself instead of downloading. `createMediaPartRenderers()` returns `partRenderers` for `file` parts of an answer; create it once and spread it next to your own renderers. The part is shown by its `mediaType`: an image opens a fullscreen `ImageLightbox`, audio and video play in the native `<audio>` and `<video>` without autoplay (a `captions` WebVTT address adds a track), and any other file is a `FileAttachment` chip that calls `onOpenFile` or downloads a safe `url`. Only `http(s)` addresses and `data:` images, audio and video reach the page; `javascript:`, `blob:` and `data:text/html` never do. `labels` covers `openImage`, `imageAlt`, `audio`, `video`, the names of the chip that opens or downloads (`openFile`, `download`) and `attachment` for the chip itself. `MediaPart` is the same component for a custom layout.

### Examples

#### A picture from either side

```tsx
const media = createMediaPartRenderers();

<MessageList
  status="ready"
  partRenderers={media}
  messages={[
    {
      id: "u1",
      role: "user",
      parts: [
        { type: "text", text: "Here is the pair I meant" },
        { type: "file", url: shoeUrl, mediaType: "image/png", filename: "sneaker.png" },
      ],
    },
    {
      id: "a1",
      role: "assistant",
      parts: [
        { type: "text", text: "Got it. Sales of that model last quarter:" },
        { type: "file", url: chartUrl, mediaType: "image/png", filename: "quarter.png" },
      ],
    },
    {
      id: "a2",
      role: "assistant",
      parts: [
        { type: "text", text: "Anna from support attached the warranty terms." },
        { type: "file", url: pdfUrl, mediaType: "application/pdf", filename: "warranty.pdf", size: 182400 },
      ],
    },
  ]}
/>
```

#### Audio and video

```tsx
const media = createMediaPartRenderers();

<MessageList
  status="ready"
  partRenderers={media}
  messages={[
    {
      id: "a1",
      role: "assistant",
      parts: [
        { type: "text", text: "Here is the call you asked about:" },
        { type: "file", url: callUrl, mediaType: "audio/mpeg", filename: "call-excerpt.mp3" },
        { type: "file", url: clipUrl, mediaType: "video/mp4", filename: "dashboard.mp4", captions: captionsUrl },
      ],
    },
  ]}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| onOpenFile | `(part: FilePart, messageId: string) => void` |  | Opens a file that is not an image, audio or video; without it the chip downloads a safe `url` |
| labels | `Partial<MediaPartLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter / Space: On an image: opens the fullscreen preview; on a file chip: opens or downloads it

### Accessibility

- An image is a button named by `labels.openImage`, with `alt` from the file name
- Audio and video players are named `Audio: {name}` and `Video: {name}`; a `captions` WebVTT address adds a default captions track
- A file chip is named `Open {name}` or `Download {name}`

### Motion

- Audio and video never autoplay; nothing else animates beyond hover fades

### Responsive behavior

- Images are at most 360px wide and 320px high, audio 420px, video 560px, never wider than the column
- In the Modern look a video sits on the card shadow instead of a 1px border, a file chip answers hover with a 3% tint and its focus ring takes the kit focus color
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Use `createMediaPartRenderers()` once, outside the component, and spread it into `partRenderers`
- The part is routed by `mediaType`; only `http(s)` and `data:` image, audio and video addresses reach the page
- A file with an unsafe or missing `url` and no `onOpenFile` renders as a plain chip
