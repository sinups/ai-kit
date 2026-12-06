import type { ComponentGuide } from "@/app/data/component-guides";

export const SETTINGS_GUIDES: Record<string, ComponentGuide> = {
  PermissionRulesPanel: {
    whenToUse: [
      "A settings screen where people review and change which tool calls run without asking, need approval or are blocked",
      "Turning a recent denial into a rule with one click – pass `denials` and `onSaveRule`",
      "Managing extra working directories next to the rules – pass `directories` and `onAddDirectory`",
    ],
    whenNotToUse: [
      "Only the session-wide mode (default, accept edits, plan, bypass) – use `PermissionModeSelector`",
      "Approving one pending tool call in the transcript – use `ToolApprovalCard` or `ToolApprovalFooter`",
      "A single rule field inside your own form – use `PermissionRuleInput`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "On the tab list: moves between Allow, Ask, Deny and the optional tabs" },
      { keys: ["Up", "Down"], action: "Moves between rules in the active list" },
      { keys: ["Home", "End"], action: "Jumps to the first or last rule" },
      { keys: ["Enter", "Space"], action: "On the row actions button: opens the Edit, Move to and Delete menu" },
      { keys: ["Esc"], action: "Closes the delete confirmation or the rule wizard" },
    ],
    accessibility: [
      "Each tab's rules are a `listbox` named after the behavior, with scope groups as `role=\"group\"` labelled by their heading",
      "The tab list carries `aria-label` from `labels.tabs`; in the narrow layout it becomes a `Select` with the same label",
      "Policy rules show a lock badge and the text \"Managed by policy\", and their row has no actions",
      "A row being saved shows a loader labelled with `labels.pending`; a failed action shows a dismissible `Alert`",
    ],
    motion: [
      "No motion of its own; menus, the confirmation and the wizard use Mantine transitions, which switch instantly with `prefers-reduced-motion`",
    ],
    responsive: [
      "Below 560 px the tabs turn into a `Select` with counts in the labels, and the directory form wraps onto several lines",
      "Long rules and paths wrap instead of overflowing; a denial's input is cut with an ellipsis",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`rules` is one flat array of `PermissionRule` (`id`, `behavior`, `toolName`, optional `specifier`, `scope`); the panel splits it by behavior and groups by scope itself",
      "Each action appears only when its handler is passed: `onSaveRule`, `onDeleteRule`, `onMoveRule`, `onAddDirectory`, `onRemoveDirectory`",
      "`onSaveRule` gets a second argument, `create` or `edit`; return a promise and a rejection keeps the wizard open with the message",
      "The Recent denials and Workspace tabs exist only when `denials` and `directories` are passed, even as empty arrays",
    ],
  },
  AddPermissionRuleWizard: {
    whenToUse: [
      "Creating or editing one permission rule from your own screen, outside `PermissionRulesPanel`",
      "Prefilling a rule from a denied call or a suggestion – pass `initialRule` without an `id`",
    ],
    whenNotToUse: [
      "The full rules screen with lists, denials and directories – use `PermissionRulesPanel`, which opens this wizard itself",
      "An inline rule field in an existing form – use `PermissionRuleInput`",
      "Choosing the session permission mode – use `PermissionModeSelector`",
    ],
    keyboard: [
      { keys: ["Up", "Down", "Left", "Right"], action: "Moves between behavior or scope cards and selects the focused one" },
      { keys: ["Up", "Down"], action: "In the rule field: moves through tool name suggestions" },
      { keys: ["Enter"], action: "In the rule field: picks the highlighted suggestion" },
      { keys: ["Esc"], action: "Closes the wizard, except while the rule is being saved" },
    ],
    accessibility: [
      "Behavior and scope are `radiogroup`s of radio cards with `aria-checked`, labelled by the step name",
      "Each step's content is a `role=\"group\"` labelled by the step title, and every step opens with a heading",
      "When the rule step opens, its heading takes the focus, so the tool suggestions do not open over Back and Next; Tab reaches the rule field and opens them",
      "The review step lists the effect, rule, behavior and scope in rows, each with an Edit button named with the row (\"Edit: Scope\"); a broad rule gets a warning `Alert` in words",
    ],
    motion: [
      "The modal opens with Mantine's transition; with `prefers-reduced-motion` it appears instantly",
    ],
    responsive: [
      "Opens full screen below `36em`; only the step content scrolls, the stepper and buttons stay in view",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Control it with `opened` and `onClose`; `onSubmit` receives a complete `PermissionRule` with an id from `createId` or the edited rule's id",
      "An `initialRule` with `id` puts the wizard in edit mode – title and finish button change to the edit labels",
      "Pass the tools your agent really has as `knownTools`; unknown tool names get a warning under the field",
      "The `policy` scope is never offered by default; change the list with `scopes` and the preselected one with `defaultScope`",
    ],
  },
  PermissionRuleInput: {
    whenToUse: [
      "A rule field in your own form, such as `Bash(npm run test:*)`, with tool name completion and a plain-words effect under it",
      "Validating rule syntax before saving it anywhere",
    ],
    whenNotToUse: [
      "A guided flow that also picks behavior and scope – use `AddPermissionRuleWizard`",
      "Managing a list of existing rules – use `PermissionRulesPanel`",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves through tool name suggestions while the dropdown is open" },
      { keys: ["Enter"], action: "Puts the highlighted tool name into the field" },
      { keys: ["Esc"], action: "Closes the suggestions" },
    ],
    accessibility: [
      "A labelled `TextInput` driven by Mantine `Combobox`, with autocomplete and spellcheck off",
      "The effect of the rule is the field's description, and a validation error is the field's error, so both are read with the field",
      "A warning about an unknown tool or a broad rule is text with an icon, not color alone",
    ],
    motion: [
      "The suggestion dropdown scales in over 220 ms inside `AiKitProvider`; with `prefers-reduced-motion` it appears without animation",
    ],
    responsive: [
      "Takes the width of its container; the suggestion list is capped at 220 px and scrolls",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Controlled only: pass `value` and `onChange`; the value is the rule text, not a parsed object",
      "Validation errors show after the first blur; set `forceValidation` when a submit button should reveal them earlier",
      "An `error` from the host replaces the built-in validation error",
      "Set `openOnFocus={false}` when the host focuses the field itself, for example on opening a dialog, so the suggestions open only on click or typing",
      "`behavior` only changes the description wording – pass the behavior the rule will be saved with",
    ],
  },
  PermissionModeSelector: {
    whenToUse: [
      "Letting people pick how freely the agent runs tools in this session: default, accept edits, plan or bypass",
      "A settings row or a composer toolbar popover that needs the mode with its explanation",
    ],
    whenNotToUse: [
      "Rules for specific tools or commands – use `PermissionRulesPanel`",
      "A chat mode that is not about permissions, such as agent or ask – use `ModeSelector`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "In the segmented control: moves to the next or previous mode" },
      { keys: ["Up", "Down"], action: "In the select: moves through modes while the dropdown is open" },
      { keys: ["Enter"], action: "In the select: opens the dropdown or picks the highlighted mode" },
    ],
    accessibility: [
      "The segmented control is labelled by the visible `label` through `aria-labelledby`; the select uses it as its label",
      "The description of the selected mode is an `aria-live=\"polite\"` region, so a change is announced",
      "A dangerous mode adds a warning `Alert` in words, not only a red control",
    ],
    motion: [
      "The segmented control's indicator slides to the selected mode; with `prefers-reduced-motion` it moves instantly",
    ],
    responsive: [
      "With `variant=\"auto\"` it is a segmented control from 440 px of its own width and a select below that",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Controlled only: `value` is a `PermissionMode` and `onChange` returns the new one",
      "Limit the offered modes with `modes`, for example drop `bypass` outside a sandbox",
      "Rename modes or change their descriptions through `labels.modes`; set `dangerous` there to show the warning for your own risky mode",
    ],
  },
  HooksPanel: {
    whenToUse: [
      "A settings screen for commands and prompts that run on agent events, grouped by event with counts",
      "Turning hooks on and off without deleting them – pass `onToggle`",
    ],
    whenNotToUse: [
      "Showing a hook that just ran in the transcript – use `HookActivity`",
      "Permission rules for tool calls – use `PermissionRulesPanel`",
      "Only the add or edit flow from your own button – use `HookWizard`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On an event header: expands or collapses its hooks" },
      { keys: ["Up", "Down"], action: "Moves between event headers, and between hooks inside an open event" },
      { keys: ["Space"], action: "On a hook's switch: enables or disables it" },
      { keys: ["Esc"], action: "Closes the delete confirmation or the hook wizard" },
    ],
    accessibility: [
      "Events are a Mantine `Accordion`; each header shows the event label, its raw name and the number of hooks",
      "Each enable switch has an `aria-label` that names the hook, such as \"Enabled: Bash\"",
      "The command and prompt icons carry `aria-label`s, and a disabled hook is dimmed and also shows its switch off",
      "Loading rows sit in an `aria-busy` container; a failed action shows a dismissible `Alert`",
    ],
    motion: [
      "Event sections unfold with Mantine `Collapse`; with `prefers-reduced-motion` they open instantly",
    ],
    responsive: [
      "Fills its container; matchers are cut with an ellipsis and commands keep to one line",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`hooks` is a flat array of `HookConfig` (`id`, `event`, `type`, `command` or `prompt`, `scope`, optional `matcher`, `timeout`, `enabled`)",
      "A hook is enabled unless `enabled` is `false`; without `onToggle` the switch is read-only",
      "Events with hooks open by default; pass `defaultExpanded` to choose which ones",
      "Handlers can return promises – the row shows a loader while they run, and `onSave` gets `create` or `edit` as its second argument",
    ],
  },
  HookWizard: {
    whenToUse: [
      "Adding or editing one hook from your own screen: event, tool matcher, command or prompt, and scope",
      "Prefilling a hook for a known event – pass `initialHook` without an `id`, for example `{ event: \"PostToolUse\" }`",
    ],
    whenNotToUse: [
      "The full hooks screen – use `HooksPanel`, which opens this wizard itself",
      "Showing what a hook did during a turn – use `HookActivity`",
    ],
    keyboard: [
      { keys: ["Up", "Down", "Left", "Right"], action: "Moves between event or scope cards and selects the focused one" },
      { keys: ["Left", "Right"], action: "In the action step: switches between Command and Prompt" },
      { keys: ["Esc"], action: "Closes the wizard, except while the hook is being saved" },
    ],
    accessibility: [
      "Event and scope steps are `radiogroup`s of radio cards labelled by the step name",
      "The matcher, command, prompt and timeout fields are labelled, with hints and errors attached to the field",
      "Every step opens with a heading; when the matcher step opens, its heading takes the focus, so the tool list does not open over Back and Next, and Tab reaches the matcher field",
      "The review step lists the answers in rows, each with an Edit button named with the row (\"Edit: Command\"), then the JSON the hook will receive as a code block",
    ],
    motion: [
      "The modal opens with Mantine's transition; with `prefers-reduced-motion` it appears instantly",
    ],
    responsive: [
      "Opens full screen below `36em`; only the step content scrolls",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The matcher step is skipped for events that don't filter by tool, such as `SessionStart`",
      "`onSubmit` receives a complete `HookConfig`; a rejected promise keeps the wizard open and shows the message",
      "An `initialHook` with `id` puts the wizard in edit mode and keeps that id",
      "Pass your agent's tools as `knownTools` so the matcher field suggests real names",
    ],
  },
  SessionList: {
    whenToUse: [
      "A history sidebar of past conversations grouped by date, with search and per-session actions",
      "Letting people pin, rename, export, archive or delete sessions in place",
    ],
    whenNotToUse: [
      "Showing the content of one session before resuming it – use `SessionPreview` next to the list",
      "Searching inside the current conversation – use `TranscriptSearch`",
      "A generic list of other records – use `EntityList`",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between sessions" },
      { keys: ["Home", "End"], action: "Jumps to the first or last session" },
      { keys: ["Enter", "Space"], action: "Opens the focused session" },
      { keys: ["Enter"], action: "While renaming: saves the new title" },
      { keys: ["Esc"], action: "While renaming: cancels; in the on-demand search: clears and closes it" },
    ],
    accessibility: [
      "Sessions are a `listbox` with `aria-selected` on the open session; date groups are `role=\"group\"` labelled by their heading",
      "The filter button's label includes the current filter, such as \"Filter sessions: Pinned\", and the active option has `aria-current`",
      "A pinned session has a pin icon with an `aria-label`, so pinning isn't shown by position alone",
      "The rename field has its own label, and deleting asks for confirmation in a dialog",
    ],
    motion: [
      "The row actions button fades in over 120 ms on hover or focus; this fade is not turned off by `prefers-reduced-motion`",
      "Relative times refresh once a minute while `now` is not passed",
    ],
    responsive: [
      "Titles and previews are cut to one line; the actions button is always visible on touch screens",
      "`withSearch=\"on-demand\"` keeps a narrow sidebar to one header row with a search icon",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass every session, archived ones included; the filter decides what shows, and `archived` sessions appear only under Archived",
      "`updatedAt` drives the date groups and the relative time; it accepts a `Date`, an ISO string or a timestamp",
      "Each action appears only when its handler is passed: `onPin`, `onRename`, `onExport`, `onArchive`, `onDelete`",
      "Keep `selectedId` in sync with the open conversation so the right row is highlighted",
    ],
  },
  SessionPreview: {
    whenToUse: [
      "The detail pane next to `SessionList`: title, stats and the first messages of a past session",
      "Offering Resume and Export before someone reopens an old conversation",
    ],
    whenNotToUse: [
      "Continuing the conversation itself – render it in `AgentChat`",
      "Choosing an export format and downloading – use `ExportDialog`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Resume or Export: runs the action" },
    ],
    accessibility: [
      "The title is a heading, and stats are plain text with icons, readable without the icons",
      "While loading, the skeleton container has `aria-busy`; an error is an `Alert` with a Retry button",
      "Messages render through `MessageList`, so they keep the same structure as the live chat",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "The title wraps instead of overflowing; stats wrap onto more lines in a narrow pane",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`session` is the same `SessionSummary` you pass to `SessionList`; load `messages` separately when a session is selected",
      "Only the first `maxMessages` messages render, with a \"N more messages\" line for the rest",
      "Resume and Export buttons appear only when `onResume` and `onExport` are passed",
      "Optional fields – `branch`, `tokenCount`, `cost`, `model` – are shown only when set",
    ],
  },
  ExportDialog: {
    whenToUse: [
      "Saving a conversation as Markdown, JSON or plain text with a live preview",
      "Letting people choose whether tool calls, thinking and timestamps go into the export",
    ],
    whenNotToUse: [
      "Copying a single message – use `MessageActions`",
      "Browsing past sessions – use `SessionList` and `SessionPreview`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "In the format control: switches between Markdown, JSON and plain text" },
      { keys: ["Space"], action: "On an option switch: turns it on or off" },
      { keys: ["Esc"], action: "Closes the dialog" },
    ],
    accessibility: [
      "A Mantine `Modal` with focus trapped inside and the title as its accessible name",
      "The format control is labelled by `labels.format`, and the preview code block by `labels.preview`",
      "The Copy button changes its text to \"Copied\" after copying, not only its icon",
    ],
    motion: [
      "The modal opens with Mantine's transition; with `prefers-reduced-motion` it appears instantly",
    ],
    responsive: [
      "Opens full screen below `36em`; the preview scrolls inside `previewHeight` (320 px by default)",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the conversation as `messages` in the same shape as `AgentChat`; the export is built in the browser",
      "`title` goes at the top of the file and into the file name",
      "By default Download saves through a temporary link; pass `onDownload` to save through your own API or a desktop shell",
      "Choices reset each time the dialog opens; set starting values with `defaultFormat` and `defaultOptions`",
    ],
  },
  BackgroundTasksPanel: {
    whenToUse: [
      "One screen for everything running in the background: shell jobs, sub-agents, remote and workflow tasks",
      "A drawer or side panel where people check progress, read output, stop or retry tasks and steer a running agent",
    ],
    whenNotToUse: [
      "A small indicator in a header or status bar – use `TaskStatusPill`",
      "Only the tree of an agent and its sub-agents – use `AgentTree`",
      "Tool calls of the current turn – use `ToolGroup` or `SubagentTool` in the transcript",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between tasks in the list" },
      { keys: ["Enter", "Space"], action: "Opens the focused task in the detail pane" },
      { keys: ["Enter"], action: "In the steer field: sends the instruction; Shift+Enter adds a line" },
    ],
    accessibility: [
      "The list is a `listbox` labelled by `labels.title`, grouped into Running, Queued and Finished",
      "Task status is a text badge with an icon, and progress bars carry an `aria-label`",
      "In the narrow layout a Back button returns from a task, or from a subtask to its parent",
    ],
    motion: [
      "Elapsed times tick every second while a task runs, and a task that just finished is marked for 30 seconds",
      "Running tasks show an animated progress bar and a live output log in the detail",
    ],
    responsive: [
      "List and detail sit side by side from 720 px of the panel's width (`breakpoint`) and stack below that",
      "Below the breakpoint the list switches to a compact toolbar with search behind an icon; force it with `compact`",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`tasks` is the top level only; subtasks go in each task's `children` and open from the Subtasks tab",
      "Give the panel a height – both panes scroll inside it",
      "`selectedId` may point at a subtask; control it with `selectedId` and `onSelectedIdChange` to open a task from elsewhere",
      "`onSteer` shows the instruction field only for running tasks of kind `agent`",
    ],
  },
  TaskList: {
    whenToUse: [
      "A list of background tasks grouped into Running, Queued and Finished, with live elapsed time",
      "The list half of your own task screen when you lay out the detail yourself",
    ],
    whenNotToUse: [
      "List and detail together – use `BackgroundTasksPanel`",
      "A tree of an agent and its sub-agents – use `AgentTree`",
      "A one-line summary for a header – use `TaskStatusPill`",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between tasks" },
      { keys: ["Home", "End"], action: "Jumps to the first or last task" },
      { keys: ["Enter", "Space"], action: "Selects the focused task" },
      { keys: ["Enter", "Space"], action: "On a row's actions button: opens Stop, Retry and Remove" },
    ],
    accessibility: [
      "Tasks are a `listbox` with `aria-selected`; Running, Queued and Finished are labelled groups",
      "Finished tasks show a status badge with text, the subtask counter has an `aria-label`, and progress bars are labelled",
      "Blocked tasks say \"Blocked by\" and name the blockers in the description",
      "A failed action shows a dismissible `Alert` above the list",
    ],
    motion: [
      "Elapsed time of running tasks ticks every second",
      "A task that finished in the last 30 seconds gets an accent edge that fades out over 1.2 s; this fade is not turned off by `prefers-reduced-motion`",
    ],
    responsive: [
      "Titles and descriptions are cut to one line; elapsed time and progress stay at the end of the row",
      "`compact` puts search behind an icon and the kind filter in one ghost row, for narrow panes",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass top-level tasks only; `children` are counted on the row and shown in `TaskDetail`",
      "`startedAt` and `endedAt` drive the elapsed time – set `endedAt` when a task finishes",
      "Row actions appear only when allowed and handled: Stop for queued and running tasks, Retry for failed and cancelled, Remove for finished",
      "`maxVisible` keeps running tasks first and adds a \"Show all\" button for the rest; it is ignored while searching",
    ],
  },
  TaskDetail: {
    whenToUse: [
      "Everything about one background task: status, stats, error, output log, subtasks and messages between agents",
      "The detail half of your own task screen next to `TaskList`",
    ],
    whenNotToUse: [
      "List and detail together – use `BackgroundTasksPanel`",
      "Terminal output alone – use `ShellOutput`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "On the tab list: moves between Output, Subtasks and Messages" },
      { keys: ["Enter"], action: "In the steer field: sends the instruction; Shift+Enter adds a line" },
      { keys: ["Enter", "Space"], action: "On Stop or Retry: runs the action" },
    ],
    accessibility: [
      "Status is a badge with text and an icon, not color alone",
      "The progress bar carries an `aria-label` from `progress.label` or the task title",
      "The steer field is labelled by its placeholder text; a failed action shows a dismissible `Alert`",
    ],
    motion: [
      "While the task runs, the elapsed time ticks every second and the progress bar is animated",
      "Inside `AiKitProvider` Mantine transitions switch instantly with `prefers-reduced-motion`",
    ],
    responsive: [
      "Fills its pane; the title wraps, and stats wrap onto more lines when narrow",
      "The output log shows the last `outputLines` lines before \"Show all\"; expanded, it is held at `outputHeight` and follows new lines until scrolled up",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Subtasks come from `task.children` and messages from `task.messages`; their tabs appear only when non-empty",
      "Pass `allTasks` so `blockedBy` ids are shown as task titles",
      "`onSteer` is called with the task id and the text; the field shows only for running tasks of kind `agent`",
      "Use `key={task.id}` when switching tasks so the tab and the steer draft reset",
    ],
  },
  AgentTree: {
    whenToUse: [
      "Showing an agent and the sub-agents it started as a tree, with status, last activity and elapsed time",
      "Picking a subtask to open in a detail pane",
    ],
    whenNotToUse: [
      "A flat list of independent tasks – use `TaskList`",
      "Nested tool calls of one step in the transcript – use `ToolGroup`",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between visible nodes" },
      { keys: ["Right"], action: "Expands a node, or moves into its first child when already open" },
      { keys: ["Left"], action: "Collapses a node, or moves to its parent" },
      { keys: ["Space"], action: "Expands or collapses the focused node" },
      { keys: ["Enter"], action: "Selects the focused node" },
    ],
    accessibility: [
      "A Mantine `Tree` with `role=\"tree\"` and `treeitem` nodes, labelled by `labels.subtasks`",
      "The expand toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`",
      "Each node shows its status as a dot badge with text",
    ],
    motion: [
      "The chevron turns over 150 ms when a node opens; this turn is not turned off by `prefers-reduced-motion`",
      "Elapsed time ticks every second for running nodes",
    ],
    responsive: [
      "Titles and last activity are cut with an ellipsis; elapsed time stays at the end of the row",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass root tasks with nested `children`; every node needs a unique `id` across the tree",
      "All nodes start expanded – collapse some with `defaultCollapsedIds`",
      "`onSelect` gets the full `BackgroundTask`; keep `selectedId` in sync to highlight it",
    ],
  },
  TaskStatusPill: {
    whenToUse: [
      "A compact summary of background tasks in a header or status bar, such as \"2 running · 1 failed\"",
      "A button that opens the tasks drawer – pass `onOpen`",
    ],
    whenNotToUse: [
      "The tasks themselves – use `TaskList` or `BackgroundTasksPanel`",
      "The state of the agent in the current turn – use `AgentStatus`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "With `onOpen`: runs it" },
    ],
    accessibility: [
      "Without `onOpen` it is a badge with `role=\"status\"`, so changes in the counts are announced",
      "With `onOpen` it is a real button whose name is the summary text",
      "Failures are written as words (\"1 failed\") in addition to the danger color, and the spinner is `aria-hidden`",
    ],
    motion: [
      "Shows a small spinning loader while any task is running",
    ],
    responsive: [
      "Sized for one line; keep it in a toolbar slot that can grow with the text",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the same `tasks` as the panel; subtasks in `children` are counted unless `countSubtasks` is `false`",
      "With no tasks it renders nothing; set `showWhenEmpty` to show `labels.pillEmpty` instead",
      "If you already have counts from the server, pass `summary` and skip `tasks`",
    ],
  },
  TaskElapsed: {
    whenToUse: [
      "Showing how long a task has run, or ran, inside your own task row or header",
      "A live timer that ticks only while the task is running",
    ],
    whenNotToUse: [
      "Elapsed time of a whole agent turn – use `TurnSummary`",
      "A full task row with status and actions – use `TaskList`",
    ],
    accessibility: [
      "Plain text in a `span`, so it reads as part of the surrounding label",
      "A running timer carries `data-live`; it is not a live region, so screen readers don't announce every second",
    ],
    motion: [
      "No animation; the text updates once a second while the task runs",
    ],
    responsive: [
      "Inline text that takes the font of its parent; wrap it in an element with `font-variant-numeric: tabular-nums` to stop digits shifting",
    ],
    notesForAi: [
      "Pass an object with `status`, `startedAt` and optional `endedAt`; timestamps are numbers or `Date`s",
      "It ticks only while `status` is `running` and `endedAt` is unset – set `endedAt` when the task finishes",
      "Renders nothing when `startedAt` is missing",
    ],
  },
  AgentMessage: {
    whenToUse: [
      "A message one agent sent to another, with sender and recipient colors and a short summary",
      "The Messages tab of a task, or a log of coordination between sub-agents",
    ],
    whenNotToUse: [
      "A message from the person – use `UserMessage`",
      "The agent's answer to the person – render it in `MessageList` with `Markdown`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the show or hide button: expands or collapses the full content" },
    ],
    accessibility: [
      "The expand button carries `aria-expanded` and its text switches between `labels.showMessage` and `labels.hideMessage`",
      "Sender and recipient are named in text badges; the arrow between them is `aria-hidden`",
      "A message without a recipient says `labels.broadcast` in words",
    ],
    motion: [
      "The content unfolds with Mantine `Collapse`, which opens instantly with `prefers-reduced-motion` inside `AiKitProvider`",
      "The chevron turns over 150 ms; this turn is not turned off by `prefers-reduced-motion`",
    ],
    responsive: [
      "Names and time wrap onto a second line when narrow; long content wraps instead of overflowing",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`message.from` and `message.to` are `{ name, color }`; use the same color for an agent everywhere",
      "`summary` is always shown; the expand button appears only when `content` differs from it",
      "`timestamp` is a number or `Date`; change its format with `formatTime`",
    ],
  },
  ModelSettingsPanel: {
    whenToUse: [
      "A model settings screen: default model, reasoning effort, output style, usage and status in one layout",
      "Building the screen from the sections you have – each section appears only when its prop is passed",
    ],
    whenNotToUse: [
      "Switching models from the composer – use `ModelPicker`",
      "Reasoning effort in a toolbar – use `EffortSelector` with `variant=\"inline\"`",
      "A settings dialog with your own sections – use `SettingsLayout` or `SettingsModal`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves from the section navigation into the active section" },
      { keys: ["Enter", "Space"], action: "On a section in the navigation: opens it" },
    ],
    accessibility: [
      "Sections are a navigation of `NavLink`s with `aria-current=\"page\"` on the active one; when narrow it becomes a labelled `Select`",
      "The model select is tied to its row label through `htmlFor`",
      "The output style group is labelled by the section heading",
    ],
    motion: [
      "No motion of its own; controls inside use Mantine transitions, which switch instantly with `prefers-reduced-motion`",
    ],
    responsive: [
      "The section navigation sits beside the content from 720 px of the panel's width and turns into a select below that",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the child components' props as objects: `effort` for `EffortSelector`, `outputStyle` for `OutputStylePicker`, `usage` for `UsagePanel`, `status` for `StatusPanel`",
      "The Model section appears when `models` is non-empty or `effort` is set",
      "Pass `withTitle: false` in `usage` and `status` so their headings don't repeat the section name from the navigation",
      "Control the open section with `activeSection` and `onActiveSectionChange`, for example to open Usage from a link",
    ],
  },
  EffortSelector: {
    whenToUse: [
      "Choosing how hard the model reasons – low, medium, high, max or your own levels",
      "Turning extended thinking on and off next to the effort level",
      "A compact effort menu in the composer toolbar – `variant=\"inline\"`",
    ],
    whenNotToUse: [
      "Choosing the model itself – use `ModelPicker`",
      "Showing reasoning the model produced – use `ThinkingTool`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "In the segmented control: moves to the next or previous level" },
      { keys: ["Up", "Down"], action: "In the select or the inline menu: moves through levels" },
      { keys: ["Enter"], action: "Picks the highlighted level" },
      { keys: ["Esc"], action: "Closes the select or the inline menu" },
    ],
    accessibility: [
      "The segmented control and the select are labelled by the visible label through `aria-labelledby`",
      "The description of the selected level is an `aria-live=\"polite\"` region",
      "The inline button's `aria-label` includes the current level, and the current level in the menu has `aria-current` and a check",
    ],
    motion: [
      "The segmented control's indicator slides to the selected level; with `prefers-reduced-motion` it moves instantly",
      "The inline menu scales in over 220 ms inside `AiKitProvider`, without animation with `prefers-reduced-motion`",
    ],
    responsive: [
      "From 380 px of its own width (`breakpoint`) levels are a segmented control, below that a select",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Controlled only: `value` and `onChange` carry the level's `value` string",
      "The thinking switch renders only when `onThinkingChange` is passed; `thinking` alone shows nothing",
      "Pass your provider's levels as `levels`, ordered from least to most effort, each with `value`, `label` and optional `description`",
    ],
  },
  OutputStylePicker: {
    whenToUse: [
      "Choosing how answers are written – concise, explanatory, learning or your own styles – with a sample for each",
      "An output style section in settings or onboarding",
    ],
    whenNotToUse: [
      "Choosing a model or effort – use `ModelPicker` or `EffortSelector`",
      "Choosing a chat mode – use `ModeSelector`",
    ],
    keyboard: [
      { keys: ["Up", "Down", "Left", "Right"], action: "Moves to the next or previous style and selects it" },
      { keys: ["Tab"], action: "Moves into and out of the group" },
    ],
    accessibility: [
      "A `radiogroup` of radio cards, each with `role=\"radio\"` and `aria-checked`",
      "Named by `label`, or by another element through `labelledBy` when the heading lives outside",
      "The selected card has a radio dot and an accent border, not only a color change",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "One column by default, two from 440 px and three from 760 px of the container's width",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`styles` is an array of `{ id, name, description, example? }`; `value` and `onChange` carry the `id`",
      "Hide the samples with `withExamples={false}` when space is tight",
      "Give the group a name: pass `label`, or `labelledBy` with the id of your section heading",
    ],
  },
  UsagePanel: {
    whenToUse: [
      "Showing tokens and cost for a day, week or month, with plan limits, a split by model and a split by day",
      "A usage section in settings or an account page",
    ],
    whenNotToUse: [
      "How full the context window is right now – use `ContextUsage` or `ContextBreakdown`",
      "Tokens and time of one turn – use `TurnSummary`",
      "Warning before spending more – use `SpendThresholdNotice`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "In the period switch: moves between day, week and month" },
    ],
    accessibility: [
      "The period switch is labelled by `labels.periodLabel`; section titles are headings",
      "Each limit bar is labelled with the limit name, and the numbers and percent are written next to it",
      "Daily bars carry the day and token count in their `aria-label`; the per-model bars are `aria-hidden` because the table already has the numbers",
      "While loading, the skeleton container has `aria-busy`; an error is an `Alert` with a Retry button",
    ],
    motion: [
      "The period switch's indicator slides; with `prefers-reduced-motion` it moves instantly",
    ],
    responsive: [
      "Totals sit in two columns, three from 520 px of the container's width",
      "Below 420 px the cost column of the model table folds under the token count",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The period switch appears only with `onPeriodChange`; fetch new data when it changes and pass it back",
      "Limit bars turn yellow at `warnAt` and red at `dangerAt` of the limit (0.75 and 0.9 by default)",
      "Set `resetsAt` on a limit to show \"Resets in …\"; pass `now` in tests so the countdown is stable",
      "With no tokens, limits, models or days it shows an empty state instead of zeros",
    ],
  },
  StatusPanel: {
    whenToUse: [
      "An environment summary: version, model, account, working directory, MCP servers, memory files and context usage",
      "A status screen with maintenance actions such as Doctor or Log out – pass `actions`",
    ],
    whenNotToUse: [
      "The full MCP server list with details – use `McpServerList` or `McpSettingsPanel`",
      "Editing memory files – use `MemoryPanel`",
      "A detailed view of what fills the context – use `ContextBreakdown`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On an action button: runs it" },
    ],
    accessibility: [
      "Rows are a Mantine `DataList`, so each label is paired with its value",
      "MCP server counts are status badges with text, such as \"2 running\", not only colored dots",
      "A running action shows a loader on its button and disables the others; a failure shows an `Alert`",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "Labels sit beside values, 160 px wide; below 400 px of the panel's width they stack above them",
      "Long paths wrap instead of overflowing",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Every row is optional and appears only when its prop is set; add your own rows with `items`",
      "`context` takes `used`, `total`, optional `segments` and `onCompact`, the same data as `ContextUsage`",
      "`actions` handlers can return promises – the button shows a loader until they settle",
    ],
  },
  MemoryPanel: {
    whenToUse: [
      "A screen for the agent's memory files by scope – user, project, local and agent – with a Markdown preview",
      "Letting people edit memory in place – pass `onSave`",
      "Opening a file from a \"Saved to memory\" notice – control `selectedId`",
    ],
    whenNotToUse: [
      "The notice in the transcript that something was saved – use `MemoryNotice`",
      "Only one file in your own layout – use `MemoryFileDetail`",
      "A summary of loaded memory files – use `StatusPanel` with `memoryFiles`",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between files" },
      { keys: ["Home", "End"], action: "Jumps to the first or last file" },
      { keys: ["Enter", "Space"], action: "Opens the focused file" },
      { keys: ["Esc"], action: "Closes the discard-changes confirmation" },
    ],
    accessibility: [
      "Files are a `listbox` labelled by `labels.list` and grouped by scope under labelled headings",
      "Each row's actions button names the file, such as \"File actions: ~/.agent/AGENTS.md\"",
      "Leaving the editor with unsaved changes asks for confirmation in a dialog",
    ],
    motion: [
      "No motion of its own; the confirmation and menus use Mantine transitions, which switch instantly with `prefers-reduced-motion`",
    ],
    responsive: [
      "List and detail sit side by side from 720 px of the panel's width (`breakpoint`); below that they stack with a Back button",
      "Give the panel a height through `style` or its container – both panes scroll inside it",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`files` is an array of `MemoryFile` (`id`, `scope`, `path`, `content`, optional `updatedAt`, `agentName`)",
      "Edit appears only with `onSave`; a rejected promise keeps the editor open with the message",
      "New file and Open location appear only with `onCreate` and `onOpenLocation`",
      "Pass `now` in tests so relative update times don't change between runs",
    ],
  },
  MemoryFileDetail: {
    whenToUse: [
      "One memory file in your own layout: name, scope, path and rendered Markdown, with an inline editor",
      "A detail pane next to your own file list",
    ],
    whenNotToUse: [
      "The full memory screen with the file list – use `MemoryPanel`",
      "The transcript notice for a saved memory – use `MemoryNotice`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Edit, Open location, Cancel or Save: runs the action" },
    ],
    accessibility: [
      "The file name is a heading, and the scope is a text badge",
      "The editor is a labelled `Textarea`; Save stays disabled until the content changes",
      "A failed save shows an `Alert` with the message under the editor",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "Long names and paths wrap instead of overflowing; the editor grows with its content",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The host owns edit mode: set `editing`, open it from `onEdit`, close it from `onCancelEdit` and `onSaved`",
      "The editor starts from `file.content` when it mounts – remount with a new `key` to start over",
      "Edit is shown only when both `onEdit` and `onSave` are passed",
      "Use `onDirtyChange` to warn before people leave with unsaved changes",
    ],
  },
  CommandsHelp: {
    whenToUse: [
      "A help screen that lists slash commands and keyboard shortcuts with search and groups",
      "Letting people insert a command into the composer from the list – pass `onCommandSelect`",
    ],
    whenNotToUse: [
      "Running commands from a quick launcher – use `CommandPalette`",
      "Suggesting commands while typing `/` in the composer – use `InputPopover`",
      "One shortcut next to a control – use `ShortcutHint`",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "On the tab list: switches between Commands and Shortcuts" },
      { keys: ["Enter", "Space"], action: "With `onCommandSelect`: picks the focused command" },
    ],
    accessibility: [
      "The search field is labelled and has a labelled clear button",
      "Each group is a `role=\"group\"` named after the group",
      "With `onCommandSelect` commands are real buttons; without it they are plain text",
    ],
    motion: [
      "No motion of its own",
    ],
    responsive: [
      "Fills its container; descriptions wrap and shortcut hints stay on the right",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`commands` items are `{ name, description, args?, group?, shortcut? }`; `name` is without the slash",
      "The Shortcuts tab appears only when `shortcuts` is non-empty; shortcut `keys` is a string or an array",
      "Groups follow the `group` field; while searching, results show as one ungrouped list",
    ],
  },
  AiKitProvider: {
    whenToUse: [
      "Around every kit component, inside your `MantineProvider`, to apply the kit's look to that subtree only",
      "Setting accent, radius, density, look and color scheme once for the whole chat",
      "Remembering theme choices between visits – pass `persistKey`",
    ],
    whenNotToUse: [
      "A settings UI for those choices – put `AiKitThemeCustomizer` inside the provider",
      "Theming your own app outside the chat – keep using your `MantineProvider` theme",
    ],
    accessibility: [
      "Adds no roles or labels of its own; it only scopes theme and tokens",
      "Sets `respectReducedMotion` in the kit theme, so Mantine transitions inside switch instantly for people who ask for less motion",
    ],
    motion: [
      "No motion of its own; with `prefers-reduced-motion` it swaps the kit's appear animation for a plain fade and stops dropdown scaling",
    ],
    responsive: [
      "Scopes the theme to its subtree and its portals; host components outside keep the host theme",
      "`colorScheme` is the exception – it changes the scheme of the whole app through `useMantineColorScheme`",
      "Use `AiKitHostScope` to render host UI with the host theme inside a kit subtree",
    ],
    notesForAi: [
      "Render it inside your `MantineProvider`, never instead of it",
      "Change settings at runtime with `useAiKitTheme().setSettings`; with `persistKey` changes are saved to localStorage",
      "`tokens` overrides `--ae-*` variables by name without the prefix, and wins over the settings",
      "Nested providers each get their own scope, so two chats on one page can look different",
    ],
  },
  AiKitThemeCustomizer: {
    whenToUse: [
      "An appearance section where people pick the chat's color, radius, density and light or dark mode",
      "Previewing a choice while hovering it before it is saved – set `preview`",
    ],
    whenNotToUse: [
      "Setting the theme in code – pass props to `AiKitProvider`",
      "A general settings screen – wrap this inside `SettingsLayout` or `SettingsModal` with your other sections",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between options and the Reset button" },
      { keys: ["Enter", "Space"], action: "Picks the focused option, or resets" },
    ],
    accessibility: [
      "Each section is a `role=\"group\"` labelled by its title",
      "Options are buttons with `aria-pressed` on the selected one, and color options also show the color name",
      "The Reset icon button has an `aria-label` and a tooltip",
    ],
    motion: [
      "No motion of its own; with `preview`, focusing or hovering an option shows it live and leaving restores the stored theme",
    ],
    responsive: [
      "Options wrap onto more lines in a narrow container",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Without `value` and `defaultValue` it reads and changes the nearest `AiKitProvider` – usually all you need",
      "Pass `value` and `onChange` to drive the provider's props yourself",
      "Hide a section with `sections`, for example `{ mode: false }` when your app owns the color scheme",
      "`preview` works only with a provider above it",
    ],
  },
  ChatLauncher: {
    whenToUse: [
      "A floating chat button in a page corner that opens a chat panel without leaving the page",
      "A support widget with several contact options that fan out from the button – pass `actions`",
      "Keeping the chat's state while the panel is closed",
    ],
    whenNotToUse: [
      "A chat that is the main content of the page – render `AgentChat` in the layout",
      "A chat docked beside other content – use `ChatInspectorLayout`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the button: opens the panel, or shows the actions" },
      { keys: ["Esc"], action: "Closes the panel while focus is inside it, or hides the actions" },
      { keys: ["Tab"], action: "Moves through the panel; the panel is not modal, so focus can leave it" },
    ],
    accessibility: [
      "The panel is a non-modal `dialog` named by its `title`, or by `labels.panel` when the title is not text",
      "The button has `aria-expanded` and `aria-controls` pointing at the panel or the actions",
      "The unread count is part of the button's accessible name, not only the red badge",
      "Opening moves focus into the panel, and closing from inside returns it to the button",
    ],
    motion: [
      "The panel scales and fades from its corner over 200 ms and closes over 150 ms",
      "Actions fan out one after another, or all at once with `actionsMotion=\"together\"`; `pulse` and `iconAnimation` add looping effects on the closed button",
      "With `prefers-reduced-motion` the panel, actions, pulse and icon animations switch instantly or stop",
    ],
    responsive: [
      "The panel is `panelWidth` by `panelHeight`, never larger than the viewport, and opens full screen below `fullScreenBreakpoint` (520 px) or when it doesn't fit",
      "In full screen inside a portal the page behind stops scrolling",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Put `AgentChat` in `children`; with `keepMounted` (the default) it keeps its state while closed",
      "Control it with `opened` and `onOpenedChange` when something else on the page opens the chat",
      "An action with `opensChat` opens the panel after its `onClick`; other actions only run `onClick`",
      "It renders in a portal by default; set `withinPortal={false}` to position it inside a transformed container",
    ],
  },
};
