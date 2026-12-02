# Example: approvals before an agent runs a tool

Request: "Our agent asks before it calls an MCP tool. Show the request with its arguments, let people allow it once,
always or decline, and keep the answer visible."

## Plan

```
Data:      the pending call from the backend – tool, server, arguments, input schema
Region:    one request at a time → ToolApprovalCard; answers go to the backend, the card keeps the decision
Decide:    show the decision at once (decision prop), POST it, block the buttons while it is in flight (disabled)
Failure:   on an error clear the decision and show the message under the card
In chat:   a call already in the transcript → approvals on AgentChat instead (see example-ai-chat.md)
Rules:     "always" saves a rule → PermissionRulesPanel lists and edits the saved rules
```

## McpApproval.tsx

```tsx
import { useState } from "react";
import { Alert, Stack } from "@mantine/core";
import { ToolApprovalCard, type ToolApprovalCardDecision } from "@sinups/ai-kit";

type PendingCall = {
  id: string;
  tool: string;
  server: string;
  args: Record<string, unknown>;
  inputSchema?: Record<string, unknown>;
};

export function McpApproval({ call }: { call: PendingCall }) {
  const [decision, setDecision] = useState<ToolApprovalCardDecision | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const answer = async (next: ToolApprovalCardDecision) => {
    setDecision(next);
    setBusy(true);
    setError(null);
    try {
      await sendDecision(call.id, next);
    } catch (reason) {
      setDecision(null);
      setError(reason instanceof Error ? reason.message : "The answer was not saved");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap="xs">
      <ToolApprovalCard
        tool={{ name: call.tool }}
        server={{ name: call.server }}
        params={call.args}
        schema={call.inputSchema}
        decision={decision}
        disabled={busy}
        onDecline={() => answer("declined")}
        onAllowOnce={() => answer("once")}
        onAlwaysAllow={() => answer("always")}
      />
      {error && (
        <Alert color="red" variant="light">
          {error}
        </Alert>
      )}
    </Stack>
  );
}
```

`sendDecision` is the app's own call to its backend.

## Notes

- Leave `onAlwaysAllow` out when the app can't store rules; the button disappears with it.
- Shortcuts are on by default: Esc declines, Mod+Enter allows once, Shift+Mod+Enter allows always. Turn them off
  with `shortcuts={false}` when two cards can be on screen at once.
- Inside a transcript use the compact form: `approvals` on `AgentChat` (or `ToolApprovalsProvider` around a
  standalone `MessageList`) renders `ToolApprovalFooter` under the tool card, with `outcome` once settled.
- `ToolApprovalFooter` adds scopes (`approveOptions`), "Reject with feedback" (`onRejectWithFeedback`), a risk
  explanation (`onExplain`) and the rule that caused the prompt (`matchedRule`).
