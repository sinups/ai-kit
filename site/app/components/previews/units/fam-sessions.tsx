"use client";

import { useState, type ReactNode } from "react";
import { Group, Stack, Text } from "@mantine/core";
import {
  SessionList,
  SessionPreview,
  TaskElapsed,
  TaskKindIcon,
  type SessionSummary,
} from "@sinups/ai-kit";
import { createSessions, SESSION_MESSAGES } from "@/app/components/previews/sessions";
import { NarrowFrame, WideFrame } from "@/app/components/previews/frames";

const TABULAR = { fontVariantNumeric: "tabular-nums" } as const;

function OnDemandPreview() {
  const [sessions, setSessions] = useState<SessionSummary[]>(() => createSessions(new Date()));
  const [selectedId, setSelectedId] = useState<string | null>("auth-retry");
  return (
    <NarrowFrame className="p-2">
      <SessionList
        sessions={sessions}
        withSearch="on-demand"
        selectedId={selectedId}
        onSelect={(session) => setSelectedId(session.id)}
        onPin={(session, pinned) =>
          setSessions((current) =>
            current.map((item) => (item.id === session.id ? { ...item, pinned } : item)),
          )
        }
      />
    </NarrowFrame>
  );
}

function PreviewStates() {
  const [session] = useState(() => createSessions(new Date())[0]);
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <WideFrame>
        <SessionPreview session={session} loading onResume={() => {}} />
      </WideFrame>
      <WideFrame>
        <SessionPreview
          session={session}
          error="Could not load the conversation"
          onRetry={() => {}}
          onResume={() => {}}
        />
      </WideFrame>
    </div>
  );
}

function NarrowPreview() {
  const [session] = useState(() => createSessions(new Date())[0]);
  return (
    <NarrowFrame>
      <SessionPreview
        session={session}
        messages={SESSION_MESSAGES}
        maxMessages={2}
        onResume={() => {}}
        onExport={() => {}}
      />
    </NarrowFrame>
  );
}

function ElapsedPreview() {
  const [now] = useState(() => Date.now());
  const rows = [
    { kind: "shell" as const, title: "yarn test --watch", task: { status: "running" as const, startedAt: now - 86_000 } },
    { kind: "agent" as const, title: "code-reviewer", task: { status: "completed" as const, startedAt: now - 312_000, endedAt: now } },
    { kind: "remote" as const, title: "Nightly benchmark", task: { status: "failed" as const, startedAt: now - 45_000, endedAt: now } },
    { kind: "workflow" as const, title: "Release checklist", task: { status: "queued" as const } },
  ];
  return (
    <WideFrame>
      <Stack gap="xs" p="md">
        {rows.map((row) => (
          <Group key={row.title} gap="sm" wrap="nowrap">
            <TaskKindIcon kind={row.kind} size="sm" />
            <Text size="sm" flex={1} truncate>
              {row.title}
            </Text>
            <Text size="xs" c="dimmed" style={TABULAR}>
              <TaskElapsed task={row.task} />
            </Text>
          </Group>
        ))}
      </Stack>
    </WideFrame>
  );
}

export function renderFamSessionsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "SessionList/on-demand":
      return <OnDemandPreview />;
    case "SessionPreview/states":
      return <PreviewStates />;
    case "SessionPreview/narrow":
      return <NarrowPreview />;
    case "TaskElapsed":
    case "TaskElapsed/basic":
      return <ElapsedPreview />;
    default:
      return undefined;
  }
}
