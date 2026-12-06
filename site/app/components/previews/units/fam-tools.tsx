"use client";

import { useState, type ReactNode } from "react";
import { Button, Group, Stack } from "@mantine/core";
import {
  ActionRow,
  BashTool,
  GenericTool,
  ElicitationForm,
  SearchTool,
  SubagentTool,
  ToolGroup,
  ToolRenderer,
  type StepState,
  type ToolCallStep,
  type ToolPart,
} from "@sinups/ai-kit";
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
    output: { numFiles: 2, filenames: ["src/input/InputBar.tsx", "src/chat/AgentChat.tsx"] },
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

const failedTestOutput = [
  "\u001b[32m✓\u001b[39m client.test.ts \u001b[2m(12 tests)\u001b[22m",
  "\u001b[31m✗\u001b[39m retry.test.ts \u001b[2m(5 tests, 1 failed)\u001b[22m",
  "Tests \u001b[31m1 failed\u001b[39m, \u001b[32m16 passed\u001b[39m",
].join("\n");

const rendererParts: ToolPart[] = [
  {
    type: "tool-Grep",
    toolCallId: "grep-1",
    state: "output-available",
    input: { pattern: "refreshToken", path: "src" },
    output: { numFiles: 2, filenames: ["src/upload/client.ts", "src/auth/session.ts"] },
  },
  {
    type: "tool-Bash",
    toolCallId: "bash-1",
    state: "output-available",
    input: { command: "yarn test src/upload" },
    output: { stdout: failedTestOutput, exitCode: 1, durationMs: 2_410 },
  },
  {
    type: "tool-Edit",
    toolCallId: "edit-1",
    state: "output-available",
    input: {
      file_path: "src/upload/client.ts",
      old_string: "const token = await api.refresh(session.refreshToken);",
      new_string:
        "const token = await withRetry(() => api.refresh(session.refreshToken), DEFAULT_RETRY);",
    },
    output: "File updated",
  },
  {
    type: "tool-mcp__postgres__query",
    toolCallId: "mcp-1",
    state: "output-available",
    input: { sql: "select count(*) from uploads where status = 'failed'" },
    output: [{ type: "text", text: '[{"count": 17}]' }],
  },
  {
    type: "tool-Deploy",
    toolCallId: "deploy-1",
    state: "input-available",
    input: { environment: "staging" },
  },
];

const timedParts: ToolPart[] = [
  {
    type: "tool-mcp__crm__search_deals",
    toolCallId: "deals-1",
    state: "output-available",
    input: { stage: "open" },
    output: { content: [{ type: "text", text: "12 open deals" }] },
    startedAt: new Date("2026-12-06T10:00:00.000Z"),
    finishedAt: new Date("2026-12-06T10:00:01.500Z"),
  },
  {
    type: "tool-fetch_page",
    toolCallId: "fetch-1",
    state: "output-available",
    input: { url: "https://example.com/pricing" },
    durationMs: 2_300,
  },
];

const grepPart: ToolPart = {
  type: "tool-Grep",
  toolCallId: "grep-docs",
  state: "output-available",
  input: { pattern: "refreshToken", path: "src" },
  output: { numFiles: 2, filenames: ["src/upload/client.ts", "src/auth/session.ts"] },
};

const bashRichPart: ToolPart = {
  type: "tool-Bash",
  toolCallId: "bash-rich",
  state: "output-available",
  input: { command: "yarn test src/upload" },
  output: { stdout: failedTestOutput, exitCode: 1, durationMs: 2_410 },
};

const bashLongPart: ToolPart = {
  type: "tool-Bash",
  toolCallId: "bash-long",
  state: "output-available",
  input: { command: "git log --oneline -12" },
  output: {
    stdout: [
      "9537ff6 chore: regenerate look schema",
      "409dd06 fix: voice session chip",
      "04f8b34 fix(primitives): section titles",
      "f6fe24b fix(tools): family round 6",
      "9828efa fix(messages): edit labels",
      "64b144e fix(tools): copy button size",
      "7fbae4a feat: wizard footer",
      "153a013 feat: media and upload ui",
      "3fcb670 feat: quiet transcript",
      "8efdc79 feat!: grow the chat components",
      "2c41d0e docs: component pages",
      "1a0b9f3 chore: initial import",
    ].join("\n"),
  },
};

const bashApprovalPart: ToolPart = {
  type: "tool-Bash",
  toolCallId: "bash-3",
  state: "input-available",
  input: {
    command: "pnpm test --filter ./apps/web -- --runInBand",
    approval: {
      reason: "Runs the web test suite",
      labels: { approve: "Run", reject: "Skip" },
    },
  },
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

const actionStep: ToolCallStep = {
  id: "step-1",
  type: "tool-call",
  toolName: "Updated upload client",
  toolDetail: "src/upload/client.ts",
  duration: 2_000,
};

function ActionRowPreview() {
  const [state, setState] = useState<StepState>("animating");
  return (
    <Stack gap="sm" className="w-full max-w-md">
      <ActionRow step={actionStep} state={state} index={0} onComplete={() => setState("complete")} />
      <Group>
        <Button size="xs" variant="default" disabled={state === "animating"} onClick={() => setState("animating")}>
          Replay
        </Button>
      </Group>
    </Stack>
  );
}

export function renderFamToolsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ToolRenderer":
    case "ToolRenderer/built-in":
      return (
        <Stack gap="var(--ae-tool-group-list-gap, 4px)" className="w-full max-w-2xl">
          {rendererParts.map((part) => (
            <ToolRenderer key={part.toolCallId} part={part} chatStatus="streaming" />
          ))}
        </Stack>
      );
    case "ToolRenderer/timing":
      return (
        <Stack gap="var(--ae-tool-group-list-gap, 4px)" className="w-full max-w-2xl">
          {timedParts.map((part) => (
            <ToolRenderer key={part.toolCallId} part={part} />
          ))}
        </Stack>
      );
    case "SearchTool/grep":
      return (
        <div className="w-full max-w-xl">
          <SearchTool part={grepPart} defaultOpen />
        </div>
      );
    case "BashTool/approval":
      return <BashTool part={bashApprovalPart} />;
    case "BashTool/long":
      return (
        <div className="w-full max-w-xl">
          <BashTool part={bashLongPart} />
        </div>
      );
    case "BashTool/rich":
      return (
        <div className="w-full max-w-xl">
          <BashTool part={bashRichPart} formatOutput withOutputMeta />
        </div>
      );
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
    case "ActionRow":
    case "ActionRow/basic":
      return <ActionRowPreview />;
    case "GenericTool":
      return <GenericTool title="Custom tool" subtitle="Preview" isPending={false} isError={false} lookStatusMark />;
    case "GenericTool/completed":
      return <GenericTool title="Custom tool" subtitle="Preview" isPending={false} lookStatusMark />;
    case "GenericTool/pending":
      return <GenericTool title="Fetching records" subtitle="db.orders" isPending lookStatusMark />;
    case "GenericTool/error":
      return <GenericTool title="Write failed" subtitle="permissions" isPending={false} isError lookStatusMark />;
    case "GenericTool/quiet":
      return <GenericTool title="Waiting for approval" subtitle="Deploy" isPending={false} tone="quiet" lookStatusMark />;
    default:
      return undefined;
  }
}
