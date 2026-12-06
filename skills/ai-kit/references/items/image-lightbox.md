# ImageLightbox

A fullscreen image viewer rendered into `document.body`.

- Page: https://sinups.github.io/ai-kit/docs/image-lightbox
- Group: Messages
- Import: `import { ImageLightbox } from "@sinups/ai-kit";`

### When to use

- Showing an image fullscreen from tool output, an artifact or a custom gallery
- Several images that people step through with buttons, dots or arrow keys

### When not to use

- Images attached to a user message – `UserMessage` opens this viewer already
- Images that come with an answer – the list and `MediaPart` open it already
- Non-image files – use `FileAttachment`

### Usage

```tsx
"use client";

import { useState } from "react";
import { ImageLightbox, type LightboxImage } from "@sinups/ai-kit";

export function Example({ images }: { images: LightboxImage[] }) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      {images.map((image, position) => (
        <button key={image.id} type="button" onClick={() => setIndex(position)}>
          {image.filename}
        </button>
      ))}
      <ImageLightbox
        open={index !== null}
        onClose={() => setIndex(null)}
        images={images}
        initialIndex={index ?? 0}
      />
    </>
  );
}
```

### Notes

A fullscreen image viewer rendered into `document.body`. It traps focus, locks page scroll and returns focus to the opener on close. Close with the X button, a click on the backdrop or Escape. With more than one image it shows previous and next buttons, dots and a counter, and ArrowLeft and ArrowRight navigate with wrap-around. UserMessage already opens it for attached images; use it directly for images elsewhere, such as tool output. It renders nothing when closed or when the active image has no `url`.

### Examples

#### Gallery

```tsx
<ImageLightbox
  open={index !== null}
  onClose={() => setIndex(null)}
  images={images}
  initialIndex={index ?? 0}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open (required) | `boolean` |  | Whether the overlay is open |
| onClose (required) | `() => void` |  | Close handler, wired to overlay click, X button and Esc key |
| images (required) | `LightboxImage[]` |  | Full set of images for gallery navigation |
| initialIndex | `number` | `0` | Index in `images` to start on, `0` by default |
| labels | `Partial<ImageLightboxLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the overlay |
| style | `React.CSSProperties` |  | Inline style of the overlay |

### Keyboard

- Escape: Closes the viewer
- ArrowLeft / ArrowRight: With more than one image: previous or next, wrapping around
- Tab: Cycles through the controls; focus stays inside the viewer

### Accessibility

- A `role="dialog"` with `aria-modal`, named by the file name of the image on screen or by `labels.imageAlt`, rendered into `document.body`; focus is trapped and returns to the opener on close
- Close, previous and next are buttons whose names include the key hint (`Close fullscreen (Esc)`)
- Each dot is named `Go to image N`, and a text counter shows the position besides the active dot

### Motion

- Opens and changes images without animation; only the controls fade their background on hover

### Responsive behavior

- The image fits within 90% of the viewport width and 85% of its height
- Page scroll is locked while it is open
- On touch screens the close button answers in a 40px area; use the arrows rather than the dots to change the image

### Notes for AI

- Controlled: keep `open` in state and set it to `false` in `onClose`
- Each image needs a stable `id` and a `url`; the viewer renders nothing when the active image has no `url`
- `initialIndex` is applied every time the viewer opens
