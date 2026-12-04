"use client";

import type { ReactNode } from "react";
import { Box, Stack, Text } from "@mantine/core";
import { ChatLabelsProvider, MessageList, TurnSummary, type ChatMessage } from "@sinups/ai-kit";
import { NarrowFrame, WideFrame } from "@/app/components/previews/frames";

function Variants() {
  return (
    <Stack gap="sm" className="w-full max-w-xl">
      <TurnSummary durationMs={123_000} />
      <TurnSummary durationMs={47_000} tokens={40_200} tokenBudget={100_000} />
      <TurnSummary durationMs={8_000} tokens={1_200} />
      <TurnSummary durationMs={3_900_000} tokens={182_000} backgroundTasks={2} />
    </Stack>
  );
}

function Narrow() {
  return (
    <NarrowFrame>
      <Stack gap="md" p="md">
        <Text size="xs" c="dimmed">
          In a 360px frame
        </Text>
        <TurnSummary durationMs={3_900_000} tokens={182_000} tokenBudget={200_000} backgroundTasks={2} />
        <Text size="xs" c="dimmed">
          240px
        </Text>
        <Box w={240} maw="100%">
          <TurnSummary
            durationMs={3_900_000}
            tokens={182_000}
            tokenBudget={200_000}
            backgroundTasks={12}
          />
        </Box>
      </Stack>
    </NarrowFrame>
  );
}

function Labels() {
  return (
    <ChatLabelsProvider
      labels={{
        turnSummary: {
          worked: (duration) => `Заняло ${duration}`,
          tokens: (used, budget) => (budget ? `${used} из ${budget}` : `${used} токенов`),
          backgroundTasks: (count) => `фоновых задач: ${count}`,
        },
        durationUnits: { hours: " ч", minutes: " мин", seconds: " с" },
      }}
    >
      <Stack gap="sm" className="w-full max-w-xl">
        <TurnSummary durationMs={11_000} />
        <TurnSummary durationMs={123_000} tokens={40_200} tokenBudget={100_000} backgroundTasks={3} />
      </Stack>
    </ChatLabelsProvider>
  );
}

const TURN: ChatMessage[] = [
  { id: "u1", role: "user", parts: [{ type: "text", text: "Add retries to the upload client." }] },
  {
    id: "a1",
    role: "assistant",
    parts: [
      {
        type: "text",
        text: "Uploads now retry up to three times with a growing delay, and the tests cover a dropped connection.",
      },
      { type: "turn-summary", durationMs: 47_000, tokens: 40_200, tokenBudget: 100_000 },
    ],
  },
];

function InTurn() {
  return (
    <WideFrame height={260}>
      <MessageList
        messages={TURN}
        status="ready"
        contentWidth="100%"
        initialScrollBehavior="top"
        className="h-full"
      />
    </WideFrame>
  );
}

export function renderTurnSummaryPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TurnSummary":
    case "TurnSummary/basic":
      return <Variants />;
    case "TurnSummary/narrow":
      return <Narrow />;
    case "TurnSummary/labels":
      return <Labels />;
    case "TurnSummary/in-turn":
      return <InTurn />;
    default:
      return undefined;
  }
}
