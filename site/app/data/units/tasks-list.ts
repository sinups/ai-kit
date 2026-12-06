import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "BackgroundTasksPanel",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { BackgroundTasksPanel, type BackgroundTask } from "@sinups/ai-kit";

declare const runner: {
  stop: (taskId: string) => Promise<void>;
  retry: (taskId: string) => Promise<void>;
  remove: (taskId: string) => void;
};

export function Tasks({ tasks }: { tasks: BackgroundTask[] }) {
  return (
    <div style={{ height: 600 }}>
      <BackgroundTasksPanel
        tasks={tasks}
        onStop={(task) => runner.stop(task.id)}
        onRetryTask={(task) => runner.retry(task.id)}
        onRemove={(task) => runner.remove(task.id)}
      />
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Monitor background work of an agent session: shell commands, subagents, remote jobs and workflows. `TaskList` and `TaskDetail` sit side by side in `MasterDetail` from 720px of width; narrower, the detail replaces the list with a back action. The selected task can be a subtask, controlled with `selectedId` or uncontrolled with `defaultSelectedId`. `BackgroundTasksDrawer` opens the same panel in a drawer that slides from the bottom on small screens, usually from a `TaskStatusPill`; it takes every prop of the panel plus `opened`, `onClose`, `title`, `size` (720 by default) and `narrowQuery`. A task is `{ id, kind, title, status }` with `kind` one of `shell`, `agent`, `remote`, `workflow` and `status` one of `queued`, `running`, `completed`, `failed`, `cancelled`; optional fields are `description`, `startedAt`, `endedAt`, `progress`, `tokens`, `toolUses`, `lastActivity`, `output`, `error`, `exitCode`, `blockedBy`, `owner`, `messages` and `children`.",
      },
      {
        type: "example",
        title: "Wide",
        previewId: "BackgroundTasksPanel/wide",
        code: `<BackgroundTasksPanel tasks={tasks} onStop={stop} onRetryTask={retry} onRemove={remove} defaultSelectedId="review-agent" />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "BackgroundTasksPanel/narrow",
        code: `<div style={{ width: 360, height: 600 }}>
  <BackgroundTasksPanel tasks={tasks} onStop={stop} onRetryTask={retry} onRemove={remove} />
</div>`,
      },
      {
        type: "example",
        title: "A failed task opened from outside",
        previewId: "BackgroundTasksPanel/failed",
        code: `<div style={{ width: 360, height: 560 }}>
  <BackgroundTasksPanel
    tasks={tasks}
    selectedId={selectedId}
    onSelectedIdChange={setSelectedId}
    onStop={stop}
    onRetryTask={retry}
  />
</div>`,
      },
      {
        type: "example",
        title: "Header, a short list and instructions to a running agent",
        previewId: "BackgroundTasksPanel/steer",
        code: `<BackgroundTasksPanel
  tasks={tasks}
  defaultSelectedId="review-agent"
  maxVisible={4}
  header={<Text size="sm" fw={500}>Background tasks</Text>}
  onStop={stop}
  onRetryTask={retry}
  onRemove={remove}
  onSteer={(taskId, text) => runner.steer(taskId, text)}
/>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "BackgroundTasksPanel/states",
        code: `<>
  <BackgroundTasksPanel tasks={[]} loading />
  <BackgroundTasksPanel tasks={[]} error="Could not reach the task runner" onRetry={reload} />
  <BackgroundTasksPanel tasks={[]} />
</>`,
      },
      {
        type: "example",
        title: "Drawer from a status pill",
        previewId: "BackgroundTasksPanel/drawer",
        code: `<>
  <TaskStatusPill tasks={tasks} onOpen={open} />
  <BackgroundTasksDrawer opened={opened} onClose={close} tasks={tasks} onStop={stop} onRetryTask={retry} onRemove={remove} />
</>`,
      },
    ],
  },
  {
    name: "TaskList",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { useState } from "react";
import { SegmentedControl, Stack } from "@mantine/core";
import { IconSparkle } from "@tabler/icons-react";
import { TaskList, type BackgroundTask } from "@sinups/ai-kit";

export function AgentInbox({
  tasks,
  stop,
  retry,
  remove,
}: {
  tasks: BackgroundTask[];
  stop: (task: BackgroundTask) => Promise<void>;
  retry: (task: BackgroundTask) => Promise<void>;
  remove: (task: BackgroundTask) => void;
}) {
  const [layout, setLayout] = useState<"board" | "list">("board");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <Stack gap="sm">
      <SegmentedControl
        size="xs"
        variant="tray"
        value={layout}
        onChange={(value) => setLayout(value as "board" | "list")}
        aria-label="Layout"
        data={[
          { value: "board", label: "Board" },
          { value: "list", label: "List" },
        ]}
      />
      <TaskList
        tasks={tasks}
        layout={layout}
        renderIcon={() => <IconSparkle size={16} fill="currentColor" />}
        selectedId={selectedId}
        onSelect={(task) => setSelectedId(task.id)}
        onStop={stop}
        onRetryTask={retry}
        onRemove={remove}
      />
    </Stack>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "List background tasks grouped into Running, Queued and Finished, with kind icon, status, live elapsed time, last activity, progress and subtask count. Search and a kind filter (shown when tasks have more than one kind) narrow the list. Stop, Retry and Remove appear only when their callbacks are set and the task status allows them. Handles loading, error and empty states. In the Modern look every task is a card in the lane of its group and ends with a status line: a mark, the status word, the elapsed time, then progress, subtasks and tool calls. `layout=\"board\"` puts the three groups side by side as lanes that wrap under each other below about 300px per lane in Default and 220px in Modern (`--ae-task-list-lane-min-width`); it stays one listbox, so Up and Down run from the end of one lane into the next. `layout=\"rows\"` is a flat list of one-line rows for the dropdown of `TaskStatusPill`: a progress ring colored by status, the title and the current activity, the `progress` fraction (`2/4`, when `max` is a whole number) and a Stop or Retry icon; tasks in `attentionIds` show a `Needs you` chip and an Open button that calls `onSelect` instead. Rows have no groups, search or kind filter, keep `maxVisible` with Show all, and are a plain list of buttons rather than a listbox. A task is `{ id, kind, title, status }`; the row also reads `lastActivity` or `description`, `owner`, `blockedBy`, `startedAt`, `endedAt`, `progress`, `toolUses` and `children`. `renderIcon` replaces the kind icon of a task with your own (one sparkle for every agent, the logo of its tool); it takes the status color in front of the title in Modern and sits on the gray tile in Default; `null` shows no icon. In Modern a board lane header starts with a star mark and ends with a gray count; a look turns the star on or off with the token `task-list-lane-mark-display` (`inline-block` or `none`, the CSS variable `--ae-task-list-lane-mark-display`).",
      },
      {
        type: "example",
        title: "Board with a list toggle",
        previewId: "TaskList/board",
        code: `<Group justify="space-between">
  <Breadcrumbs separator="/" miw={0} styles={{ root: { flexWrap: "nowrap" } }}>
    <Anchor href="/agents" c="dimmed" size="sm">Agents</Anchor>
    <Text size="sm" truncate="end">Agent inbox</Text>
  </Breadcrumbs>
  <SegmentedControl
    size="xs"
    variant="tray"
    aria-label="Layout"
    value={layout}
    onChange={(value) => setLayout(value as "board" | "list")}
    data={[
      { value: "board", label: "Board" },
      { value: "list", label: "List" },
    ]}
  />
</Group>
<TaskList
  tasks={tasks}
  layout={layout}
  withSearch={false}
  withKindFilter={false}
  renderIcon={() => <IconSparkle size={16} fill="currentColor" />}
  onStop={stop}
  onRetryTask={retry}
  onRemove={remove}
/>`,
      },
      {
        type: "example",
        title: "Rows for a dropdown, with one that needs you",
        previewId: "TaskList/rows",
        code: `import { TaskList, type BackgroundTask } from "@sinups/ai-kit";

const tasks: BackgroundTask[] = [
  { id: "ingest", kind: "workflow", title: "Ingest pipeline", status: "running", lastActivity: "Embedding chunks", progress: { value: 2, max: 4 } },
  { id: "refund", kind: "agent", title: "Refund review", status: "running", lastActivity: "Approve a $240 refund to Acme Corp" },
  { id: "report", kind: "agent", title: "Weekly report", status: "failed", description: "The charts service timed out", progress: { value: 2, max: 5 } },
  { id: "deps", kind: "shell", title: "Dependency upgrade", status: "queued", blockedBy: ["ingest"], progress: { value: 1, max: 4 } },
];

export function RunningNow({ waiting, openTask, stop, retry }: {
  waiting: string[];
  openTask: (task: BackgroundTask) => void;
  stop: (task: BackgroundTask) => Promise<void>;
  retry: (task: BackgroundTask) => Promise<void>;
}) {
  return (
    <TaskList
      tasks={tasks}
      layout="rows"
      attentionIds={waiting}
      onSelect={openTask}
      onStop={stop}
      onRetryTask={retry}
      announceChanges={false}
    />
  );
}`,
      },
      {
        type: "example",
        title: "Tasks",
        previewId: "TaskList/basic",
        code: `<TaskList tasks={tasks} selectedId={selectedId} onSelect={select} onStop={stop} onRetryTask={retry} onRemove={remove} />`,
      },
      {
        type: "example",
        title: "Owners, a blocked task and one that just finished",
        previewId: "TaskList/team",
        code: `<TaskList
  tasks={[
    { id: "review", kind: "agent", title: "Review pull request #482", status: "running", startedAt, owner: { name: "reviewer", color: "grape" }, toolUses: 37, progress: { value: 5, max: 8, label: "5 of 8 files" } },
    { id: "deploy", kind: "workflow", title: "Deploy preview", status: "queued", blockedBy: ["review"] },
    { id: "format", kind: "shell", title: "yarn prettier --write", status: "completed", startedAt, endedAt: Date.now() },
  ]}
  selectedId={selectedId}
  onSelect={select}
/>`,
      },
      {
        type: "example",
        title: "Wide: the kind filter becomes segments",
        previewId: "TaskList/wide",
        code: `<TaskList tasks={tasks} selectedId={selectedId} onSelect={select} onStop={stop} onRetryTask={retry} onRemove={remove} />`,
      },
      {
        type: "example",
        title: "A short list with the rest summed up",
        previewId: "TaskList/max-visible",
        code: `<TaskList tasks={tasks} maxVisible={3} onSelect={select} />`,
      },
      {
        type: "example",
        title: "Compact toolbar",
        previewId: "TaskList/compact",
        code: `<TaskList tasks={tasks} compact onSelect={select} />`,
      },
      {
        type: "example",
        title: "Long titles and paths",
        previewId: "TaskList/long",
        code: `<TaskList
  tasks={[
    {
      id: "review",
      kind: "agent",
      title: "Review pull request #482 for the billing service and every package that depends on it",
      status: "running",
      lastActivity: "Reading packages/billing/src/invoices/recurring/proration/calculate-prorated-amount-for-plan-change.ts",
    },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "TaskList/states",
        code: `<>
  <TaskList tasks={[]} loading />
  <TaskList tasks={[]} error="Could not reach the task runner" onRetry={reload} />
  <TaskList tasks={[]} />
</>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  BackgroundTasksPanel: {
    whenNotToUse: [
      "A board of lanes without a detail pane, like an agent inbox – use `TaskList` with `layout=\"board\"`",
      "A small indicator in a header or status bar – use `TaskStatusPill`",
      "Only the tree of an agent and its sub-agents – use `AgentTree`",
      "Tool calls of the current turn – use `ToolGroup` or `SubagentTool` in the transcript",
      "Work that waits for a person to allow or reject it – use `ToolApprovalCard` or `PlanApproval`; a task has no waiting status",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between tasks in the list" },
      { keys: ["Home", "End"], action: "Jumps to the first or last task" },
      { keys: ["Enter", "Space"], action: "Opens the focused task in the detail pane" },
      { keys: ["Tab"], action: "From the current task: its actions button, then the detail; other rows keep their button out of the Tab order" },
      { keys: ["Escape"], action: "Narrow layout: returns from a subtask to its parent, then to the list; a field, an open menu and a drawer keep Escape for themselves" },
      { keys: ["Enter"], action: "In the steer field: sends the instruction; Shift+Enter adds a line" },
    ],
    accessibility: [
      "The list is a `listbox` labelled by `labels.title`, grouped into Running, Queued and Finished",
      "Task status is always text next to its mark, and progress bars carry an `aria-label`",
      "A polite live region says how many tasks run, wait and failed when the counts change; `BackgroundTasksDrawer` leaves that to its status pill",
      "Narrow layout: opening a task moves focus to the Back button, and going back returns it to the row that was opened",
      "Opening a subtask keeps focus in the detail instead of dropping it to the page",
    ],
    motion: [
      "Elapsed times tick every second while a task runs, and a task that just finished is marked for 30 seconds",
      "One status ring spins in the list, at the first running task; it stands still under `prefers-reduced-motion`",
      "Rows answer the pointer at once: the Modern card changes its shadow in 150ms",
    ],
    responsive: [
      "List and detail sit side by side from 720 px of the panel's width (`breakpoint`) and stack below that",
      "Below the breakpoint the list switches to a compact toolbar with search behind an icon; force it with `compact`",
      "On touch screens the Back button and the rows are at least 40px high",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`tasks` is the top level only; subtasks go in each task's `children` and open from the Subtasks tab",
      "Give the panel a height – both panes scroll inside it",
      "`selectedId` may point at a subtask; control it with `selectedId` and `onSelectedIdChange` to open a task from elsewhere",
      "`onSteer` shows the instruction field only for running tasks of kind `agent`",
      "A task needs `id`, `kind` (`shell`, `agent`, `remote`, `workflow`), `title` and `status` (`queued`, `running`, `completed`, `failed`, `cancelled`); set `startedAt` and `endedAt` from real events, not timers",
      "Set `announceChanges={false}` when a `TaskStatusPill` with `onOpen` for the same tasks is on screen, so the counts are not read twice",
      "Translate with `labels` (`BackgroundTaskLabels`) and `outputLabels` (`ShellOutputLabels`, the log labels that take a number); `BackgroundTasksDrawer` passes both through",
      "`renderIcon` works as in `TaskList` and also draws the icon on the header of the opened task; when it returns `null` the list shows no icon but the header of the detail still shows the kind tile, because the header is laid out around a tile; `false` and `''` work like `undefined` there",
    ],
  },
  TaskList: {
    whenNotToUse: [
      "List and detail together – use `BackgroundTasksPanel`",
      "A tree of an agent and its sub-agents – use `AgentTree`",
      "A one-line summary for a header – use `TaskStatusPill`",
      "Work that waits for a person to allow or reject it – use `ToolApprovalCard` or `PlanApproval`; a task has no waiting status, so the board has no Needs you lane",
    ],
    keyboard: [
      { keys: ["Up", "Down"], action: "Moves between tasks; in the board layout, from the last task of a lane to the first of the next" },
      { keys: ["Home", "End"], action: "Jumps to the first or last task" },
      { keys: ["Enter", "Space"], action: "Selects the focused task" },
      { keys: ["Tab"], action: "From the current task: its actions button, where Enter or Space opens Stop, Retry and Remove; other rows keep their button out of the Tab order" },
      { keys: ["Escape"], action: "Closes the actions menu and returns focus to its button; in the search field clears the query" },
      { keys: ["Tab", "Shift+Tab"], action: "`rows`: moves through each row and its Stop, Retry or Open button in reading order; Enter or Space presses the focused one" },
    ],
    accessibility: [
      "Tasks are a `listbox` with `aria-selected`; Running, Queued and Finished are labelled groups",
      "The star before a Modern board lane header is decoration: screen readers skip it and read only the lane name and count",
      "Status is text in both looks: a badge on finished tasks in Default, a status line on every task in Modern; subtask and tool call counters are named, and progress bars are labelled",
      "A polite live region says how many tasks run, wait and failed when the counts change; turn it off with `announceChanges={false}`",
      "Blocked tasks say \"Blocked by\" and name the blockers in the description",
      "A failed action shows a dismissible `Alert` above the list",
      "When an action moves or removes the focused task, focus stays in the list",
      "`rows`: a list labelled by `labels.title`; each row is a button with the title, the activity and the status word for screen readers, the current one has `aria-current`; Stop, Retry and Open are named with the task title (\"Stop Ingest pipeline\"); the ring is decorative",
    ],
    motion: [
      "Elapsed time of running tasks ticks every second in tabular figures, so the row does not shift",
      "A task that finished in the last 30 seconds gets an accent edge; it leaves exactly when the window ends and fades out in 420ms",
      "Hover is immediate in Default; the Modern card changes its shadow in 150ms: a stronger edge and a soft drop shadow",
      "One status ring spins in the list, at the first running task; it stands still under `prefers-reduced-motion`, and so do the fades",
    ],
    responsive: [
      "`layout=\"board\"`: lanes sit side by side while each gets 300px in Default (a row keeps its tile, time and menu on the title line) and 220px in Modern, and wrap under each other below that",
      "Default: title and description take one line each, cut by width; elapsed time and progress stay at the end of the row",
      "Modern: the description takes up to two lines, and the status line stays one line and shortens the status word and time when the row is narrow",
      "From 480px of its own width the kind filter is a segmented control, below that a select",
      "`compact` puts search behind an icon and the kind filter in one ghost row, for narrow panes",
      "On touch screens rows are at least 40px high",
      "`rows`: the title and the activity end with an ellipsis; the chip, the fraction and the action keep their size; on touch screens Stop, Retry and Open are 40px",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass top-level tasks only; `children` are counted on the row and shown in `TaskDetail`",
      "`startedAt` and `endedAt` drive the elapsed time – set `endedAt` when a task finishes",
      "Row actions appear only when allowed and handled: Stop for queued and running tasks, Retry for failed and cancelled, Remove for finished",
      "`maxVisible` keeps running tasks first and adds a \"Show all\" button for the rest; it is ignored while searching",
      "The row shows `lastActivity`, or `description` when there is none; `owner` adds a colored name, `blockedBy` replaces the text with the open blockers, `toolUses` and `progress` show in the status line of the Modern look",
      "Do not pass a look: the same props render rows in Default and cards in Modern",
      "For an inbox board pass `layout=\"board\"` and give the list at least 700px; keep `layout` in your state if people switch between Board and List, and draw the switch as `SegmentedControl variant=\"tray\"` (a raised segment in a gray track in Modern)",
      "`renderIcon` gets each task and returns a node: return `undefined` to keep the kind icon and `null` to show no icon at all (no tile in Default, no mark before the title in Modern); `BackgroundTasksPanel` takes the same prop and also puts the icon on the header of the detail. Pass an icon that draws in `currentColor` (for a tabler icon `fill=\"currentColor\"` for a solid shape), so it takes the status color in Modern; do not pass a colored image there",
      "The Modern card reads `lastActivity`, or `description` when there is none, in two lines and cuts the rest; write a sentence there, not a log line, and put the counters in `toolUses` and `children`",
      "For the popover under `TaskStatusPill` pass `layout=\"rows\"` and `announceChanges={false}` (the pill already announces); the ids in `attentionIds` are the tasks you count in the pill's `needsYou`, and their Open button calls `onSelect`, so set it",
      "`rows` show no menu: Remove is not offered there; translate the chip and the button with `labels.needsYou` and `labels.openTask` (`TaskListLabels`)",
      "`attentionIds` are ids from `tasks` that wait on the person – derive them from your pending approvals or questions (`approvals.map((approval) => approval.taskId)`), not from a task status: a task has no waiting status",
      "To open the rows under the pill: `Popover` with `opened`, `position=\"bottom-end\"` and `width={340}`; `TaskStatusPill` with `opened` and `onOpen` inside `Popover.Target`; `TaskList layout=\"rows\"` inside `Popover.Dropdown p={4} maw=\"calc(100vw - 2rem)\"`. The full example is on the `TaskStatusPill` page",
      "The `2/4` fraction is read by its `progress.label` when set, otherwise by `labels.fractionName(value, max)` (`2 of 4 done`); a row without a whole `max` shows no fraction",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TaskList",
      description:
        "Fix: `renderIcon` returning `false` or `''` keeps the kind icon on the tile again (TaskKindIcon, TaskDetail `icon`); the Modern lane star keeps showing in browsers without alt text for `content`. Docs: look token named `task-list-lane-mark-display`, smaller Default board preview",
    },
    {
      name: "TaskList",
      description:
        "Fix: Board, Default (defect fix): lanes now need 300px before they sit side by side, so a 760px board shows two lanes and the third under them instead of three lanes that cut titles to a few letters (`Migrate us…`); Modern keeps 220px. Modern board: the star before a lane header is no longer read aloud, and a look switches it with the token `task-list-lane-mark-display` (`inline-block` or `none`; in a look config the name goes without the `--ae-` prefix: `tokens.variables['task-list-lane-mark-display']`) instead of `--ae-task-list-lane-mark`, whose quoted value no look could pass. `renderIcon` returning `null` shows no icon instead of an empty gray tile. Docs: the breadcrumb of the main example stays on one line at 360",
    },
    {
      name: "BackgroundTasksPanel",
      description:
        "New optional prop `renderIcon`, passed to its `TaskList` and to the header of the detail (`TaskDetail` `icon`). Default is unchanged without it",
    },
    {
      name: "TaskList",
      description:
        "New optional prop `renderIcon` (same contract as in `AgentTree`): your icon instead of the kind icon, in the status color before the title in Modern and on the tile in Default. Modern board: each lane header starts with a star mark and ends with the count, which is now gray instead of accent-tinted (counts are quiet). Tokens `--ae-task-list-lane-mark`, `--ae-task-list-lane-mark-color`, `--ae-task-list-lane-edge-margin`. The main example is an agent inbox: sparkle marks, two-line descriptions, counters, a tray Board/List switch, aligned to the top. Default is unchanged",
    },
    {
      name: "TaskList",
      description:
        "Fix: `rows`, Default (contrast pass): the ring of a queued or cancelled task is drawn in `--ae-fg-subtle` instead of an undefined faint color, so its arc reaches 3:1 on white; Modern is unchanged. Token `--ae-task-list-rows-idle-tone`. Both looks: the `2/4` fraction is read as `2 of 4 done` (or the `progress.label`); new label `fractionName`",
    },
    {
      name: "TaskList",
      description:
        "New `layout=\"rows\"`: one-line rows with a progress ring, the activity, a `2/4` fraction and a Stop or Retry icon, for the dropdown of `TaskStatusPill`. New props `attentionIds` and labels `needsYou`, `openTask` (`DEFAULT_TASK_LIST_LABELS`); token `--ae-task-list-rows-min-height`. `list` and `board` are unchanged",
    },
    {
      name: "TaskList",
      description:
        "New optional prop `layout`: `board` lays Running, Queued and Finished side by side as lanes. In the Modern look group counts are tinted with the accent, and lane headers of the board are centred. Tokens `--ae-task-list-group-count-bg`, `--ae-task-list-group-count-color`, `--ae-task-list-lane-min-width`, `--ae-task-list-lane-label-justify`. The main example is the board with a Board/List toggle",
    },
    {
      name: "TaskList",
      description:
        "Modern look: every task is a card in the lane of its group – 10px radius, card shadow, a stronger edge on hover and on the selected task; the kind icon sits in the title line in the color of the status; a completed task has a green mark, a failed one a red mark with the word and time in muted text; keyboard focus is a ring on the card itself; the description takes two lines at 13px; every task ends with a status line of a 12px mark, the status word, the time, progress, subtasks and tool calls; group headers show a count. Both looks: hover no longer takes 1.2s to appear; the edge of a just finished task leaves when its window ends and fades in 420ms instead of 1.2s; time uses tabular figures; a polite live region reads the counts; the full title is in the tooltip. New: announceChanges; 34 --ae-task-list-* tokens for looks. Default: the second line is cut by width with an ellipsis instead of at a word, and titles may cut a few pixels earlier",
    },
    {
      name: "BackgroundTasksPanel",
      description:
        "Both looks, narrow layout: opening a task moves focus to the Back button, going back returns it to the row, Escape goes back; opening a subtask keeps focus in the detail; the Back button is 40px high on touch. The panel reads task counts to screen readers, and BackgroundTasksDrawer leaves that to its pill. New: announceChanges",
    },
    {
      name: "MasterDetail",
      description:
        "Both looks, narrow layout: focus moves to the Back button when the detail replaces the list and returns to the item that opened it; Escape calls onBack unless a field, an open menu or a modal owns the key; the Back button is 40px high on touch",
    },
    {
      name: "BackgroundTasksPanel",
      description:
        "New prop `outputLabels` (`ShellOutputLabels`): the labels of the output log that take a number reach the detail, so the panel and `BackgroundTasksDrawer` can be translated in full",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "task-list": {
    default: "clamp(440px, calc((640px - 100vw) * 100), 560px)",
    modern: "clamp(736px, calc((640px - 100vw) * 100), 900px)",
  },
  "TaskList/board": {
    default: "clamp(440px, calc((640px - 100vw) * 100), 560px)",
    modern: "clamp(736px, calc((640px - 100vw) * 100), 900px)",
  },
  "TaskList/rows": "400px",
  "TaskList/basic": "800px",
  "TaskList/team": "1000px",
  "TaskList/wide": "800px",
  "TaskList/max-visible": "576px",
  "TaskList/states": "clamp(420px, calc((640px - 100vw) * 100), 560px)",
  "TaskList/compact": "800px",
  "TaskList/long": "640px",
  "BackgroundTasksPanel/states": "440px",
  "BackgroundTasksPanel/steer": "660px",
  "BackgroundTasksPanel/failed": "620px",
};
