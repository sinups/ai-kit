"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Box, Stack, Text } from "@mantine/core";
import {
  CommandChip,
  EditMessageComposer,
  FeedbackForm,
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

function PressedOnMount({ selectors, children }: { selectors: string[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timers = selectors.map((selector, index) =>
      setTimeout(() => {
        const targets = ref.current?.querySelectorAll<HTMLElement>(selector);
        targets?.[targets.length - 1]?.click();
      }, index * 50),
    );
    return () => timers.forEach(clearTimeout);
  }, [selectors]);

  return <Box ref={ref}>{children}</Box>;
}

const PRESS_SEND = ['input[type="checkbox"]', "button:not(:disabled)"];
const PRESS_SAVE = ["button:not(:disabled)"];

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
          <PressedOnMount selectors={PRESS_SAVE}>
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
          <PressedOnMount selectors={PRESS_SEND}>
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
        <State label="Memory, opened">
          <MemoryNotice
            content="Use **yarn**, not npm, in this repository."
            target="AGENTS.md"
            onOpen={noop}
            onUndo={() => wait(400)}
            defaultExpanded
          />
        </State>
      </Stack>
    </NarrowFrame>
  );
}

export function renderFamMessagesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "CommandChip/in-message":
      return <CommandChipInMessage />;
    case "EditMessageComposer/states":
      return <EditComposerStates />;
    case "FeedbackForm/states":
      return <FeedbackFormStates />;
    case "ToolResultNotice/opened":
    case "MemoryNotice/opened":
      return <NoticeStates />;
    default:
      return undefined;
  }
}
