import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "TaskDetail",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import type { ReactNode } from "react";
import { Paper } from "@mantine/core";
import { IconBrandGithub, IconBrandNotion, IconBug, IconSparkles } from "@tabler/icons-react";
import { TaskDetail, type BackgroundTask } from "@sinups/ai-kit";

const now = Date.now();

const task: BackgroundTask = {
  id: "release-agent",
  kind: "agent",
  title: "Claude Opus 5.5",
  status: "running",
  startedAt: now - 8_000,
  lastActivity: "Drafting the release notes",
  children: [
    { id: "commits", kind: "agent", title: "Compared 38 commits", status: "completed", startedAt: now - 8_000, endedAt: now - 5_700 },
    { id: "issues", kind: "agent", title: "Collected 14 issues", status: "completed", startedAt: now - 5_700, endedAt: now - 4_000 },
    { id: "notes", kind: "agent", title: "Drafting the release notes", status: "running", startedAt: now - 4_000 },
    { id: "changelog", kind: "agent", title: "Update the changelog", status: "queued" },
  ],
};

const STEP_ICONS: Record<string, ReactNode> = {
  commits: <IconBrandGithub />,
  issues: <IconBug />,
  notes: <IconBrandNotion />,
};

export function AgentMonitor({
  stop,
  openLog,
}: {
  stop: (id: string) => Promise<void>;
  openLog: (id: string) => void;
}) {
  return (
    <Paper variant="card" w={340} maw="100%">
      <TaskDetail
        task={task}
        variant="compact"
        icon={<IconSparkles color="var(--mantine-color-orange-6)" />}
        meta="$0.026"
        subtitle="Release agent · web-app"
        getStepIcon={(step) => STEP_ICONS[step.id]}
        onStop={(task) => stop(task.id)}
        onOpenLog={(task) => openLog(task.id)}
      />
    </Paper>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Show one background task. `variant` picks the form. `full` (the default) is the whole detail: the header names the task with its kind tile, status, elapsed time, tokens and tool uses, with Stop for queued and running tasks and Retry for failed and cancelled ones. Under it come the description, the current activity (`lastActivity` while running, the unfinished `blockedBy` tasks while queued), the progress bar and the failure. Tabs hold the output log, the subtasks from `children` and the messages between agents; a tab without content is not shown. `compact` is the card of one agent at work, for a dashboard or the side of a chat: a header with the `icon` tile, the title, a `subtitle` line (the stats by default), `meta` such as the cost, the status and a chevron that folds the body; then the current step in a tinted line with its own timer and a shimmer while it runs, a bar with one segment per step of `children` (sized by duration, the running one in the accent color), the last `maxSteps` finished steps with their durations, the failure, and a footer with Stop or Retry, your `extraActions`, the step position `3/6` and a Log button when `onOpenLog` is set. The compact card has no tabs, log or instruction field. A task is `{ id, kind, title, status }` with `kind` one of `shell`, `agent`, `remote`, `workflow` and `status` one of `queued`, `running`, `completed`, `failed`, `cancelled`; optional fields are `description`, `startedAt`, `endedAt`, `progress` (`{ value, max, label }`), `tokens`, `toolUses`, `lastActivity`, `output`, `error`, `exitCode`, `blockedBy`, `owner`, `messages` and `children`. In the Modern look the current activity sits in a tinted line with the elapsed time on its right, above the progress bar. Both forms adapt to their own width; put them in a `Paper variant=\"card\"` (340px for `compact`, 360–400px with a small `outputLines` and `outputHeight` for `full`) or in a pane.",
      },
      {
        type: "example",
        title: "Full detail in a card",
        previewId: "TaskDetail/card",
        code: `<Paper variant="card" p="md" w={380} maw="100%">
  <TaskDetail task={reviewAgent} onStop={stop} onRetryTask={retry} outputLines={6} outputHeight={160} />
</Paper>`,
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
      "A small card of one agent at work on a dashboard, with its current step, a bar of steps and the last finished ones – `variant=\"compact\"`",
    ],
    whenNotToUse: [
      "List and detail together – use `BackgroundTasksPanel`",
      "Terminal output alone – use `ShellOutput`",
      "A tree of agents without the detail of one – use `AgentTree`",
      "A one-line summary of all tasks in a header or composer – use `TaskStatusPill`",
      "Approval of a step – use `ToolApprovalCard`; the compact card has no approve or reject actions",
      "A step-by-step plan the person reviews before the run – use `PlanTool` or `PlanApproval`",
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
      {
        keys: ["Enter", "Space"],
        action: "On the chevron of the compact card: folds or unfolds the body under the header",
      },
    ],
    accessibility: [
      "The root is a region named by the task title, which is a level 3 heading",
      "Status is a badge with a word next to its sign, never color alone; a status change is announced once through a polite live region",
      "The progress bar is named by the task title; its visible label is read as text, not repeated as the name",
      "After Stop or Retry the button that took its place gets focus, so keyboard focus never falls back to the page",
      "The steer field is labelled by its placeholder text; a failed action shows a dismissible `Alert`",
      "Compact: the chevron is a button named Collapse or Expand (`labels.collapse`, `labels.expand`) with `aria-expanded` and `aria-controls`; the bar of steps is hidden from screen readers and the position `3/6` is read as \"Step 3 of 6\" (`labels.stepPositionName`); a failed or cancelled step is read with its status word",
    ],
    motion: [
      "The summary fades in by 4px over 220 ms when the detail opens or shows another task",
      "A new current activity and a new action (Stop becoming Retry) fade in by 2px over 220 ms on the kit curve",
      "While the task runs, only the status sign moves and the elapsed time ticks every second; the progress bar is still and the log does not repeat the running state",
      "With `prefers-reduced-motion` the fades are off; the sign of the status badge follows `StatusBadge`",
      "Compact: the text of the current step shimmers while the task runs and the status badge keeps a still dot, so one thing moves; the chevron turns over 150 ms and the body folds with `Collapse`; reduced motion stops the shimmer and the turn",
    ],
    responsive: [
      "Fills its pane and adapts to its own width, not the window",
      "Under 416px of width Stop and Retry move to their own line under the title; the stats wrap without a dot at the start of a line",
      'The output log shows the last `outputLines` lines before "Show all"; expanded, it is held at `outputHeight` and follows new lines until scrolled up',
      'On touch screens Stop, Retry, the tabs and "Show all" are 40px tall and the copy button has a 40px hit area',
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
      "Compact: the title and the subtitle end with an ellipsis instead of wrapping, the step titles too; the chevron and the Log button are 40px on touch screens",
      "Compact: under 384px of width the `meta` moves under the status badge, so the title keeps the width for the agent's name",
    ],
    notesForAi: [
      "Subtasks come from `task.children` and messages from `task.messages`; their tabs appear only when non-empty",
      "Pass `allTasks` so `blockedBy` ids are shown as task titles in the current activity line",
      "`onSteer` is called with the task id and the text; the field shows only for running tasks of kind `agent`",
      "Showing another task resets the tab to `defaultTab` and clears the steer draft; a `key` is not needed",
      "Use `tab` and `onTabChange` to keep the open tab in your own state, for example in the URL",
      "`labels` translates the words of the log; the log labels that take a number (`moreLines`, `showAll`, `exitCode`, `timeout`) and `showLess` go in `outputLabels`, typed as `ShellOutputLabels`",
      "For the full detail in a small card wrap it in `Paper variant=\"card\" p=\"md\" w={380}` and pass `outputLines` around 6 and `outputHeight` around 160; the actions move under the title by themselves under 416px. For `variant=\"compact\"` use `Paper variant=\"card\" w={340} maw=\"100%\"` without padding: the card pads itself",
      "`Paper variant=\"card\"` is a variant the kit theme adds to Mantine `Paper` (the card edge, radius and shadow of the current look); it works under `AiKitProvider` and needs no class of your own",
      "Update `task` from real runner events (status, `lastActivity`, `output`, `tokens`); do not simulate progress with timers",
      "`variant=\"compact\"` reads its steps from `task.children`: give each step `status` and, once it ended, `startedAt` and `endedAt`, so the bar is sized by duration and the list shows `2.3s`; a step without times takes the mean width. Without `children` it shows `task.progress` as a single bar",
      "The current step line of the compact card shows `lastActivity`, or the title of the running step when it is missing; its timer is the elapsed time of the running step",
      "`icon` is any node (a model logo, a Tabler icon) and is drawn on the kind tile in both variants",
      "`getStepIcon(step)` returns the icon of a step's tool; return `undefined` for a step to keep its kind icon and `null` to leave its 16px slot empty, so a partial map such as `STEP_ICONS[step.id]` is safe",
      "`meta` is any inline node (text, a `Badge`, a `Tooltip` around a number) set in 12px tabular figures before the status badge; keep it short, under 384px it moves under the badge in Default; Modern keeps it beside the badge on one row and cuts the subtitle instead",
      "The kit has no paused status: for Pause put your own `Button size=\"xs\" variant=\"light\" color=\"gray\"` in `extraActions` and keep the task `running` or `queued`",
      "`expanded`, `defaultExpanded` (`true` by default, so the body is open) and `onExpandedChange` control the fold of the compact card; `meta`, `subtitle`, `getStepIcon`, `maxSteps`, `onOpenLog` and `extraActions` do nothing in `full`",
      "Translate `openLog`, `stepPosition` and `stepPositionName` through `labels` (`TaskDetailLabels`), the last two are functions of the position and the total",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TaskDetail",
      description:
        "Modern look: a compact card narrower than 24rem keeps the cost and the status badge on one row (`$0.016 [Running]`) and cuts the subtitle, like the affectUI agent monitor; Default keeps the cost under the badge. Tokens `--ae-task-detail-compact-narrow-header-display`, `--ae-task-detail-compact-narrow-meta-align`, `--ae-task-detail-compact-narrow-status-align`",
    },
    {
      name: "TaskDetail",
      description:
        "Refactor: each stat in the header (kind, time, tokens, tool uses) keeps its text in its own span, so the separator hidden before the first stat of a line is no longer read as clipped text by the preview checks; nothing changes on screen in either look",
    },
    {
      name: "TaskDetail",
      description:
        "Fix: Compact, both looks: a step for which `getStepIcon` returns `undefined` keeps its kind icon instead of an empty slot (`null` still empties it); under 384px of width `meta` moves under the status badge so the title is no longer cut to its first word. Docs: the compact card, `Paper variant=\"card\"`, `meta` and `defaultExpanded` are described",
    },
    {
      name: "TaskDetail",
      description:
        "New `variant=\"compact\"`: the card of one agent at work with the current step and its timer, a bar of steps from `children` sized by duration, the last finished steps with durations, the step position and a Log button. New props `variant`, `icon`, `meta`, `subtitle`, `expanded`, `defaultExpanded`, `onExpandedChange`, `getStepIcon`, `maxSteps`, `onOpenLog`, `extraActions`; labels `openLog`, `stepPosition`, `stepPositionName` (`DEFAULT_TASK_DETAIL_LABELS`). Tokens `--ae-task-detail-segment-*`. `full` is unchanged",
    },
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
  "task-detail": "420px",
  TaskDetail: "420px",
  "TaskDetail/compact": "420px",
  "TaskDetail/card": "640px",
  "TaskDetail/running": "600px",
  "TaskDetail/failed": "600px",
  "TaskDetail/queued": "360px",
  "TaskDetail/completed": "380px",
  "TaskDetail/steer": "660px",
  "TaskDetail/long": "clamp(560px, calc(700px - 12vw), 650px)",
  "TaskDetail/narrow": "640px",
  "TaskDetail/empty": "300px",
};
