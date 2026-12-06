"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, ColorSwatch, Divider, Group, Paper, Stack, Text } from "@mantine/core";
import { IconPin, IconVolume } from "@tabler/icons-react";
import {
  MessageActionButton,
  MessageActions,
  UserMessage,
  type ChatMessage,
  type FeedbackReason,
  type MessageFeedbackValue,
} from "@sinups/ai-kit";
import { ResultBlock, noop, wait } from "@/app/components/previews/frames";

const ANSWERS = [
  "Here is the refactored module: the session logic moved into auth/session.ts.",
  "The module is split in two: auth/session.ts keeps tokens, auth/guard.ts checks routes.",
  "Refactored: one AuthService class with login, refresh and logout, covered by tests.",
];

const LONG_REASONS = [
  { value: "ignored", label: "Ignored the instructions I gave in the system prompt" },
  { value: "outdated", label: "Used an outdated API" },
  { value: "other", label: "Other" },
];

function Label({ children }: { children: ReactNode }) {
  return (
    <Text size="xs" c="dimmed">
      {children}
    </Text>
  );
}

function Message({ children, text }: { children: ReactNode; text: string }) {
  return (
    <Paper withBorder radius="md" p="sm" data-message-actions-host>
      <Text size="sm" mb={6}>
        {text}
      </Text>
      {children}
    </Paper>
  );
}

function useLog() {
  const [log, setLog] = useState<string[]>([]);
  const push = (entry: string) => setLog((current) => [entry, ...current].slice(0, 3));
  return [log.length ? log.join("\n") : null, push] as const;
}

function useOpenFeedback() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("button[aria-controls]")?.click();
  }, []);
  return ref;
}

function Toolbar() {
  const [log, push] = useLog();
  const [versions, setVersions] = useState(1);
  const [version, setVersion] = useState(0);
  const text = ANSWERS[version % ANSWERS.length];
  return (
    <div className="mx-auto w-full max-w-md">
      <Stack gap="lg">
        <Box data-message-actions-host>
          <Label>User message</Label>
          <MessageActions
            messageRole="user"
            align="end"
            text="Refactor the auth module"
            timestamp="10:42 AM"
            visibility="always"
            onEdit={() => push("edit")}
            onRewind={async () => {
              await wait(600);
              push("rewind");
            }}
          />
        </Box>
        <Message text={text}>
          <MessageActions
            messageRole="assistant"
            text={text}
            visibility="always"
            versions={versions}
            version={version}
            onVersionChange={setVersion}
            onRetry={async () => {
              await wait(1400);
              setVersions((count) => count + 1);
              setVersion(versions);
              push("retry");
            }}
            onBranch={() => push("branch")}
            onFeedback={async (value, details) => {
              await wait(500);
              push(`feedback ${value}${details ? ` ${JSON.stringify(details)}` : ""}`);
            }}
          />
        </Message>
      </Stack>
      <ResultBlock value={log} />
    </div>
  );
}

function States() {
  return (
    <Stack gap="md" className="mx-auto w-full max-w-md">
      <Label>Rest: shown on hover or focus of the message, always on touch</Label>
      <Message text={ANSWERS[0]}>
        <MessageActions
          messageRole="assistant"
          text={ANSWERS[0]}
          onRetry={noop}
          onFeedback={noop}
        />
      </Message>
      <Label>Rated, with three versions and a host button</Label>
      <Message text={ANSWERS[1]}>
        <MessageActions
          messageRole="assistant"
          text={ANSWERS[1]}
          visibility="always"
          feedback="up"
          versions={3}
          version={1}
          onRetry={noop}
          onFeedback={noop}
          actions={
            <MessageActionButton
              label="Pin"
              icon={<IconPin size={16} stroke={1.5} />}
              onClick={noop}
            />
          }
        />
      </Message>
      <Label>Running: press Retry, the arrow turns until the answer is written</Label>
      <Message text={ANSWERS[2]}>
        <MessageActions
          messageRole="assistant"
          text={ANSWERS[2]}
          visibility="always"
          onRetry={() => wait(2400)}
          onBranch={() => wait(2400)}
          onFeedback={noop}
        />
      </Message>
      <Label>While the agent responds: everything but copy is off</Label>
      <Message text="Writing the migration…">
        <MessageActions
          messageRole="assistant"
          text="Writing the migration…"
          visibility="always"
          disabled
          onRetry={noop}
          onFeedback={noop}
        />
      </Message>
    </Stack>
  );
}

function Feedback({ failing = false }: { failing?: boolean }) {
  const [log, push] = useLog();
  const ref = useOpenFeedback();
  return (
    <div className="mx-auto w-full max-w-md">
      <div ref={ref}>
        <Message text={ANSWERS[0]}>
          <MessageActions
            messageRole="assistant"
            text={ANSWERS[0]}
            visibility="always"
            onRetry={noop}
            onFeedback={async (value, details) => {
              await wait(700);
              if (failing) {
                throw new Error("Could not reach the feedback service");
              }
              push(`feedback ${value}${details ? ` ${JSON.stringify(details)}` : ""}`);
            }}
          />
        </Message>
      </div>
      <ResultBlock value={log} />
    </div>
  );
}

function Errors() {
  return (
    <Stack gap="md" className="mx-auto w-full max-w-md">
      <Label>Retry and Branch fail: press one</Label>
      <Message text={ANSWERS[0]}>
        <MessageActions
          messageRole="assistant"
          text={ANSWERS[0]}
          visibility="always"
          onRetry={async () => {
            await wait(800);
            throw new Error("The model is overloaded, try again in a minute");
          }}
          onBranch={async () => {
            await wait(800);
            throw new Error("Branches are off in this workspace");
          }}
          onFeedback={noop}
        />
      </Message>
      <Label>Send fails: pick a reason and press Send</Label>
      <Feedback failing />
    </Stack>
  );
}

function Long() {
  const ref = useOpenFeedback();
  return (
    <Stack gap="md" className="mx-auto w-[360px] max-w-full">
      <Box data-message-actions-host>
        <MessageActions
          messageRole="user"
          align="end"
          text="Refactor the auth module"
          timestamp="Yesterday at 10:42 AM, edited"
          visibility="always"
          onEdit={noop}
          onRewind={noop}
        />
      </Box>
      <div ref={ref}>
        <Message text={ANSWERS[2]}>
          <MessageActions
            messageRole="assistant"
            text={ANSWERS[2]}
            visibility="always"
            versions={12}
            version={11}
            onRetry={noop}
            onBranch={noop}
            onFeedback={noop}
            feedbackReasons={LONG_REASONS}
          />
        </Message>
      </div>
    </Stack>
  );
}

function Empty() {
  return (
    <Stack gap="md" className="mx-auto w-full max-w-md">
      <Label>No text to copy and no callbacks: nothing is drawn</Label>
      <Message text="An answer without actions.">
        <MessageActions messageRole="assistant" />
      </Message>
      <Label>Only copy</Label>
      <Message text="Copy is the only action.">
        <MessageActions
          messageRole="assistant"
          text="Copy is the only action."
          visibility="always"
        />
      </Message>
    </Stack>
  );
}

const CARD_QUESTION: ChatMessage = {
  id: "q1",
  role: "user",
  parts: [{ type: "text", text: "Summarize the 2.4 release notes in one sentence." }],
};

const CARD_ANSWER =
  "Version 2.4 adds shared workspaces, cuts sync time in half and fixes the export bug on Windows.";

const CARD_REASONS: FeedbackReason[] = [
  { value: "inaccurate", label: "Not accurate" },
  { value: "too-long", label: "Too long" },
  { value: "ignored", label: "Didn't follow instructions" },
  { value: "other", label: "Other" },
];

function AnswerCard() {
  const [log, push] = useLog();
  const [speaking, setSpeaking] = useState(false);
  const [rating, setRating] = useState<MessageFeedbackValue | null>("down");
  return (
    <Stack gap="sm" className="mx-auto w-[400px] max-w-full">
      <Paper withBorder radius="lg" p="sm" data-message-actions-host>
        <UserMessage message={CARD_QUESTION} />
        <Group gap={6} mt="sm" wrap="nowrap">
          <ColorSwatch
            color="var(--mantine-color-orange-6)"
            size={8}
            radius="xs"
            withShadow={false}
          />
          <Text size="xs" c="dimmed">
            Sonnet 5.5
          </Text>
        </Group>
        <Text size="sm" mt={4} c="var(--ae-fg-muted)">
          {CARD_ANSWER}
        </Text>
        <Divider my="xs" mx="calc(var(--mantine-spacing-sm) * -1)" />
        <MessageActions
          messageRole="assistant"
          text={CARD_ANSWER}
          visibility="always"
          onRetry={() => wait(1200)}
          feedback={rating}
          onFeedback={async (value, details) => {
            await wait(500);
            setRating(value);
            push(`feedback ${value}${details ? ` ${JSON.stringify(details)}` : ""}`);
          }}
          feedbackReasons={CARD_REASONS}
          actions={
            <MessageActionButton
              label={speaking ? "Stop reading" : "Read aloud"}
              active={speaking}
              icon={<IconVolume size={16} stroke={1.5} />}
              solidIcon={<IconVolume size={14} stroke={2.25} />}
              onClick={() => setSpeaking((current) => !current)}
            />
          }
        />
      </Paper>
      <ResultBlock value={log} />
    </Stack>
  );
}

export function renderMessageActionsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "MessageActions":
    case "MessageActions/answer-card":
      return <AnswerCard />;
    case "MessageActions/toolbar":
      return <Toolbar />;
    case "MessageActions/states":
      return <States />;
    case "MessageActions/feedback":
      return <Feedback />;
    case "MessageActions/errors":
      return <Errors />;
    case "MessageActions/long":
      return <Long />;
    case "MessageActions/empty":
      return <Empty />;
    default:
      return undefined;
  }
}
