"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Group, Stack, Text } from "@mantine/core";
import { FileAttachment, type AttachedFile } from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, noop } from "@/app/components/previews/frames";

const IMAGE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="seagreen"/><circle cx="112" cy="52" r="20" fill="khaki"/><path d="M0 160l56-70 40 44 24-26 40 52z" fill="darkslategray"/></svg>';
const IMAGE_URL = `data:image/svg+xml;utf8,${encodeURIComponent(IMAGE_SVG)}`;

const TOO_LARGE = "The file is larger than 20 MB";

const QUEUE: AttachedFile[] = [
  { id: "deck", filename: "board-deck.pdf", size: 4_200_000, status: "uploading", progress: 0 },
  { id: "data", filename: "dataset.csv", size: 860_000, status: "uploading", progress: 35 },
  { id: "audio", filename: "recording.m4a", size: 12_400_000, status: "uploading" },
  { id: "archive", filename: "archive.zip", size: 31_000_000, status: "error", error: TOO_LARGE },
];

const STEP: Record<string, number> = { deck: 9, data: 6, audio: 0, archive: 12 };

function advance(file: AttachedFile, tick: number): AttachedFile {
  if (file.status !== "uploading") {
    return file;
  }
  if (file.id === "audio") {
    return tick >= 14 ? { ...file, status: "done" } : file;
  }
  const progress = Math.min(100, (file.progress ?? 0) + STEP[file.id]);
  return progress === 100
    ? { ...file, status: "done", progress: undefined }
    : { ...file, progress };
}

function UploadQueuePreview() {
  const [files, setFiles] = useState(QUEUE);
  const [tick, setTick] = useState(0);
  const [focusAt, setFocusAt] = useState<number>();
  const listRef = useRef<HTMLDivElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);
  const busy = files.some((file) => file.status === "uploading");

  useEffect(() => {
    if (!busy) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setTick((value) => value + 1);
      setFiles((current) => current.map((file) => advance(file, tick + 1)));
    }, 320);
    return () => window.clearTimeout(timer);
  }, [busy, tick]);

  useEffect(() => {
    if (focusAt === undefined) {
      return;
    }
    const chips = listRef.current?.querySelectorAll<HTMLElement>(":scope > [role='group']") ?? [];
    const target = chips[Math.min(focusAt, chips.length - 1)]?.querySelector<HTMLElement>("button");
    (target ?? restartRef.current)?.focus();
    setFocusAt(undefined);
  }, [focusAt]);

  const restart = () => {
    setTick(0);
    setFiles(QUEUE);
  };
  const remove = (id: string) => {
    setFocusAt(files.findIndex((file) => file.id === id));
    setFiles((current) => current.filter((file) => file.id !== id));
  };
  const retry = (id: string) =>
    setFiles((current) =>
      current.map((file) =>
        file.id === id ? { ...file, status: "uploading", progress: 0, error: undefined } : file,
      ),
    );

  return (
    <Stack gap="md" className="w-full">
      <PreviewControls>
        <Text size="xs" c="dimmed">
          {busy ? "Uploading" : files.length === 0 ? "Nothing attached" : "Finished"}
        </Text>
        <Button ref={restartRef} size="xs" variant="default" onClick={restart}>
          Start again
        </Button>
      </PreviewControls>
      <Group ref={listRef} gap="md" align="flex-start" className="px-4 pb-4 max-sm:px-3">
        {files.map((file) => (
          <FileAttachment
            key={file.id}
            {...file}
            onCancel={() => remove(file.id)}
            onRetry={() => retry(file.id)}
            onRemove={() => remove(file.id)}
          />
        ))}
      </Group>
    </Stack>
  );
}

function RestPreview() {
  return (
    <Group gap="md" align="flex-start">
      <FileAttachment id="file-1" filename="report.pdf" size={23000} />
      <FileAttachment id="file-2" filename="design.png" size={120000} isImage url={IMAGE_URL} />
      <FileAttachment id="file-3" filename="schema.json" size={4200} />
      <FileAttachment id="file-4" filename="server.ts" />
    </Group>
  );
}

function ThumbnailsPreview() {
  return (
    <Group gap="md" align="flex-start">
      <FileAttachment
        id="img-1"
        filename="hero.png"
        isImage
        url={IMAGE_URL}
        display="image-only"
        onRemove={noop}
      />
      <FileAttachment
        id="img-2"
        filename="chart.png"
        isImage
        url={IMAGE_URL}
        display="image-only"
        status="uploading"
        progress={40}
        onCancel={noop}
      />
      <FileAttachment
        id="img-3"
        filename="scan.png"
        isImage
        url={IMAGE_URL}
        display="image-only"
        status="uploading"
        onCancel={noop}
      />
      <FileAttachment
        id="img-4"
        filename="photo.png"
        isImage
        url={IMAGE_URL}
        display="image-only"
        status="error"
        error={TOO_LARGE}
        onRetry={noop}
        onRemove={noop}
      />
    </Group>
  );
}

function LongNamePreview() {
  return (
    <Group gap="md" align="flex-start">
      <FileAttachment
        id="long-1"
        filename="A-very-long-quarterly-board-report-final-version.pdf"
        size={2_300_000}
        onRemove={noop}
      />
      <FileAttachment
        id="long-2"
        filename="customer-interviews-2026-transcript.docx"
        status="error"
        error="The server did not answer in time. Check the connection and try again"
        onRetry={noop}
        onRemove={noop}
      />
    </Group>
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame className="w-full max-w-[320px]">
      <Group gap="sm" align="flex-start" className="p-3">
        <FileAttachment id="n-1" filename="report.pdf" size={23000} onRemove={noop} />
        <FileAttachment
          id="n-2"
          filename="dataset.csv"
          status="uploading"
          progress={64}
          onCancel={noop}
        />
        <FileAttachment
          id="n-3"
          filename="archive.zip"
          status="error"
          error={TOO_LARGE}
          onRetry={noop}
          onRemove={noop}
        />
        <FileAttachment
          id="n-4"
          filename="hero.png"
          isImage
          url={IMAGE_URL}
          display="image-only"
          onRemove={noop}
        />
      </Group>
    </NarrowFrame>
  );
}

export function renderFileAttachmentPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "FileAttachment/uploads":
      return <UploadQueuePreview />;
    case "FileAttachment/basic":
      return <RestPreview />;
    case "FileAttachment/image":
      return <ThumbnailsPreview />;
    case "FileAttachment/long":
      return <LongNamePreview />;
    case "FileAttachment/removable":
      return <FileAttachment id="file-5" filename="notes.md" size={4200} onRemove={noop} />;
    case "FileAttachment/narrow":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
