"use client";

import { useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import { IconKey, IconPlug, IconRobot, IconUsers } from "@tabler/icons-react";
import { ProgressTracker, type ProgressTrackerStep } from "@sinups/ai-kit";
import { NarrowFrame, ResultBlock } from "@/app/components/previews/frames";

const STEPS: ProgressTrackerStep[] = [
  { id: "mcp", label: "Add an MCP server", done: true, icon: <IconPlug size={16} /> },
  { id: "key", label: "Add an API key", icon: <IconKey size={16} /> },
  { id: "agent", label: "Create your first agent", icon: <IconRobot size={16} /> },
  { id: "team", label: "Invite your team", icon: <IconUsers size={16} /> },
];

const PLAIN_STEPS: ProgressTrackerStep[] = [
  { id: "tools", label: "Connect your tools" },
  { id: "notify", label: "Turn on notifications" },
  { id: "blockers", label: "Catch up on blockers" },
  { id: "summary", label: "Summarize priorities" },
  { id: "project", label: "Create a project", done: true },
];

const LONG_STEPS: ProgressTrackerStep[] = [
  {
    id: "repo",
    label: "Connect the repository of the billing service and grant read access to the agent",
    done: true,
    icon: <IconPlug size={16} />,
  },
  {
    id: "secrets",
    label: "Add the staging API key, the webhook secret and the signing certificate",
    icon: <IconKey size={16} />,
  },
  {
    id: "agent",
    label: "Create a review agent that comments on every pull request in the monorepo",
    icon: <IconRobot size={16} />,
  },
];

function ControlledTracker({ steps }: { steps: ProgressTrackerStep[] }) {
  const [done, setDone] = useState<string[]>(() =>
    steps.filter((step) => step.done).map((step) => step.id),
  );
  return (
    <Stack align="center" gap="sm" className="w-full">
      <ProgressTracker steps={steps} done={done} onChange={(next) => setDone(next)} />
      <div className="w-full max-w-[420px]">
        <ResultBlock value={{ done }} />
      </div>
    </Stack>
  );
}

export function renderProgressTrackerPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ProgressTracker":
    case "ProgressTracker/auto-play":
      return (
        <Stack align="center" className="w-full">
          <ProgressTracker steps={STEPS} autoPlay interval={1600} />
        </Stack>
      );
    case "ProgressTracker/basic":
      return <ControlledTracker steps={STEPS} />;
    case "ProgressTracker/plain":
      return (
        <Stack align="center" className="w-full">
          <ProgressTracker steps={PLAIN_STEPS} />
        </Stack>
      );
    case "ProgressTracker/done":
      return (
        <Stack align="center" className="w-full">
          <ProgressTracker
            steps={STEPS}
            defaultDone={STEPS.map((step) => step.id)}
            labels={{ title: "All set" }}
          />
        </Stack>
      );
    case "ProgressTracker/long":
      return (
        <NarrowFrame className="p-3">
          <ProgressTracker
            steps={LONG_STEPS}
            labels={{ title: "Set up code review for the billing service and the monorepo" }}
          />
        </NarrowFrame>
      );
    case "ProgressTracker/empty":
      return (
        <Stack align="center" className="w-full">
          <ProgressTracker steps={[]} />
        </Stack>
      );
    default:
      return undefined;
  }
}
