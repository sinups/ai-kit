import type { ComponentGuide } from "@/app/data/component-guides";

export const TOOLS_GUIDES: Record<string, ComponentGuide> = {
  ToolRenderer: {
    whenToUse: [
      "Rendering every tool part of an assistant message with one component, without a `switch` over tool names in the app",
      "Mixing built-in cards (`tool-Bash`, `tool-Edit`, `tool-mcp__…`) with your own renderers for product-specific tools",
      "Transcripts where calls can be queued, waiting for permission, interrupted or settled by a later message",
    ],
    whenNotToUse: [
      "You already know the tool and want its props – render `BashTool`, `EditTool`, `McpTool` and the rest directly",
      "Several nested calls that should read as one step – use `ToolGroup`",
      "A permission prompt before a call starts – use `ToolApprovalCard`",
    ],
    accessibility: [
      "Adds no markup of its own – roles, labels and keyboard behavior come from the card it picks",
      "Queued and waiting calls render as a dimmed row whose text names the state (`labels.queued`, `labels.awaitingPermission`), not only a color",
      "A card that throws is replaced by a row with `labels.renderError`, so the transcript keeps a readable line instead of a gap",
    ],
    motion: [
      "No motion of its own – the shimmer, spinners and disclosures belong to the card it renders",
    ],
    responsive: [
      "Fills the chat column; width and truncation follow the chosen card",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass each tool part from `message.parts` as `part` in AI SDK v5 shape; `dynamic-tool` parts are routed as `tool-${toolName}` and string input is parsed as partial JSON",
      "Pass `chatStatus` from `useChat()` and `lookups` from `createToolCallLookups(messages)` so stopped, queued and settled-elsewhere calls show the right state",
      "Keys of `toolRenderers` are part types (`tool-Deploy`) or, for `mcp__user-tools__<name>`, the bare `<name>`; a custom renderer gets `input`, `output`, `result` (MCP `CallToolResult`), `status` and `onAction`, which reaches `onToolAction(toolCallId, action, payload)`",
      "`tool-Task` and `tool-Agent` become a `ToolGroup` – pass their children as `nestedTools`, not as separate parts",
    ],
  },

  BashTool: {
    whenToUse: [
      "A `tool-Bash` part where people need to see the exact command and what it printed",
      "Long or noisy commands – `formatOutput` adds ANSI colors, links and a Show all toggle, `withOutputMeta` adds exit code, duration and copy",
      "Commands that need a yes or no before they run – the card renders `ToolApprovalFooter` from `input.approval`",
    ],
    whenNotToUse: [
      "Terminal output that is not tied to a tool call – use `ShellOutput`",
      "A command quoted in an answer as an example – use `CodeBlock`",
      "A call that changes files – use `EditTool`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "With `withOutputMeta` or `formatOutput`: moves to the copy button and the Show all toggle" },
      { keys: ["Enter", "Space"], action: "Copies the output or expands the log" },
    ],
    accessibility: [
      "The header text carries the state – \"Running command: …\" while it runs and \"Ran command: …\" after – so the spinner is not the only signal",
      "The exit code is a text badge (`exit 1`), green for `0` and red otherwise, so failure reads without color",
      "The copy button has an `aria-label` that switches from \"Copy output\" to \"Copied\"; the Show all toggle has `aria-expanded`",
    ],
    motion: [
      "While the command runs the header shimmers and a small spinner turns at the end of it",
      "With `prefers-reduced-motion` the shimmer becomes plain muted text; the spinner is an inline animation and keeps turning",
    ],
    responsive: [
      "The header is one line cut with an ellipsis; the command itself breaks anywhere so long paths never push the card wider",
      "Plain output is clipped at 80px; rich output wraps and keeps the last `maxOutputLines` visible until expanded",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The command is read from `part.input.command`; output from `part.output` as a string or as `{ stdout, stderr, exitCode, durationMs }` (snake_case keys work too), `outputTail` while streaming",
      "Set `commandSummary=\"full\"` when the program names alone (`ls, grep`) are not enough to tell calls apart",
      "Approval lives in `part.input.approval` with `onApprove` / `onReject` – it is host data, not something the model sends",
    ],
  },

  EditTool: {
    whenToUse: [
      "`tool-Edit` and `tool-Write` parts – one card per changed file with a `+`/`-` count and a unified diff",
      "Reviewing a change inline in the conversation before or after it is written",
      "Long diffs in a busy transcript – `isCollapsible` clamps the body to 260px with a toggle",
    ],
    whenNotToUse: [
      "A change across many files that people review as a whole – use `DiffReview`",
      "A diff outside a tool call – use `DiffView`",
      "Reading a file without changing it – let `ToolRenderer` show it as a `GenericTool` row",
    ],
    keyboard: [
      { keys: ["Tab"], action: "With `isCollapsible`: moves to the expand toggle under the diff" },
      { keys: ["Enter", "Space"], action: "Expands or clamps the diff" },
    ],
    accessibility: [
      "The header text names the action and the file (\"Editing app.ts\", \"Created app.ts\"), so the state is not carried by the shimmer",
      "The expand toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`",
      "Diff stats keep their `+` and `-` signs as text, and the diff marks removed lines with a dashed gutter and added lines with a solid one",
    ],
    motion: [
      "While the edit streams the header shimmers; the expand chevron fades in on hover",
      "With `prefers-reduced-motion` the shimmer becomes plain muted text",
    ],
    responsive: [
      "Long lines scroll sideways inside the card; `wrapLines` wraps them instead, which suits narrow side panels",
      "The file name is cut with an ellipsis; the stats stay at the end of the header",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The file comes from `part.input.file_path`; the diff from `part.output.old_content` / `content` when present, otherwise `input.old_string` / `new_string`, falling back to `output.structuredPatch`",
      "For `tool-Write` the whole `content` is shown as added lines",
      "Pass a `highlighter` for syntax colors – the language is taken from the file extension",
      "Modern draws a status mark at the end of the header (spinner while the edit streams, check, or error for `output-error` and `output.success === false`) and, once done, the time from `part.durationMs` or `startedAt`/`finishedAt` after the check, as `1.5s` or `300ms`. Default shows neither",
    ],
  },

  SearchTool: {
    whenToUse: [
      "`tool-WebSearch`, `tool-Grep` and `tool-Glob` parts – one row that says how many results came back",
      "Searches where people only sometimes want the list of hits – the row opens into the query and the results",
    ],
    whenNotToUse: [
      "Search results the answer cites – show them in the message with `Markdown`",
      "Searching past conversations – use `TranscriptSearch`",
      "A search that ran inside a sub-agent with other tools – let `ToolGroup` show it as a nested row",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the row when it has results" },
      { keys: ["Enter", "Space"], action: "Opens or closes the results panel" },
    ],
    accessibility: [
      "The row is a real button with `aria-expanded` and `aria-controls` once there are results",
      "A closed panel is `inert` and `aria-hidden`",
      "The finished label states the count in text (\"Found 3 results\")",
    ],
    motion: [
      "The label shimmers while the search runs and stays at least 600 ms before it changes, so a fast search does not flash",
      "The panel unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text",
    ],
    responsive: [
      "The query and result titles are cut with an ellipsis; the list scrolls past 200px",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The query is read from `part.input.query` or `part.input.pattern`",
      "Results come from `part.output.results` as `{ source, title, date? }[]`; entries without a string `source` and `title` are dropped – pass `results` to map your own shape",
      "For `tool-Grep` and `tool-Glob` the finished label comes from the tool registry title",
    ],
  },

  TodoTool: {
    whenToUse: [
      "`tool-TodoWrite` parts – the agent's checklist with pending, in-progress and done items",
      "Long-running tasks where people want to see what is left without reading the whole transcript",
      "Plans with dependencies or owners – `blockedBy` and `owner` render under each item",
    ],
    whenNotToUse: [
      "A plan document waiting for approval – use `PlanTool`",
      "Background jobs with their own lifecycle – use `TaskList`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the Show all button (with `maxVisible`): shows or hides the rest of the list" },
    ],
    accessibility: [
      "Each status has its own glyph – a check for done, an arrow for in progress, an empty circle for pending – and done items are struck through, so status is not color alone",
      "Blocked items say so in text (`labels.blockedBy` followed by the blocking items)",
    ],
    motion: [
      "While the list is being written and has no items yet, a shimmer line holds its place; with `prefers-reduced-motion` it is plain text",
    ],
    responsive: [
      "Items wrap onto several lines; owner badges and blocker notes flow under the text",
      "`maxVisible` keeps long lists short and shows in-progress items first",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Items come from `part.input.todos` or `part.output.newTodos` as `{ content, status: 'pending' | 'in_progress' | 'completed', id?, blockedBy?, owner? }`",
      "Put the previous list in `part.output.oldTodos` so the card can tell a new list from an update",
      "Give items a stable `id` – it is the React key and what `blockedBy` refers to",
    ],
  },

  PlanTool: {
    whenToUse: [
      "`tool-PlanWrite` parts – a plan file with a title, a Markdown summary and an Approve button",
      "Plan mode, where the agent must not act until someone accepts the plan",
    ],
    whenNotToUse: [
      "A running checklist the agent updates as it works – use `TodoTool`",
      "Approving a plan outside the transcript, in a dedicated panel – use `PlanApproval`",
      "Approving a single tool call – use `ToolApprovalCard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between the expand toggle, Read detailed plan and Approve" },
      { keys: ["Enter", "Space"], action: "Expands the summary or approves the plan" },
    ],
    accessibility: [
      "The header toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`",
      "Once approved, the Approve button is removed rather than greyed out, so a second approval can't be sent",
      "The summary is rendered with `Markdown`, so headings and lists keep their semantics",
    ],
    motion: [
      "A spinner replaces the file icon while the plan is written; it is an inline animation and keeps turning under `prefers-reduced-motion`",
      "The collapsed summary ends in a fade; expanding it is instant",
    ],
    responsive: [
      "The collapsed summary is held at 94px; the file name is cut with an ellipsis",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The plan is `part.input.plan` as `{ id?, title, summary? }`; the file name is built from `id` (`plan-<id>.md`)",
      "`part.input.onApprove` is host data – attach it when you render, not in what the model streams",
      "Set `part.input.approved` when the plan was already approved, for example after a reload, so the button stays hidden",
    ],
  },

  SubagentTool: {
    whenToUse: [
      "A sub-agent call rendered on its own, with the tools it ran listed under one expandable row",
      "Showing what a sub-agent is doing right now – while it runs the row names its latest nested tool",
    ],
    whenNotToUse: [
      "`tool-Task` and `tool-Agent` parts going through `ToolRenderer` – it renders them with `ToolGroup`",
      "A tree of agents that start other agents – use `AgentTree`",
      "A finished sub-agent's answer – use `AgentMessage`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the row when it has nested tools" },
      { keys: ["Enter", "Space"], action: "Opens or closes the list of nested tools" },
    ],
    accessibility: [
      "The row is a real button with `aria-expanded` and `aria-controls` when there are nested tools",
      "A closed list is `inert` and `aria-hidden`",
      "State is carried by the label text (\"Running Subagent\", \"Completed Subagent\", \"Subagent interrupted\"); failed nested rows also get a heavier label, not only red",
    ],
    motion: [
      "The label shimmers while the sub-agent runs; past five nested tools the list is held at 120px with a fade at the top",
      "The list unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text",
    ],
    responsive: [
      "The description after the label is cut to 60 characters; the elapsed time stays at the end of the row",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the sub-agent's tool part as `part` and its calls as `nestedTools`, both in AI SDK v5 tool-part shape",
      "The subtitle is `part.input.description`; pass `chatStatus` so a stopped chat shows the interrupted row",
      "The labels are fixed English strings – for another language use `ToolGroup`, which takes label props",
    ],
  },

  QuestionTool: {
    whenToUse: [
      "The agent asks the person one or more questions with options, free text or both, inside the transcript",
      "Several questions in a row with a review step before the answers are sent (`input.review`)",
    ],
    whenNotToUse: [
      "A question shown above the composer rather than in the transcript – use `QuestionPrompt`",
      "A form requested by an MCP server – use `ElicitationForm`",
      "A yes or no on running a tool – use `ToolApprovalCard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the options, the text fields and the Skip and Send buttons" },
      { keys: ["Enter", "Space"], action: "Picks an option or presses the focused button" },
    ],
    accessibility: [
      "Lettered options are buttons with `aria-pressed`; `control: 'checkbox'` uses real Mantine `Radio` and `Checkbox` inputs",
      "Question navigation is a `role=\"navigation\"` group; step buttons have `aria-label` (\"Question 2, answered\") and `aria-current=\"step\"`",
      "Answered steps show a check icon, and the notes field is labelled by its placeholder text",
    ],
    motion: [
      "No motion of its own beyond short color changes on hover and a slight press on the buttons",
    ],
    responsive: [
      "When the prompt is at least 640px wide, option previews sit beside the options; narrower, they open under the chosen option",
      "Once answered, the card folds into a one-line summary of the answers",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Questions come from `part.input.questions` as `{ kind: 'single' | 'multi' | 'text', title, options? }[]`",
      "Answers leave through `part.input.onSubmitAnswer` (each question) or `onSubmitAnswers` (after review) – attach these callbacks when rendering and send the answer back as the tool result",
      "Put the final answer in `part.output.answer` so a reloaded transcript shows the summary instead of an open form",
    ],
  },

  McpTool: {
    whenToUse: [
      "`tool-mcp__<server>__<tool>` parts – one row with a conjugated verb title (\"Listed issues\") and the main arguments",
      "MCP results with text, JSON, images or structured content that people open only when needed",
      "Hosts that know the server's tool list – wrap the chat in `ToolPresentationProvider` with a `catalog` for real titles and argument names",
    ],
    whenNotToUse: [
      "Built-in tools such as Bash or Edit – `ToolRenderer` picks `BashTool` or `EditTool`",
      "A tool's definition and schema in settings – use `McpToolDetail`",
      "Asking whether an MCP tool may run – use `ToolApprovalCard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the row when it has arguments or output to show" },
      { keys: ["Enter", "Space"], action: "Opens or closes the arguments and the result" },
    ],
    accessibility: [
      "The row is a real button with `aria-expanded` and `aria-controls` when it can open",
      "A closed panel is `inert` and `aria-hidden`",
      "State is in the title text (\"Preparing …\", \"Listing …\", \"Listed …\", \"… interrupted\")",
    ],
    motion: [
      "The title shimmers while the call runs and stays at least 600 ms before changing",
      "The panel unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text",
    ],
    responsive: [
      "With a catalog entry the argument summary wraps to two lines, otherwise one; result lines are cut with an ellipsis",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`part.output` should be an MCP `CallToolResult` – `content` blocks, optional `structuredContent` and `isError`; `isError: true` renders as a failed call",
      "Pass `mcpInfo` from `parseMcpToolType(part.type)`; `ToolRenderer` does this for you",
      "Add verbs your tools use to `labels.activeVerbs` / `labels.completedVerbs` – they are merged with the defaults, not replaced",
      "Set `startedAt` and `finishedAt` (ms since epoch or a `Date`) or `durationMs` on the part; Modern shows the time of a finished call after the check, Default does not",
    ],
  },

  ThinkingTool: {
    whenToUse: [
      "Model reasoning shown as one line – \"Thinking\" while it runs, \"Thought for 4s\" after",
      "Transcripts where people open the reasoning only when an answer looks wrong",
      "Reasoning written in short paragraphs – each one becomes a step people can follow",
    ],
    whenNotToUse: [
      "Reasoning mixed with tool calls in one step – use `ToolGroup`",
      "A general \"the agent is working\" state – use `AgentStatus`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the row when there is reasoning text" },
      { keys: ["Enter", "Space"], action: "Opens or closes the reasoning" },
    ],
    accessibility: [
      "The row is a real button with `aria-expanded` and `aria-controls` when there is reasoning text",
      "A closed panel is `inert` and `aria-hidden`",
      "The state is in the label text, and the finished label names the duration",
      "The steps are an ordered list; the mark, the dots and the timeline are `aria-hidden`",
    ],
    motion: [
      "A three-by-three mark twinkles in the accent color while the model thinks, then settles",
      "The label shimmers while the model thinks and the elapsed time ticks every second",
      "Each new step fades up onto the timeline; the newest dot glows and pulses until the thought is done",
      "The panel unfolds and the chevron turns; with `prefers-reduced-motion` everything switches instantly and the shimmer becomes plain text, while the elapsed time keeps counting",
    ],
    responsive: [
      "The opened reasoning scrolls inside a 320px area; one paragraph shows without the timeline",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The text is `part.input.thought` or a string `part.output`",
      "A thought restored from history has no live timing – put `startedAt` with `durationMs` or `endedAt` in `part.callProviderMetadata.custom` so the label shows the real duration",
      "Use `expanded` with `onToggleExpand` to control it, or `defaultOpen` to start open",
      "Keep it open while the model thinks and close it shortly after it finishes, so the answer takes the focus",
      "Ask the model for short paragraphs separated by blank lines; each paragraph becomes a step",
    ],
  },

  ToolCallCard: {
    whenToUse: [
      "Tool calls in a run log or a developer view – what was called, with what, and what came back",
      "Calls you hold as plain data (name, status, args, result) rather than AI SDK parts",
      "Several calls of one turn – wrap them in `ToolCallGroup` so the answer is not buried under cards",
    ],
    whenNotToUse: [
      "Tool parts of a chat transcript – `ToolRenderer` picks `BashTool`, `EditTool`, `McpTool` and the rest",
      "Tool rows folded inside a chat answer – `ToolGroup` collapses the rows `ToolRenderer` draws; `ToolCallGroup` only counts `ToolCallCard`",
      "People who never read JSON – a `GenericTool` row says what happened in one line",
      "Megabytes of output – trim it first; the card renders the whole string",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the header of a card or a group, then to Retry, the copy buttons and Show more of an open card; a closed body is skipped" },
      { keys: ["Enter", "Space"], action: "Opens or closes the card or the group; presses Retry, a copy button or Show more" },
    ],
    accessibility: [
      "The header is a button with `aria-expanded` and `aria-controls`; a closed body is `inert`, so its buttons are skipped by Tab",
      "A polite live region announces `search_web running`, `finished` or `failed: …`; the group announces `Using tools…` and `Used 3 tools, 1 failed`",
      "Copy buttons are named `Copy arguments` and `Copy result` and switch to `Copied`",
      "A failure is the word Failed and a mark, not only red; the error text is shown once, in the body",
      "Pressing Retry moves focus to the header of the card, so it is not lost when the error row goes away",
      "The spinner, the check and the marks are `aria-hidden`; the state is in the text",
    ],
    motion: [
      "The body grows with `grid-template-rows` 0fr → 1fr on `--ae-ease` in 380ms and fades in; the chevron turns in 360ms",
      "A new status rises 3px out of a blur; the success check draws itself, in the modern look on a disc that grows in; the spinner turns while the call runs",
      "One thing moves per card: `Waiting for result…` is plain text under the spinning header. In a running group only `Using tools…` shimmers and the spinners of its cards stand still",
      "Nothing shifts while a call runs: the timer shows `0s` from the first tick in tabular figures",
      "Copy morphs into a check; the group's tool icons pop in",
      "With `prefers-reduced-motion` the body, the chevron, the status and the icons switch at once, the spinner stands still and the shimmer becomes plain text; the timer keeps counting",
    ],
    responsive: [
      "Fills its container; the name takes at most 55% and the summary truncates first, the status never wraps – works down to 320px",
      "Arguments and result wrap long lines instead of scrolling sideways and stop after `collapsedLines` with Show more",
      "Touch screens get 40px headers, 52px in the modern look; Retry and the group header are 40px tall, the copy buttons 36px",
      "Default and modern looks, light and dark, follow the nearest `AiKitProvider`; the modern look draws the arguments and the result as flat panels with the label above",
    ],
    notesForAi: [
      "Map tool events 1:1: `running` when the call starts, `success` or `error` with its result; pass `startedAt` from the event for an exact timer",
      "Write `summary` in the progressive while running (Searching…) and in the past once done (Searched…)",
      "Pass `args` and `result` as objects – do not stringify them; redact secrets first",
      "Put `ToolCallCard` elements straight into `ToolCallGroup` or into fragments; a wrapper component around a card hides it from the count, the status and the time of the header",
      "`ToolCallGroup` takes `children`, `label`, `duration`, `defaultOpen`, `open`, `onOpenChange`, `labels`, `className` and `style` – nothing else",
      "Pass `error` with the real message; the card shows it once and announces it. Wire `onRetry` to the call that runs the tool again and set `status` back to `running`",
      "When you control `open`, handle `onOpenChange`: the card asks through it to open on failure",
      "Pass the same `highlighter` you give `CodeBlock` to color arguments and results; the card has no highlighting of its own",
      "Size the `icon` however you like – the card draws it at its own size",
      "In a chat answer show the question first (`UserMessage`), then one `ToolCallGroup` for the calls of the turn with `defaultOpen`, then the answer; the group header sums them up (`Used 2 tools · 1 failed · 2.7s`), so do not add a summary line or a Run again button of your own",
    ],
  },

  GenericTool: {
    whenToUse: [
      "Tools without a dedicated card – one line with an icon, a title and a muted subtitle",
      "Your own registry entries rendered the same way as the built-in rows",
      "A dimmed placeholder row for a call that has not started (`tone=\"quiet\"`)",
    ],
    whenNotToUse: [
      "A row that opens into details – use `ToolRowBase` with `expandable`",
      "Tools that have a card – `BashTool`, `EditTool`, `SearchTool`, `McpTool`",
      "Picking the right card from a tool part – use `ToolRenderer`",
    ],
    accessibility: [
      "The row is plain text with no interactive parts",
      "State is in the title text and the shimmer; a failed call also gets a heavier label, not only red, and sets `data-error`",
    ],
    motion: [
      "The title shimmers while `isPending` and stays at least 600 ms before it changes",
      "With `prefers-reduced-motion` the shimmer becomes plain muted text",
    ],
    responsive: [
      "The title never wraps; the subtitle fills the rest of the line and is cut with an ellipsis",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`icon` is a component (`IconSearch`), not an element (`<IconSearch />`)",
      "Write `title` for the current state yourself – the same string is used while pending and after",
      "Pass `ToolActivity` or elapsed time as `trailingContent`",
    ],
  },

  ToolApprovalFooter: {
    whenToUse: [
      "Approve and reject buttons under a tool card that needs confirmation – `BashTool` and `EditTool` render it from `input.approval`",
      "Approvals with scopes (once, session, always), feedback on rejection, a suggested permission rule or a \"Why?\" risk explanation",
    ],
    whenNotToUse: [
      "A standalone request before any card exists – use `ToolApprovalCard`",
      "Approving a plan – use `PlanTool` or `PlanApproval`",
      "Editing saved permission rules – use `PermissionRulesPanel`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On a button: approves, rejects, opens the scope menu or loads the explanation" },
      { keys: ["Arrow keys"], action: "In the scope menu: moves between options" },
      { keys: ["Enter"], action: "In the feedback or rule input: sends the feedback or approves with the edited rule" },
      { keys: ["Esc"], action: "In the feedback or rule input: goes back to the buttons" },
    ],
    accessibility: [
      "The menu toggle has an `aria-label` (`labels.moreOptions`); the \"Why?\" button has `aria-expanded` and `aria-busy` while it loads",
      "The feedback and rule inputs are labelled (`labels.feedback`, `labels.ruleInput`) and take focus when they open",
      "The decision is shown as text – \"Approved\", \"Skipped\", \"Starting…\", \"Canceled\" – and risk as a text badge, not only color",
    ],
    motion: [
      "After approval the status ends in three animated dots; with `prefers-reduced-motion` they stand still",
      "The explanation and reasoning unfold with Mantine `Collapse`, which the kit theme makes instant under `prefers-reduced-motion`",
    ],
    responsive: [
      "The requester badge, the reason and the matched rule wrap instead of being cut; when they and the buttons do not fit on one row, the buttons move to a second row at the end",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "On a tool part, put the `ToolApproval` object in `part.input.approval`; the callbacks are host data, not model output",
      "`onApprove` receives the scope `value` from `approveOptions`, or nothing for the main button",
      "The footer keeps its own decision once clicked – reset it by remounting with a new `key`, not by changing props",
    ],
  },

  ToolApprovalCard: {
    whenToUse: [
      "Asking whether a tool may run before the call starts – one sentence naming the tool and the server, then the arguments",
      "MCP tools, where the server name and icon matter for trust",
      "Hosts that answer with Decline, Allow once or Always allow and want keyboard shortcuts for each",
    ],
    whenNotToUse: [
      "Buttons under a tool card that is already shown – use `ToolApprovalFooter`",
      "A form the server needs filled in – use `ElicitationForm`",
      "A general \"are you sure\" dialog – use `ConfirmDialog`",
    ],
    keyboard: [
      { keys: ["Esc"], action: "Declines, when `onDecline` is set" },
      { keys: ["Mod", "Enter"], action: "Allows once" },
      { keys: ["Shift", "Mod", "Enter"], action: "Always allows, when `onAlwaysAllow` is set" },
      { keys: ["Enter", "Space"], action: "On the chevron: opens or closes the arguments" },
    ],
    accessibility: [
      "The card is a `role=\"group\"` whose `aria-label` is the plain request sentence",
      "The arguments toggle has `aria-label` (`labels.params`) and `aria-expanded`; arguments are a `<dl>` of names and values",
      "Shortcut hints are rendered with `Kbd` and hidden from assistive tech once a decision is made; the chosen button stays marked while the others are disabled",
    ],
    motion: [
      "The arguments unfold with Mantine `Collapse` and the chevron turns; with `prefers-reduced-motion` the chevron turns instantly and the kit theme makes `Collapse` instant",
      "Buttons ease their color on decision and press in slightly on click",
    ],
    responsive: [
      "The sentence and the buttons wrap; tool and server chips break long names anywhere",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the tool input as `params` and the tool's `inputSchema` as `schema` – the schema gives argument titles and order",
      "Shortcuts listen on `document` – with several cards on screen set `shortcuts={false}` on all but the active one",
      "Pass `decision` when the answer came from elsewhere (another tab, a saved rule) so the card locks; `disabled` while the host is sending",
    ],
  },

  ElicitationForm: {
    whenToUse: [
      "An MCP server asks the user for input mid-call (`elicitation/create`) – a form built from the requested schema",
      "URL-mode elicitation, where the server asks the user to open a link (`mode=\"url\"`)",
    ],
    whenNotToUse: [
      "Questions the agent itself asks – use `QuestionTool`",
      "Permission to run a tool – use `ToolApprovalCard`",
      "A multi-step setup flow – use `Wizard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the fields and the Cancel, Decline and Submit buttons" },
      { keys: ["Enter"], action: "In a single-line field: submits the form" },
      { keys: ["Arrow keys"], action: "In a select or radio group: moves between options" },
    ],
    accessibility: [
      "Renders a real `<form>` with Mantine inputs, so every field has a label, description and error tied to it",
      "Required fields carry an asterisk and are validated on blur and on submit, with the message shown under the field",
      "After an answer the footer states it in text (`labels.accepted`, `labels.declined`, `labels.canceled`) and every control is disabled",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "Fields sit in a container-query `Grid`: short fields (numbers, emails, dates, selects with many options) pair up from 520px of card width and stack below it",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the request's `message` and `requestedSchema` as they arrive – a flat object schema of string, number, integer, boolean, enum and enum-array properties, as the MCP spec allows",
      "Answer the server with `{ action: 'accept', content }` from `onAccept`, `{ action: 'decline' }` from `onDecline`, `{ action: 'cancel' }` from `onCancel`",
      "In `url` mode only `http` and `https` links are shown, and `onAccept` gets `{}` after the link opens",
    ],
  },

  ShellOutput: {
    whenToUse: [
      "Terminal output with ANSI colors, links and JSON – colored, made clickable and pretty-printed",
      "Long logs – the tail is shown with a Show all toggle, and a live log follows new lines until the reader scrolls up",
      "Run metadata next to the log: exit code, duration, timeout, size and a copy button",
    ],
    whenNotToUse: [
      "A `tool-Bash` part – use `BashTool`, which renders this inside its card",
      "Source code – use `CodeBlock`",
      "A file diff – use `DiffView`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the copy button, Show all and Scroll to latest" },
      { keys: ["Enter", "Space"], action: "Copies the output, expands the log or jumps to the newest line" },
    ],
    accessibility: [
      "The copy button has an `aria-label` that switches to \"Copied\"; the Show all toggle has `aria-expanded`",
      "The exit code is a text badge (`exit 0`, `exit 1`) and the running state is the word \"Running\", so neither depends on color",
      "The copied text has ANSI codes stripped",
    ],
    motion: [
      "While `live`, a small Mantine `Loader` turns and the duration ticks once a second",
      "An expanded live log scrolls to new lines on its own until the reader scrolls up",
    ],
    responsive: [
      "Lines wrap and long tokens break anywhere, so wide output never pushes the layout",
      "The expanded log stops at `maxHeight` (400px by default) and scrolls",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass raw `output` with ANSI escapes – don't strip them first",
      "Set `live` while the process runs and `exitCode` when it ends; with `startedAt` and no `durationMs` the duration ticks by itself",
      "Use `variant=\"compact\"` inside another card, `default` on its own",
    ],
  },

  DiffView: {
    whenToUse: [
      "A unified line diff of two strings with line numbers and gutter marks",
      "Showing exactly which words changed inside replaced lines (`wordHighlight`)",
    ],
    whenNotToUse: [
      "A `tool-Edit` or `tool-Write` part – use `EditTool`, which wraps this in a card",
      "Reviewing many files at once – use `DiffReview` or `DiffFileView`",
      "Only the `+`/`-` counts – use `DiffStats`",
    ],
    accessibility: [
      "Removed lines have a dashed gutter and added lines a solid one, so the kind of change is not carried by color alone",
      "Changed words are wrapped in `<mark>`",
      "Line numbers can't be selected, so copying a range gives clean code",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "Long lines scroll sideways by default; `wrapLines` wraps them and breaks long tokens",
      "The number column is as wide as the largest line number",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the full `oldText` and `newText` – the diff is computed in the component, not read from a patch",
      "For syntax colors pass a `highlighter` and a `language` such as `ts`",
    ],
  },

  ActionRow: {
    whenToUse: [
      "Timeline demos and scripted replays where a step plays for `step.duration` and then completes",
      "A placeholder row with a rotating \"Brewing…\" style label before the tool name is known",
    ],
    whenNotToUse: [
      "Real tool parts from a chat – use `ToolRenderer`",
      "A row with your own label and details – use `ToolRowBase` or `GenericTool`",
    ],
    accessibility: [
      "Plain text with no interactive parts; the finished row shows `step.toolName`",
    ],
    motion: [
      "The label shimmers while `state` is `animating`; with `prefers-reduced-motion` it is plain muted text",
    ],
    responsive: [
      "One line; the label never wraps",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`onComplete` fires once after `step.duration` ms while `state` is `animating` – move `state` to `complete` there",
      "`index` picks the shimmer label (`Brewing…`, `Crafting…`, `Processing…`, `Preparing…`); the labels are fixed English strings",
    ],
  },

  ToolRowBase: {
    whenToUse: [
      "Building your own tool row that should match the kit – label with shimmer, muted detail, trailing content",
      "A one-line row that opens into any content (`expandable`)",
    ],
    whenNotToUse: [
      "A plain row from registry metadata – use `GenericTool`",
      "A group of nested tool calls – use `ToolGroup`",
      "A card with a header and body – use `BashTool`, `EditTool` or your own `Paper`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the row when `expandable`" },
      { keys: ["Enter", "Space"], action: "Opens or closes the body" },
    ],
    accessibility: [
      "When `expandable`, the row is an `UnstyledButton` with `aria-expanded` and `aria-controls` pointing at the body",
      "A closed body is `inert` and `aria-hidden`, so its content can't be focused or read",
      "State is carried by the label text (`shimmerLabel` vs `completeLabel`), not by color",
    ],
    motion: [
      "The label shimmers while `isAnimating` and each status stays at least `minStatusMs` (600 ms) before the next replaces it",
      "The body unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text",
    ],
    responsive: [
      "The label never wraps; `detail` fills the rest of the line and is cut with an ellipsis, or wraps to `detailLines`",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`completeLabel` and `isAnimating` are required; write `shimmerLabel` in present progressive and `completeLabel` in past tense",
      "Pass `expanded` with `onToggleExpand` to control the row, or `defaultOpen` to start open",
      "`icon` is an element sized to 12×12, for example `<IconFileText size={12} />`",
    ],
  },

  FileExtIcon: {
    whenToUse: [
      "A small language mark next to a file name for TypeScript, JavaScript and JSON files",
      "Tool rows and file lists that should match `EditTool` and `DiffReview`",
    ],
    whenNotToUse: [
      "Any other file type – it renders nothing, so pair it with a generic file icon",
      "An attached file with name and size – use `FileAttachment`",
    ],
    accessibility: [
      "Decorative – the SVG has no title or label, so keep the file name in text next to it",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "Fixed square of `size` (10px by default) that never shrinks in a flex row",
      "Brand colors come from the Mantine palette and stay the same in light and dark",
    ],
    notesForAi: [
      "Pass the file name or full path as `filename` – only the extension after the last dot is read",
      "Handle the `null` result: unknown extensions render nothing",
    ],
  },

  MicButton: {
    whenToUse: [
      "Dictation in the composer – a round button that shows idle, requesting, listening, transcribing, error and unsupported",
      "Showing the microphone level while recording, as a ring that grows with `level`",
    ],
    whenNotToUse: [
      "Showing levels without a button – use `VoiceLevel`",
      "Showing that the assistant is speaking – use `SpeakingIndicator`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "Starts or stops dictation through `onToggle`" },
    ],
    accessibility: [
      "The accessible name is always `labels.dictation`; `aria-pressed` is true while listening",
      "Requesting, transcribing, error and unsupported states are described by visually hidden text linked with `aria-describedby`",
      "`aria-busy` is set while requesting or transcribing; transcribing and unsupported use `aria-disabled` so the button stays focusable",
    ],
    motion: [
      "While requesting, the icon pulses; while listening, the ring scales with `level`; while transcribing, a spiral loader turns",
      "With `prefers-reduced-motion` the pulse and the ring scaling stop, and so does the spiral loader",
    ],
    responsive: [
      "Fixed round `ActionIcon` of size `md`; the ring draws outside it without changing layout",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The button never touches the microphone – the host records, moves `state` and calls the transcription service",
      "Feed `level` from 0 to 1 from an `AnalyserNode` or the recorder; it is read only while `state` is `listening`",
      "Show the real failure in `error` when `state` is `error`, and use `unsupported` when the browser has no `MediaRecorder` or `getUserMedia`",
    ],
  },

  VoiceLevel: {
    whenToUse: [
      "A few bars that follow a sound level – the microphone (`source=\"user\"`) or speech the app plays (`source=\"assistant\"`)",
      "Next to a recording timer or inside a custom voice control",
    ],
    whenNotToUse: [
      "A dictation button – use `MicButton`, which has its own level ring",
      "The assistant speaking with a stop button and an announcement – use `SpeakingIndicator`",
    ],
    accessibility: [
      "Decorative and `aria-hidden` – the component that owns it must announce the state",
      "Inactive bars are flattened and dimmed, so the off state is visible without color",
    ],
    motion: [
      "Bars scale to the level with a short linear transition; with `prefers-reduced-motion` they jump without easing",
    ],
    responsive: [
      "Inline and fixed height – 16px for `sm`, 12px for `xs`",
      "Bar color follows the nearest `AiKitProvider`, in light and dark; assistant bars use the muted foreground",
    ],
    notesForAi: [
      "Pass `levels` from 0 to 1 – an array of three to five values, or one number that draws three bars around it",
      "Throttle updates to animation frames; the component re-renders on every new value",
    ],
  },

  SpeakingIndicator: {
    whenToUse: [
      "Text-to-speech playback – a \"Speaking\" line with the output level and a stop button",
      "Voice modes where people need a visible way to cut the assistant off",
    ],
    whenNotToUse: [
      "Recording the user's voice – use `MicButton`",
      "Levels without a caption or stop button – use `VoiceLevel`",
      "The agent working on a reply without speech – use `AgentStatus`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the stop button: calls `onStop`" },
    ],
    accessibility: [
      "A visually hidden `role=\"status\"` live region announces `labels.speaking` when playback starts",
      "The stop button has an `aria-label` (`labels.stop`)",
      "The visible caption and the level bars are hidden from assistive tech, so the state is announced once",
    ],
    motion: [
      "The caption shimmers and the bars follow `levels`; with `prefers-reduced-motion` the shimmer is plain text and the bars jump without easing",
    ],
    responsive: [
      "Inline; renders nothing visible while `speaking` is false, so it can stay mounted",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Keep the component mounted and toggle `speaking` – the live region only announces changes it sees",
      "Playback stays with the host: `onStop` should stop the audio and set `speaking` to `false`",
    ],
  },
};
