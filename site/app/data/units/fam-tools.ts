import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: 'ToolGroup',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content:
          'import { ToolGroup } from "@sinups/ai-kit";\n\n' +
          'const part = {\n' +
          '  type: "tool-Task",\n' +
          '  toolCallId: "task-1",\n' +
          '  state: "output-available",\n' +
          '  input: { description: "Collect previews", subagent_type: "explore" },\n' +
          '  output: { totalDurationMs: 6200 },\n' +
          '};\n\n' +
          'const nestedTools = [\n' +
          '  { type: "tool-Bash", state: "output-available", input: { command: "pnpm lint" } },\n' +
          '  {\n' +
          '    type: "tool-Grep",\n' +
          '    state: "output-available",\n' +
          '    input: { pattern: "InputBar" },\n' +
          '    output: { numFiles: 2, filenames: ["src/input/InputBar.tsx", "src/chat/AgentChat.tsx"] },\n' +
          '  },\n' +
          '  { type: "tool-Read", state: "output-available", input: { file_path: "/package/src/input/InputBar.tsx" } },\n' +
          '];\n\n' +
          'export function Example() {\n' +
          '  return (\n' +
          '    <ToolGroup\n' +
          '      part={part}\n' +
          '      nestedTools={nestedTools}\n' +
          '      completeLabel="Task completed"\n' +
          '      shimmerLabel="Running task"\n' +
          '      interruptedLabel="Task interrupted"\n' +
          '    />\n' +
          '  );\n' +
          '}',
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Summarize a task or sub-agent run as one row: the label, a count of what ran (`1 file, 1 search, and 1 command`; MCP and custom calls add `2 other tools`, or `2 tools` when they are the only kind) and the elapsed time. The row opens into the nested calls. While the group runs it opens by itself after 60ms (unless `defaultOpen={false}` or the person toggled it), reveals one nested row every 450ms, counts files, searches, commands and other calls as they appear, and past four rows holds the list at `maxVisibleTools` rows with a fade at the top; when the run ends it closes. A nested call without a registry entry (an MCP tool, your own tool) is listed by its readable name (`List Issues`, `Deploy`) with a generic tool icon instead of being dropped. In Modern every nested call is its own card – 44px, 16px icon as in `ToolCallCard`, hairline shadow, 8px apart – the same stack as `ToolCallGroup`; in Default they are plain rows.',
      },
      {
        type: 'example',
        title: 'Completed with tools',
        previewId: 'ToolGroup/completed',
        code: `<ToolGroup
  part={taskCompletedPart}
  nestedTools={nestedToolGroupTools}
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
/>`,
      },
      {
        type: 'example',
        title: 'Streaming demo',
        previewId: 'ToolGroup/streaming',
        code: `<ToolGroup
  part={taskPendingPart}
  nestedTools={nestedToolGroupTools}
  chatStatus="streaming"
  completeLabel="Explored"
  shimmerLabel="Exploring"
  interruptedLabel="Exploration interrupted"
/>`,
      },
      {
        type: 'example',
        title: 'Interrupted',
        previewId: 'ToolGroup/interrupted',
        code: `<ToolGroup
  part={taskInterruptedPart}
  chatStatus="ready"
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
/>`,
      },
      {
        type: 'example',
        title: 'Opened',
        previewId: 'ToolGroup/open',
        code: `<ToolGroup
  part={taskCompletedPart}
  nestedTools={nestedToolGroupTools}
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
  defaultOpen
/>`,
      },
      {
        type: 'example',
        title: 'MCP, custom and failed calls',
        previewId: 'ToolGroup/mixed',
        code: `<ToolGroup
  part={taskCompletedPart}
  nestedTools={[
    { type: "tool-Read", state: "output-available", input: { file_path: "/package/src/tools/ToolGroup.tsx" } },
    { type: "tool-mcp__github__list_issues", state: "output-available", input: { repo: "acme/web" } },
    { type: "tool-Deploy", state: "output-available", input: { target: "staging" } },
    { type: "tool-Bash", state: "output-error", input: { command: "pnpm test" }, errorText: "2 tests failed" },
  ]}
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
  defaultOpen
/>`,
      },
    ],
  },
  {
    name: 'SubagentTool',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content:
          'import { SubagentTool } from "@sinups/ai-kit";\n\n' +
          'const part = {\n' +
          '  type: "tool-Task",\n' +
          '  toolCallId: "task-1",\n' +
          '  state: "output-available",\n' +
          '  input: { description: "Collect previews", subagent_type: "explore" },\n' +
          '  output: { totalDurationMs: 6200 },\n' +
          '};\n\n' +
          'const nestedTools = [\n' +
          '  { type: "tool-Bash", state: "output-available", input: { command: "pnpm lint" } },\n' +
          '  {\n' +
          '    type: "tool-Grep",\n' +
          '    state: "output-available",\n' +
          '    input: { pattern: "InputBar" },\n' +
          '    output: { numFiles: 2, filenames: ["src/input/InputBar.tsx", "src/chat/AgentChat.tsx"] },\n' +
          '  },\n' +
          '  { type: "tool-Read", state: "output-available", input: { file_path: "/package/src/input/InputBar.tsx" } },\n' +
          '];\n\n' +
          'export function Example() {\n' +
          '  return <SubagentTool part={part} nestedTools={nestedTools} />;\n' +
          '}',
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Render one sub-agent call with the tools it ran. While it runs the row reads `Running Subagent` with a shimmer, names its newest nested tool and counts the elapsed time; past five nested tools the open list is held at a fixed height and follows the newest call until the person scrolls it up, with a fade at the top. Finished, it reads `Completed Subagent` and the description from `part.input.description`; stopped before a result, `Subagent interrupted`. `labels` translates the three row labels, `defaultOpen` opens the list on first render. In Modern each nested call is a 44px card in the same stack as `ToolGroup`; in Default they are plain rows.',
      },
      {
        type: 'example',
        title: 'Completed',
        previewId: 'SubagentTool/completed',
        code: `<SubagentTool
  part={taskCompletedPart}
  nestedTools={nestedToolGroupTools}
/>`,
      },
      {
        type: 'example',
        title: 'Pending',
        previewId: 'SubagentTool/pending',
        code: `<SubagentTool
  part={taskPendingPart}
  nestedTools={nestedToolGroupTools}
  chatStatus="streaming"
/>`,
      },
      {
        type: 'example',
        title: 'Interrupted',
        previewId: 'SubagentTool/interrupted',
        code: `<SubagentTool
  part={taskInterruptedPart}
  chatStatus="ready"
/>`,
      },
      {
        type: 'example',
        title: 'Opened',
        previewId: 'SubagentTool/open',
        code: `<SubagentTool
  part={agentCompletedPart}
  nestedTools={nestedTools}
  defaultOpen
/>`,
      },
      {
        type: 'example',
        title: 'Labels',
        previewId: 'SubagentTool/labels',
        code: `<SubagentTool
  part={agentInterruptedPart}
  chatStatus="ready"
  labels={{
    running: "Субагент работает",
    completed: "Субагент закончил",
    interrupted: "Субагент остановлен",
  }}
/>`,
      },
    ],
  },
  {
    name: 'ElicitationForm',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { ElicitationForm } from "@sinups/ai-kit";

export function Example() {
  return (
    <ElicitationForm
      serverName="deploy-server"
      message="Choose where to deploy the new build."
      requestedSchema={{
        type: "object",
        properties: {
          environment: {
            type: "string",
            title: "Environment",
            oneOf: [
              { const: "staging", title: "Staging" },
              { const: "production", title: "Production" },
            ],
          },
          replicas: { type: "integer", title: "Replicas", minimum: 1, maximum: 10, default: 2 },
          notify: { type: "string", title: "Notify email", format: "email" },
          dryRun: { type: "boolean", title: "Dry run", default: true },
        },
        required: ["environment"],
      }}
      onAccept={(content) => respond({ action: "accept", content })}
      onDecline={() => respond({ action: "decline" })}
      onCancel={() => respond({ action: "cancel" })}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Answer MCP elicitation requests. Pass the server\'s requestedSchema and the form builds Mantine fields for strings (email, uri, date, date-time), numbers, booleans, single and multi-select enums, validates required fields and bounds, and calls onAccept with only the filled values. A string that expects more than a line takes `multiline: true`, and then the field is a text area that grows from three lines to eight (`rows` sets where it starts); it never shares a row with another field, and its label, limit and required mark work as they do on a one-line field. Use mode="url" when the server asks the user to open a link. Short fields go into two columns once the form itself is wider than 520px, so the same component fits a narrow widget and a full-page chat.',
      },
      {
        type: 'example',
        title: 'Form request',
        previewId: 'ElicitationForm/form',
        code: `<ElicitationForm
  serverName="deploy-server"
  message="Choose where to deploy the new build."
  requestedSchema={deploySchema}
  onAccept={(content) => respond({ action: "accept", content })}
  onDecline={() => respond({ action: "decline" })}
  onCancel={() => respond({ action: "cancel" })}
/>`,
      },
      {
        type: 'example',
        title: 'URL request',
        previewId: 'ElicitationForm/url',
        code: `<ElicitationForm
  mode="url"
  serverName="git"
  message="Authorize access to your repositories to continue."
  url="https://git.example.com/login/oauth/authorize"
  onAccept={() => respond({ action: "accept" })}
  onDecline={() => respond({ action: "decline" })}
/>`,
      },
      {
        type: 'example',
        title: 'Disabled',
        previewId: 'ElicitationForm/disabled',
        code: `<ElicitationForm
  disabled
  message="Waiting for the previous request."
  requestedSchema={deploySchema}
/>`,
      },
      {
        type: 'example',
        title: 'Answer, then a new request',
        previewId: 'ElicitationForm/answer',
        code: `const [round, setRound] = useState(0);

<Button onClick={() => setRound((value) => value + 1)}>New request</Button>
<ElicitationForm
  key={round}
  serverName="deploy-server"
  message="Choose where to deploy the new build."
  requestedSchema={deploySchema}
  onAccept={(content) => respond({ action: "accept", content })}
  onDecline={() => respond({ action: "decline" })}
  onCancel={() => respond({ action: "cancel" })}
/>`,
      },
    ],
  },
  {
    name: 'BashTool',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content:
          'import { BashTool } from "@sinups/ai-kit";\n\n' +
          'const part = {\n' +
          '  type: "tool-Bash",\n' +
          '  toolCallId: "bash-1",\n' +
          '  state: "output-available",\n' +
          '  input: { command: "ls -la" },\n' +
          '  output: { stdout: "app\\nlib\\nREADME.md" },\n' +
          '  durationMs: 1500,\n' +
          '};\n\n' +
          'export function Example() {\n' +
          '  return <BashTool part={part} />;\n' +
          '}',
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Render a `tool-Bash` part as a terminal card: a header that says `Running command: …` or `Ran command: …`, the full command after `$`, and the output. The command comes from `input.command`; the output from `output` as a string or as `{ stdout, stderr, exitCode, durationMs }`. Without options the output is plain text held at 80px (120px in Modern); a longer output scrolls inside the card (it becomes a `region` named by `labels.outputRegion`, `Command output` by default, and takes keyboard focus so arrow keys and End scroll it too; a long unbroken token is clipped at the right edge, not scrolled sideways) and fades out at the bottom until it is scrolled to the end. ANSI escape codes are removed, so colors are lost and a failed test line reads like a passing one. When the output matters, pass `formatOutput` (ANSI colors, links, pretty JSON, the last `maxOutputLines` lines and a Show all toggle) and `withOutputMeta` (exit code badge, duration, size and a copy button). `input.approval` adds the `ToolApprovalFooter` with Run and Skip; give it a `reason` so the footer says why the command waits. Inside `ToolRenderer` the card always renders the plain way; register `toolRenderers={{ "tool-Bash": … }}` to get the rich one there. In Modern the header of a finished command ends in a status mark – a check, or a warning when `output.exitCode` is not 0 – like the other tool cards; while it runs a spinner stands there; Default shows only the spinner.',
      },
      {
        type: 'example',
        title: 'Terminal card',
        previewId: 'BashTool/terminal',
        code: `<BashTool
  part={part}
/>`,
      },
      {
        type: 'example',
        title: 'Colors, exit code and copy',
        previewId: 'BashTool/rich',
        code:
          'const part = {\n' +
          '  type: "tool-Bash",\n' +
          '  toolCallId: "bash-rich",\n' +
          '  state: "output-available",\n' +
          '  input: { command: "yarn test src/upload" },\n' +
          '  output: { stdout: testOutputWithAnsiColors, exitCode: 1, durationMs: 2410 },\n' +
          '};\n\n' +
          '<BashTool part={part} formatOutput withOutputMeta />',
      },
      {
        type: 'example',
        title: 'Long output that scrolls',
        previewId: 'BashTool/long',
        code:
          'const longPart = {\n' +
          '  type: "tool-Bash",\n' +
          '  toolCallId: "bash-long",\n' +
          '  state: "output-available",\n' +
          '  input: { command: "git log --oneline -12" },\n' +
          '  output: { stdout: twelveCommitLines },\n' +
          '};\n\n' +
          '<BashTool part={longPart} />',
      },
      {
        type: 'example',
        title: 'Running state',
        previewId: 'BashTool/pending',
        code:
          'const pendingPart = {\n' +
          '  type: "tool-Bash",\n' +
          '  toolCallId: "bash-2",\n' +
          '  state: "input-streaming",\n' +
          '  input: { command: "git status" },\n' +
          '};\n\n' +
          '<BashTool part={pendingPart} />',
      },
      {
        type: 'example',
        title: 'Approval footer',
        previewId: 'BashTool/approval',
        code:
          'const approvalPart = {\n' +
          '  type: "tool-Bash",\n' +
          '  toolCallId: "bash-3",\n' +
          '  state: "input-available",\n' +
          '  input: {\n' +
          '    command: "pnpm test --filter ./apps/web -- --runInBand",\n' +
          '    approval: {\n' +
          '      reason: "Runs the web test suite",\n' +
          '      labels: { approve: "Run", reject: "Skip" },\n' +
          '      onApprove: () => runCommand(),\n' +
          '      onReject: () => skipCommand(),\n' +
          '    },\n' +
          '  },\n' +
          '};\n\n' +
          '<BashTool part={approvalPart} />',
      },
    ],
  },
  {
    name: 'SearchTool',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content:
          'import { SearchTool } from "@sinups/ai-kit";\n\n' +
          'const mockResults = {\n' +
          '  results: [\n' +
          '    { source: "google", title: "United UA837 SFO→NRT · $1,105 economy", date: "google.com/flights" },\n' +
          '    { source: "expedia", title: "SFO–Tokyo · 14 results from $1,089", date: "expedia.com" },\n' +
          '  ],\n' +
          '};\n\n' +
          'const part = {\n' +
          '  type: "tool-WebSearch",\n' +
          '  toolCallId: "search-1",\n' +
          '  state: "output-available",\n' +
          '  input: { query: "best flights to Tokyo" },\n' +
          '  output: mockResults,\n' +
          '  durationMs: 1500,\n' +
          '};\n\n' +
          'export function Example() {\n' +
          '  return <SearchTool part={part} />;\n' +
          '}',
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Render a `tool-WebSearch`, `tool-Grep` or `tool-Glob` part as one row that opens into the query and what came back. The query comes from `input.query` or `input.pattern`. Web results come from `output.results` as `{ source, title, date? }` (or the `results` prop); for `tool-Grep` and `tool-Glob` the row carries the tool icon, the registry title (`Grepped 2 files`, `Found 3 files`) and the pattern after it, and opens into the paths of `output.filenames` (or the `files` prop). The open panel always starts with `Searched for "…"` and the full query, because the pattern on the row is cut at 40 characters. A row with nothing to list does not open. `defaultOpen` starts it open. In Modern the whole 44px card is the button: a 16px icon (a search icon when none is passed), the title, and at the right edge a status mark (spinner, check, or warning for a failed call) and a down chevron; the open card shows a hairline and the results inside the same card.',
      },
      {
        type: 'example',
        title: 'Rich results',
        previewId: 'SearchTool/rich',
        code: `<SearchTool
  part={part}
/>`,
      },
      {
        type: 'example',
        title: 'Grep with matched files',
        previewId: 'SearchTool/grep',
        code:
          'const grepPart = {\n' +
          '  type: "tool-Grep",\n' +
          '  toolCallId: "grep-1",\n' +
          '  state: "output-available",\n' +
          '  input: { pattern: "refreshToken", path: "src" },\n' +
          '  output: { numFiles: 2, filenames: ["src/upload/client.ts", "src/auth/session.ts"] },\n' +
          '};\n\n' +
          '<SearchTool part={grepPart} defaultOpen />',
      },
      {
        type: 'example',
        title: 'Pending search',
        previewId: 'SearchTool/pending',
        code:
          'const pendingPart = {\n' +
          '  type: "tool-WebSearch",\n' +
          '  toolCallId: "search-2",\n' +
          '  state: "input-streaming",\n' +
          '  input: { query: "redis sliding window rate limiting" },\n' +
          '};\n\n' +
          '<SearchTool part={pendingPart} />',
      },
      {
        type: 'example',
        title: 'Alt source set',
        previewId: 'SearchTool/alt',
        code:
          'const altResults = {\n' +
          '  results: [\n' +
          '    { source: "arxiv", title: "Quantum error correction below threshold · Acharya 2024", date: "arxiv.org" },\n' +
          '    { source: "scholar", title: "Utility of quantum computing · Kim et al · 567 cites", date: "scholar.google.com" },\n' +
          '  ],\n' +
          '};\n\n' +
          'const altPart = {\n' +
          '  type: "tool-WebSearch",\n' +
          '  toolCallId: "search-3",\n' +
          '  state: "output-available",\n' +
          '  input: { query: "quantum error correction" },\n' +
          '  output: altResults,\n' +
          '};\n\n' +
          '<SearchTool part={altPart} />',
      },
    ],
  },
  {
    name: 'GenericTool',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content:
          'import { GenericTool } from "@sinups/ai-kit";\n' +
          'import { IconDatabase } from "@tabler/icons-react";\n\n' +
          'export function Example({ running, failed }: { running: boolean; failed: boolean }) {\n' +
          '  return (\n' +
          '    <GenericTool\n' +
          '      icon={IconDatabase}\n' +
          '      title={running ? "Fetching records" : "Fetched records"}\n' +
          '      subtitle="db.orders"\n' +
          '      isPending={running}\n' +
          '      isError={failed}\n' +
          '      lookStatusMark\n' +
          '    />\n' +
          '  );\n' +
          '}',
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'One line for a tool call that has no card of its own: an optional `icon` component, a `title` that shimmers while `isPending`, a muted `subtitle` cut with an ellipsis, and `trailingContent` (for example `ToolActivity` with elapsed time) at the end. `duration` is the time a finished call took in ms; Modern shows it after the check, Default does not. Write `title` for the current state yourself. `isError` turns the title red and heavier and sets `data-error`. `tone="quiet"` dims a row for a call that has not started. `lookIcon` and `lookStatusMark` are drawn only by a look with a leading icon column and status marks (Modern): there the row is a 44px card whose icon, title and right-edge status mark line up with the other tool cards; Default stays a plain line. The row is not interactive; for a row that opens use `ToolRowBase` with `expandable`.',
      },
      {
        type: 'example',
        title: 'Completed',
        previewId: 'GenericTool/completed',
        code: `<GenericTool
  title="Custom tool"
  subtitle="Preview"
  isPending={false}
  lookStatusMark
/>`,
      },
      {
        type: 'example',
        title: 'Pending',
        previewId: 'GenericTool/pending',
        code: `<GenericTool
  title="Fetching records"
  subtitle="db.orders"
  isPending
  lookStatusMark
/>`,
      },
      {
        type: 'example',
        title: 'Failed',
        previewId: 'GenericTool/error',
        code: `<GenericTool
  title="Write failed"
  subtitle="permissions"
  isPending={false}
  isError
  lookStatusMark
/>`,
      },
      {
        type: 'example',
        title: 'Quiet, not started yet',
        previewId: 'GenericTool/quiet',
        code: `<GenericTool
  title="Waiting for approval"
  subtitle="Deploy"
  isPending={false}
  tone="quiet"
  lookStatusMark
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  SearchTool: {
    notesForAi: [
      "The query is read from `part.input.query` or `part.input.pattern`",
      "Results come from `part.output.results` as `{ source, title, date? }[]`; entries without a string `source` and `title` are dropped – pass `results` to map your own shape",
      "For `tool-Grep` and `tool-Glob` the finished label and the pattern after it come from the tool registry; the label counts `output.numFiles`, or the length of `output.filenames` when it is missing, and the row opens into the paths of `output.filenames` – pass `files` to list your own",
      "A repeated path in `files` or `output.filenames` is listed once",
      "The row `detail` of Grep and Glob is the pattern cut at 40 characters; the full pattern stays in the panel header, so do not rely on the row to show it",
      "Pass `isError` to `SearchGroupRich` for a failed search; `SearchTool` reads it from `part.state === 'output-error'`. Only a look with the status mark on (Modern) shows it",
      "Modern prints the time a finished search took after the check, read from `part.durationMs` or `part.startedAt` / `part.finishedAt` (`1.5s`, `800ms`); pass `duration` in ms to `SearchGroupRich` yourself. Default shows no time",
    ],
  },
  BashTool: {
    motion: [
      "While the command runs the header shimmers and a small spinner turns at the end of it",
      "With `prefers-reduced-motion` the shimmer becomes plain muted text and the spinner stops",
    ],
    responsive: [
      "The header is one line cut with an ellipsis; the command itself breaks anywhere so long paths never push the card wider",
      "Plain output is held at 80px (120px in Modern) and scrolls inside the card, with a fade at the bottom until it is scrolled to the end; with `formatOutput` the output wraps and keeps the last `maxOutputLines` visible until Show all",
      "Modern: a 16px terminal icon before the title, a status mark and the finished time at the end of the header, and the command in an inset well",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The command is read from `part.input.command`; output from `part.output` as a string or as `{ stdout, stderr, exitCode, durationMs }` (snake_case keys work too), `outputTail` while streaming",
      "Plain output drops ANSI colors; pass `formatOutput` to keep them and `withOutputMeta` to show the exit code, so a failure reads at a glance",
      "Set `commandSummary=\"full\"` when the program names alone (`ls, grep`) are not enough to tell calls apart",
      "Approval lives in `part.input.approval` with `onApprove` / `onReject` and a `reason` – it is host data, not something the model sends",
      "A part in `output-error` without output shows its `errorText` as the output, in both looks",
      "Modern prints the time a successful command took after the check: `output.durationMs`, otherwise `part.durationMs` or `startedAt`/`finishedAt`; with `withOutputMeta` the time stays in the output meta row only",
    ],
  },
  ToolRenderer: {
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Moves through the controls of the card it picked – the row toggle, Show all, copy and the approval buttons; a plain one-line row takes no focus',
      },
      {
        keys: ['Enter', 'Space'],
        action: 'Opens or closes an expandable row and presses the focused button',
      },
    ],
    notesForAi: [
      "Pass each tool part from `message.parts` as `part` in AI SDK v5 shape; `dynamic-tool` parts are routed as `tool-${toolName}` and string input is parsed as partial JSON",
      "Pass `chatStatus` from `useChat()` and `lookups` from `createToolCallLookups(messages)` so stopped, queued and settled-elsewhere calls show the right state",
      "Keys of `toolRenderers` are part types (`tool-Deploy`) or, for `mcp__user-tools__<name>`, the bare `<name>`; a custom renderer gets `input`, `output`, `result` (MCP `CallToolResult`), `status` and `onAction`, which reaches `onToolAction(toolCallId, action, payload)`",
      "`tool-Task` and `tool-Agent` become a `ToolGroup` – pass their children as `nestedTools`, not as separate parts",
      "The built-in `tool-Bash` card shows plain output without ANSI colors; for colors and the exit code register `\"tool-Bash\": ({ part }) => <BashTool part={part} formatOutput withOutputMeta />` in `toolRenderers`",
      "The `tool-Grep` and `tool-Glob` rows count `output.numFiles`, or the length of `output.filenames` when `numFiles` is missing; with neither they read `No matches` / `No files found`. One file reads `Grepped 1 file` / `Found 1 file` (`labels.toolTitles.greppedOne`, `foundOneFile`); a host that overrides only the plural gets its plural for one file too. The row shows the pattern after the label and opens into the list of `output.filenames`",
      "Modern turns every one-line call (registry tools, MCP tools, unknown tools) into a 44px card with a 16px icon, 14px inline padding and a status mark at the end of the row, so it lines up with the Bash and Edit cards. Default keeps plain rows. Pass `showActivity` to show the running time",
      "Put the timing of each call on the part: `startedAt` when the call starts and `finishedAt` when it ends (ms since epoch or a `Date`), or `durationMs` once it is known. Modern shows the time of a finished generic or MCP call after the check (`1.5s`, `700ms`, formatted by `formatToolDuration`: tenths under 10s, `formatDuration` otherwise); Default does not show it. `durationMs` wins over `finishedAt - startedAt`; without either the row falls back to `output.totalDurationMs`, `output.duration`, `output.duration_ms` and `callProviderMetadata.custom`, and `getToolPartDuration(part)` returns the same number for your own layout",
      "The gap between calls belongs to the list that renders them: `MessageList` sets it in a transcript; in your own list use 8px in Modern to match the tool-call stack",
    ],
  },
  ToolGroup: {
    motion: [
      "While the group runs, nested tools appear one at a time, 450 ms apart, and the list keeps the newest row in view",
      "Past four rows the streaming list is held at `maxVisibleTools` rows high with a fade at the top, so the transcript below doesn't move",
      "The group opens on its own when it starts running, unless `defaultOpen` is `false` or someone toggled it, and folds back to one line when it finishes",
      "The list unfolds in 380 ms and the chevron turns in 360 ms on the kit easing – in Default from right to down, in Modern from down to up, like `SearchTool`, `McpTool` and `ToolCallCard`; with `prefers-reduced-motion` both switch instantly and the label shimmer becomes plain text",
    ],
    responsive: [
      "Fills the chat column; the summary after the label is cut to 60 characters",
      "The elapsed time stays at the end of the row and can be hidden with `showElapsed={false}` in narrow layouts",
      "Modern: each nested call is a 44px card with a 16px icon, 8px apart, and the streaming list counts 44px per row; Default keeps plain 28px rows",
      "On touch screens the header grows to a 40px target",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the group's own tool part as `part` and the tools it ran as `nestedTools`, both in AI SDK v5 tool-part shape, each with its own `toolCallId`",
      "Pass `chatStatus` from `useChat()` so a stopped chat shows `interruptedLabel` instead of a group that runs forever",
      "Write `completeLabel` in past tense (\"Task completed\") and `shimmerLabel` in present progressive (\"Running task\")",
      "Nested parts without a registry entry (`tool-mcp__server__tool`, your own `tool-Deploy`) are listed by their readable name with a generic tool icon and counted in the summary as other tools",
      "Translate the counts with `labels.files`, `labels.searches`, `labels.commands`, `labels.others(count, alone)`, `labels.summary` and `labels.streamSummary`",
    ],
  },
  SubagentTool: {
    accessibility: [
      "The row is a real button with `aria-expanded` and `aria-controls` when there are nested tools",
      "A closed list is `inert` and `aria-hidden`",
      "State is carried by the label text (`labels.running`, `labels.completed`, `labels.interrupted`); failed nested rows also get a heavier label, not only red",
    ],
    motion: [
      "The label shimmers while the sub-agent runs; past five nested tools the open list is held at a fixed height and follows the newest call until the person scrolls it up, with a fade at the top",
      "The list unfolds in 380 ms and the chevron turns in 360 ms on the kit easing – in Default from right to down, in Modern from down to up, like `SearchTool`, `McpTool` and `ToolCallCard`; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text",
    ],
    responsive: [
      "The description after the label is cut to 60 characters; the elapsed time stays at the end of the row",
      "Modern: each nested call is a 44px card with a 16px icon, 8px apart, like `ToolGroup`; the streaming list shows three cards; Default keeps plain rows 8px apart and 120px of streaming list",
      "On touch screens the row grows to a 40px target",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the sub-agent's tool part as `part` and its calls as `nestedTools`, both in AI SDK v5 tool-part shape",
      "The subtitle is `part.input.description`; pass `chatStatus` so a stopped chat shows the interrupted row",
      "Translate the row with `labels={{ running, completed, interrupted }}`; nested tool titles follow `AgentChat` `labels.toolTitles`",
      "`defaultOpen` opens the nested list on first render; the person can still close it",
    ],
  },
  ElicitationForm: {
    keyboard: [
      { keys: ["Tab"], action: "Moves through the fields and the Cancel, Decline and Submit buttons" },
      { keys: ["Enter"], action: "In a single-line field: submits the form" },
      { keys: ["Arrow keys"], action: "In a select or radio group: moves between options" },
      { keys: ["Space"], action: "On a switch or checkbox: toggles it" },
    ],
    accessibility: [
      "Renders a real `<form>` with Mantine inputs, so every field has a label, description and error tied to it",
      "Required fields carry an asterisk and are validated on blur and on submit, with the message shown under the field; a failed submit moves focus to the first invalid field",
      "After an answer the footer states it in a `role=\"status\"` line (`labels.accepted`, `labels.declined`, `labels.canceled`), every control is disabled and focus moves to that line instead of falling to the page",
      "The form and link icons are hidden from screen readers; the server name is the header text",
    ],
    motion: [
      "No motion of its own; fields, buttons and the switch move as the kit theme defines",
    ],
    responsive: [
      "Fields sit in a container-query `Grid`: short fields (numbers, emails, dates, selects with many options) pair up from 520px of card width and stack below it",
      "Modern: one card without a border on the card shadow, a 56px header with the icon on a 32px tile and a 15px server name that share the 14px left edge with the body, 13px option labels, 14px padding around the fields, a 44px footer (52px on touch screens) with 28px buttons: Cancel and Decline quiet and Submit filled",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the request's `message` and `requestedSchema` as they arrive – a flat object schema of string, number, integer, boolean, enum and enum-array properties, as the MCP spec allows",
      "Answer the server with `{ action: 'accept', content }` from `onAccept`, `{ action: 'decline' }` from `onDecline`, `{ action: 'cancel' }` from `onCancel`",
      "In `url` mode only `http` and `https` links are shown, and `onAccept` gets `{}` after the link opens",
      "The form answers once: render a new request with a new `key` instead of reusing the answered form",
    ],
  },
  ActionRow: {
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Skips the row: it is a status line without controls',
      },
    ],
    responsive: [
      "One line; the label never wraps",
      "Modern: a 44px card (14px inline padding, a 16px tool icon, tool surface and card shadow) with the status mark at the right edge, so a timeline of action rows lines up with `GenericTool` and `ToolRenderer` cards; Default keeps a plain line without icon or mark",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`state=\"animating\"` shows the shimmer label picked by `index` (Modern adds a spinner at the right edge); `state=\"complete\"` shows `step.toolName` (Modern shows a check). `step.toolDetail` is not shown",
      "`onComplete` fires once after `step.duration` ms while `state` is `animating` – move `state` to `complete` there",
      "`index` picks the shimmer label in turn from `shimmerLabels`, the English `Brewing…`, `Crafting…`, `Processing…`, `Preparing…` by default; a negative or fractional `index` still picks a label",
    ],
  },
  FileExtIcon: {
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Skips the icon: it is `aria-hidden` and takes no focus; the file name next to it carries the meaning',
      },
    ],
  },
  GenericTool: {
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Skips the row: it is a status line without controls; controls passed in `trailingContent` keep their own focus',
      },
    ],
    notesForAi: [
      "`icon` shows in every look; `lookIcon` is drawn only when `icon` is missing and only by a look that turns the icon column on (Modern). Do pass `icon` when the icon carries meaning; do not pass `lookIcon` expecting it in Default",
      "`lookStatusMark` adds a spinner, check or warning at the right edge of the row from `isPending` / `isError`, shown only by Modern; quiet rows (`tone=\"quiet\"`) never get one. `ToolRenderer` and `SubagentTool` turn it on; `ToolGroup` turns it on once the group has finished",
      "Write `title` in past tense for a finished call and present progressive while `isPending`; `subtitle` is cut with an ellipsis",
      "Pass `duration` in ms for a finished call, from `getToolPartDuration(part)` when you have the tool part. With `lookStatusMark` Modern shows it after the check and hides `trailingContent` of that finished row so the time is not repeated; Default shows nothing for it",
    ],
    responsive: [
      "The title never wraps; the subtitle fills the rest of the line and is cut with an ellipsis",
      "Modern: the icon takes the idle icon color (`--ae-icon-idle`), 45% ink; inside `ToolGroup` and `SubagentTool` it grows to 16px on a 44px card",
      "Modern: the row is a 44px card (14px inline padding, 16px icon, tool surface and card shadow) with `trailingContent` and the status mark at its right edge, and the `duration` of a finished call 6px after the mark in 12px muted tabular figures; Default keeps a plain line",
      "Modern: a row without `icon` still shows a leading icon (`lookIcon`, `IconTool` by default) so a list of rows keeps one left edge; Default hides that column (`--ae-generic-tool-look-icon-display`)",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ToolCallCard",
      description:
        "Default change: a finished call and a finished ToolCallGroup write their time with `formatToolDuration`, like the tool rows – `1.5s` instead of `1s` under ten seconds, `400ms` and `12s` as before; the running timer still counts whole seconds",
    },
    {
      name: "SearchTool",
      description: "Modern look: the finished time sits after the check (`1.5s`), like GenericTool and McpTool; new optional `duration` prop on `SearchGroupRich`. Default unchanged",
    },
    {
      name: "BashTool",
      description: "Fix, both looks: a part in `output-error` without output shows its `errorText` instead of an empty card. Modern look: the finished time sits after the check; new optional `duration` prop on `BashToolTerminalCard`",
    },
    {
      name: "ToolCallCard",
      description:
        "Docs: the turn preview is 560px tall in Default and 600px in Modern instead of 680px, without an empty band",
    },
    {
      name: "ElicitationForm",
      description:
        "Modern look rebuilt on the affectUI approval card: one card on the card shadow without a border, no grey bars, a 56px header with the icon on a 32px tile and a 15px server name aligned with the body, 13px option labels, 14px padding around the fields and a 44px footer (52px on touch screens) with 28px buttons. In both looks a failed submit moves focus to the first invalid field instead of leaving it on Submit. In both looks the decision line is a `role=\"status\"` region and takes focus after Submit, Decline, Cancel or Open link, so focus no longer drops to the page; a field no longer validates again on the blur that the answer causes; the header icons are hidden from screen readers",
    },
    {
      name: "ToolGroup",
      description:
        "Fix: nested calls without a registry entry (MCP tools, your own tools) are listed by their readable name with a generic tool icon instead of disappearing, and commands are counted while the group streams as they are in the finished summary. MCP and custom calls are counted too (`labels.others`), so the summary agrees with the listed rows. In both looks the elapsed time takes the muted text color (`--ae-fg-muted`) instead of 60% of it, so it reads at 4.5:1 in Default too. Modern: nested cards carry a 16px icon with 10px to the title and, once the group has finished, a status mark (check or warning) at the end of each row. Modern: the header chevron points down while the group is closed and up while it is open, like `SearchTool`, `McpTool` and `ToolCallCard` (tokens `--ae-tool-group-chevron-rotate` and `--ae-tool-group-chevron-open-rotate`); Default keeps right and down",
    },
    {
      name: "SubagentTool",
      description:
        "New `labels` (`running`, `completed`, `interrupted`) and `defaultOpen` props. A long streaming list keeps the newest nested call in view until the person scrolls it up, and follows again once they scroll back to the bottom. While the run streams, a custom newest call names the row instead of the description. A nested call without a registry entry reads as its tool name (`List Issues` instead of `mcp__github__list_issues`) with a generic tool icon and shows its running and failed states like the other rows. In both looks the elapsed time takes the muted text color (`--ae-fg-muted`) instead of 60% of it, so it reads at 4.5:1 in Default too. Modern: nested calls are 44px cards 8px apart like `ToolGroup`, each with a status mark (spinner, check or warning) at the end of the row. Modern: the header chevron points down while closed and up while open, like the other tool cards (tokens `--ae-subagent-tool-chevron-rotate` and `--ae-subagent-tool-chevron-open-rotate`); Default keeps right and down",
    },
    {
      name: "SearchTool",
      description: "Fix: the finished label counts one result in the singular (`Found 1 result`); the result icons are hidden from screen readers. In both looks a `tool-Grep` or `tool-Glob` row carries the tool icon and the searched pattern after the label and opens into the matched paths from `output.filenames`, which used to be dropped; that panel lists each path once and keeps its `Searched for` header with the full pattern (hover shows it whole when it is cut). Modern: the whole 44px card is the button (the trigger fills the card, so the focus ring and the click area are the card), the status mark and a down chevron sit at the right edge, a row without `icon` shows a search icon so its title lines up with the other cards, and the open card shows a hairline and the results inside the same card instead of a second card. New optional props: `files` on `SearchTool` and `SearchGroupRich`, `icon`, `detail` and `isError` on `SearchGroupRich`",
    },
    {
      name: "ActionRow",
      description:
        "New `shimmerLabels` prop; a negative or fractional `index` no longer leaves the row without a label. Modern: the row is a 44px card like `GenericTool`, with a tool icon and a spinner that turns into a check at the right edge; Default does not show the icon or the mark. The docs example no longer stretches the Replay button across the preview in either look",
    },
    {
      name: "GenericTool",
      description: "Modern: the icon takes the idle icon color, 45% ink, and the row is a 44px card with a 16px icon; the trailing content and the status mark sit at the right edge of the card. New optional props `lookIcon` (a row without `icon` shows it, or `IconTool`, in Modern so every row in a list starts at the same x; Default does not show it) and `lookStatusMark` (spinner, check or warning at the end of the row in Modern). `ToolRenderer` passes the registry icon as `lookIcon` and turns `lookStatusMark` on",
    },
    {
      name: "BashTool",
      description:
        "Fix: in both looks the plain output (without `formatOutput` or `withOutputMeta`) no longer prints raw ANSI escape codes; colors are dropped, the text stays. Modern: the header follows the tool card grammar, a 16px terminal icon, 10px gap and the title at 500 weight in full ink. In both looks a plain output that is cut at its maximum height fades out at the bottom instead of stopping mid-line, scrolls inside the card and, when it is cut, becomes a focusable `region` named `Command output` (new label `outputRegion`), and drops the fade once scrolled to the end; a long unbroken token is clipped at the right edge as before. Modern: with `formatOutput` or `withOutputMeta` the output sits on the same inset well as the command instead of drawing a second block inside it. Modern: a finished command shows a status mark at the right edge of the header (a check, or a warning when `output.exitCode` is not 0), so the card ends like the other tool cards; Default hides it (`--ae-bash-tool-status-mark-display`)",
    },
    {
      name: "ShellOutput",
      description:
        "New tokens `--ae-shell-output-compact-log-bg` and `--ae-shell-output-compact-log-radius` for the log of the `compact` variant; Default keeps its tinted block, Modern makes it transparent so the parent card's surface shows through. On touch screens the copy button has a 40px hit area around its unchanged 20–28px face",
    },
    {
      name: "ToolRenderer",
      description:
        "Modern: one-line calls (registry tools, MCP, Grep, Glob, web search, unknown tools) are 44px cards with a 16px icon and a status mark, so they line up with the Bash and Edit cards. `tool-Grep` and `tool-Glob` count one file in the singular (`Grepped 1 file`, `Found 1 file`, new labels `greppedOne` and `foundOneFile` in `toolTitles`)",
    },
    {
      name: "McpTool",
      description: "Modern: the row is a 44px card with a 16px server icon in the idle icon color and a status mark at the end (running, done, failed, waiting for a decision, declined), so MCP rows line up with the other tool rows. The whole card is the button of an expandable row, the chevron points down at the right edge, and the arguments and output open under a hairline inside the card with 14px side insets; the interrupted row keeps the icon and gets a cancelled mark. Default does not show the icon or the mark",
    },
  ],
  components: ["ElicitationForm", "ToolGroup", "SubagentTool", "SearchTool", "ActionRow", "GenericTool", "BashTool", "ShellOutput", "McpTool", "ToolRenderer"],
};

export const heights: UnitHeights = {
  "ElicitationForm/answer": "560px",
  "ToolGroup/open": "320px",
  "ToolGroup/mixed": "360px",
  "SubagentTool/open": "360px",
  "SubagentTool/labels": "200px",
  "elicitation-form": "500px",
  "ElicitationForm/form": "500px",
  "ElicitationForm/disabled": "500px",
  "shell-output": "540px",
  "ShellOutput/basic": "540px",
  "tool-renderer": "580px",
  "ToolRenderer/built-in": "580px",
  "ToolRenderer/timing": "200px",
  "BashTool/long": "280px",
  "tool-call-card": { default: "560px", modern: "600px" },
  "ToolCallCard/turn": { default: "560px", modern: "600px" },
  "ToolCallCard/live": "490px",
  "SearchTool/grep": "240px",
};
