"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box, Button, SegmentedControl, Stack, Text } from "@mantine/core";
import { AgentStatus, UserMessage, type ChatMessage } from "@sinups/ai-kit";
import {
  NarrowFrame,
  PreviewControls,
  WideFrame,
} from "@/app/components/previews/frames";

const PHASES = [
  "Thinking",
  "Searching the web",
  "Reading sources",
  "Writing response",
];
const LONG_LABEL =
  "Reading the quarterly revenue workbook and the notes from the last review";

const QUESTION: ChatMessage = {
  id: "q1",
  role: "user",
  parts: [
    { type: "text", text: "Which CRM fits a 10-person sales team best?" },
  ],
};

function usePhases(run: number) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    setPhase(0);
  }, [run]);
  const done = phase >= PHASES.length;
  useEffect(() => {
    if (done) return;
    const id = window.setTimeout(() => setPhase((value) => value + 1), 1800);
    return () => window.clearTimeout(id);
  }, [phase, done]);
  return { label: PHASES[Math.min(phase, PHASES.length - 1)], done };
}

function useTicker(run: number) {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [tokens, setTokens] = useState(0);
  const [lastActivityAt, setLastActivityAt] = useState(() => Date.now());
  useEffect(() => {
    const now = Date.now();
    setStartedAt(now);
    setLastActivityAt(now);
    setTokens(0);
    const id = window.setInterval(() => {
      setTokens((value) => value + 137);
      setLastActivityAt(Date.now());
    }, 400);
    const stop = window.setTimeout(() => window.clearInterval(id), 5000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(stop);
    };
  }, [run]);
  return { startedAt, tokens, lastActivityAt };
}

function UnderMessage() {
  const [run, setRun] = useState(0);
  const { label, done } = usePhases(run);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => {
      setStartedAt(Date.now());
      setRun((value) => value + 1);
    }, 2400);
    return () => window.clearTimeout(id);
  }, [done]);
  return (
    <WideFrame bare>
      <Stack gap="lg" p="md" align="stretch">
        <UserMessage message={QUESTION} />
        <Box>
          <AgentStatus
            key={run}
            variant="pill"
            label={label}
            startedAt={startedAt}
            paused
            done={done}
          />
        </Box>
      </Stack>
    </WideFrame>
  );
}

function Live() {
  const [run, setRun] = useState(0);
  const { startedAt, tokens, lastActivityAt } = useTicker(run);
  return (
    <Stack gap="sm" className="w-full max-w-xl" align="flex-start">
      <AgentStatus
        startedAt={startedAt}
        tokens={tokens}
        lastActivityAt={lastActivityAt}
        labels={{ stalled: "Waiting for response", stop: "Restart" }}
        onStop={() => setRun((value) => value + 1)}
      />
      <Text size="xs" c="dimmed">
        Tokens stop after 5 seconds; 3 seconds later the line turns stalled.
      </Text>
    </Stack>
  );
}

function Phases() {
  const [run, setRun] = useState(0);
  const [variant, setVariant] = useState<"pill" | "plain">("pill");
  const [size, setSize] = useState<"md" | "sm">("md");
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const { label, done } = usePhases(run);
  return (
    <Stack gap="md" className="w-full max-w-xl" align="stretch">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={variant}
          onChange={(value) => setVariant(value as "pill" | "plain")}
          data={[
            { value: "pill", label: "pill" },
            { value: "plain", label: "plain" },
          ]}
        />
        <SegmentedControl
          size="xs"
          value={size}
          onChange={(value) => setSize(value as "md" | "sm")}
          data={[
            { value: "md", label: "md" },
            { value: "sm", label: "sm" },
          ]}
        />
      </PreviewControls>
      <Stack gap="sm" px="md" align="flex-start">
        <AgentStatus
          key={run}
          variant={variant}
          size={size}
          label={label}
          startedAt={startedAt}
          paused
          done={done}
        />
        <Button
          size="compact-xs"
          variant="default"
          data-disabled={!done || undefined}
          aria-disabled={!done}
          onClick={() => {
            if (!done) {
              return;
            }
            setStartedAt(Date.now());
            setRun((value) => value + 1);
          }}
        >
          Run again
        </Button>
      </Stack>
    </Stack>
  );
}

function States() {
  const [startedAt] = useState(() => Date.now() - 12_000);
  const [stalledSince] = useState(() => Date.now() - 60_000);
  return (
    <Stack gap="sm" className="w-full max-w-xl" align="flex-start">
      <AgentStatus variant="pill" label="Searching the web" />
      <AgentStatus variant="pill" size="sm" label="Reading sources" />
      <AgentStatus variant="pill" startedAt={startedAt} paused done />
      <AgentStatus
        label="Thinking"
        startedAt={startedAt}
        tokens={1840}
        paused
      />
      <AgentStatus label="Writing response" withSpinner={false} paused />
      <AgentStatus
        label="Thinking"
        startedAt={stalledSince}
        lastActivityAt={stalledSince}
        tokens={1840}
        labels={{ stalled: "Waiting for response" }}
        onStop={() => {}}
      />
    </Stack>
  );
}

function StalledActions() {
  const [since, setSince] = useState(() => Date.now() - 60_000);
  return (
    <Box className="w-full max-w-xl">
      <AgentStatus
        startedAt={since}
        lastActivityAt={since}
        labels={{ stalled: "No reply for a while" }}
        onStop={() => {}}
        stalledActions={
          <Button
            size="compact-xs"
            variant="subtle"
            color="gray"
            onClick={() => setSince(Date.now() - 60_000)}
          >
            Ask again
          </Button>
        }
      />
    </Box>
  );
}

function Narrow() {
  const [startedAt] = useState(() => Date.now() - 38_000);
  const [stalledSince] = useState(() => Date.now() - 60_000);
  return (
    <NarrowFrame>
      <Stack gap="md" p="md" align="flex-start">
        <AgentStatus variant="pill" label={LONG_LABEL} />
        <AgentStatus
          label={LONG_LABEL}
          startedAt={startedAt}
          tokens={12_400}
          paused
        />
        <AgentStatus
          label="Thinking"
          startedAt={stalledSince}
          lastActivityAt={stalledSince}
          tokens={1640}
          labels={{ stalled: "Waiting for response" }}
          onStop={() => {}}
        />
      </Stack>
    </NarrowFrame>
  );
}

function Paused() {
  const [startedAt] = useState(() => Date.now());
  return <AgentStatus label="Running tools" startedAt={startedAt} paused />;
}

export function renderAgentStatusPreview(
  previewId: string,
): ReactNode | undefined {
  switch (previewId) {
    case "AgentStatus":
    case "AgentStatus/under-message":
      return <UnderMessage />;
    case "AgentStatus/live":
      return <Live />;
    case "AgentStatus/phases":
      return <Phases />;
    case "AgentStatus/states":
      return <States />;
    case "AgentStatus/stalled-actions":
      return <StalledActions />;
    case "AgentStatus/narrow":
      return <Narrow />;
    case "AgentStatus/paused":
      return <Paused />;
    default:
      return undefined;
  }
}
