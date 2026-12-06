# AI UI Kit catalog

Generated from the docs site – every component with its slug and what it is. Read `items/<slug>.md` before
using one. Everything imports from `@sinups/ai-kit`.

## Chat

| Component | Slug | What it is |
| --- | --- | --- |
| AgentChat | `agent-chat` | AgentChat is a drop-in React chat shell for LLM agents: streaming messages, tool cards, plans, approvals, and an input bar. Works with ChatMessage from the Vercel AI SDK. |
| ChatHeader | `chat-header` | Top bar of a chat surface, above `AgentChat`. |
| MessageList | `message-list` | MessageList renders the full agent transcript: user and assistant turns, tool calls, thinking, and markdown - with streaming updates and smooth auto-scroll. |
| TranscriptSearch | `transcript-search` | A find bar for a conversation: query input, a `3/12` counter, previous and next buttons and close. |
| StarterCategories | `starter-categories` | Starter questions grouped by category for an empty chat. |
| IdleReturnPrompt | `idle-return-prompt` | Ask a user who comes back to a long conversation whether to continue it or start fresh: `Welcome back, 3h since your last message. This chat already holds 182k tokens. Keep going here or start fresh?`. |
| SpendThresholdNotice | `spend-threshold-notice` | Tell the user that spending in the session passed a threshold: `You've spent $20.40 in this session. Your limit is $50.00.`. |
| ToolUnavailableNotice | `tool-unavailable-notice` | Say in the transcript that a tool or the server behind it stopped answering, without turning the answer into an error card: `tracker is unavailable. The connection dropped after three attempts.`. |
| AgentCommentThread | `agent-comment-thread` | Use AgentCommentThread for one conversation pinned to a place – a selected sentence, a table cell, a line of code – where people write and an assistant answers. |
| CommentsPanel | `comments-panel` | Use CommentsPanel as the comments sidebar of a document, a design or a record, where people leave comments and an assistant can apply the edits they ask for. |

## Messages

| Component | Slug | What it is |
| --- | --- | --- |
| UserMessage | `user-message` | UserMessage renders the human turn of an agent chat with avatar, text, attachments, and file chips - supports markdown and inline images. |
| Markdown | `markdown` | Markdown is a streaming-aware renderer for assistant output: GFM tables, code highlighting via Shiki, callouts, and incremental updates during LLM streaming. |
| CodeBlock | `code-block` | A code block with a header (the `title`, or the language), a copy button, optional line numbers, marked lines and collapsing. |
| ImageLightbox | `image-lightbox` | A fullscreen image viewer rendered into `document.body`. |
| MediaPart | `media-part` | A picture reaches the transcript from both sides, and both sides work without you: `UserMessage` draws the `file` parts of a question as thumbnails in the bubble, and the list draws the ones that come with an answer the same way — an image that opens fullscreen, anything else a file chip. |
| SourceList | `source-list` | SourceList shows the sources an answer came from: numbered source cards with the favicon, the site and a two-line title. |
| CitationChip | `citation-chip` | CitationChip is the inline mark after a claim. |
| CitedText | `cited-text` | CitedText renders a finished answer where every claim is tied to its sources. |
| ArtifactPanel | `artifact-panel` | Opens a document, code file, table or image the answer produced next to the chat. |
| ErrorMessage | `error-message` | ErrorMessage renders a failed assistant turn with an optional live retry countdown, a retry button, and a warning variant for usage limits. |
| MessageActions | `message-actions` | MessageActions adds copy, edit, retry, rewind, branch and feedback actions under chat messages, built into MessageList through messageActions. |
| EditMessageComposer | `edit-message-composer` | EditMessageComposer edits a sent user message inline: Enter resends, Shift+Enter adds a line, Escape cancels. |
| FeedbackForm | `feedback-form` | FeedbackForm collects reasons and a comment for a thumbs down on an AI answer and shows a thank-you note after sending. |
| RewindDialog | `rewind-dialog` | RewindDialog returns an agent conversation to an earlier user message and can also restore code changes. |
| PlanApproval | `plan-approval` | PlanApproval lets the user review an agent plan and approve it, approve with edits or reject with feedback. |
| DraftReviewCard | `draft-review-card` | Use DraftReviewCard when an agent has written something that goes out to people – an email, a chat reply, a ticket comment – and a person approves it first. |
| CommandChip | `command-chip` | CommandChip renders a slash command invocation as a badge with its arguments and a description tooltip. |
| ToolResultNotice | `tool-result-notice` | ToolResultNotice leaves a compact, expandable trace of a rejected, cancelled, failed or interrupted tool call. |
| MemoryNotice | `memory-notice` | MemoryNotice tells the user the agent saved something to memory, with the saved text, open and undo actions. |

## Status

| Component | Slug | What it is |
| --- | --- | --- |
| AgentStatus | `agent-status` | AgentStatus shows that the agent is working, with elapsed time, received tokens, and a stalled state when the stream goes quiet. |
| SpiralLoader | `spiral-loader` | SpiralLoader is the mark of a thinking assistant: a short squiggle that runs along a curve. Put it before a word such as Thinking while the agent prepares a tool, a long plan or an approval. |
| Spinner | `spinner` | Spinner is a small ring for work with a clear subject: saving, uploading or running a tool. It takes the text colour and stands still under reduced motion. |
| TextShimmer | `text-shimmer` | TextShimmer is a lightweight loading state for text while the agent is thinking or a tool is still streaming. |
| TurnSummary | `turn-summary` | Close a turn with one muted line: how long the agent worked, tokens used (against a budget when `tokenBudget` is set) and how many background tasks are still running. |
| ReasoningSummary | `reasoning-summary` | Use ReasoningSummary above or below an answer to show where it came from: how long the agent reasoned, a bar with one segment per step as wide as its share of the time, the time per kind of step (search, read, analyze, plan, code, test or kinds of your own), the models that took part with an effort meter, their role and time, the sources it searched and the list of steps. |
| ContextUsage | `context-usage` | ContextUsage is a compact ring showing how full the context window is, with a per-segment breakdown and a compact action near the limit. |
| ContextBreakdown | `context-breakdown` | Shows what fills the context window, group by group. |
| RerankList | `rerank-list` | Use RerankList to show one retrieval step of a RAG pipeline: what the vector search found for a question and which chunks the reranker kept for the prompt. |
| ContextCompaction | `context-compaction` | A card of an agent's context window: what sits in it, how close it is to compacting, and what a compaction folded. |
| CompactBoundary | `compact-boundary` | CompactBoundary marks where earlier conversation history was replaced with a summary, with token counts and an expandable summary. |
| ContextEventRow | `context-event-row` | Record something the agent pulled into its context: a file it read, a directory it listed, a memory file, an MCP resource, a skill, or diagnostics. |
| HookActivity | `hook-activity` | Show the hooks that ran for an event, such as `PreToolUse`, `PostToolUse` or `Stop`. |

## Tools

| Component | Slug | What it is |
| --- | --- | --- |
| ToolRenderer | `tool-renderer` | Render one tool part (AI SDK v5 shape: `{ type, toolCallId, state, input, output }`, plus optional timing: `startedAt` and `finishedAt` as ms since epoch or a `Date`, or `durationMs`) with the matching card: `tool-Bash` → BashTool, `tool-Edit` and `tool-Write` → EditTool, `tool-Grep`, `tool-Glob` and `tool-WebSearch` → SearchTool, `tool-TodoWrite` → TodoTool, `tool-PlanWrite` → PlanTool, `tool-Question` → QuestionTool, `tool-Task` and `tool-Agent` → ToolGroup with `nestedTools`, `tool-Thinking` → ThinkingTool, `tool-mcp__<server>__<tool>` → McpTool. |
| BashTool | `bash-tool` | BashTool renders shell commands the agent runs: live command line, streaming stdout/stderr, exit codes, and collapse/expand. Built for coding-agent-style terminals. |
| EditTool | `edit-tool` | EditTool shows file edits as a proper diff: old vs new, structured patches, line numbers, and collapsible hunks - with an optional approve/reject footer. |
| SearchTool | `search-tool` | SearchTool renders grouped web search results - tabs per source, snippets, and dates - so agents can cite and the user can verify at a glance. |
| TodoTool | `todo-tool` | TodoTool displays the agent's running checklist with in-progress, completed, and pending states - perfect for long-running tasks and plans. |
| PlanTool | `plan-tool` | PlanTool is the plan file card for tool-PlanWrite parts: title, collapsible Markdown summary and one Approve button - gate risky rollouts behind human review. |
| ToolGroup | `tool-group` | ToolGroup compacts a sequence of tool calls (reads, edits, bashes) into a single collapsible row so the chat stays scannable during long runs. |
| SubagentTool | `subagent-tool` | SubagentTool renders a nested agent run - its own tool calls, plans, and summary - inline in the parent chat. Built for delegated or parallel agents. |
| QuestionTool | `question-tool` | QuestionTool lets the agent ask a clarifying question with suggested answer chips - keeps flows unambiguous without breaking the chat surface. |
| McpTool | `mcp-tool` | McpTool is the generic MCP (Model Context Protocol) tool renderer - recognizes mcp__server__tool naming and shows structured input/output with a tool icon. |
| ToolCallCard | `tool-call-card` | ToolCallCard shows one agent tool call on one line – name, summary, live timer and status – and opens to the arguments and result with copy, retry on errors and a group that sums the calls up. |
| ToolCallLog | `tool-call-log` | Use ToolCallLog to debug an agent run call by call, like the Network tab of the browser developer tools. |
| ThinkingTool | `thinking-tool` | ThinkingTool shows the agent's reasoning block with streaming text - collapsible so the reasoning stays accessible but out of the way. |
| GenericTool | `generic-tool` | GenericTool is the fallback renderer for any tool call - shows name, input JSON, output, and status. Use it before you add a custom renderer. |
| ToolApprovalFooter | `tool-approval-footer` | ToolApprovalFooter asks the user to confirm a tool call, with approval scopes (once, session, always), a reason line, and rejection with feedback for the agent. |
| ToolApprovalCard | `tool-approval-card` | Ask before a call starts, in one card: a sentence names the tool and the server it comes from, the arguments sit under it, and the answers carry their keyboard shortcuts. |
| ApprovalQueue | `approval-queue` | Every approval request of one agent run in one block. |
| DecisionInbox | `decision-inbox` | Decisions that wait on a person, in one card. |
| ReviewQueue | `review-queue` | A workspace where a person signs off what agents produced, one item at a time. |
| ChangeLedger | `change-ledger` | Use ChangeLedger to list what an agent changed outside the chat – a merged pull request, a deploy, a new price, a sent email – and to take those changes back one by one. |
| FindingsFeed | `findings-feed` | Use FindingsFeed when several agents check one thing in parallel – a security review, a code audit, a test run, a data check – and people want to follow along without reading every step. |
| ElicitationForm | `elicitation-form` | ElicitationForm answers MCP elicitation requests: it builds a validated Mantine form from the server's JSON Schema or asks the user to open a link. |
| ShellOutput | `shell-output` | Terminal output as a log: ANSI colors and styles, clickable links, pretty-printed JSON (when the whole output is a JSON object or array and has no ANSI codes), a copy button that strips ANSI codes, and a meta line with exit code (green for 0, red otherwise), duration, timeout and size. |
| DiffView | `diff-view` | A unified line diff of two strings for one file edit, with line numbers, a mark of the kind of every line and optional highlight of the changed words. |
| ActionRow | `action-row` | A row for scripted timelines rather than live tool parts. |
| ToolRowBase | `tool-row-base` | The single-line row most tool cards are built on: a 12px icon, a label that shimmers while `isAnimating` (`shimmerLabel`) and settles to `completeLabel`, a muted truncated `detail`, and optional `trailingContent` such as elapsed time. |
| FileExtIcon | `file-ext-icon` | Small language icons for file names: TypeScript (`ts`, `tsx`), JavaScript (`js`, `jsx`, `mjs`, `cjs`) and JSON (`json`, `jsonc`). |

## Input

| Component | Slug | What it is |
| --- | --- | --- |
| InputBar | `input-bar` | InputBar is the agent composer: multiline input, file attachments, suggestions, send/stop controls, and slot overrides. Hook it up to the Vercel AI SDK in one line. |
| Suggestions | `suggestions` | Suggestions renders quick-action chips above the InputBar so users can kick off common agent flows like Write, Plan, Code, or Learn with one tap. |
| RecommendationCard | `recommendation-card` | Use RecommendationCard when the app or an agent has one best next step and wants the person to take it with one click – with a way out. |
| PromptLibrary | `prompt-library` | Use PromptLibrary where people reuse the same prompts with a few words changed. |
| ModelPicker | `model-picker` | ModelPicker is a standalone dropdown for switching between LLM models (Llama, Qwen, Mistral, or your own). Drop it into InputBar via leftActions, a header, or a settings sheet. |
| ModeSelector | `mode-selector` | ModeSelector is a standalone toggle for agent modes (Agent, Plan, or your own set). Composable into InputBar via leftActions or used anywhere else. |
| SendButton | `send-button` | SendButton toggles between send and stop states based on the agent status - ready, submitted, streaming - from the Vercel AI SDK. |
| AttachmentButton | `attachment-button` | AttachmentButton opens the file picker for the agent composer and emits selected files ready to send with a message. |
| FileAttachment | `file-attachment` | FileAttachment renders a file chip with filename, size, and remove action - used inline in messages and the input bar. |
| ChatDropZone | `chat-drop-zone` | Wrap the whole chat so files dropped anywhere on it are taken, not only on the composer. |
| CommandToggles | `command-toggles` | Pinned commands for the `leftActions` slot of the composer. |
| PastedTextAttachment | `pasted-text-attachment` | A chip for a large paste that was collapsed out of the composer. |
| PromptHistorySearch | `prompt-history-search` | A fuzzy search dialog over prompts the user already sent. |
| InputPopover | `input-popover` | A thin wrapper over Mantine Popover with the dropdown look of the composer pickers (ModelPicker, ModeSelector). |
| QuestionPrompt | `question-prompt` | The form for one question the agent asks the user. |

## Voice

| Component | Slug | What it is |
| --- | --- | --- |
| VoiceSession | `voice-session` | Use VoiceSession for one live voice call with an agent. |
| MicButton | `mic-button` | Microphone button for the composer toolbar. |
| VoiceLevel | `voice-level` | Bars that follow a sound level you pass in, for the microphone (`source="user"`) or for speech the app plays (`source="assistant"`). |
| SpeakingIndicator | `speaking-indicator` | Shows that the assistant is speaking: the output level as `VoiceLevel` bars, the caption `labels.speaking` and, when `onStop` is set, a stop button. |

## Primitives

| Component | Slug | What it is |
| --- | --- | --- |
| Wizard | `wizard` | Wizard is a Mantine multi-step form for onboarding and agent setup: steps that fill and check off, sliding steps, per-step sync or async validation with inline errors, conditional steps, a review with Edit links, a success state, a modal variant and non-linear editing. |
| ConfirmDialog | `confirm-dialog` | ConfirmDialog asks for confirmation before destructive actions, keeps the confirm button pending while the promise runs and shows a failed action in an alert. |
| SettingsLayout | `settings-layout` | SettingsLayout, SettingsSection and SettingRow build responsive settings screens: grouped section navigation, searchable sections and label/control rows that stack in narrow widgets. |
| SettingsModal | `settings-modal` | Use SettingsModal when settings open over the current screen instead of on their own route. |
| MasterDetail | `master-detail` | MasterDetail shows a list and the selected item's details side by side when wide and as one pane with a back action in narrow widgets, with an optional resizable splitter. |
| ChatInspectorLayout | `chat-inspector-layout` | The chat-with-an-inspector shape as a component: the chat area is `children`, the panel beside it is `inspector` or a list of `panels` rendered as tabs (`activePanelId`, `onActivePanelIdChange`). |
| EntityList | `entity-list` | EntityList renders searchable, filterable, grouped lists with loading, error and empty states, keyboard navigation and per-item action menus. |
| CommandPalette | `command-palette` | CommandPalette is a Mod+K command menu with fuzzy search, match highlighting, groups, recent commands and keyboard shortcut hints. |
| StatusBadge | `status-badge` | StatusBadge shows one status vocabulary for servers, agents, tasks and tools: idle, pending, running, success, warning, error, disabled and needs-auth. |
| StatusMark | `status-mark` | StatusMark is a 12 or 14px status sign without a badge: done, failed, running, waiting, queued and cancelled, with an optional word next to it. |
| Unfold | `unfold` | Unfold opens and closes a block by animating grid rows, keeps hidden content inert and stops moving under reduced motion. |
| ShortcutHint | `shortcut-hint` | ShortcutHint renders keyboard shortcuts with Mantine Kbd and resolves the mod key to Command on macOS and Ctrl elsewhere. |
| KeyValueEditor | `key-value-editor` | KeyValueEditor edits environment variables and HTTP headers with key validation, secret masking and .env paste support. |
| SchemaView | `schema-view` | SchemaView renders a JSON Schema as a parameter table with types, required badges, defaults, enums and collapsible nested objects. |
| SchemaValues | `schema-values` | Show the arguments of a tool call the way its schema describes them, instead of a blob of JSON. |
| ExtractionSourceMap | `extraction-source-map` | Use ExtractionSourceMap when an agent has pulled typed fields out of a text – an email, a chat message, a contract page, a ticket – and people need to see where every value stands. |
| ValidationErrorsList | `validation-errors-list` | Show the problems found while validating settings files. |
| InvalidSettingsNotice | `invalid-settings-notice` | Tell the user that a settings file failed validation and is ignored, and offer a way out. |

## Onboarding

| Component | Slug | What it is |
| --- | --- | --- |
| SetupGuide | `setup-guide` | SetupGuide is an onboarding panel for agent products: a progress bar and collapsible task groups whose tasks unlock in order, strike through when done and fold the group away. |
| ProgressTracker | `progress-tracker` | ProgressTracker is a light onboarding checklist: a title, a counter, a progress bar and steps that tick with a check and a strike-through, with an optional auto play. |
| TipsPanel | `tips-panel` | Use TipsPanel for a getting-started or "What's new" block: a grid of short tips about features a person has not tried, each with one action. |

## Agents & skills

| Component | Slug | What it is |
| --- | --- | --- |
| AgentsSettingsPanel | `agents-settings-panel` | AgentsSettingsPanel is a complete subagent settings screen: agent list, details, editor, creation wizard with AI generation and delete confirmation, for full pages and narrow widgets. |
| AgentList | `agent-list` | AgentList lists agent definitions grouped by source with avatars, models, search, loading, error and empty states and edit, duplicate and delete actions. |
| AgentDetail | `agent-detail` | AgentDetail shows a subagent's purpose, model, tools, skills and Markdown system prompt with use in chat, edit, duplicate and delete actions. |
| AgentEditor | `agent-editor` | AgentEditor edits a subagent: identity, system prompt, allowed and disallowed tools, model, skills and color, with validation and unsaved changes protection. |
| AgentCreateWizard | `agent-create-wizard` | AgentCreateWizard creates a subagent step by step or generates a draft from a task description, with a review that warns about destructive tools. |
| AgentIdentityFields | `agent-identity-fields` | The field groups that AgentEditor and AgentCreateWizard are built from, exported for your own agent forms. |
| ToolSelector | `tool-selector` | ToolSelector picks the tools an agent may call: all tools or a searchable selection grouped by MCP server with read-only and destructive markers. |
| AgentAvatar | `agent-avatar` | AgentAvatar renders an agent with its icon or initials in the agent color. |
| SkillsSettingsPanel | `skills-settings-panel` | SkillsSettingsPanel manages agent skills: catalog, details, editor and removal confirmation, side by side when wide and stacked in narrow widgets. |
| SkillCatalog | `skill-catalog` | SkillCatalog lists agent skills as rows or cards with search, source filter, enable switches and edit, duplicate and remove actions. |
| SkillDetail | `skill-detail` | SkillDetail shows a skill's status, source, version, allowed tools and Markdown instructions with edit and enable actions. |
| SkillEditor | `skill-editor` | SkillEditor creates or edits a skill: name, description, tags, allowed tools and Markdown instructions with preview and unsaved changes protection. |
| SkillPicker | `skill-picker` | SkillPicker selects several skills with search by name and tag, pills and disabled skill markers. |

## MCP

| Component | Slug | What it is |
| --- | --- | --- |
| McpSettingsPanel | `mcp-settings-panel` | McpSettingsPanel is a complete MCP server settings screen: server list, server and tool details, add and edit wizard, for full pages and narrow widgets. |
| McpServerList | `mcp-server-list` | McpServerList lists MCP servers with status, transport, tool counts, search, filters, scope groups and reconnect, authenticate, enable and remove actions. |
| McpServerDetail | `mcp-server-detail` | McpServerDetail shows an MCP server's status and actions, its tools with annotations, resources, prompts and configuration with masked secrets. |
| McpToolDetail | `mcp-tool-detail` | McpToolDetail documents an MCP tool: description, behavior annotations and input and output JSON Schemas. |
| McpServerWizard | `mcp-server-wizard` | McpServerWizard adds or edits MCP servers: stdio command and arguments or HTTP/SSE URL, environment variables or headers with secrets, and a review step. |
| McpImportDialog | `mcp-import-dialog` | Import MCP servers found in another client's configuration. |
| McpDiscoveredServers | `mcp-discovered-servers` | Ask the user to approve MCP servers that a project configuration adds, before any of them runs. |
| McpConfigWarnings | `mcp-config-warnings` | List problems found while reading MCP configuration files, usually above McpServerList. |
| McpToolAnnotationBadges | `mcp-tool-annotation-badges` | Show the behavior hints an MCP server declares for a tool: read-only, destructive, idempotent and open world, mapped from `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint` with the defaults of the MCP specification. |
| McpTransportIcon | `mcp-transport-icon` | Icon for an MCP transport: a terminal for `stdio`, a globe for `http` and a broadcast icon for `sse`. |

## Permissions & hooks

| Component | Slug | What it is |
| --- | --- | --- |
| PermissionRulesPanel | `permission-rules-panel` | PermissionRulesPanel manages agent tool permission rules by allow, ask and deny, with scopes, recent denials and additional working directories. |
| AddPermissionRuleWizard | `add-permission-rule-wizard` | AddPermissionRuleWizard creates or edits a tool permission rule: behavior, rule with tool suggestions and the scope it is stored in. |
| PermissionRuleInput | `permission-rule-input` | PermissionRuleInput edits a Tool(specifier) permission rule with tool suggestions, syntax validation and a plain-words explanation. |
| PermissionModeSelector | `permission-mode-selector` | PermissionModeSelector switches the agent permission mode between Default, Accept edits, Plan and Bypass with descriptions and a danger warning. |
| HooksPanel | `hooks-panel` | HooksPanel configures agent lifecycle hooks grouped by event, with matchers, commands or prompts, timeouts, scopes and enable toggles. |
| HookWizard | `hook-wizard` | HookWizard creates or edits an agent hook: event, tool matcher, shell command or prompt, timeout, scope and the payload the hook receives. |

## Sessions & tasks

| Component | Slug | What it is |
| --- | --- | --- |
| SessionList | `session-list` | SessionList shows past agent conversations grouped by date with fuzzy search, pinned and archived filters, and rename, pin, archive, delete and export actions. |
| SessionPreview | `session-preview` | SessionPreview shows a past conversation with its model, branch, token count and cost, and offers to resume or export it. |
| ExportDialog | `export-dialog` | ExportDialog exports a conversation as Markdown, JSON or text with options for tool calls, thinking and timestamps, a live preview, copy and download. |
| RunRecap | `run-recap` | What the agents did while the person was away, in one card. |
| BackgroundTasksPanel | `background-tasks-panel` | BackgroundTasksPanel monitors agent background tasks with a grouped task list and a detail pane with output logs and subtasks, also available as a drawer. |
| ScheduledRuns | `scheduled-runs` | Use ScheduledRuns to plan a week of work for agents that run in sessions with a usage limit – coding agents with a 5-hour window, API quotas, rate-limited tools. |
| JobQueue | `job-queue` | Use JobQueue as the operations view of a job queue that agents work through: how many jobs wait, which worker runs what, how fast the backlog drains, and the controls to pause the queue or change the number of workers. |
| DelegateBoard | `delegate-board` | Use DelegateBoard where a person hands work to a team of agents and wants to see who is free, how long each one stays busy and what a hand-off costs. |
| TaskList | `task-list` | TaskList groups background tasks into running, queued and finished with live elapsed time, progress, search, kind filter and stop, retry and remove actions. |
| TaskDetail | `task-detail` | TaskDetail shows one background task with stats, progress, error, a live output log with copy and follow, and its subtasks. |
| AgentTree | `agent-tree` | AgentTree shows an agent and its subagents as a collapsible tree with status, last activity and elapsed time. |
| AgentFleet | `agent-fleet` | Use AgentFleet when several lead agents work at the same time – a launch, the support queue, a release – and each one starts sub-agents of its own. |
| AgentLanes | `agent-lanes` | Use AgentLanes to show a team of agents working at the same time: one lane per agent with its tile, name, model and state, and every task as a block on a shared time axis that ends at now. |
| IssueStack | `issue-stack` | Use IssueStack for a small spot – a dashboard corner, a sidebar, a landing page – that shows what the agents are on right now, one issue at a time. |
| FanOutGrid | `fan-out-grid` | Use FanOutGrid when one agent hands a big job to many identical workers – enriching leads, translating pages, labelling tickets, running evals – and you want to watch it fill in. |
| HandoffTrail | `handoff-trail` | Use HandoffTrail for a task that travels from agent to agent like a relay – research, then writing, then review – when people need to see what each agent passed on and what got lost on the way. |
| AgentLoop | `agent-loop` | Use AgentLoop for a run where agents work in fixed steps – plan, build, test, review, ship – and the run goes back to an earlier step when a later one fails. |
| TraceWaterfall | `trace-waterfall` | Use TraceWaterfall to show where the time and the money of one agent run went. |
| ResearchProgress | `research-progress` | ResearchProgress shows a deep research run: the sources an agent finds, the report it writes section by section with citations, and live totals. |
| ParallelAttempts | `parallel-attempts` | Use ParallelAttempts when an agent tries one task several ways at once – different models, prompts or approaches – and keeps the best result. |
| CheckpointTrail | `checkpoint-trail` | Use CheckpointTrail to keep the saved states of an agent run in view: every `Checkpoint` is a row on a rail with a dot, its source on a small tile (`icon`, for example the logo of the tool the step used), its `title`, the number of changed `files` and the time since the start of the run (`at`, formatted by `formatTime` as `1:05`). |
| TaskStatusPill | `task-status-pill` | TaskStatusPill is a compact background task indicator for a status bar, such as 2 running · 1 failed, that opens the task panel. |
| TaskElapsed | `task-elapsed` | Small pieces of task metadata for your own task rows. |
| AgentMessage | `agent-message` | Show a message that one agent sent to another in a multi-agent run, for example in the Messages tab of `TaskDetail` or in a log of coordination between sub-agents. |

## Diff

| Component | Slug | What it is |
| --- | --- | --- |
| DiffReview | `diff-review` | DiffReview reviews agent file changes: file list and diff side by side, j/k navigation, viewed marks and accept or reject per file or all. |
| SuggestionDiff | `suggestion-diff` | Use SuggestionDiff when an AI rewrote a piece of prose – an email, a paragraph, a product description – and a person approves each edit. |
| ConflictMatrix | `conflict-matrix` | Use ConflictMatrix when several coding agents work on their own branches of one repository at the same time and a person must see where they collide before anything is merged. |
| DiffTimeline | `diff-timeline` | DiffTimeline shows what a coding agent changed in a pull request, edit by edit: lines added and removed over time, a diff bar per file and every edit's diff on hover or with the arrow keys. |
| CommitTrail | `commit-trail` | Use CommitTrail to show the history of one branch where people and agents both commit. |
| DiffFileList | `diff-file-list` | DiffFileList lists changed files as a list or folder tree with status, line counts, viewed marks, decisions, search and a status filter. |
| DiffFileView | `diff-file-view` | DiffFileView renders one file diff in unified or split layout with word highlights, collapsible unchanged lines and states for binary, deleted and renamed files. |
| DiffStats | `diff-stats` | Building blocks of the diff file rows, exported for summaries outside DiffReview, such as a turn summary or a commit dialog. |

## Settings

| Component | Slug | What it is |
| --- | --- | --- |
| ModelSettingsPanel | `model-settings-panel` | ModelSettingsPanel assembles model, reasoning effort, output style, usage and status sections into one responsive settings screen. |
| EffortSelector | `effort-selector` | EffortSelector picks the reasoning effort level with an extended thinking switch, as a segmented control, a select or a compact toolbar menu. |
| OutputStylePicker | `output-style-picker` | OutputStylePicker lets users choose how the agent writes answers with radio cards showing a description and a sample answer. |
| TimeSplit | `time-split` | Use TimeSplit as a dashboard tile that says where an agent's time went over a day, a week or a run. |
| ToolActivityChart | `tool-activity-chart` | Use ToolActivityChart as a dashboard tile that says which tools an agent reached for, day by day, and how busy it was. |
| TokenBudget | `token-budget` | Use TokenBudget as a dashboard tile that says how many tokens an agent's runs take against a per-run limit and which model burned them. |
| UsagePanel | `usage-panel` | UsagePanel shows token and cost usage per period with plan limits, reset countdowns, usage by model and per day. |
| StatusPanel | `status-panel` | StatusPanel summarizes the agent environment: version, model, account, working directory, MCP servers, memory files and context usage. |
| MemoryPanel | `memory-panel` | Let the user read and edit the instruction files the agent loads as memory. |
| MemoryFileDetail | `memory-file-detail` | One memory file on its own: file name, scope badge, path, relative update time and the content rendered as Markdown. |
| CommandsHelp | `commands-help` | CommandsHelp is a searchable reference of slash commands and keyboard shortcuts with groups and clickable commands. |
| AiKitProvider | `ai-kit-provider` | Apply the kit theme to a subtree. |
| AiKitThemeCustomizer | `ai-kit-theme-customizer` | Appearance settings for end users: Color (accent swatches), Radius, Density and Mode (light, dark, auto), plus a Reset button. |
| ChatLauncher | `chat-launcher` | A floating chat button in a corner of the page that opens a chat panel. |
