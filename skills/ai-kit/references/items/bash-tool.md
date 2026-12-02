# BashTool

BashTool renders shell commands the agent runs: live command line, streaming stdout/stderr, exit codes, and collapse/expand. Built for coding-agent-style terminals.

- Page: https://sinups.github.io/ai-kit/docs/bash-tool
- Group: Tools
- Import: `import { BashTool } from "@sinups/ai-kit";`

### When to use

- A `tool-Bash` part where people need to see the exact command and what it printed
- Long or noisy commands – `formatOutput` adds ANSI colors, links and a Show all toggle, `withOutputMeta` adds exit code, duration and copy
- Commands that need a yes or no before they run – the card renders `ToolApprovalFooter` from `input.approval`

### When not to use

- Terminal output that is not tied to a tool call – use `ShellOutput`
- A command quoted in an answer as an example – use `CodeBlock`
- A call that changes files – use `EditTool`

### Usage

```tsx
import { BashTool } from "@sinups/ai-kit";

const part = {
  type: "tool-Bash",
  toolCallId: "bash-1",
  state: "output-available",
  input: { command: "ls -la" },
  output: { stdout: "app\nlib\nREADME.md" },
};

export function Example() {
  return <BashTool part={part} />;
}
```

### Notes

Render a command tool card. Provide input.command and optional output.stdout; use input.approval for the footer.

### Examples

#### Terminal card

```tsx
<BashTool
  part={part}
/>
```

#### Running state

```tsx
const pendingPart = {
  type: "tool-Bash",
  toolCallId: "bash-2",
  state: "input-streaming",
  input: { command: "git status" },
};

<BashTool part={pendingPart} />
```

#### Approval footer

```tsx
const approvalPart = {
  type: "tool-Bash",
  toolCallId: "bash-3",
  state: "input-available",
  input: {
    command: "pnpm test --filter ./apps/web -- --runInBand",
    approval: { labels: { approve: "Run", reject: "Skip" } },
  },
};

<BashTool part={approvalPart} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| withOutputMeta | `boolean` |  | Shows exit code, duration, timeout, size and a copy button above the output, `false` by default |
| formatOutput | `boolean` |  | Renders ANSI colors, clickable links, pretty JSON and a Show all toggle in the output |
| commandSummary | `'short' \| 'full'` |  | Header text: `short` lists the programs of a pipeline (`ls, grep`), `full` shows the whole command on one line, `short` by default |
| labels | `Partial<BashToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: With `withOutputMeta` or `formatOutput`: moves to the copy button and the Show all toggle
- Enter / Space: Copies the output or expands the log

### Accessibility

- The header text carries the state – "Running command: …" while it runs and "Ran command: …" after – so the spinner is not the only signal
- The exit code is a text badge (`exit 1`), green for `0` and red otherwise, so failure reads without color
- The copy button has an `aria-label` that switches from "Copy output" to "Copied"; the Show all toggle has `aria-expanded`

### Motion

- While the command runs the header shimmers and a small spinner turns at the end of it
- With `prefers-reduced-motion` the shimmer becomes plain muted text; the spinner is an inline animation and keeps turning

### Responsive behavior

- The header is one line cut with an ellipsis; the command itself breaks anywhere so long paths never push the card wider
- Plain output is clipped at 80px; rich output wraps and keeps the last `maxOutputLines` visible until expanded
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The command is read from `part.input.command`; output from `part.output` as a string or as `{ stdout, stderr, exitCode, durationMs }` (snake_case keys work too), `outputTail` while streaming
- Set `commandSummary="full"` when the program names alone (`ls, grep`) are not enough to tell calls apart
- Approval lives in `part.input.approval` with `onApprove` / `onReject` – it is host data, not something the model sends
