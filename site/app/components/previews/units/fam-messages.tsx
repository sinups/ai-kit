"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Box, Paper, Stack, Text } from "@mantine/core";
import {
  ArtifactPanel,
  CommandChip,
  EditMessageComposer,
  FeedbackForm,
  Markdown,
  MemoryNotice,
  ToolResultNotice,
  UserMessage,
  type ChatMessage,
} from "@sinups/ai-kit";
import { NarrowFrame, noop, wait } from "@/app/components/previews/frames";

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={6}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      {children}
    </Stack>
  );
}

function findControl(root: HTMLElement, name: string) {
  return [...root.querySelectorAll<HTMLElement>("button, label")].find(
    (element) =>
      element.textContent?.trim() === name &&
      !(element instanceof HTMLButtonElement && element.disabled),
  );
}

function PressedOnMount({ names, children }: { names: string[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let step = 0;
    const timer = setInterval(() => {
      const control = ref.current && findControl(ref.current, names[step]);
      if (!control) return;
      (control instanceof HTMLLabelElement ? (control.control ?? control) : control).click();
      step += 1;
      if (step === names.length) clearInterval(timer);
    }, 50);
    return () => clearInterval(timer);
  }, [names]);

  return <Box ref={ref}>{children}</Box>;
}

const PRESS_SEND = ["Inaccurate", "Send feedback"];
const PRESS_SAVE = ["Save & resend"];

const QUESTION: ChatMessage = {
  id: "u1",
  role: "user",
  parts: [{ type: "text", text: "/review src/auth --staged" }],
};

const COMMANDS = [{ name: "review", description: "Review changes in a path" }];

function CommandChipInMessage() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <State label="Inside a user message">
          <UserMessage message={QUESTION} commands={COMMANDS} />
        </State>
        <State label="Standalone, all sizes">
          <Stack gap={8} align="flex-start">
            <CommandChip name="compact" size="xs" />
            <CommandChip
              name="review"
              args="src/auth --staged"
              description="Review changes in a path"
            />
            <CommandChip name="model" args="qwen-2.5-coder-32b" size="md" />
          </Stack>
        </State>
      </Stack>
    </NarrowFrame>
  );
}

function EditComposerStates() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <State label="Failed to save">
          <PressedOnMount names={PRESS_SAVE}>
            <EditMessageComposer
              defaultValue="Store the session token in an httpOnly cookie."
              onSubmit={async () => {
                throw new Error("The session has ended, start a new one to continue");
              }}
              onCancel={noop}
            />
          </PressedOnMount>
        </State>
        <State label="Without the key hint">
          <EditMessageComposer
            defaultValue="Add tests for the retry."
            withHint={false}
            onSubmit={() => wait(1200)}
            onCancel={noop}
          />
        </State>
      </Stack>
    </NarrowFrame>
  );
}

function FeedbackFormStates() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <State label="Failed to send">
          <PressedOnMount names={PRESS_SEND}>
            <FeedbackForm
              value="down"
              onSubmit={async () => {
                throw new Error("Feedback could not be sent");
              }}
              onSkip={noop}
            />
          </PressedOnMount>
        </State>
        <State label="Already sent">
          <FeedbackForm value="down" submitted />
        </State>
      </Stack>
    </NarrowFrame>
  );
}

function NoticeStates() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <State label="Rejected, opened">
          <ToolResultNotice
            variant="rejected"
            toolName="Edit"
            detail="src/auth/session.ts"
            feedback="Add the retry in the client instead."
            defaultExpanded
          />
        </State>
        <State label="Failed, opened">
          <ToolResultNotice
            variant="error"
            toolName="Bash"
            detail="yarn build"
            errorText="error TS2322: Type 'string' is not assignable to type 'number'."
            defaultExpanded
          />
        </State>
      </Stack>
    </NarrowFrame>
  );
}

const PRESS_UNDO = ["Undo"];

function MemoryNoticeStates() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <State label="Opened">
          <MemoryNotice
            content="Use **yarn**, not npm, in this repository."
            target="AGENTS.md"
            onOpen={noop}
            onUndo={() => wait(400)}
            defaultExpanded
          />
        </State>
        <State label="Removed after Undo">
          <PressedOnMount names={PRESS_UNDO}>
            <MemoryNotice content="Prefers answers in Russian" onUndo={() => wait(0)} />
          </PressedOnMount>
        </State>
        <State label="Undo failed">
          <PressedOnMount names={PRESS_UNDO}>
            <MemoryNotice
              content="Run the linter before every commit"
              target="AGENTS.md"
              onUndo={async () => {
                throw new Error("AGENTS.md is read-only");
              }}
            />
          </PressedOnMount>
        </State>
      </Stack>
    </NarrowFrame>
  );
}

const ARTIFACT_TEXT = `## Release 2.4\n\nThe upload queue now retries failed parts three times with a growing delay.\n\n- Retries stop after the third attempt\n- Progress survives a page reload\n- Errors name the file that failed`;

function ArtifactPanelOnHost() {
  return (
    <Paper variant="card" radius="md" h={360} w="100%" maw="28rem" style={{ overflow: "hidden" }}>
      <ArtifactPanel
        artifact={{ id: "launch-notes", title: "Launch notes", kind: "Document", version: 2 }}
        onClose={noop}
      >
        <Markdown content={ARTIFACT_TEXT} />
      </ArtifactPanel>
    </Paper>
  );
}

export function renderFamMessagesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ArtifactPanel":
      return <ArtifactPanelOnHost />;
    case "CommandChip/in-message":
      return <CommandChipInMessage />;
    case "EditMessageComposer/states":
      return <EditComposerStates />;
    case "FeedbackForm/states":
      return <FeedbackFormStates />;
    case "ToolResultNotice/opened":
      return <NoticeStates />;
    case "MemoryNotice/opened":
      return <MemoryNoticeStates />;
    default:
      return undefined;
  }
}
