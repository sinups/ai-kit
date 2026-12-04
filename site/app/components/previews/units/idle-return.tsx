"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import { IdleReturnPrompt } from "@sinups/ai-kit";
import {
  PreviewControls,
  ResultBlock,
  noop,
  wait,
} from "@/app/components/previews/frames";

const THREE_HOURS = 3 * 60 * 60 * 1000;

const LONG_LABELS = {
  title:
    "Welcome back, {duration} since your last message in the thread about the ingest pipeline migration to the new staging cluster.",
  newChat: "Start a brand new conversation carrying this drafted message over",
  dontAskAgain: "Never ask me about this again",
};

function InteractivePrompt({ dismissible }: { dismissible: boolean }) {
  const [visible, setVisible] = useState(true);
  const [log, setLog] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const promptRef = useRef<HTMLDivElement>(null);
  const showAgainRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!touched) return;
    if (visible) {
      promptRef.current?.querySelector("button")?.focus();
    } else {
      showAgainRef.current?.focus();
    }
  }, [visible, touched]);

  const finish = (message: string) => {
    setLog(message);
    setTouched(true);
    setVisible(false);
  };

  return (
    <Stack gap="md" className="w-full max-w-2xl">
      {visible ? (
        <div ref={promptRef}>
          <IdleReturnPrompt
            awayMs={THREE_HOURS}
            tokens={182_000}
            onContinue={async () => {
              await wait(900);
              finish("continue");
            }}
            onNewChat={async () => {
              await wait(900);
              finish("new chat with the draft");
            }}
            onDontAskAgain={() => finish("stop asking")}
            onDismiss={dismissible ? () => finish("dismissed") : undefined}
          />
        </div>
      ) : (
        <PreviewControls justify="flex-start">
          <Button
            ref={showAgainRef}
            size="xs"
            variant="default"
            onClick={() => {
              setLog(null);
              setVisible(true);
            }}
          >
            Show the prompt again
          </Button>
        </PreviewControls>
      )}
      <ResultBlock value={log} />
    </Stack>
  );
}

function NarrowPrompt() {
  return (
    <div className="mx-auto w-[360px] max-w-full">
      <Stack gap="sm">
        <IdleReturnPrompt
          awayMs={THREE_HOURS}
          tokens={182_000}
          onContinue={noop}
          onNewChat={noop}
        />
        <IdleReturnPrompt
          awayMs={45 * 60 * 1000}
          onContinue={noop}
          onDismiss={noop}
        />
      </Stack>
    </div>
  );
}

function StatesPrompt() {
  return (
    <Stack gap="md" className="w-full max-w-2xl">
      <Label>Every action, with the size of the chat</Label>
      <IdleReturnPrompt
        awayMs={THREE_HOURS}
        tokens={182_000}
        onContinue={noop}
        onNewChat={noop}
        onDontAskAgain={noop}
      />
      <Label>Without tokens, with a close button</Label>
      <IdleReturnPrompt
        awayMs={2 * 24 * 60 * 60 * 1000}
        onContinue={noop}
        onDismiss={noop}
      />
      <Label>Continue that waits two seconds: press it</Label>
      <IdleReturnPrompt
        awayMs={45 * 60 * 1000}
        tokens={96_000}
        onContinue={() => wait(2000)}
        onNewChat={() => wait(2000)}
      />
    </Stack>
  );
}

function LongPrompt() {
  return (
    <Stack gap="md" className="w-full max-w-2xl">
      <IdleReturnPrompt
        awayMs={12 * 24 * 60 * 60 * 1000}
        tokens={182_000}
        labels={LONG_LABELS}
        onContinue={noop}
        onNewChat={noop}
        onDontAskAgain={noop}
      />
      <div className="mx-auto w-[360px] max-w-full">
        <IdleReturnPrompt
          awayMs={12 * 24 * 60 * 60 * 1000}
          tokens={182_000}
          labels={LONG_LABELS}
          onContinue={noop}
          onNewChat={noop}
          onDontAskAgain={noop}
        />
      </div>
    </Stack>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <Text size="xs" c="dimmed">
      {children}
    </Text>
  );
}

export function renderIdleReturnPreview(
  previewId: string,
): ReactNode | undefined {
  switch (previewId) {
    case "IdleReturnPrompt":
      return <InteractivePrompt dismissible={false} />;
    case "IdleReturnPrompt/wide":
      return <InteractivePrompt dismissible />;
    case "IdleReturnPrompt/narrow":
      return <NarrowPrompt />;
    case "IdleReturnPrompt/states":
      return <StatesPrompt />;
    case "IdleReturnPrompt/long":
      return <LongPrompt />;
    default:
      return undefined;
  }
}
