"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Paper, Stack, Text } from "@mantine/core";
import {
  ArtifactPanel,
  CommandChip,
  EditMessageComposer,
  ErrorMessage,
  FeedbackForm,
  Markdown,
  MediaPart,
  MemoryNotice,
  MessageActions,
  PastedTextAttachment,
  ToolResultNotice,
  TurnSummary,
  UserMessage,
  type ChatMessage,
  type MessageFeedbackValue,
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


const CONVERSATION_QUESTION: ChatMessage = {
  id: "c-u1",
  role: "user",
  parts: [{ type: "text", text: "Which plan grew fastest last quarter? The export is attached." }],
};

const CONVERSATION_PASTE = {
  id: 1,
  lines: 42,
  text: "plan,month,signups\nFree,Jul,1204\nPro,Jul,318\nTeam,Jul,96",
};

const CONVERSATION_ANSWER =
  "Team grew fastest: signups rose from 96 in July to 171 in September, up 78%. Pro grew 31% and Free 12%.";

const CONVERSATION_CHART = `data:image/svg+xml;base64,${btoa(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="140"><rect width="320" height="140" fill="whitesmoke"/><rect x="40" y="80" width="56" height="40" fill="silver"/><rect x="132" y="56" width="56" height="64" fill="gray"/><rect x="224" y="24" width="56" height="96" fill="dimgray"/></svg>',
)}`;

function ConversationPreview() {
  const [rating, setRating] = useState<MessageFeedbackValue | null>(null);
  const [editing, setEditing] = useState(true);
  return (
    <Stack gap="lg" className="mx-auto w-[560px] max-w-full px-4 py-6" data-message-actions-host>
      <Stack gap={6} align="flex-end">
        <UserMessage message={CONVERSATION_QUESTION} />
        <PastedTextAttachment paste={CONVERSATION_PASTE} />
      </Stack>
      <Stack gap="xs">
        <Text size="sm">{CONVERSATION_ANSWER}</Text>
        <MediaPart
          messageId="c-a1"
          index={0}
          part={{
            type: "file",
            mediaType: "image/svg+xml",
            url: CONVERSATION_CHART,
            filename: "signups-by-plan.svg",
          }}
        />
        <TurnSummary durationMs={14_200} tokens={3_400} />
        <MessageActions
          messageRole="assistant"
          text={CONVERSATION_ANSWER}
          visibility="always"
          onRetry={() => wait(1200)}
          feedback={rating}
          onFeedback={async (value) => {
            await wait(300);
            setRating(value);
          }}
        />
      </Stack>
      {editing ? (
        <Box className="ml-auto w-full max-w-[420px]">
          <EditMessageComposer
            defaultValue="And which plan lost the most users?"
            onSubmit={async () => {
              await wait(800);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        </Box>
      ) : (
        <UserMessage
          message={{
            id: "c-u2",
            role: "user",
            parts: [{ type: "text", text: "And which plan lost the most users?" }],
          }}
        />
      )}
      <ErrorMessage
        title="Rate limit reached"
        message="The model is busy. Your message is kept and will be sent again."
        variant="warning"
        onRetry={noop}
      />
    </Stack>
  );
}

export function renderFamMessagesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ArtifactPanel":
      return <ArtifactPanelOnHost />;
    case "CommandChip/in-message":
      return <CommandChipInMessage />;
    case "EditMessageComposer/conversation":
      return <ConversationPreview />;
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
