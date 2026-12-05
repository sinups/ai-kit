# FileAttachment

FileAttachment renders a file chip with filename, size, and remove action - used inline in messages and the input bar.

- Page: https://sinups.github.io/ai-kit/docs/file-attachment
- Group: Input
- Import: `import { FileAttachment } from "@sinups/ai-kit";`

### When to use

- A staged file or image above your own composer, before the message is sent
- Showing upload progress, a finished upload, a failed upload with retry, or a cancel button while the host uploads
- A compact file chip in a custom message layout

### When not to use

- Inside `InputBar` – pass `attachedFiles` and `attachedImages`; it renders the chips itself
- `file` parts of an answer that need a larger image or a player – use `MediaPart`
- Picking files or taking a drop – use `AttachmentButton` with `useFileIntake`, or `ChatDropZone`; this chip only shows a file you already hold
- A large paste folded out of the field – use `PastedTextAttachment`
- A fullscreen image on its own – use `ImageLightbox`
- An upload card with a drop area, a list of rows and a summary – the kit has no such component yet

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

A chip for one staged file: type icon, name and size, or a square thumbnail for an image. Files reach it from your own state: pick them with `AttachmentButton` and `useFileIntake`, or take a drop with `ChatDropZone`, then render one chip per file. Inside `InputBar` you do not render chips yourself: pass `attachedFiles` and `attachedImages`.

**Images.** `isImage` with `url` puts a thumbnail in the chip; `display="image-only"` leaves only the 40px thumbnail. A click opens the fullscreen preview; `enableImagePreview={false}` turns that off.

**Upload.** The kit never uploads: the network is yours. While you upload, pass `status="uploading"` with `progress` from 0 to 100 and `onCancel`; the × button then cancels instead of removing. Without `progress` the bar runs as stripes and reports no value. A `progress` outside 0–100 is clamped, and one that is not a number counts as unknown. When the upload ends, pass `status="done"` or drop `status`: a chip that was on screen during the upload gets a check mark after the name. After a failure pass `status="error"` with `error` and `onRetry`; the reason wraps up to three lines under the name and ends in an ellipsis when longer.

**Names.** A name that does not fit is cut in the middle so the extension stays visible; the full name is in `title`. `labels.remove`, `labels.cancelUpload`, `labels.retryUpload` and `labels.preview` take a string or a function of the file name, for example a function that returns `Remove report.pdf`. A string label is described by the file name, so screen readers still hear which file a button belongs to.

**Labels.** `labels` also takes `size(bytes)` (1024-based B, KB, MB and GB by default; a negative or non-finite `size` shows no second line), `uploading`, `uploadFailed`, `uploadFailedStatus(filename, error)`, `progress(percent)`, `uploaded`, `uploadedStatus(filename)` and `lightbox` for the fullscreen preview.

### Examples

#### Upload states

```tsx
"use client";

import { useRef, useState } from "react";
import { Group } from "@mantine/core";
import { FileAttachment, type AttachedFile } from "@sinups/ai-kit";

export function Example({ cancelUpload, startUpload }: {
  cancelUpload: (id: string) => void;
  startUpload: (id: string) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<AttachedFile[]>([
    { id: "deck", filename: "board-deck.pdf", size: 4_200_000, status: "uploading", progress: 0 },
    { id: "audio", filename: "recording.m4a", status: "uploading" },
    { id: "archive", filename: "archive.zip", status: "error", error: "The file is larger than 20 MB" },
  ]);

  const remove = (id: string) => {
    const index = files.findIndex((file) => file.id === id);
    setFiles((current) => current.filter((file) => file.id !== id));
    requestAnimationFrame(() => {
      const chips = listRef.current?.querySelectorAll<HTMLElement>(":scope > [role='group']") ?? [];
      chips[Math.min(index, chips.length - 1)]?.querySelector<HTMLElement>("button")?.focus();
    });
  };

  const retry = (id: string) => {
    setFiles((current) =>
      current.map((file) => (file.id === id ? { ...file, status: "uploading", progress: 0, error: undefined } : file)),
    );
    startUpload(id);
  };

  return (
    <Group ref={listRef} gap="sm" align="flex-start">
      {files.map((file) => (
        <FileAttachment
          key={file.id}
          {...file}
          onCancel={() => {
            cancelUpload(file.id);
            remove(file.id);
          }}
          onRetry={() => retry(file.id)}
          onRemove={() => remove(file.id)}
        />
      ))}
    </Group>
  );
}
```

#### File types at rest

```tsx
<FileAttachment id="file-1" filename="report.pdf" size={23000} />
<FileAttachment id="file-2" filename="design.png" size={120000} isImage url={imageUrl} />
<FileAttachment id="file-3" filename="schema.json" size={4200} />
<FileAttachment id="file-4" filename="server.ts" />
```

#### Thumbnails: rest, progress, unknown size, failed

```tsx
<FileAttachment id="img-1" filename="hero.png" isImage url={imageUrl} display="image-only" onRemove={remove} />
<FileAttachment id="img-2" filename="chart.png" isImage url={imageUrl} display="image-only" status="uploading" progress={40} onCancel={cancel} />
<FileAttachment id="img-3" filename="scan.png" isImage url={imageUrl} display="image-only" status="uploading" onCancel={cancel} />
<FileAttachment id="img-4" filename="photo.png" isImage url={imageUrl} display="image-only" status="error" onRetry={retry} onRemove={remove} />
```

#### Long name and long error

```tsx
<FileAttachment
  id="long-1"
  filename="A-very-long-quarterly-board-report-final-version.pdf"
  size={2_300_000}
  onRemove={remove}
/>
<FileAttachment
  id="long-2"
  filename="customer-interviews-2026-transcript.docx"
  status="error"
  error="The server did not answer in time. Check the connection and try again"
  onRetry={retry}
  onRemove={remove}
/>
```

#### Removable file

```tsx
<FileAttachment
  id="file-5"
  filename="notes.md"
  size={4200}
  onRemove={() => {}}
  labels={{ remove: (filename) => `Remove ${filename}` }}
/>
```

#### In a 320px column

```tsx
<Group gap="sm" align="flex-start">
  <FileAttachment id="n-1" filename="report.pdf" size={23000} onRemove={remove} />
  <FileAttachment id="n-2" filename="dataset.csv" status="uploading" progress={64} onCancel={cancel} />
  <FileAttachment id="n-3" filename="archive.zip" status="error" error="The file is larger than 20 MB" onRetry={retry} onRemove={remove} />
  <FileAttachment id="n-4" filename="hero.png" isImage url={imageUrl} display="image-only" onRemove={remove} />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| id (required) | `string` |  | Stable id of the file, also the id of the image in the fullscreen preview |
| filename (required) | `string` |  | File name with extension; picks the icon and names the chip |
| size | `number` |  | File size in bytes, shown under the name when provided |
| isImage | `boolean` |  | Treats the file as an image: a thumbnail when `url` is set, an image icon otherwise |
| url | `string` |  | Image URL, required for thumbnails and preview |
| onRemove | `() => void` |  | Removes the file; shows the × button. While uploading, `onCancel` takes its place when set |
| onCancel | `() => void` |  | Stops the upload; the × button calls it instead of `onRemove` while `uploading` |
| onRetry | `() => void` |  | Starts a failed upload again |
| className | `string` |  | Class of the chip root |
| display | `'chip' \| 'image-only'` | `'chip'` | `'chip'` renders icon + name, `'image-only'` renders a square thumbnail (images with `url` only) |
| enableImagePreview | `boolean` | `true` | Opens the image thumbnail in a fullscreen preview on click, `true` by default |
| labels | `Partial<FileAttachmentLabels>` |  | Overrides of the default English labels |
| style | `React.CSSProperties` |  | Inline style of the chip root |
| status | `'uploading' \| 'done' \| 'error'` |  | `uploading` shows progress and blocks sending, `error` offers a retry, `done` by default |
| progress | `number` |  | Upload progress from 0 to 100; an unknown amount animates while `uploading` |
| error | `string` |  | Why the upload failed, shown for `error` |

### Keyboard

- Tab: Moves to the image preview, then retry, then the × button
- Enter / Space: On the image: opens the fullscreen preview; on retry: starts the upload again; on ×: removes the file, or cancels it while uploading
- Escape: Closes the fullscreen preview and returns focus to the thumbnail

### Accessibility

- The chip is a `group` named by the file name, with `aria-busy` while it uploads
- The buttons read `labels.preview`, `labels.retryUpload`, and `labels.cancelUpload` while uploading or `labels.remove` otherwise. A string label is described by the file name through `aria-describedby`; a function label gets the file name and builds the whole name
- Upload progress is a `progressbar` with `aria-valuenow` and `aria-valuetext` when `progress` is known, and without a value when it is not
- A failed upload and a finished upload are each announced once through a polite live region, with `labels.uploadFailedStatus` and `labels.uploadedStatus`
- The check mark of a finished upload is an image named by `labels.uploaded`
- In a failed chip, retry and × are also described by the error text, so the whole reason is read even when the chip cuts it at three lines
- Removing a chip takes its button out of the page: move focus to the next chip or to the composer in `onRemove` and `onCancel`, as the Upload states example does
- With forced colors the chip gets an outline, because its background is not drawn

### Motion

- The check mark of a finished upload pops in once: 420ms, from 60% size, on the kit curve. It does not play for a file that was already uploaded when the chip appeared
- The × button fades in over 150ms on hover or keyboard focus in the Default look; in the Modern look and on touch screens it is always visible
- Pressing × scales it to 97% for 120ms
- In the Modern look a chip pops in over 220ms from 85% size, and a failed chip shakes 4px sideways for 320ms. In the Default look neither moves
- With reduced motion the check mark appears at once, the stripes of an upload of unknown size stand still, the spinner over a thumbnail stops, the press scale is off, and chips appear and fail without moving

### Responsive behavior

- A chip is 120–200px wide in the Default look and up to 240px in Modern; a longer name is cut in the middle and keeps its extension
- An upload error wraps up to three lines and ends in an ellipsis when longer, so a failed chip is taller than its neighbours; align the row to the top
- On touch screens retry and × keep their size but answer in a 40px area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `display="image-only"` needs `isImage` and `url`; without them it falls back to a chip
- `status`, `progress` (0–100) and `error` come from your uploader; the kit uploads nothing. Wire them to real upload events, not to a timer
- Keep the same `key` and keep the chip mounted while a file goes from `uploading` to `done`: the check mark and the announcement come from that change
- Pass `onCancel` to stop an upload and `onRetry` to restart a failed one; without them only `onRemove` is offered
- For several files pass `labels.remove`, `labels.cancelUpload` and `labels.retryUpload` as functions of the file name, so every button has its own name
- Put chips in a wrapping row with `align="flex-start"`; the row sets the gap, the chip has no outer margin
