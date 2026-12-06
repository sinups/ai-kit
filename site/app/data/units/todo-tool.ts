import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

const STEPS_CODE = `const todos = [
  { id: "read", content: "Read the bug report", status: "completed" },
  { id: "repro", content: "Reproduce the crash", status: "completed" },
  { id: "patch", content: "Patch the checkout form", status: "in_progress", activeForm: "Editing" },
  { id: "note", content: "Write the release note", status: "pending" },
  { id: "pr", content: "Open a pull request", status: "pending" },
];`;

export const docs: UnitDocs = [
  {
    name: "TodoTool",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { TodoTool, type ChatStatus, type ToolPart } from "@sinups/ai-kit";

export function Example({ part, status }: { part: ToolPart; status: ChatStatus }) {
  return (
    <TodoTool
      part={part}
      chatStatus={status}
      title="Fix the checkout crash"
      agent={{ name: "Claude Code" }}
    />
  );
}

const part = {
  type: "tool-TodoWrite",
  toolCallId: "todo-1",
  state: "output-available",
  input: {
    todos: [
      { id: "read", content: "Read the bug report", status: "completed", durationMs: 8000 },
      {
        id: "patch",
        content: "Patch the checkout form",
        status: "in_progress",
        activeForm: "Editing",
        durationMs: 24000,
        substeps: [
          { id: "found", content: "Found the empty-cart case", meta: "cart.ts:142" },
          { id: "suite", content: "Running the test suite", status: "in_progress", meta: "182/214" },
        ],
      },
      { id: "pr", content: "Open a pull request", status: "pending", needsApproval: true },
    ],
  },
  output: { oldTodos: [] },
};`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Render a `tool-TodoWrite` part as the agent's checklist, or a run of steps the host tracks itself. Todos come from `part.input.todos` (or `part.output.newTodos`) as `{ content, status, id?, activeForm?, blockedBy?, owner?, description?, durationMs?, needsApproval?, substeps? }` with `status` of `pending`, `in_progress` or `completed`. Optional fields are additive: `description` is a second muted line, `durationMs` is shown on the right (`1.3s`, `34s`), `needsApproval` gives a pending todo a dashed ring and an Approval badge until it is completed, and `substeps` (`{ id?, content, status?, meta? }`, `completed` by default) are listed under their todo with a fact on the right. `agent` adds a chip with the agent's name to the header and `renderIcon(todo, index)` puts an icon before each todo. Every todo gets a status mark, the marks are joined by a line in the Modern look, and the todo in progress shows its `activeForm` on the right. `title` adds a header with the name of the work and a counter of finished todos. `maxVisible` keeps a long list short: todos in progress stay, the rest is summarised next to a Show all button, which `expanded` and `onExpandedChange` control from outside. Pass `chatStatus` from `useChat()`: with it the component tells a list that is still being written from a call that was interrupted, stops the spinner once the turn is over, and plays the check of a todo that has just been finished. A failed call (`state: \"output-error\"`) shows `part.errorText` under the list. Put the previous list in `part.output.oldTodos` so an update is told from a new list. All text comes from `labels` or `ChatLabelsProvider` (`todoTool`).",
      },
      {
        type: "example",
        title: "Run trail: agent, icons, durations, sub-steps and approval",
        previewId: "TodoTool/trail",
        code: `import type { ReactNode } from "react";
import {
  IconBrandGithub,
  IconBrandNotion,
  IconBrandVercel,
  IconBug,
  IconSparkles,
} from "@tabler/icons-react";
import { TodoTool, type ChatStatus, type TodoItem } from "@sinups/ai-kit";

const todos: TodoItem[] = [
  { id: "read", content: "Read the bug report", status: "completed", durationMs: 8000 },
  { id: "repro", content: "Reproduce the crash", status: "completed", durationMs: 34000 },
  {
    id: "patch",
    content: "Patch the checkout form",
    status: "in_progress",
    activeForm: "Editing",
    durationMs: 24000,
    substeps: [
      { id: "found", content: "Found the empty-cart case", meta: "cart.ts:142" },
      { id: "guard", content: "Added a guard and 2 tests", meta: "+18 −3" },
      { id: "suite", content: "Running the test suite", status: "in_progress", meta: "182/214" },
    ],
  },
  { id: "note", content: "Write the release note", status: "pending" },
  { id: "pr", content: "Open a pull request", status: "pending", needsApproval: true },
];

const icons: Record<string, ReactNode> = {
  read: <IconBug />,
  repro: <IconBrandVercel />,
  patch: <IconBrandGithub />,
  note: <IconBrandNotion />,
  pr: <IconBrandGithub />,
};

const agent = { name: "Claude Code", icon: <IconSparkles size={12} /> };

export function Example({ status }: { status: ChatStatus }) {
  return (
    <TodoTool
      title="Fix the checkout crash"
      agent={agent}
      renderIcon={(todo) => (todo.id ? icons[todo.id] : null)}
      chatStatus={status}
      part={{ type: "tool-TodoWrite", toolCallId: "todo-1", state: "input-available", input: { todos } }}
    />
  );
}`,
      },
      {
        type: "example",
        title: "Execution plan: descriptions and timings",
        previewId: "TodoTool/plan",
        code: `import type { ReactNode } from "react";
import {
  IconChartBar,
  IconFileText,
  IconMail,
  IconPresentation,
  IconSparkles,
} from "@tabler/icons-react";
import { TodoTool, type ChatStatus, type TodoItem } from "@sinups/ai-kit";

const steps: TodoItem[] = [
  { id: "revenue", content: "Pull Q3 revenue and ARR", description: "Monthly revenue, ARR and net retention · stripe.query", status: "completed", durationMs: 1300 },
  { id: "launches", content: "Summarize product launches", description: "Shipped projects and adoption · linear.search", status: "in_progress", activeForm: "Searching", durationMs: 4200 },
  { id: "memo", content: "Draft the board memo", description: "One page, wins, risks and asks · docs.write", status: "pending" },
  { id: "slides", content: "Build the KPI slides", description: "Six charts in the board template · slides.create", status: "pending" },
  { id: "send", content: "Send the draft to Maya for review", description: "gmail.draft", status: "pending", needsApproval: true },
];

const icons: Record<string, ReactNode> = {
  revenue: <IconChartBar />,
  launches: <IconSparkles />,
  memo: <IconFileText />,
  slides: <IconPresentation />,
  send: <IconMail />,
};

export function Example({ status }: { status: ChatStatus }) {
  return (
    <TodoTool
      title="Prepare the Q3 board update"
      renderIcon={(todo) => (todo.id ? icons[todo.id] : null)}
      chatStatus={status}
      part={{ type: "tool-TodoWrite", toolCallId: "plan-run", state: "input-available", input: { todos: steps } }}
    />
  );
}`,
      },
      {
        type: "example",
        title: "With a title and a counter",
        previewId: "TodoTool/new",
        code: `${STEPS_CODE}

<TodoTool
  title="Fix the checkout crash"
  part={{ type: "tool-TodoWrite", toolCallId: "todo-1", state: "output-available", input: { todos }, output: { oldTodos: [] } }}
/>`,
      },
      {
        type: "example",
        title: "Without a title",
        previewId: "TodoTool/plain",
        code: `<TodoTool part={{ type: "tool-TodoWrite", toolCallId: "todo-1", state: "output-available", input: { todos } }} />`,
      },
      {
        type: "example",
        title: "Running: a todo is finished while the answer streams",
        previewId: "TodoTool/live",
        code: `const { messages, status } = useChat();

<TodoTool title="Fix the checkout crash" part={latestTodoPart} chatStatus={status} />`,
      },
      {
        type: "example",
        title: "Single update",
        previewId: "TodoTool/single",
        code: `<TodoTool
  part={{
    type: "tool-TodoWrite",
    toolCallId: "todo-2",
    state: "output-available",
    input: { todos: after },
    output: { oldTodos: before },
  }}
/>`,
      },
      {
        type: "example",
        title: "Everything done",
        previewId: "TodoTool/multiple",
        code: `<TodoTool
  part={{
    type: "tool-TodoWrite",
    toolCallId: "todo-3",
    state: "output-available",
    input: { todos: todos.map((todo) => ({ ...todo, status: "completed" })) },
    output: { oldTodos: todos },
  }}
/>`,
      },
      {
        type: "example",
        title: "Owners and blockers",
        previewId: "TodoTool/team",
        code: `const todos = [
  { id: "brief", content: "Read the brief", status: "completed", owner: { name: "lead", color: "blue" } },
  { id: "api", content: "Add the discounts API", status: "in_progress", activeForm: "Writing the handler", owner: { name: "backend", color: "teal" } },
  { id: "ui", content: "Discount field in the invoice form", status: "in_progress", owner: { name: "ui", color: "grape" } },
  { id: "tests", content: "Integration tests", status: "pending", blockedBy: ["api", "ui"] },
  { id: "docs", content: "Update API docs", status: "pending", blockedBy: ["api"] },
];

<TodoTool title="Discounts in invoices" part={{ type: "tool-TodoWrite", state: "output-available", input: { todos } }} />`,
      },
      {
        type: "example",
        title: "Long list: maxVisible and Show all",
        previewId: "TodoTool/limit",
        code: `<TodoTool maxVisible={3} part={part} />

const [expanded, setExpanded] = useState(false);
<TodoTool maxVisible={3} expanded={expanded} onExpandedChange={setExpanded} part={part} />`,
      },
      {
        type: "example",
        title: "Empty: the list is still being written",
        previewId: "TodoTool/pending",
        code: `<TodoTool
  chatStatus="streaming"
  part={{ type: "tool-TodoWrite", toolCallId: "todo-4", state: "input-streaming", input: {} }}
/>`,
      },
      {
        type: "example",
        title: "Error",
        previewId: "TodoTool/error",
        code: `<TodoTool
  part={{
    type: "tool-TodoWrite",
    toolCallId: "todo-5",
    state: "output-error",
    input: { todos },
    errorText: "Could not write .agent/todos.json: the file is locked by another session",
  }}
/>`,
      },
      {
        type: "example",
        title: "Interrupted",
        previewId: "TodoTool/interrupted",
        code: `<TodoTool
  chatStatus="ready"
  part={{ type: "tool-TodoWrite", toolCallId: "todo-6", state: "input-available", input: { todos } }}
/>`,
      },
      {
        type: "example",
        title: "Long text in a narrow column",
        previewId: "TodoTool/long",
        code: `<TodoTool title="Fix the checkout crash for customers with an empty cart" part={longPart} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  TodoTool: {
    whenToUse: [
      "`tool-TodoWrite` parts – the agent's checklist with pending, in-progress and done items",
      "Long-running work where people want to see what is left without reading the whole transcript",
      "Plans with dependencies or owners – `blockedBy` and `owner` render next to each item",
      "One pinned list for the whole run: pass the latest part, `chatStatus` and a `title`",
      "A run trail the host builds from its own events: steps with service icons (`renderIcon`), timings (`durationMs`), sub-steps of the current step (`substeps`), a step waiting for a person (`needsApproval`) and the agent chip (`agent`)",
      "An execution plan shown while it runs: `description` for what each step does and which tool it calls",
    ],
    whenNotToUse: [
      "A plan document waiting for approval – use `PlanTool`",
      "Background jobs with their own lifecycle – use `TaskList`",
      "Steps of an onboarding or a setup the person completes themselves – use `ProgressTracker` or `SetupGuide`",
      "The approval itself – `needsApproval` only marks the step; ask with `ToolApprovalCard` or `ToolApprovalFooter` and clear the flag when the person answers",
      "Every tool call of a run with its input and output – use `ToolGroup` or `ToolCallCard`; give the todo a `substeps` summary instead",
      "A step that failed and can be retried from that point – the list has no failed state; show the error with `ErrorMessage` next to it",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the Show all button (with `maxVisible`); the todos themselves are not focusable" },
      { keys: ["Enter", "Space"], action: "On Show all: shows or hides the rest of the list; focus stays on the button" },
    ],
    accessibility: [
      "The todos are an ordered list named by `title` (or `labels.listLabel`); each item ends with its status in hidden text – `labels.statusCompleted`, `statusInProgress`, `statusPending`",
      "The todo in progress has `aria-current=\"step\"`; the counter reads as `labels.progress` (`2 of 5 done`)",
      "A todo that changes status while the list is on screen is announced in a polite live region",
      "Show all has `aria-expanded`; blocked items say so in text (`labels.blockedBy` followed by the blocking items)",
      "A todo with `needsApproval` reads `labels.statusNeedsApproval` (`Waiting for approval`) instead of its status and shows `labels.needsApproval` as a badge; its ring is dashed, so the state does not rely on color",
      "Sub-steps are a nested list inside their todo; each ends with its status in hidden text and the one in progress has `aria-current=\"step\"`",
      "Icons from `renderIcon` and the agent icon are decorative (`aria-hidden`); the agent name is text",
      "Status is never color alone: each status has its own mark, and in the Default look done items are struck through",
      "Modern look: text keeps 4.5:1, so finished and pending todos share one muted color and differ by the mark; the Default look keeps its earlier colors for todo text, blocker notes and the Show all summary",
    ],
    motion: [
      "When a todo becomes done, its mark pops in (380ms) and the check is drawn (320ms); only the todo that changed moves",
      "Text, mark and line colors change in 300ms",
      "Modern look: the todo in progress has a spinner (800ms a turn) while the turn is live; it stands still once `chatStatus` is no longer `streaming`",
      "While the list has no items yet, a shimmer line holds its place",
      "Sub-step dots change color in 300ms; nothing else in the new parts moves",
      "With `prefers-reduced-motion` the pop, the draw, the spinner and the shimmer are off; colors still change",
    ],
    responsive: [
      "Items wrap onto several lines and long words break; owner badges and blocker notes flow under the text",
      "`activeForm` takes at most 40% of the row and is cut with an ellipsis; the title is cut the same way",
      "Durations, the Approval badge and the agent chip never shrink; descriptions and sub-step text wrap, sub-step `meta` takes at most 40% and is cut",
      "Modern look: icons sit in 20px round tiles, sub-step rows are 24px",
      "Modern look: rows are 32px and 40px on touch screens; Show all is 40px tall on touch screens in both looks",
      "`maxVisible` keeps long lists short and shows in-progress items first",
      "The list takes the width of its container – in a wide transcript give it a column of 360–420px",
    ],
    notesForAi: [
      "Items come from `part.input.todos` or `part.output.newTodos` as `{ content, status: 'pending' | 'in_progress' | 'completed', id?, activeForm?, blockedBy?, owner? }`",
      "Put the previous list in `part.output.oldTodos` so the card can tell a new list from an update",
      "Give items a stable `id` – it is the React key, what `blockedBy` refers to and how changes are matched after a reorder",
      "Pass `chatStatus` from `useChat().status`; do not drive the spinner or the check with timers – they follow the statuses in the part",
      "`activeForm` is shown only for the todo in progress; keep it to one or two words (`Editing`, `Running tests`)",
      "Use `title` for the name of the task, not for a status; the counter is computed from the statuses",
      "Translate through `labels` or `ChatLabelsProvider` `todoTool`: `creating`, `updating`, `listLabel`, the `status*` labels (`statusCompleted`, `statusInProgress`, `statusPending`, `statusNeedsApproval`), `needsApproval`, `progress(completed, total)`, `error`, `interrupted`, `blockedBy`, `showAll`, `showLess` and the `hidden*` words",
      "`durationMs`, `needsApproval`, `substeps`, `description`, `agent` and `renderIcon` are host data: fill them from your run events (tool start and finish times, approval requests), not from what the model writes into `TodoWrite`",
      "Update `durationMs` of the running todo from your own clock if you want it to tick; the component only formats it (`formatToolDuration`: tenths under 10s)",
      "Pass `substeps` for the todo in progress and drop them once it is done, or the finished part of the list grows long; `substeps[].status` defaults to `completed`",
      "Set `needsApproval` while the approval request is open and clear it when it is answered; a completed todo ignores it",
      "`renderIcon` returns a 16px icon (svg or img); return `null` for todos without one. Return elements that do not change between renders – look them up in a module-level record (`icons[todo.id]`) instead of creating `<IconX />` inside the function, or every row re-renders on each update",
      "Pass `labels` as a stable object (a module constant or `useMemo`); an inline `labels={{ … }}` re-renders every row on each render of the parent",
      "Durations are formatted with the `durationUnits` of `ChatLabelsProvider`, the same units GenericTool and McpTool use, so translate them once there",
      "`chatStatus` takes the `ChatStatus` of `useChat()`: `submitted`, `streaming`, `ready` or `error`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TodoTool",
      description:
        "Fix: Durations are written with the `durationUnits` of `ChatLabelsProvider`, like GenericTool and McpTool (they were always English). The Approval badge is hidden from screen readers, since the status line already says the todo waits for approval. Modern look, dark: the icon tile takes the popover surface so it stands apart from the card",
    },
    {
      name: "TodoTool",
      description:
        "Modern look: the list is a card with 32px rows (40px on touch), 16px status marks joined by a line that turns accent under finished todos, a spinner for the todo in progress and no strike-through. New `title` prop adds a header with a `2/5` counter; `expanded`, `defaultExpanded` and `onExpandedChange` control Show all. Both looks: `activeForm` is now shown next to the todo in progress; the list is an `ol` whose items read out their status, with `aria-current` on the current one and a live region for changes; a failed call shows its error and an interrupted one says so instead of an endless placeholder; a todo that has just been finished pops and draws its check, and colors change in 300ms; the todo in progress is no longer dimmed while the answer streams; changes are matched by `id`; placeholder texts moved to `labels`",
    },
    {
      name: "TodoTool",
      description:
        "New optional data for run trails and execution plans: `description`, `durationMs`, `needsApproval` and `substeps` on a todo, an `agent` chip in the header and `renderIcon` for an icon before each todo. New labels `needsApproval` and `statusNeedsApproval`. Lists without these fields look as before",
    },
  ],
  components: ["TodoTool"],
};

export const heights: UnitHeights = {
  "todo-tool": "440px",
  "TodoTool/trail": "460px",
  "TodoTool/plan": "clamp(460px, calc(520px - 10vw), 490px)",
  "TodoTool/new": "max(340px, calc(381px - 5vw))",
  "TodoTool/plain": "max(300px, calc(351px - 5vw))",
  "TodoTool/live": "max(400px, calc(465px - 5vw))",
  "TodoTool/single": "max(290px, calc(321px - 5vw))",
  "TodoTool/multiple": "max(290px, calc(321px - 5vw))",
  "TodoTool/team": "max(500px, calc(568px - 5vw))",
  "TodoTool/limit": "max(320px, calc(365px - 5vw))",
  "TodoTool/pending": "140px",
  "TodoTool/error": "max(370px, calc(421px - 5vw))",
  "TodoTool/interrupted": "300px",
  "TodoTool/long": "max(400px, calc(441px - 5vw))",
};
