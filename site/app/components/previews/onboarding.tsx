"use client";

import React, { useState } from "react";
import { Button, Stack } from "@mantine/core";
import { IconKey, IconPlug, IconRobot, IconUsers } from "@tabler/icons-react";
import {
  ProgressTracker,
  SetupGuide,
  type ProgressTrackerStep,
  type SetupGuideGroup,
} from "@sinups/ai-kit";
import { ResultBlock } from "./frames";

const GROUPS: SetupGuideGroup[] = [
  {
    id: "tools",
    title: "Connect your tools",
    tasks: [
      { id: "mcp", label: "Add an MCP server", done: true },
      { id: "key", label: "Add an API key" },
    ],
  },
  {
    id: "agent",
    title: "Create your first agent",
    tasks: [
      { id: "name", label: "Name the agent" },
      { id: "prompt", label: "Write the instructions" },
      { id: "run", label: "Run a test conversation" },
    ],
  },
  {
    id: "team",
    title: "Invite your team",
    tasks: [{ id: "invite", label: "Send an invite" }],
  },
];

const STEPS: ProgressTrackerStep[] = [
  { id: "mcp", label: "Add an MCP server", done: true, icon: <IconPlug size={16} /> },
  { id: "key", label: "Add an API key", icon: <IconKey size={16} /> },
  { id: "agent", label: "Create your first agent", icon: <IconRobot size={16} /> },
  { id: "team", label: "Invite your team", icon: <IconUsers size={16} /> },
];

function SetupGuidePreview({ minimized = false }: { minimized?: boolean }) {
  const [done, setDone] = useState<string[]>(["mcp"]);
  const [closed, setClosed] = useState(false);
  const [edits, setEdits] = useState(0);
  return (
    <Stack align="center" gap="sm" className="w-full">
      {closed ? (
        <Button variant="default" size="xs" onClick={() => setClosed(false)}>
          Show the guide
        </Button>
      ) : (
        <SetupGuide
          key={String(minimized)}
          groups={GROUPS}
          done={done}
          onChange={setDone}
          defaultMinimized={minimized}
          onEdit={() => setEdits((count) => count + 1)}
          onClose={() => setClosed(true)}
        />
      )}
      <div className="w-full max-w-[420px]">
        <ResultBlock value={{ done, edits }} />
      </div>
    </Stack>
  );
}

function ProgressTrackerPreview({ autoPlay = false }: { autoPlay?: boolean }) {
  const [done, setDone] = useState<string[]>(["mcp"]);
  return (
    <Stack align="center" gap="sm" className="w-full">
      {autoPlay ? (
        <ProgressTracker steps={STEPS} autoPlay interval={1600} />
      ) : (
        <ProgressTracker steps={STEPS} done={done} onChange={(next) => setDone(next)} />
      )}
      {!autoPlay && (
        <div className="w-full max-w-[420px]">
          <ResultBlock value={{ done }} />
        </div>
      )}
    </Stack>
  );
}

export function renderOnboardingPreview(previewId: string): React.ReactNode | undefined {
  switch (previewId) {
    case "SetupGuide":
    case "SetupGuide/basic":
      return <SetupGuidePreview />;
    case "SetupGuide/minimized":
      return <SetupGuidePreview minimized />;
    case "ProgressTracker":
      return <ProgressTrackerPreview autoPlay />;
    case "ProgressTracker/basic":
      return <ProgressTrackerPreview />;
    case "ProgressTracker/auto-play":
      return <ProgressTrackerPreview autoPlay />;
    default:
      return undefined;
  }
}
