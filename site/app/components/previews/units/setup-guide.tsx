"use client";

import { useState, type ReactNode } from "react";
import { Button, Stack } from "@mantine/core";
import { SetupGuide, type SetupGuideGroup } from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, ResultBlock } from "@/app/components/previews/frames";

const GROUPS: SetupGuideGroup[] = [
  {
    id: "tools",
    title: "Connect your tools",
    tasks: [
      { id: "mcp", label: "Add an MCP server" },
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

const MODERN_WIDTH = "[.ae-look-modern_&]:max-w-[320px]";

function GuideFrame({ children }: { children: ReactNode }) {
  return <div className={`flex w-full justify-center ${MODERN_WIDTH}`}>{children}</div>;
}

const ALL_DONE = GROUPS.flatMap((group) => group.tasks.map((task) => task.id));

const LONG_GROUPS: SetupGuideGroup[] = [
  {
    id: "sources",
    title: "Connect the knowledge sources your support agent answers from",
    tasks: [
      {
        id: "kb",
        label: "Add an MCP server for the internal knowledge base and the product documentation",
      },
      { id: "tickets", label: "Give the agent read access to the last 90 days of support tickets" },
    ],
  },
  {
    id: "review",
    title: "Review the answers before they reach customers",
    tasks: [{ id: "sample", label: "Approve a sample of twenty drafted replies" }],
  },
];

function GuidePreview({
  initialDone,
  defaultMinimized = false,
  defaultOpened,
  withResult = true,
}: {
  initialDone: string[];
  defaultMinimized?: boolean;
  defaultOpened?: string[];
  withResult?: boolean;
}) {
  const [done, setDone] = useState<string[]>(initialDone);
  const [closed, setClosed] = useState(false);
  const [edits, setEdits] = useState(0);
  return (
    <Stack align="center" gap="sm" className="w-full">
      {closed ? (
        <Button variant="default" size="xs" onClick={() => setClosed(false)}>
          Show the guide
        </Button>
      ) : (
        <GuideFrame>
          <SetupGuide
            groups={GROUPS}
            done={done}
            onChange={setDone}
            defaultMinimized={defaultMinimized}
            defaultOpened={defaultOpened}
            onEdit={() => setEdits((count) => count + 1)}
            onClose={() => setClosed(true)}
          />
        </GuideFrame>
      )}
      {withResult && (
        <div className={`w-full max-w-[420px] ${MODERN_WIDTH}`}>
          <ResultBlock value={{ done, edits }} />
        </div>
      )}
    </Stack>
  );
}

const EVENTS = [
  { label: "Server connected", ids: ["mcp"] },
  { label: "Key saved", ids: ["mcp", "key"] },
  { label: "Agent named", ids: ["mcp", "key", "name"] },
];

function HostEventsPreview() {
  const [done, setDone] = useState<string[]>([]);
  return (
    <Stack gap="md" className="w-full">
      <PreviewControls justify="flex-start">
        {EVENTS.map((event) => (
          <Button
            key={event.label}
            size="xs"
            variant="default"
            disabled={event.ids.every((id) => done.includes(id))}
            onClick={() => setDone(event.ids)}
          >
            {event.label}
          </Button>
        ))}
        <Button size="xs" variant="subtle" onClick={() => setDone([])}>
          Reset
        </Button>
      </PreviewControls>
      <Stack align="center" className="w-full px-4 pb-4 max-sm:px-3">
        <GuideFrame>
          <SetupGuide groups={GROUPS} done={done} onChange={setDone} />
        </GuideFrame>
      </Stack>
    </Stack>
  );
}

export function renderSetupGuidePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "SetupGuide":
      return <GuidePreview initialDone={["mcp"]} withResult={false} />;
    case "SetupGuide/basic":
      return <GuidePreview initialDone={["mcp"]} />;
    case "SetupGuide/minimized":
      return <GuidePreview initialDone={["mcp"]} defaultMinimized />;
    case "SetupGuide/two-open":
      return <GuidePreview initialDone={["mcp", "key"]} defaultOpened={["tools", "agent"]} />;
    case "SetupGuide/host-events":
      return <HostEventsPreview />;
    case "SetupGuide/complete":
      return (
        <Stack align="center" className="w-full">
          <GuideFrame>
            <SetupGuide groups={GROUPS} defaultDone={ALL_DONE} />
          </GuideFrame>
        </Stack>
      );
    case "SetupGuide/long":
      return (
        <NarrowFrame className="p-3">
          <SetupGuide groups={LONG_GROUPS} withMinimize={false} />
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
