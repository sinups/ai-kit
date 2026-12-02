# Example: an AI SDK chat with tool calls, an approval and message actions

Request: "A chat page on the AI SDK: the agent streams answers, runs tools, asks before a risky call, and people can
edit, retry and rate messages."

## Plan

```
Data:      useChat() – messages, status, sendMessage, stop, regenerate, addToolResult
Region:    one AgentChat; it renders text, thinking, built-in tool cards and the composer itself
Custom:    the app's own tool → toolRenderers keyed by the full part type ("tool-Deploy")
Approval:  a call that waits for a person → approvals[toolCallId]; after the answer keep it as outcome
Actions:   messageActions – edit resends, retry regenerates, feedback is stored by the backend
Width:     contentWidth={760} on a page; "100%" with wrapLines in a panel or widget
```

```bash
npm install @sinups/ai-kit @mantine/core @mantine/hooks @tabler/icons-react
```

## Chat.tsx

```tsx
"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Button, Group, Paper, Text } from "@mantine/core";
import { IconBook2, IconBug, IconSparkles } from "@tabler/icons-react";
import {
  AgentChat,
  type CustomToolRendererProps,
  type ToolApprovalOutcome,
  type ToolApprovals,
} from "@sinups/ai-kit";

function DeployCard({ input, status }: CustomToolRendererProps) {
  return (
    <Paper withBorder p="xs">
      <Text size="sm">
        Deploy {String(input.service)} · {status}
      </Text>
    </Paper>
  );
}

export function Chat() {
  const { messages, status, sendMessage, stop, regenerate, addToolResult } = useChat();
  const [outcomes, setOutcomes] = useState<Record<string, ToolApprovalOutcome>>({});

  const approvals: ToolApprovals = {};
  for (const message of messages) {
    for (const part of message.parts) {
      if (part.type !== "tool-Deploy" || part.state !== "input-available") continue;
      const id = part.toolCallId;
      approvals[id] = {
        reason: "Deploys to production",
        outcome: outcomes[id],
        onApprove: () => {
          setOutcomes((current) => ({ ...current, [id]: { decision: "approved" } }));
          addToolResult({ tool: "Deploy", toolCallId: id, output: "approved" });
        },
        onReject: () => {
          setOutcomes((current) => ({ ...current, [id]: { decision: "rejected" } }));
          addToolResult({ tool: "Deploy", toolCallId: id, output: "rejected by the user" });
        },
      };
    }
  }

  return (
    <AgentChat
      messages={messages}
      status={status}
      onSend={({ content }) => sendMessage({ text: content })}
      onStop={stop}
      contentWidth={760}
      collapseToolRuns
      alignComposer
      toolRenderers={{ "tool-Deploy": DeployCard }}
      approvals={approvals}
      messageActions={{
        onRetry: (messageId) => regenerate({ messageId }),
        onFeedback: (messageId, value) => saveFeedback(messageId, value),
      }}
      emptyState={{
        avatar: <IconSparkles size={22} />,
        title: "How can I help you today?",
        description: "Ask about the code, fix a bug or plan a change.",
        actions: [
          { id: "explain", label: "Explain this repository", icon: <IconBook2 /> },
          { id: "bug", label: "Find the cause of a bug", icon: <IconBug /> },
        ],
      }}
    />
  );
}
```

`saveFeedback` is the app's own call. Replace the welcome texts with the product's own.

## Notes

- Built-in cards cover `tool-Bash`, `tool-Edit`, `tool-Write`, `tool-Grep`, `tool-Glob`, `tool-WebSearch`,
  `tool-TodoWrite`, `tool-PlanWrite`, `tool-Question`, `tool-Task`, `tool-Agent`, `tool-Thinking` and
  `tool-mcp__<server>__<tool>`. Add a renderer only for the app's own tools.
- A renderer that has buttons calls `onAction(action, payload)`; the chat passes it to
  `onToolAction(toolCallId, action, payload)`.
- MCP tools read by their titles when `toolCatalog` gets the server's tool definitions keyed by
  `mcp__<server>__<tool>`.
- Keep the approval after the decision: `outcome` replaces the buttons with a quiet line, so the decision stays in
  the thread.
- `AgentChat` turns on `frameBatched`, `animateAppearance`, `workingRow` and `toolActivity`; don't add a second
  spinner or "thinking" text next to it.
- Check the props of every component in `llms-full.txt` before use; the AI SDK method names follow the installed
  `ai` version.
