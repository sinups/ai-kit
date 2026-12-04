"use client";

import { useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import { AgentMessage, type AgentMessageData } from "@sinups/ai-kit";
import { NarrowFrame, WideFrame } from "@/app/components/previews/frames";

const MODERN_STAGE = "[.ae-look-modern_&]:border-transparent [.ae-look-modern_&]:bg-transparent";

const AT = Date.UTC(2026, 8, 17, 11, 59);
const MINUTE = 60_000;

const formatTime = (date: Date) => date.toISOString().slice(11, 16);

const FEED: AgentMessageData[] = [
  {
    id: "m1",
    from: { name: "planner", color: "violet" },
    to: { name: "test-runner", color: "teal" },
    summary: "Run the upload queue tests after the retry change",
    content:
      "The retry logic moved into upload-queue.ts. Run `yarn jest upload-queue` and report failing cases with the first assertion message only.",
    timestamp: AT - 3 * MINUTE,
  },
  {
    id: "m2",
    from: { name: "test-runner", color: "teal" },
    to: { name: "planner", color: "violet" },
    summary: "12 passed, 1 failed: backoff exceeds the limit",
    timestamp: AT - MINUTE,
  },
  {
    id: "m3",
    from: { name: "planner", color: "violet" },
    summary: "Pausing edits until the failing test is fixed",
    content: "All agents: do not touch upload-queue.ts until the backoff test is green.",
    timestamp: AT,
  },
];

const LONG: AgentMessageData[] = [
  {
    id: "l1",
    from: { name: "competitor-pricing-researcher", color: "orange" },
    to: { name: "pricing-launch-orchestrator", color: "blue" },
    summary:
      "Saved to research/competitors/linear-notion-figma-per-seat-pricing-2026-final-v3.csv",
    content:
      "Linear $10, Notion $12, Figma $15 per seat.\nAll three keep a free tier; none of them caps seats on it.\nSources are in the second sheet.",
    timestamp: AT - 2 * MINUTE,
  },
  {
    id: "l2",
    from: { name: "copywriter", color: "grape" },
    summary: "Draft for Free, Pro and Team is ready – one line per plan, no prices in the copy",
    timestamp: AT,
  },
];

function Feed({ messages, openId }: { messages: AgentMessageData[]; openId?: string }) {
  return (
    <Stack gap="xs" p="sm">
      {messages.map((message) => (
        <AgentMessage
          key={message.id}
          message={message}
          formatTime={formatTime}
          defaultExpanded={message.id === openId}
          withSurface
        />
      ))}
    </Stack>
  );
}

function OneOpen() {
  const [openId, setOpenId] = useState<string | null>("m1");
  return (
    <Stack gap="xs" p="sm">
      {[...FEED, LONG[0]].map((message) => (
        <AgentMessage
          key={message.id}
          message={message}
          formatTime={formatTime}
          withSurface
          expanded={openId === message.id}
          onExpandedChange={(open: boolean) => setOpenId(open ? message.id : null)}
        />
      ))}
    </Stack>
  );
}

export function renderAgentMessagePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentMessage":
    case "AgentMessage/wide":
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={FEED} />
        </WideFrame>
      );
    case "AgentMessage/open":
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={FEED} openId="m1" />
        </WideFrame>
      );
    case "AgentMessage/controlled":
      return (
        <WideFrame className={MODERN_STAGE}>
          <OneOpen />
        </WideFrame>
      );
    case "AgentMessage/long":
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={LONG} openId="l1" />
        </WideFrame>
      );
    case "AgentMessage/narrow":
      return (
        <NarrowFrame className={MODERN_STAGE}>
          <Feed messages={[...FEED, LONG[0]]} />
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
