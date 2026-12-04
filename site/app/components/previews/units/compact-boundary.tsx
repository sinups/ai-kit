"use client";

import { useState, type ReactNode } from "react";
import { Button, Stack } from "@mantine/core";
import { CompactBoundary, MessageList, type ChatMessage } from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, WideFrame } from "@/app/components/previews/frames";

const SUMMARY =
  "- Migrated the upload client to the new API\n- Tests for backoff are green\n- Open question: keep the 5 attempt limit?";

const CHAT: ChatMessage[] = [
  {
    id: "s1",
    role: "system",
    parts: [
      {
        type: "compaction",
        summary: SUMMARY,
        tokensBefore: 182_400,
        tokensAfter: 12_300,
        direction: "up-to",
        userContext: "Decisions about the upload retry policy",
      },
    ],
  },
  {
    id: "u1",
    role: "user",
    parts: [{ type: "text", text: "Keep going with the retry tests." }],
  },
  {
    id: "a1",
    role: "assistant",
    parts: [
      {
        type: "text",
        text: "Picking up from the summary: backoff tests are green, so I will add the limit case next.",
      },
    ],
  },
];

function ControlledPreview() {
  const [expanded, setExpanded] = useState(false);
  return (
    <Stack gap="md" className="w-full">
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={() => setExpanded((open) => !open)}>
          {expanded ? "Hide summary" : "Show summary"}
        </Button>
      </PreviewControls>
      <CompactBoundary
        tokensBefore={182_400}
        tokensAfter={12_300}
        summary={SUMMARY}
        expanded={expanded}
        onExpandedChange={setExpanded}
      />
    </Stack>
  );
}

export function renderCompactBoundaryPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "CompactBoundary":
    case "CompactBoundary/summary":
      return (
        <div className="w-full">
          <CompactBoundary tokensBefore={182_400} tokensAfter={12_300} summary={SUMMARY} />
        </div>
      );
    case "CompactBoundary/open":
      return (
        <div className="w-full">
          <CompactBoundary
            tokensBefore={182_400}
            tokensAfter={12_300}
            userContext="Decisions about the upload retry policy"
            summary={SUMMARY}
            defaultExpanded
          />
        </div>
      );
    case "CompactBoundary/plain":
      return (
        <Stack gap="xl" className="w-full">
          <CompactBoundary tokensAfter={9_800} />
          <CompactBoundary label="History trimmed" />
        </Stack>
      );
    case "CompactBoundary/directions":
      return (
        <Stack gap="xl" className="w-full">
          <CompactBoundary
            direction="up-to"
            tokensBefore={182_400}
            tokensAfter={12_300}
            summary={SUMMARY}
          />
          <CompactBoundary
            direction="from"
            tokensAfter={31_000}
            userContext="Failing test names"
          />
          <CompactBoundary direction="from" tokensBefore={96_000} tokensAfter={8_200} />
        </Stack>
      );
    case "CompactBoundary/long":
      return (
        <NarrowFrame className="p-4">
          <Stack gap="xl">
            <CompactBoundary
              label="Summarized everything before the migration of the upload client"
              tokensBefore={1_240_000}
              tokensAfter={48_000}
              summary={SUMMARY}
            />
            <CompactBoundary tokensBefore={182_400} tokensAfter={12_300} summary={SUMMARY} />
          </Stack>
        </NarrowFrame>
      );
    case "CompactBoundary/in-chat":
      return (
        <WideFrame height={340}>
          <MessageList messages={CHAT} status="ready" contentWidth={640} className="h-full" />
        </WideFrame>
      );
    case "CompactBoundary/controlled":
      return <ControlledPreview />;
    default:
      return undefined;
  }
}
