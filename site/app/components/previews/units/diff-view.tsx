"use client";

import type { ReactNode } from "react";
import { Stack, Text } from "@mantine/core";
import { DiffView, EditTool, type ToolPart } from "@sinups/ai-kit";
import { previewHighlighter } from "../../landing/preview-highlighter";
import { NarrowFrame, WideFrame } from "../frames";

const DIFF_OLD = `export async function upload(file: File) {
  const token = await api.refresh(session.refreshToken);
  return api.put(file, { token });
}`;

const DIFF_NEW = `export async function upload(file: File) {
  const token = await withRetry(() => api.refresh(session.refreshToken), DEFAULT_RETRY);
  return api.put(file, { token, timeoutMs: 30_000 });
}`;

const INSERT_OLD = `const plans = {
  pro: { seat: 8, currency: "usd" },
  team: { seat: 12, currency: "usd" },
};`;

const INSERT_NEW = `const plans = {
  starter: { seat: 0, currency: "usd" },
  pro: { seat: 10, currency: "usd" },
  team: { seat: 15, currency: "usd", minSeats: 3 },
};`;

const EDIT_PART: ToolPart = {
  type: "tool-Edit",
  toolCallId: "diff-view-edit",
  state: "output-available",
  input: { file_path: "/src/billing/pricing.ts" },
  output: { old_content: INSERT_OLD, content: INSERT_NEW },
};

function Highlighted() {
  return (
    <WideFrame className="p-3">
      <DiffView
        oldText={INSERT_OLD}
        newText={INSERT_NEW}
        wordHighlight
        highlighter={previewHighlighter}
        language="ts"
      />
    </WideFrame>
  );
}

function Plain() {
  return (
    <WideFrame className="p-3">
      <DiffView oldText={DIFF_OLD} newText={DIFF_NEW} />
    </WideFrame>
  );
}

function Wrapped() {
  return (
    <NarrowFrame className="p-3">
      <DiffView oldText={DIFF_OLD} newText={DIFF_NEW} wordHighlight wrapLines />
    </NarrowFrame>
  );
}

function Scrolling() {
  return (
    <NarrowFrame className="p-3">
      <DiffView oldText={DIFF_OLD} newText={DIFF_NEW} wordHighlight />
    </NarrowFrame>
  );
}

function Unchanged() {
  return (
    <WideFrame className="p-3">
      <Stack gap="sm">
        <Text size="xs" c="dimmed">
          Same text on both sides
        </Text>
        <DiffView oldText={INSERT_OLD} newText={INSERT_OLD} />
        <Text size="xs" c="dimmed">
          Both sides empty
        </Text>
        <DiffView oldText="" newText="" />
      </Stack>
    </WideFrame>
  );
}

function InCard() {
  return (
    <WideFrame className="p-3">
      <EditTool part={EDIT_PART} wordHighlight highlighter={previewHighlighter} />
    </WideFrame>
  );
}

export function renderDiffViewPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "DiffView":
    case "DiffView/highlight":
      return <Highlighted />;
    case "DiffView/wide":
      return <Plain />;
    case "DiffView/narrow":
      return <Wrapped />;
    case "DiffView/scroll":
      return <Scrolling />;
    case "DiffView/unchanged":
      return <Unchanged />;
    case "DiffView/card":
      return <InCard />;
    default:
      return undefined;
  }
}
