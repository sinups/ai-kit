"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@mantine/core";
import { ElicitationForm, SubagentTool, ToolGroup } from "@sinups/ai-kit";
import { noop, PreviewControls } from "@/app/components/previews/frames";

const nestedTools = [
  {
    type: "tool-Bash",
    toolCallId: "b1",
    state: "output-available",
    input: { command: "pnpm lint" },
  },
  {
    type: "tool-Grep",
    toolCallId: "g1",
    state: "output-available",
    input: { pattern: "InputBar" },
  },
  {
    type: "tool-Read",
    toolCallId: "r1",
    state: "output-available",
    input: { file_path: "/package/src/input/InputBar.tsx" },
  },
];

const mixedTools = [
  {
    type: "tool-Read",
    toolCallId: "r2",
    state: "output-available",
    input: { file_path: "/package/src/tools/ToolGroup.tsx" },
  },
  {
    type: "tool-mcp__github__list_issues",
    toolCallId: "m1",
    state: "output-available",
    input: { repo: "acme/web" },
  },
  {
    type: "tool-Deploy",
    toolCallId: "d1",
    state: "output-available",
    input: { target: "staging" },
  },
  {
    type: "tool-Bash",
    toolCallId: "b2",
    state: "output-error",
    input: { command: "pnpm test" },
    errorText: "2 tests failed",
  },
];

const taskDone = {
  type: "tool-Task",
  toolCallId: "task-open",
  state: "output-available",
  input: { description: "Collect previews", subagent_type: "explore" },
  output: { totalDurationMs: 6200 },
};

const agentDone = {
  type: "tool-Agent",
  toolCallId: "agent-open",
  state: "output-available",
  input: { description: "Audit the tool rows" },
  output: { totalDurationMs: 4100 },
};

const agentStopped = {
  type: "tool-Agent",
  toolCallId: "agent-stopped",
  state: "input-streaming",
  input: { description: "Audit the tool rows" },
};

const deploySchema = {
  type: "object" as const,
  properties: {
    environment: {
      type: "string" as const,
      title: "Environment",
      oneOf: [
        { const: "staging", title: "Staging" },
        { const: "production", title: "Production" },
      ],
    },
    replicas: { type: "integer" as const, title: "Replicas", minimum: 1, maximum: 10, default: 2 },
    notify: { type: "string" as const, title: "Notify email", format: "email" as const },
  },
  required: ["environment"],
};

function ElicitationAnswerPreview() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full flex-col gap-3">
      <PreviewControls justify="flex-start">
        <Button size="compact-xs" variant="default" onClick={() => setRound((value) => value + 1)}>
          New request
        </Button>
      </PreviewControls>
      <ElicitationForm
        key={round}
        serverName="deploy-server"
        message="Choose where to deploy the new build."
        requestedSchema={deploySchema}
        onAccept={noop}
        onDecline={noop}
        onCancel={noop}
      />
    </div>
  );
}

export function renderFamToolsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ToolGroup/open":
      return (
        <ToolGroup
          part={taskDone}
          nestedTools={nestedTools}
          completeLabel="Task completed"
          shimmerLabel="Running task"
          interruptedLabel="Task interrupted"
          defaultOpen
        />
      );
    case "ToolGroup/mixed":
      return (
        <ToolGroup
          part={taskDone}
          nestedTools={mixedTools}
          completeLabel="Task completed"
          shimmerLabel="Running task"
          interruptedLabel="Task interrupted"
          defaultOpen
        />
      );
    case "SubagentTool/open":
      return <SubagentTool part={agentDone} nestedTools={mixedTools} defaultOpen />;
    case "SubagentTool/labels":
      return (
        <SubagentTool
          part={agentStopped}
          chatStatus="ready"
          labels={{
            running: "Субагент работает",
            completed: "Субагент закончил",
            interrupted: "Субагент остановлен",
          }}
        />
      );
    case "ElicitationForm/answer":
      return <ElicitationAnswerPreview />;
    default:
      return undefined;
  }
}
