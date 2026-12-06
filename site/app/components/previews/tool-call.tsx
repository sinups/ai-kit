"use client";

import React, { useEffect, useState } from "react";
import { Button, Group, Stack } from "@mantine/core";
import { IconFileText, IconRefresh, IconSearch, IconWorld } from "@tabler/icons-react";
import {
  ToolCallCard,
  ToolCallGroup,
  UserMessage,
  type ChatMessage,
  type ToolCallStatus,
} from "@sinups/ai-kit";
import { previewHighlighter } from "../landing/preview-highlighter";

const SEARCH_ARGS = { query: "CRM pricing 2026", limit: 5, region: "eu" };
const SEARCH_RESULT = {
  hits: [
    { title: "Pipedrive pricing", url: "https://www.pipedrive.com/en/pricing" },
    { title: "HubSpot CRM plans", url: "https://www.hubspot.com/pricing/crm" },
    { title: "Attio pricing", url: "https://attio.com/pricing" },
  ],
  total: 3,
};

type Call = {
  status: ToolCallStatus;
  startedAt?: number;
  duration?: number;
};

function useScriptedCall(outcome: "success" | "error", runMs: number) {
  const [call, setCall] = useState<Call>(() => ({ status: "running", startedAt: Date.now() }));
  const [attempt, setAttempt] = useState(0);
  const { status, startedAt } = call;

  useEffect(() => {
    if (status !== "running" || startedAt === undefined) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setCall({
        status: attempt > 0 ? "success" : outcome,
        startedAt,
        duration: Date.now() - startedAt,
      });
    }, runMs);
    return () => window.clearTimeout(timer);
  }, [status, startedAt, attempt, outcome, runMs]);

  return {
    call,
    retry: () => {
      setCall({ status: "running", startedAt: Date.now() });
      setAttempt((value) => value + 1);
    },
  };
}

function LivePreview() {
  const [run, setRun] = useState(0);
  return (
    <Stack gap="sm" className="w-full max-w-[560px]">
      <LiveCards key={run} />
      <Group justify="flex-end">
        <Button
          size="xs"
          variant="default"
          leftSection={<IconRefresh size={14} />}
          onClick={() => setRun((value) => value + 1)}
        >
          Run again
        </Button>
      </Group>
    </Stack>
  );
}

function LiveCards() {
  const search = useScriptedCall("success", 2600);
  const fetchPage = useScriptedCall("error", 1800);
  return (
    <Stack gap={8}>
      <ToolCallCard
        highlighter={previewHighlighter}
        name="search_web"
        icon={<IconSearch size={14} />}
        summary={
          search.call.status === "running"
            ? "Searching for “CRM pricing 2026”"
            : "Searched for “CRM pricing 2026”"
        }
        status={search.call.status}
        startedAt={search.call.startedAt}
        duration={search.call.duration}
        args={SEARCH_ARGS}
        result={search.call.status === "success" ? SEARCH_RESULT : undefined}
      />
      <ToolCallCard
        highlighter={previewHighlighter}
        name="fetch_page"
        icon={<IconWorld size={14} />}
        summary="pipedrive.com/en/pricing"
        status={fetchPage.call.status}
        startedAt={fetchPage.call.startedAt}
        duration={fetchPage.call.duration}
        args={{ url: "https://www.pipedrive.com/en/pricing" }}
        result={
          fetchPage.call.status === "success"
            ? "Essential €14 · Advanced €24 · Professional €49 per seat and month"
            : undefined
        }
        error="Request timed out after 10s (ETIMEDOUT)"
        onRetry={fetchPage.retry}
      />
    </Stack>
  );
}

const CRM_QUESTION: ChatMessage = {
  id: "crm-question",
  role: "user",
  parts: [{ type: "text", text: "Compare CRM pricing for our 10-person team and check open deals." }],
};

function TurnPreview() {
  const search = useScriptedCall("success", 1500);
  const fetchPage = useScriptedCall("error", 1200);
  return (
    <Stack gap="md" mx="auto" className="w-full max-w-[460px] px-4 py-6 max-sm:px-3">
      <UserMessage message={CRM_QUESTION} />
      <ToolCallGroup defaultOpen>
        <ToolCallCard
          highlighter={previewHighlighter}
          name="search_web"
          icon={<IconSearch size={14} />}
          summary={
            search.call.status === "running"
              ? "Searching the web for “CRM pricing 10 seats”"
              : "Searched the web for “CRM pricing 10 seats”"
          }
          status={search.call.status}
          startedAt={search.call.startedAt}
          duration={search.call.duration}
          args={{ query: "CRM pricing 10 seats", limit: 5 }}
          result={search.call.status === "success" ? SEARCH_RESULT : undefined}
        />
        <ToolCallCard
          highlighter={previewHighlighter}
          name="fetch_page"
          icon={<IconFileText size={14} />}
          summary="Reading hubspot.com/pricing"
          status={fetchPage.call.status}
          startedAt={fetchPage.call.startedAt}
          duration={fetchPage.call.duration}
          args={{ url: "https://www.hubspot.com/pricing/sales", timeout_ms: 8000 }}
          result={
            fetchPage.call.status === "success"
              ? "Starter $20 · Professional $100 · Enterprise $150 per seat and month"
              : undefined
          }
          error="Request timed out after 8s – hubspot.com didn't respond."
          onRetry={fetchPage.retry}
        />
      </ToolCallGroup>
    </Stack>
  );
}

function StatesPreview() {
  const [startedAt] = useState(() => Date.now() - 4200);
  return (
    <Stack gap={8} className="w-full max-w-[560px]">
      <ToolCallCard
        highlighter={previewHighlighter}
        name="read_file"
        icon={<IconFileText size={14} />}
        summary="src/billing/plans.ts"
        status="success"
        duration={340}
        args={{ path: "src/billing/plans.ts" }}
        result="export const PLANS = ['free', 'team', 'business'];"
      />
      <ToolCallCard
        highlighter={previewHighlighter}
        name="search_web"
        icon={<IconSearch size={14} />}
        summary="Searching for “CRM pricing 2026”"
        status="running"
        startedAt={startedAt}
        args={SEARCH_ARGS}
      />
      <ToolCallCard
        highlighter={previewHighlighter}
        name="fetch_page"
        icon={<IconWorld size={14} />}
        summary="pipedrive.com/en/pricing"
        status="error"
        duration={10000}
        args={{ url: "https://www.pipedrive.com/en/pricing" }}
        error="Request timed out after 10s (ETIMEDOUT)"
        openOnError={false}
      />
    </Stack>
  );
}

function GroupPreview() {
  const [run, setRun] = useState(0);
  return (
    <Stack gap="sm" className="w-full max-w-[560px]">
      <GroupCalls key={run} />
      <Group justify="flex-end">
        <Button
          size="xs"
          variant="default"
          leftSection={<IconRefresh size={14} />}
          onClick={() => setRun((value) => value + 1)}
        >
          Run again
        </Button>
      </Group>
    </Stack>
  );
}

function GroupCalls() {
  const search = useScriptedCall("success", 1400);
  const fetchPage = useScriptedCall("success", 2600);
  const read = useScriptedCall("success", 3400);
  return (
    <ToolCallGroup defaultOpen>
      <ToolCallCard
        highlighter={previewHighlighter}
        name="search_web"
        icon={<IconSearch size={14} />}
        summary="CRM pricing 2026"
        status={search.call.status}
        startedAt={search.call.startedAt}
        duration={search.call.duration}
        args={SEARCH_ARGS}
        result={search.call.status === "success" ? SEARCH_RESULT : undefined}
      />
      <ToolCallCard
        highlighter={previewHighlighter}
        name="fetch_page"
        icon={<IconWorld size={14} />}
        summary="pipedrive.com/en/pricing"
        status={fetchPage.call.status}
        startedAt={fetchPage.call.startedAt}
        duration={fetchPage.call.duration}
        args={{ url: "https://www.pipedrive.com/en/pricing" }}
      />
      <ToolCallCard
        highlighter={previewHighlighter}
        name="read_file"
        icon={<IconFileText size={14} />}
        summary="src/billing/plans.ts"
        status={read.call.status}
        startedAt={read.call.startedAt}
        duration={read.call.duration}
        args={{ path: "src/billing/plans.ts" }}
      />
    </ToolCallGroup>
  );
}

export function renderToolCallPreview(previewId: string): React.ReactNode | undefined {
  switch (previewId) {
    case "ToolCallCard":
    case "ToolCallCard/turn":
      return <TurnPreview />;
    case "ToolCallCard/live":
      return <LivePreview />;
    case "ToolCallCard/states":
      return <StatesPreview />;
    case "ToolCallCard/group":
      return <GroupPreview />;
    default:
      return undefined;
  }
}
