import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "TaskDetail",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { Paper } from "@mantine/core";
import { TaskDetail, type BackgroundTask } from "@sinups/ai-kit";

const task: BackgroundTask = {
  id: "review-agent",
  kind: "agent",
  title: "Review pull request #482",
  status: "running",
  startedAt: Date.now() - 252_000,
  tokens: 48_230,
  toolUses: 37,
  lastActivity: "Reading src/billing/invoice.ts",
  progress: { value: 5, max: 8, label: "5 of 8 files" },
  output: "▶ Fetching pull request #482",
  children: [],
};

export function AgentCard({
  stop,
  retry,
  openTask,
}: {
  stop: (id: string) => Promise<void>;
  retry: (id: string) => Promise<void>;
  openTask: (id: string) => void;
}) {
  return (
    <Paper variant="card" p="md" w={380} maw="100%">
      <TaskDetail
        task={task}
        onStop={(task) => stop(task.id)}
        onRetryTask={(task) => retry(task.id)}
        onSelectSubtask={(subtask) => openTask(subtask.id)}
        outputLines={6}
        outputHeight={160}
      />
    </Paper>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Show one background task. The header names the task with its kind tile, status, elapsed time, tokens and tool uses, with Stop for queued and running tasks and Retry for failed and cancelled ones. Under it come the description, the current activity (`lastActivity` while running, the unfinished `blockedBy` tasks while queued), the progress bar and the failure. Tabs hold the output log, the subtasks from `children` and the messages between agents; a tab without content is not shown. A task is `{ id, kind, title, status }` with `kind` one of `shell`, `agent`, `remote`, `workflow` and `status` one of `queued`, `running`, `completed`, `failed`, `cancelled`; optional fields are `description`, `startedAt`, `endedAt`, `progress` (`{ value, max, label }`), `tokens`, `toolUses`, `lastActivity`, `output`, `error`, `exitCode`, `blockedBy`, `owner`, `messages` and `children`. In the Modern look the current activity sits in a tinted line with the elapsed time on its right, above the progress bar. It adapts to its own width: in a 360–400px `Paper variant=\"card\"` it is the card of one agent at work (pass a small `outputLines` and `outputHeight`), in a pane it fills the pane.",
      },
      {
        type: "example",
        title: "Running agent with subtasks",
        previewId: "TaskDetail/running",
        code: `<TaskDetail task={reviewAgent} onStop={stop} onSelectSubtask={select} outputHeight={220} />`,
      },
      {
        type: "example",
        title: "Failed task",
        previewId: "TaskDetail/failed",
        code: `<TaskDetail task={migration} onRetryTask={retry} outputHeight={220} />`,
      },
      {
        type: "example",
        title: "Queued behind another task",
        previewId: "TaskDetail/queued",
        code: `<TaskDetail task={{ ...deploy, blockedBy: ["review-agent"] }} allTasks={tasks} onStop={stop} />`,
      },
      {
        type: "example",
        title: "Completed command",
        previewId: "TaskDetail/completed",
        code: `<TaskDetail task={{ ...lint, exitCode: 0 }} onRetryTask={retry} />`,
      },
      {
        type: "example",
        title: "Instructions and messages between agents",
        previewId: "TaskDetail/steer",
        code: `<TaskDetail
  task={reviewAgent}
  onStop={stop}
  onSteer={(taskId, text) => runner.steer(taskId, text)}
/>`,
      },
      {
        type: "example",
        title: "Long log",
        previewId: "TaskDetail/long",
        code: `<TaskDetail task={devServer} onStop={stop} outputLines={8} outputHeight={220} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "TaskDetail/narrow",
        code: `<div style={{ width: 360 }}>
  <TaskDetail task={reviewAgent} onStop={stop} />
</div>`,
      },
      {
        type: "example",
        title: "No output yet",
        previewId: "TaskDetail/empty",
        code: `<TaskDetail task={{ id: "smoke", kind: "workflow", title: "Smoke tests", status: "queued" }} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  TaskDetail: {
    whenToUse: [
      "Everything about one background task: status, stats, current activity, error, output log, subtasks and messages between agents",
      "The detail half of your own task screen next to `TaskList`",
    ],
    whenNotToUse: [
      "List and detail together – use `BackgroundTasksPanel`",
      "Terminal output alone – use `ShellOutput`",
      "A tree of agents without the detail of one – use `AgentTree`",
      "A one-line summary of all tasks in a header or composer – use `TaskStatusPill`",
      "Pause, approval and a step list with durations for one agent – the kit has no such controls in `TaskDetail`; for a card of one agent at work put `TaskDetail` in a 380px `Paper variant=\"card\"` and keep Stop and Retry",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action:
          "Moves through Stop or Retry, the steer field and Send, the tab list and the log controls",
      },
      {
        keys: ["Left", "Right"],
        action: "On the tab list: moves between Output, Subtasks and Messages",
      },
      { keys: ["Home", "End"], action: "On the tab list: moves to the first or the last tab" },
      {
        keys: ["Enter"],
        action: "In the steer field: sends the instruction; Shift+Enter adds a line",
      },
      {
        keys: ["Enter", "Space"],
        action:
          "On Stop or Retry: runs the action; focus then moves to the action that replaces it, or to the detail itself",
      },
    ],
    accessibility: [
      "The root is a region named by the task title, which is a level 3 heading",
      "Status is a badge with a word next to its sign, never color alone; a status change is announced once through a polite live region",
      "The progress bar is named by the task title; its visible label is read as text, not repeated as the name",
      "After Stop or Retry the button that took its place gets focus, so keyboard focus never falls back to the page",
      "The steer field is labelled by its placeholder text; a failed action shows a dismissible `Alert`",
    ],
    motion: [
      "The summary fades in by 4px over 220 ms when the detail opens or shows another task",
      "A new current activity and a new action (Stop becoming Retry) fade in by 2px over 220 ms on the kit curve",
      "While the task runs, only the status sign moves and the elapsed time ticks every second; the progress bar is still and the log does not repeat the running state",
      "With `prefers-reduced-motion` the fades are off; the sign of the status badge follows `StatusBadge`",
    ],
    responsive: [
      "Fills its pane and adapts to its own width, not the window",
      "Under 416px of width Stop and Retry move to their own line under the title; the stats wrap without a dot at the start of a line",
      'The output log shows the last `outputLines` lines before "Show all"; expanded, it is held at `outputHeight` and follows new lines until scrolled up',
      'On touch screens Stop, Retry, the tabs and "Show all" are 40px tall and the copy button has a 40px hit area',
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Subtasks come from `task.children` and messages from `task.messages`; their tabs appear only when non-empty",
      "Pass `allTasks` so `blockedBy` ids are shown as task titles in the current activity line",
      "`onSteer` is called with the task id and the text; the field shows only for running tasks of kind `agent`",
      "Showing another task resets the tab to `defaultTab` and clears the steer draft; a `key` is not needed",
      "Use `tab` and `onTabChange` to keep the open tab in your own state, for example in the URL",
      "`labels` translates the words of the log; the log labels that take a number (`moreLines`, `showAll`, `exitCode`, `timeout`) and `showLess` go in `outputLabels`, typed as `ShellOutputLabels`",
      "For a compact card wrap it in `Paper variant=\"card\" w={380}` and pass `outputLines` around 6 and `outputHeight` around 160; the actions move under the title by themselves under 416px",
      "Update `task` from real runner events (status, `lastActivity`, `output`, `tokens`); do not simulate progress with timers",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TaskDetail",
      description:
        "Docs: the main example is one running agent in a 380px card, and the code example compiles on its own",
    },
    {
      name: "TaskDetail",
      description:
        "Modern look: the kind sits on a 26px tile with a card shadow, the title is 13/16 in the main text color, the stats are separated by faint dots, the current activity is a tinted 36px line with the elapsed time on its right above a 6px progress bar, a failed task fills its bar in the danger color, padding 14px and gap 10px. Both looks: focus moves to Retry (or to the detail) after Stop or Retry instead of falling to the page; the detail is a region named by its title heading and announces status changes; showing another task resets the tab and the steer draft; the progress bar no longer runs stripes and the log no longer repeats the running state, so one thing moves while the task runs; stats wrap without a leading dot and Stop or Retry move under the title below 416px; the summary, the current activity and the actions fade in over 220 ms and stand still under reduced motion. New props: `tab` and `onTabChange`. Tokens `--ae-task-detail-*`",
    },
    {
      name: "ShellOutput",
      description:
        "Modern look: the log sits in an 8px well with a hairline edge. The loader of a live log stops under reduced motion. New prop: `withLiveIndicator` hides the loader and the running label when the parent already shows that the command runs. Tokens `--ae-shell-output-*`",
    },
    {
      name: "TaskDetail",
      description:
        "New prop `outputLabels` passes the labels of the output log that take a number (`Show all 40 lines`, `+3 more lines`, `exit 1`, `timeout 2m`) and `showLess` to `ShellOutput`, so the log can be translated in full",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "task-detail": "640px",
  TaskDetail: "640px",
  "TaskDetail/card": "640px",
  "TaskDetail/running": "600px",
  "TaskDetail/failed": "600px",
  "TaskDetail/queued": "360px",
  "TaskDetail/completed": "380px",
  "TaskDetail/steer": "660px",
  "TaskDetail/long": "560px",
  "TaskDetail/narrow": "640px",
  "TaskDetail/empty": "300px",
};
