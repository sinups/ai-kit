# FileAttachment

FileAttachment renders a file chip with filename, size, and remove action - used inline in messages and the input bar.

- Page: https://sinups.github.io/ai-kit/docs/file-attachment
- Group: Input
- Import: `import { FileAttachment } from "@sinups/ai-kit";`

### When to use

- A staged file or image above the composer, before the message is sent
- Showing upload progress, a failed upload with retry, or a cancel button while the host uploads

### When not to use

- Files and images inside a sent message – use `MediaPart`
- A large paste folded out of the field – use `PastedTextAttachment`
- A fullscreen image on its own – use `ImageLightbox`

### Usage

```tsx
import { FileAttachment } from "@sinups/ai-kit";

export function Example() {
  return (
    <FileAttachment
      id="file-1"
      filename="report.pdf"
      size={23000}
      onRemove={() => {}}
    />
  );
}
```

### Notes

Render a file/image chip. Use isImage + url for thumbnails, display="image-only" for previews, and onRemove to show the close control. While you upload, pass `status="uploading"` with `progress` from 0 to 100 (a bar in the chip, a ring over a thumbnail; without `progress` the bar animates, the thumbnail shows a loader and neither reports a value) and `onCancel`, which the × button then calls instead of `onRemove`. After a failure pass `status="error"` with `error` and `onRetry`; screen readers hear the failure once. In `InputBar` the same fields go on `attachedFiles` and `attachedImages`, with `onCancelFile` and `onRetryFile`; Send stays off while anything uploads (`blockSendWhileUploading`) and says `labels.waitForUploads`. The kit never uploads: the network is yours.

### Examples

#### Upload states

```tsx
<FileAttachment id="1" filename="dataset.csv" status="uploading" progress={64} onCancel={cancel} />
<FileAttachment id="2" filename="recording.m4a" status="uploading" onCancel={cancel} />
<FileAttachment id="3" filename="archive.zip" status="error" error="The file is larger than 20 MB" onRetry={retry} onRemove={remove} />
```

#### File + image

```tsx
<FileAttachment id="file-1" filename="report.pdf" size={23000} />
<FileAttachment
  id="file-2"
  filename="design.png"
  size={120000}
  isImage
  url="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80"
/>
```

#### Image only

```tsx
<FileAttachment
  id="img-1"
  filename="hero.png"
  isImage
  url="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80"
  display="image-only"
  onRemove={() => {}}
/>
```

#### Removable file

```tsx
<FileAttachment
  id="file-3"
  filename="notes.md"
  size={4200}
  onRemove={() => {}}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| id (required) | `string` |  |  |
| filename (required) | `string` |  |  |
| size | `number` |  | File size in bytes, shown under the name when provided |
| isImage | `boolean` |  |  |
| url | `string` |  | Image URL, required for thumbnails and preview |
| onRemove | `() => void` |  |  |
| onCancel | `() => void` |  | Stops the upload; the × button calls it instead of `onRemove` while `uploading` |
| onRetry | `() => void` |  | Starts a failed upload again |
| className | `string` |  |  |
| display | `'chip' \| 'image-only'` | `'chip'` | `'chip'` renders icon + name, `'image-only'` renders a square thumbnail (images with `url` only) |
| enableImagePreview | `boolean` | `true` | Opens the image thumbnail in a fullscreen preview on click, `true` by default |
| labels | `Partial<FileAttachmentLabels>` |  | Overrides of the default English labels |
| style | `React.CSSProperties` |  |  |
| status | `'uploading' \| 'done' \| 'error'` |  | `uploading` shows progress and blocks sending, `error` offers a retry, `done` by default |
| progress | `number` |  | Upload progress from 0 to 100; an unknown amount animates while `uploading` |
| error | `string` |  | Why the upload failed, shown for `error` |

### Keyboard

- Tab: Moves to the image preview, retry and remove buttons
- Enter / Space: On the image: opens the fullscreen preview; on × removes the file, or cancels it while uploading

### Accessibility

- The image thumbnail is a button labeled by `labels.preview`; the image has the file name as `alt`
- Upload progress is a `progressbar` with `aria-valuenow` when `progress` is known
- A failed upload is announced once through a polite live region with `labels.uploadFailedStatus`
- The × button reads `labels.cancelUpload` while uploading and `labels.remove` otherwise

### Motion

- The remove button fades in on hover or keyboard focus and is always shown on touch screens
- An upload of unknown size shows an animated bar or spinner; a known `progress` fills a bar or ring

### Responsive behavior

- Chips are capped at 200 px and cut the file name with an ellipsis; the full name is in `title`
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `display="image-only"` needs `isImage` and `url`; without them it falls back to a chip
- `status`, `progress` (0–100) and `error` come from your uploader; the kit uploads nothing
- Pass `onCancel` to stop an upload and `onRetry` to restart a failed one; without them only `onRemove` is offered
