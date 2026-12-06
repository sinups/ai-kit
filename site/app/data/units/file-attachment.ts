import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "FileAttachment",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { FileAttachment } from "@sinups/ai-kit";

export function Example() {
  return (
    <FileAttachment
      id="file-1"
      filename="report.pdf"
      size={23000}
      onRemove={() => {}}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A chip for one staged file: type icon, name and size, or a square thumbnail for an image. Files reach it from your own state: pick them with `AttachmentButton` and `useFileIntake`, or take a drop with `ChatDropZone`, then render one chip per file. Inside `InputBar` you do not render chips yourself: pass `attachedFiles` and `attachedImages`.\n\n" +
          '**Images.** `isImage` with `url` puts a thumbnail in the chip; `display="image-only"` leaves only the 40px thumbnail. A click opens the fullscreen preview; `enableImagePreview={false}` turns that off.\n\n' +
          '**Upload.** The kit never uploads: the network is yours. While you upload, pass `status="uploading"` with `progress` from 0 to 100 and `onCancel`; the × button then cancels instead of removing. Without `progress` the bar runs as stripes and reports no value. A `progress` outside 0–100 is clamped, and one that is not a number counts as unknown. When the upload ends, pass `status="done"` or drop `status`: a chip that was on screen during the upload gets a check mark after the name. After a failure pass `status="error"` with `error` and `onRetry`; the reason wraps up to three lines under the name and ends in an ellipsis when longer.\n\n' +
          "**Names.** A name that does not fit is cut in the middle so the extension stays visible; the full name is in `title`. `labels.remove`, `labels.cancelUpload`, `labels.retryUpload` and `labels.preview` take a string or a function of the file name, for example a function that returns `Remove report.pdf`. A string label is described by the file name, so screen readers still hear which file a button belongs to.\n\n" +
          "**Labels.** `labels` also takes `size(bytes)` (1024-based B, KB, MB and GB by default; a negative or non-finite `size` shows no second line), `uploading`, `uploadFailed`, `uploadFailedStatus(filename, error)`, `progress(percent)`, `uploaded`, `uploadedStatus(filename)` and `lightbox` for the fullscreen preview.",
      },
      {
        type: "example",
        title: "Upload states",
        previewId: "FileAttachment/uploads",
        code: `"use client";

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
}`,
      },
      {
        type: "example",
        title: "File types at rest",
        previewId: "FileAttachment/basic",
        code: `<FileAttachment id="file-1" filename="report.pdf" size={23000} />
<FileAttachment id="file-2" filename="design.png" size={120000} isImage url={imageUrl} />
<FileAttachment id="file-3" filename="schema.json" size={4200} />
<FileAttachment id="file-4" filename="server.ts" />`,
      },
      {
        type: "example",
        title: "Thumbnails: rest, progress, unknown size, failed",
        previewId: "FileAttachment/image",
        code: `<FileAttachment id="img-1" filename="hero.png" isImage url={imageUrl} display="image-only" onRemove={remove} />
<FileAttachment id="img-2" filename="chart.png" isImage url={imageUrl} display="image-only" status="uploading" progress={40} onCancel={cancel} />
<FileAttachment id="img-3" filename="scan.png" isImage url={imageUrl} display="image-only" status="uploading" onCancel={cancel} />
<FileAttachment id="img-4" filename="photo.png" isImage url={imageUrl} display="image-only" status="error" onRetry={retry} onRemove={remove} />`,
      },
      {
        type: "example",
        title: "Long name and long error",
        previewId: "FileAttachment/long",
        code: `<FileAttachment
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
/>`,
      },
      {
        type: "example",
        title: "Removable file",
        previewId: "FileAttachment/removable",
        code: `<FileAttachment
  id="file-5"
  filename="notes.md"
  size={4200}
  onRemove={() => {}}
  labels={{ remove: (filename) => \`Remove \${filename}\` }}
/>`,
      },
      {
        type: "example",
        title: "In a 320px column",
        previewId: "FileAttachment/narrow",
        code: `<Group gap="sm" align="flex-start">
  <FileAttachment id="n-1" filename="report.pdf" size={23000} onRemove={remove} />
  <FileAttachment id="n-2" filename="dataset.csv" status="uploading" progress={64} onCancel={cancel} />
  <FileAttachment id="n-3" filename="archive.zip" status="error" error="The file is larger than 20 MB" onRetry={retry} onRemove={remove} />
  <FileAttachment id="n-4" filename="hero.png" isImage url={imageUrl} display="image-only" onRemove={remove} />
</Group>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  FileAttachment: {
    whenToUse: [
      "A staged file or image above your own composer, before the message is sent",
      "Showing upload progress, a finished upload, a failed upload with retry, or a cancel button while the host uploads",
      "A compact file chip in a custom message layout",
    ],
    whenNotToUse: [
      "Inside `InputBar` – pass `attachedFiles` and `attachedImages`; it renders the chips itself",
      "`file` parts of an answer that need a larger image or a player – use `MediaPart`",
      "Picking files or taking a drop – use `AttachmentButton` with `useFileIntake`, or `ChatDropZone`; this chip only shows a file you already hold",
      "A large paste folded out of the field – use `PastedTextAttachment`",
      "A fullscreen image on its own – use `ImageLightbox`",
      "An upload card with a drop area, a list of rows and a summary – the kit has no such component yet",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the image preview, then retry, then the × button" },
      {
        keys: ["Enter", "Space"],
        action:
          "On the image: opens the fullscreen preview; on retry: starts the upload again; on ×: removes the file, or cancels it while uploading",
      },
      {
        keys: ["Escape"],
        action: "Closes the fullscreen preview and returns focus to the thumbnail",
      },
    ],
    accessibility: [
      "The chip is a `group` named by the file name, with `aria-busy` while it uploads",
      "The buttons read `labels.preview`, `labels.retryUpload`, and `labels.cancelUpload` while uploading or `labels.remove` otherwise. A string label is described by the file name through `aria-describedby`; a function label gets the file name and builds the whole name",
      "Upload progress is a `progressbar` with `aria-valuenow` and `aria-valuetext` when `progress` is known, and without a value when it is not",
      "A failed upload and a finished upload are each announced once through a polite live region, with `labels.uploadFailedStatus` and `labels.uploadedStatus`",
      "The check mark of a finished upload is an image named by `labels.uploaded`",
      "In a failed chip, retry and × are also described by the error text, so the whole reason is read even when the chip cuts it at three lines",
      "Removing a chip takes its button out of the page: move focus to the next chip or to the composer in `onRemove` and `onCancel`, as the Upload states example does",
      "With forced colors the chip gets an outline, because its background is not drawn",
    ],
    motion: [
      "The check mark of a finished upload pops in once: 420ms, from 60% size, on the kit curve. It does not play for a file that was already uploaded when the chip appeared",
      "The × button fades in over 150ms on hover or keyboard focus in the Default look; in the Modern look and on touch screens it is always visible",
      "Pressing × scales it to 97% for 120ms",
      "In the Modern look a chip pops in over 220ms from 85% size, and a failed chip shakes 4px sideways for 320ms. In the Default look neither moves",
      "With reduced motion the check mark appears at once, the stripes of an upload of unknown size stand still, the spinner over a thumbnail stops, the press scale is off, and chips appear and fail without moving",
    ],
    responsive: [
      "A chip is 120–200px wide in the Default look and up to 240px in Modern; a longer name is cut in the middle and keeps its extension",
      "An upload error wraps up to three lines and ends in an ellipsis when longer, so a failed chip is taller than its neighbours; align the row to the top",
      "On touch screens retry and × keep their size but answer in a 40px area",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      '`display="image-only"` needs `isImage` and `url`; without them it falls back to a chip',
      "`status`, `progress` (0–100) and `error` come from your uploader; the kit uploads nothing. Wire them to real upload events, not to a timer",
      "Keep the same `key` and keep the chip mounted while a file goes from `uploading` to `done`: the check mark and the announcement come from that change",
      "Pass `onCancel` to stop an upload and `onRetry` to restart a failed one; without them only `onRemove` is offered",
      "For several files pass `labels.remove`, `labels.cancelUpload` and `labels.retryUpload` as functions of the file name, so every button has its own name",
      'Put chips in a wrapping row with `align="flex-start"`; the row sets the gap, the chip has no outer margin',
    ],
  },
  PastedTextAttachment: {
    accessibility: [
      'The chip is a `group` named by the paste name; inside it a button with `aria-haspopup="dialog"` shows the name and the line count',
      "The preview is a Mantine `Modal` titled with the paste name; the remove button is labeled by `labels.remove` and described by the paste name",
    ],
    motion: [
      "The remove button fades in on hover or keyboard focus in the Default look; in the Modern look and on touch screens it is always visible",
    ],
  },
  ImageLightbox: {
    accessibility: [
      'A `role="dialog"` with `aria-modal`, named by the file name of the image on screen or by `labels.imageAlt`, rendered into `document.body`; focus is trapped and returns to the opener on close',
      "Close, previous and next are buttons whose names include the key hint (`Close fullscreen (Esc)`)",
      "Each dot is named `Go to image N`, and a text counter shows the position besides the active dot",
    ],
    responsive: [
      "The image fits within 90% of the viewport width and 85% of its height",
      "Page scroll is locked while it is open",
      "On touch screens the close button answers in a 40px area; use the arrows rather than the dots to change the image",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "FileAttachment",
      description:
        "Modern look: In the Modern look the chip takes the row of an upload list: the second line is 12/16, the upload bar is 2px in the accent color across the chip, and retry and × are 28px buttons inside the chip that are always visible. In both looks: an upload that finishes on screen gets a check mark and is announced; a name that does not fit keeps its extension; an upload error wraps up to three lines instead of being cut; JSON, YAML and XML files get a braces icon instead of the JavaScript one; the chip is a group named by the file, and its buttons are described by the file name or built from it when a label is a function; retry and × answer in a 40px area on touch screens; a progress that is not a number counts as unknown; the stripes and the spinner stand still with reduced motion; the spinner over a thumbnail is the kit ring",
    },
    {
      name: "PastedTextAttachment",
      description:
        "Fix: The chip is a group named by the paste, and its remove button is described by that name. In the Modern look the remove button sits inside the chip and is always visible",
    },
    {
      name: "ImageLightbox",
      description:
        "Fix: The dialog has a name: the file name of the image on screen, or labels.imageAlt. The close button answers in a 40px area on touch screens",
    },
    {
      name: "FileAttachment",
      description:
        "Fix: on touch screens the 40px touch area of the remove button spans from 32px left to 8px right of the button center (it was 8px left to 32px right), so it stays over the chip instead of reaching past its right edge",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "FileAttachment/uploads": "clamp(260px, calc(860px - 70vw), 500px)",
  "FileAttachment/basic": "200px",
  "FileAttachment/image": "200px",
  "FileAttachment/long": "220px",
  "FileAttachment/removable": "180px",
  "FileAttachment/narrow": "300px",
};
