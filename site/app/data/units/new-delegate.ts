import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "DelegateBoard",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { DelegateBoard, type DelegateAgent, type DelegateMode, type DelegateTask } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandGoogle, IconBrandOpenai } from "@tabler/icons-react";

const MIN = 60_000;

const agents: DelegateAgent[] = [
  { id: "researcher", name: "Researcher", model: { id: "opus", name: "Opus", version: "5.5", icon: <IconAsterisk /> }, rate: 0.08, remaining: 12 * MIN },
  { id: "coder", name: "Coder", model: { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> }, rate: 0.06 },
  { id: "ops", name: "Ops", model: { id: "gemini", name: "Gemini 3.8 Flash", icon: <IconBrandGoogle /> }, rate: 0.01 },
];

interface Dispatcher {
  assign: (taskId: string, agentId: string | null) => Promise<void>;
}

export function TeamBoard({ initialTasks, dispatcher }: { initialTasks: DelegateTask[]; dispatcher: Dispatcher }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [mode, setMode] = useState<DelegateMode>("manual");
  return (
    <DelegateBoard
      agents={agents}
      tasks={tasks}
      mode={mode}
      onModeChange={setMode}
      onAssign={(taskId, agentId) => {
        setTasks((current) => {
          const task = current.find((item) => item.id === taskId);
          return task ? [...current.filter((item) => item.id !== taskId), { ...task, agentId }] : current;
        });
        void dispatcher.assign(taskId, agentId);
      }}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use DelegateBoard where a person hands work to a team of agents and wants to see who is free, how long each one stays busy and what a hand-off costs. Pass `agents` and the tasks: controlled with `tasks` and `onAssign`, or uncontrolled with `defaultTasks`. An agent (`DelegateAgent`) has an `id` and a `name`; optional `model` (a `ModelOption`: its name and version show under the agent name, its `icon` on the tile), `avatar` (a mark on the tile instead of the model icon), `rate` (cost of one minute of its work), `remaining` (ms left on the task it runs now) and `available: false` (Offline: it never takes a task). A task (`DelegateTask`) has an `id`, a `title` and an `estimate` in ms; optional `tools` (`{ name, icon }` marks before the estimate) and `agentId`. Tasks without an `agentId` (or with an unknown one) sit in Unassigned; the others form the queue of their agent in array order, and the first task of a queue is the one the agent runs now (a spinner chip). Busy until = now + (`remaining`, or the whole estimate of the first task) + the estimates of every task after it; an empty queue reads Free. Picking or dragging a task previews on the agent under it the time it adds and the new end (`+20m until 00:18`) and the price (`+$1.20` = rate × estimate); the bar of the Agents column sums the cost of the work left in every queue (`$3.18 in queues`). A hand-off happens four ways: click or Enter on a task, then click a highlighted agent row or move with the arrow keys and press Enter; the number keys 1–9 on a focused task hand it straight to that agent; native drag and drop (`draggable`, on by default); and Auto. Queued chips (not the running one) move the same way, also back to Unassigned. Every hand-off calls `onAssign(taskId, agentId, task)` with `null` for Unassigned, in both modes. With `tasks` the board is controlled: it shows exactly the array you pass, so move the task in `onAssign` (a `tasks` without `onAssign` is a read-only board). With `defaultTasks` the board keeps its own copy from the first render and moves the tasks itself; a new `defaultTasks` array on a later render is ignored, so re-renders of the host never wipe the hand-offs; remount with a `key` to start over. `onAssign` then only reports (analytics, a dispatcher). Auto is a switch in the bar, controlled with `mode` and `onModeChange` or uncontrolled with `defaultMode`; while it is on, the board hands the first unassigned task to the available agent that is free first every `autoInterval` ms (1000), so each hand-off can be followed. `suggestion` (`{ taskId, agentId }`) lights an agent with its preview and marks the task, for a router that proposes before it acts. The Busy until times use `now` or the clock read every 15 seconds. A queue shows `maxVisibleQueue` (3) chips and folds the rest into `+N` with a tooltip. States: `loading` placeholders, `error` with `onRetry` a row with Retry, no agents an empty state next to the pile, an empty pile “Everything is handed out”. Every text and formatter goes through `labels` (`cost`, `rate`, `estimate`, `time`, `busyUntil`, `preview`, …).",
      },
      {
        type: "example",
        title: "A suggested hand-off",
        previewId: "DelegateBoard/suggestion",
        code: `const [suggestion, setSuggestion] = useState<DelegateSuggestion | null>({ taskId: "churn", agentId: "ops" });

<DelegateBoard
  agents={agents}
  tasks={tasks}
  suggestion={suggestion}
  onAssign={(taskId, agentId) => {
    setTasks((current) => moveTask(current, taskId, agentId));
    setSuggestion(null);
  }}
/>`,
      },
      {
        type: "example",
        title: "Uncontrolled, a long queue and an offline agent",
        previewId: "DelegateBoard/uncontrolled",
        code: `<DelegateBoard
  title="Sprint hand-off"
  agents={[researcher, writer, coder, { ...ops, available: false }]}
  defaultTasks={tasks}
  defaultMode="manual"
  onAssign={(taskId, agentId) => track("handoff", { taskId, agentId })}
/>`,
      },
      {
        type: "example",
        title: "Loading, everything handed out, no agents and error",
        previewId: "DelegateBoard/states",
        code: `<DelegateBoard agents={[]} tasks={[]} loading />
<DelegateBoard agents={agents} defaultTasks={queuedOnly} />
<DelegateBoard agents={[]} defaultTasks={unassigned} />
<DelegateBoard agents={[]} tasks={[]} error="Could not load the agents of this workspace." onRetry={reload} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "DelegateBoard/narrow",
        code: `<div style={{ width: 360 }}>
  <DelegateBoard agents={agents} tasks={tasks} onAssign={assign} />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  DelegateBoard: {
    whenToUse: [
      "People hand tasks to a team of agents and want to see who is free and how long each one is busy",
      "Re-balancing work: move a queued task from a busy agent to one with more room, or back to Unassigned",
      "Showing an automatic routing suggestion before it happens (`suggestion`), or letting Auto hand tasks to whoever is free first",
      "Weighing time against money: a fast, pricey model or a slower, cheaper one (`rate` on each agent)",
    ],
    whenNotToUse: [
      "Watching what agents do right now over time – use `AgentLanes` or `AgentFleet`",
      "A job queue that worker slots drain without a person choosing – use `JobQueue`",
      "Background tasks with their output, logs and results – use `BackgroundTasksPanel`, `TaskList` or `TaskDetail`",
      "Defining or editing the agents themselves – use `AgentList`, `AgentDetail` or `AgentEditor`",
      "Approving a single result – use `ToolApprovalCard` or `ApprovalQueue`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the Auto switch, then through the unassigned tasks and the queued chips" },
      { keys: ["Enter", "Space"], action: "Picks up the focused task or chip; the focus goes to the agent that is free first" },
      { keys: ["ArrowUp", "ArrowDown"], action: "While a task is picked up, moves between the agents (and Unassigned for a queued chip); the agent shows its new Busy until time and price" },
      { keys: ["Home", "End"], action: "Jumps to the first or last agent while a task is picked up" },
      { keys: ["Enter"], action: "Hands the picked task to the focused agent; the focus moves to the next unassigned task" },
      { keys: ["1–9"], action: "Hands the focused task to that agent at once; the numbers show next to the names while the board has keyboard focus" },
      { keys: ["Escape"], action: "Puts a picked-up task back; the focus returns to it" },
    ],
    accessibility: [
      "The board is a `section` named by its title; Unassigned and Agents are sections named by their labels (not headings, so the board never breaks the heading order of the page); every queue is a list named “Researcher's queue”",
      "Tasks and queued chips are buttons described by how to move them, with `aria-pressed` while picked up; the running task reads “Running: Competitor scan”",
      "While a task is picked up every agent row is a real button named with the hand-off: “Hand Fix flaky checkout test to Coder, +20m until 00:18, +$1.20”, so screen readers and touch get the same path as the mouse",
      "Every pick-up and hand-off is announced politely (“Fix flaky checkout test → Coder”); dragging is never the only way",
      "Auto is a Mantine `Switch` (role switch) labelled Auto; offline agents read Offline and never take a task",
      "Every text keeps 4.5:1 in both looks; the preview uses the accent text colour; forced colors draw borders around tasks, chips and the pile and a Highlight outline on the target",
    ],
    motion: [
      "A task or chip that lands in a list comes in from 2px below (220ms on `--ae-ease`)",
      "The load tag and the hand-off preview swap in place (160ms); the target row and the picked task change colour (150ms)",
      "A pressed task shrinks to 98% (120ms); the running chip turns the kit `Spinner`",
      "Auto hands out one task per `autoInterval` (1s) so each hand-off can be followed",
      "Reduced motion: tasks, chips and tags appear in place, nothing scales, the spinner stands still; colour changes (150ms) stay",
    ],
    responsive: [
      "Fills its container and adapts to that width, not to the window",
      "Above 560px the Unassigned pile (236px) stands left of the agents; at 560px and below the pile sits above the agents and the hint in the bar hides",
      "At 400px and below the model and rate take their own line under the name and the Busy until tag sits next to the name, so the model never shrinks below ~8 characters and the rate gives up room first; long names, models and task titles end in … with the full text on hover; queues wrap their chips and fold past three into +N",
      "Touch: tap a task, then tap an agent row (the whole row is the target); chips grow to 32px with 40px targets; the number keys hide",
    ],
    notesForAi: [
      "Controlled: feed `tasks` from your task store and update it in `onAssign(taskId, agentId)` – move the task to the end of the array with the new `agentId` (or `null`) and call your dispatcher. `tasks` without `onAssign` never changes",
      "Uncontrolled: pass `defaultTasks`; the board moves tasks itself, reads `defaultTasks` only on mount and still calls `onAssign` for every hand-off; change the `key` to reset it",
      "`estimate` and `remaining` are in ms, like the rest of the kit; `rate` is cost per minute, formatted by `labels.cost` (dollars by default)",
      "Busy until = now + (`remaining` or the first task's estimate) + every queued estimate; set `remaining` from the real progress of the running task",
      "To route automatically with a person watching, set `suggestion` first and call your own assign when it is accepted; use `mode=\"auto\"` only when the board itself may hand tasks out",
      "Set `available: false` on agents that cannot take work right now instead of removing them",
      "Pass brand marks as `tools[].icon` and model icons as `model.icon`; the board shows them 12px and 16px",
      "Use `labels` for another language or currency: `cost`, `rate`, `estimate`, `time`, `busyUntil`, `preview`, `addedCost`, `inQueues`, `handTo` and the `announce*` entries take values",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "DelegateBoard",
      description:
        "Default and Modern: estimates and queue times use the duration format of the kit – `~20m`, `1h 5m`, `<1m` instead of `~20 min`, `1 h 5 min` – the same as the `+20m until` preview of the same board and every other panel; costs go through the kit currency format, so `$1,234.50` gets its thousands separator. Change them with `labels.estimate` and `labels.cost`",
    },
    {
      name: "DelegateBoard",
      description:
        "New board that hands unassigned tasks to agents: each agent shows its model, rate and Busy until time, a picked or dragged task previews the time it adds and its price on the agent under it, Auto hands every task to whoever is free first and `suggestion` lights a proposed hand-off. Click or keyboard pick-up with real drop buttons, number keys 1–9, optional native drag; queued chips move between agents or back; controlled (`tasks` + `onAssign`) or uncontrolled (`defaultTasks`) tasks and mode; loading, empty, no-agents and error states; labels for every text and 33 component tokens. Modern follows the affectUI delegate board: 52px bar with an accent spark and Auto switch, a 236px well with 54px task cards on the card shadow, 28px model tiles, 20px tags and 24px queue chips with an accent running chip",
    },
  ],
  components: ["DelegateBoard"],
};

export const heights: UnitHeights = {
  "delegate-board": "clamp(560px, calc(1125px - 45vw), 965px)",
  "DelegateBoard/suggestion": "clamp(600px, calc(1170px - 46vw), 1005px)",
  "DelegateBoard/uncontrolled": "clamp(540px, calc(830px - 24vw), 750px)",
  "DelegateBoard/states": "clamp(1200px, calc(2135px - 67vw), 1895px)",
  "DelegateBoard/narrow": "860px",
};
