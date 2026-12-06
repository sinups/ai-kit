"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Box, Button, Code, Group, Stack, Switch, Text } from "@mantine/core";
import {
  ChatDropZone,
  InputBar,
  PastedTextAttachment,
  PromptHistorySearch,
  useFileIntake,
  type AttachedFile,
  type FileRejection,
  type PastedText,
} from "@sinups/ai-kit";
import { noop, PreviewControls, ResultBlock, WideFrame } from "@/app/components/previews/frames";

const PROMPT_HISTORY = [
  "Explain what src/upload/client.ts does",
  "Add a retry limit to the upload client",
  "Write tests for the retry limit",
  "Run the test suite and fix failures",
  "Summarize the changes in this branch\nGroup them by file\nList anything risky last",
];

let fileId = 0;

function simulateDrag(target: HTMLElement, over: boolean) {
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(new File(["x"], "screenshot.png", { type: "image/png" }));
  target.dispatchEvent(
    new DragEvent(over ? "dragenter" : "dragleave", { bubbles: true, cancelable: true, dataTransfer }),
  );
}

function DragStateSync({ isDragOver, onChange }: { isDragOver: boolean; onChange: (over: boolean) => void }) {
  useEffect(() => {
    onChange(isDragOver);
  }, [isDragOver, onChange]);
  return null;
}

function DropZoneChat({
  disabled = false,
  hint,
  targetRef,
  onDragStateChange,
}: {
  disabled?: boolean;
  hint?: string;
  targetRef?: RefObject<HTMLDivElement | null>;
  onDragStateChange?: (over: boolean) => void;
}) {
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [rejected, setRejected] = useState<FileRejection[]>([]);
  const intake = useFileIntake({
    accept: ["image/*", ".pdf", ".md", "text/plain"],
    maxFiles: 4,
    current: files.length,
    onFiles: (picked) =>
      setFiles((current) => [
        ...current,
        ...picked.map((file) => ({ id: `file-${fileId++}`, filename: file.name, size: file.size })),
      ]),
    onReject: setRejected,
  });

  return (
    <WideFrame height={280}>
      <ChatDropZone
        onFiles={intake.onDrop}
        disabled={disabled}
        labels={hint ? { hint } : undefined}
        style={{ height: "100%" }}
      >
        {({ isDragOver }) => (
          <Stack ref={targetRef} gap="xs" p="md" h="100%" justify="flex-end">
            {onDragStateChange && <DragStateSync isDragOver={isDragOver} onChange={onDragStateChange} />}
            <Text size="sm" c="dimmed">
              Drop files anywhere here, pick them with + or paste them into the field.
            </Text>
            <InputBar
              status="ready"
              onSend={noop}
              onStop={noop}
              onAttach={intake.open}
              onPaste={intake.onPaste}
              leftActions={intake.input}
              isDragOver={isDragOver}
              attachedFiles={files}
              onRemoveFile={(id) => setFiles((current) => current.filter((file) => file.id !== id))}
              contentWidth="100%"
            />
            <ResultBlock
              value={
                rejected.length > 0
                  ? rejected.map((item) => `${item.file.name}: ${item.reason}`).join("\n")
                  : null
              }
            />
          </Stack>
        )}
      </ChatDropZone>
    </WideFrame>
  );
}

function DropStatePreview({ hint }: { hint: string }) {
  const [over, setOver] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const target = useRef<HTMLDivElement>(null);
  const shown = useRef(false);

  const syncOver = useCallback((next: boolean) => {
    if (next === shown.current) return;
    shown.current = next;
    setOver(next);
  }, []);

  useEffect(() => {
    if (!target.current || over === shown.current) return;
    shown.current = over;
    simulateDrag(target.current, over);
  }, [over]);

  return (
    <Stack gap={0} className="w-full">
      <PreviewControls justify="flex-start">
        <Switch
          size="xs"
          label="Show drop state"
          checked={over}
          disabled={disabled}
          onChange={(event) => setOver(event.currentTarget.checked)}
        />
        <Switch
          size="xs"
          label="Disabled"
          checked={disabled}
          onChange={(event) => {
            setOver(false);
            setDisabled(event.currentTarget.checked);
          }}
        />
      </PreviewControls>
      <Box p="md" className="max-sm:p-3">
        <DropZoneChat disabled={disabled} hint={hint} targetRef={target} onDragStateChange={syncOver} />
      </Box>
    </Stack>
  );
}

function PromptHistoryPreview({ history = PROMPT_HISTORY }: { history?: string[] }) {
  const [opened, setOpened] = useState(false);
  const [picked, setPicked] = useState("");
  return (
    <Stack align="center" gap="sm" className="w-full">
      <Button variant="default" onClick={() => setOpened(true)}>
        Search prompts
      </Button>
      {picked && <Code block>{picked}</Code>}
      <PromptHistorySearch
        opened={opened}
        onClose={() => setOpened(false)}
        history={history}
        onSelect={setPicked}
      />
    </Stack>
  );
}

const PASTED_LOG = Array.from(
  { length: 240 },
  (_, index) =>
    `2026-09-17T10:${String(Math.floor(index / 60)).padStart(2, "0")}:${String(index % 60).padStart(2, "0")}Z upload chunk ${index + 1} ok`,
).join("\n");

function PastedTextPreview() {
  const [pastes, setPastes] = useState<PastedText[]>([
    { id: 1, text: PASTED_LOG, lines: 240 },
    { id: 2, text: PASTED_LOG.split("\n").slice(0, 64).join("\n"), lines: 64 },
  ]);
  return (
    <Group gap="xs" pt="xs" pr="lg" className="w-full max-w-xl">
      {pastes.map((paste) => (
        <PastedTextAttachment
          key={paste.id}
          paste={paste}
          onRemove={() => setPastes((prev) => prev.filter((item) => item.id !== paste.id))}
        />
      ))}
      {pastes.length === 0 && (
        <Text size="sm" c="dimmed">
          All pastes removed
        </Text>
      )}
    </Group>
  );
}

export function renderFamInputPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ChatDropZone":
    case "ChatDropZone/basic":
      return <DropZoneChat />;
    case "ChatDropZone/over":
      return <DropStatePreview hint="Images, PDF and text · up to 4 files" />;
    case "PromptHistorySearch":
    case "PromptHistorySearch/basic":
      return <PromptHistoryPreview />;
    case "PromptHistorySearch/empty":
      return <PromptHistoryPreview history={[]} />;
    case "PastedTextAttachment":
    case "PastedTextAttachment/basic":
      return <PastedTextPreview />;
    default:
      return undefined;
  }
}
