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
  durationMs: 1500,
};

export function Example() {
  return <BashTool part={part} />;
}
```

### Notes

Render a `tool-Bash` part as a terminal card: a header that says `Running command: …` or `Ran command: …`, the full command after `$`, and the output. The command comes from `input.command`; the output from `output` as a string or as `{ stdout, stderr, exitCode, durationMs }`. Without options the output is plain text held at 80px (120px in Modern); a longer output scrolls inside the card (it becomes a `region` named by `labels.outputRegion`, `Command output` by default, and takes keyboard focus so arrow keys and End scroll it too; a long unbroken token is clipped at the right edge, not scrolled sideways) and fades out at the bottom until it is scrolled to the end. ANSI escape codes are removed, so colors are lost and a failed test line reads like a passing one. When the output matters, pass `formatOutput` (ANSI colors, links, pretty JSON, the last `maxOutputLines` lines and a Show all toggle) and `withOutputMeta` (exit code badge, duration, size and a copy button). `input.approval` adds the `ToolApprovalFooter` with Run and Skip; give it a `reason` so the footer says why the command waits. Inside `ToolRenderer` the card always renders the plain way; register `toolRenderers={{ "tool-Bash": … }}` to get the rich one there. In Modern the header of a finished command ends in a status mark – a check, or a warning when `output.exitCode` is not 0 – like the other tool cards; while it runs a spinner stands there; Default shows only the spinner.

### Examples

#### Terminal card

```tsx
<BashTool
  part={part}
/>
```

#### Colors, exit code and copy

```tsx
const part = {
  type: "tool-Bash",
  toolCallId: "bash-rich",
  state: "output-available",
  input: { command: "yarn test src/upload" },
  output: { stdout: testOutputWithAnsiColors, exitCode: 1, durationMs: 2410 },
};

<BashTool part={part} formatOutput withOutputMeta />
```

#### Long output that scrolls

```tsx
const longPart = {
  type: "tool-Bash",
  toolCallId: "bash-long",
  state: "output-available",
  input: { command: "git log --oneline -12" },
  output: { stdout: twelveCommitLines },
};

<BashTool part={longPart} />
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
    approval: {
      reason: "Runs the web test suite",
      labels: { approve: "Run", reject: "Skip" },
      onApprove: () => runCommand(),
      onReject: () => skipCommand(),
    },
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
- With `prefers-reduced-motion` the shimmer becomes plain muted text and the spinner stops

### Responsive behavior

- The header is one line cut with an ellipsis; the command itself breaks anywhere so long paths never push the card wider
- Plain output is held at 80px (120px in Modern) and scrolls inside the card, with a fade at the bottom until it is scrolled to the end; with `formatOutput` the output wraps and keeps the last `maxOutputLines` visible until Show all
- Modern: a 16px terminal icon before the title, a status mark and the finished time at the end of the header, and the command in an inset well
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The command is read from `part.input.command`; output from `part.output` as a string or as `{ stdout, stderr, exitCode, durationMs }` (snake_case keys work too), `outputTail` while streaming
- Plain output drops ANSI colors; pass `formatOutput` to keep them and `withOutputMeta` to show the exit code, so a failure reads at a glance
- Set `commandSummary="full"` when the program names alone (`ls, grep`) are not enough to tell calls apart
- Approval lives in `part.input.approval` with `onApprove` / `onReject` and a `reason` – it is host data, not something the model sends
- A part in `output-error` without output shows its `errorText` as the output, in both looks
- Modern prints the time a successful command took after the check: `output.durationMs`, otherwise `part.durationMs` or `startedAt`/`finishedAt`; with `withOutputMeta` the time stays in the output meta row only
