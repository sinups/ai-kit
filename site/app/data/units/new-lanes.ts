import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "AgentLanes",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { AgentLanes, type AgentLane, type AgentLaneTask } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandGoogle, IconBrandNotion, IconSparkles } from "@tabler/icons-react";

const agents: AgentLane[] = [
  { id: "researcher", name: "Researcher", model: "Opus 5.5", icon: <IconAsterisk /> },
  { id: "writer", name: "Writer", model: "Sonnet 5.5", icon: <IconAsterisk /> },
  { id: "ops", name: "Ops", model: "Gemini 3.8 Flash", icon: <IconSparkles /> },
];

const now = Date.now();
const min = 60_000;

const tasks: AgentLaneTask[] = [
  {
    id: "pricing",
    agentId: "researcher",
    title: "Competitor pricing",
    status: "done",
    start: now - 26 * min,
    end: now - 15 * min,
    tools: [<IconBrandGoogle key="google" />, <IconBrandNotion key="notion" />],
    summary: ["Checked 6 competitors", "Collected plans and prices"],
    handoffTo: "draft",
  },
  { id: "draft", agentId: "writer", title: "Draft pricing page", status: "running", start: now - 14 * min },
  {
    id: "keys",
    agentId: "ops",
    title: "Rotate API keys",
    status: "waiting",
    start: now - 13 * min,
    ask: "Rotate the production Stripe and OpenAI keys? Jobs reconnect in ~30 s.",
  },
];

export function Team({
  onDecide,
}: {
  onDecide: (taskId: string, decision: "approved" | "rejected") => void;
}) {
  return (
    <AgentLanes
      agents={agents}
      tasks={tasks}
      onApprove={(task) => onDecide(task.id, "approved")}
      onReject={(task) => onDecide(task.id, "rejected")}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use AgentLanes to show a team of agents working at the same time: one lane per agent with its tile, name, model and state, and every task as a block on a shared time axis that ends at now. A task that runs or waits has no `end` and grows into now as the clock moves; a finished task keeps its length. A task that hands its result to the next agent names that task in `handoffTo`, and a dashed curve joins the end of one block to the start of the other. A task with `status: \"waiting\"` needs a person: its block carries a Needs you flag, the agent shows Needs you next to its name, the header counts it, and a click on the block opens a small dialog with `ask` and Reject / Approve. Approve and Reject call `onApprove` / `onReject` with the task and change the block at once (running or cancelled) until your next `tasks` says otherwise, so the answer is visible immediately. A click on any other block opens its details: agent, status, time, the `summary` points and who it hands over to; with `onOpenTask` the details get an Open button. The lanes show the last `range` ms (30 minutes by default) with grid lines at round steps (5 minutes for 30) and follow real time every second; pass `now` to drive the clock yourself – a replay, a test or a demo. States: `loading` shows three placeholder lanes, no `agents` shows an empty state, and `error` with `onRetry` shows the error with Retry.",
      },
      {
        type: "usage",
        title: "Data model",
        content:
          "`AgentLane`: `id: string` (stable; tasks point at it); `name: string`; `model?: string` (the muted line under the name); `color?: MantineColor` (the `AgentAvatar` with initials, used without `icon`); `icon?: ReactNode` (a 14–16px logo on a tile). `AgentLaneTask`: `id: string` (stable; the target of `handoffTo`); `agentId: string` (its lane; tasks of unknown agents are skipped); `title: string`; `status: \"running\" | \"waiting\" | \"done\" | \"failed\" | \"cancelled\"`; `start: number | Date` (epoch ms or a Date, like `BackgroundTask.startedAt`); `end?: number | Date` (leave it out while the task runs or waits; a finished task without `end` is drawn as a point); `summary?: string[]` (two or three short points for the details); `tools?: ReactNode[]` (up to three 12px logos before the title); `handoffTo?: string` (id of the next agent's task); `ask?: string` (one sentence above Approve / Reject). The state of an agent comes from its tasks: any `waiting` – Needs you, else any `running` – working (no badge), else Idle. Tasks that ended before the window are not drawn but still count for the state. Exported helpers: `layoutAgentLanes(agents, tasks, { now, range, decisions, decidedAt })` (`decisions` maps a waiting task id to `\"approved\" | \"rejected\"`, `decidedAt` to the time of the answer, where a rejected task without `end` ends) returns the rows, blocks (`offset` and `extent` as shares of the window), hand-offs and the running / waiting counts; `getAgentLaneTicks(range)` returns the grid lines as ms before now.",
      },
      {
        type: "usage",
        title: "Props",
        content:
          "`agents: AgentLane[]` – lanes top to bottom. `tasks: AgentLaneTask[]` – blocks. `range?: number` – ms the lanes show, `1800000` (30 minutes) by default, never under 10 s. `now?: number | Date` – clock of the lanes; without it they follow real time every second. `onApprove?(task)` / `onReject?(task)` – a person answered a waiting task. `onOpenTask?(task)` – adds Open to the details of a block that does not wait. `openTaskId?: string | null`, `defaultOpenTaskId?: string | null`, `onOpenTaskChange?(id, task?)` – the open details or decision, controlled or not. `title?: ReactNode` – heading, `Agents` by default. `loading?: boolean`, `error?: string`, `onRetry?()` – states. `formatDuration?(ms)` – every time on the lanes, `11m`, `1h 5m`, `45s` by default. `labels?: AgentLanesLabelOverrides`. `className`, `style` – root.",
      },
      {
        type: "usage",
        title: "Labels",
        content:
          "`labels` (any of `AgentLanesLabels`; leave it out for the English defaults exported as `DEFAULT_AGENT_LANES_LABELS`): `title` – `Agents`; `running(count)` – `2 running`; `needsYou(count)` – `1 needs you`; `window(range)` – `Last 30m` (gets the formatted range); `now` – `now`; `tick(ago)` – `−25m`; `idle` – `Idle`; `waiting` – `Needs you` (agent badge and block flag); `status` – `{ running: \"Running\", waiting: \"Needs you\", done: \"Done\", failed: \"Failed\", cancelled: \"Cancelled\" }`, a partial object is merged; `lane(name, model, state)` – `Tasks of Ops, Gemini 3.8 Flash, Needs you`; `taskName(agent, title, status, duration)` – `Ops: Sync CRM – Failed, 7m`; `handoff(agent)` – `Hands over to Writer`; `decide(title)` – `Decide: Rotate API keys`; `approve`, `reject`, `open`; `announce(count)` – `1 task needs you`, read politely when it changes; `emptyTitle`, `emptyDescription`, `loading`.",
      },
      {
        type: "example",
        title: "A hand-off between agents",
        previewId: "AgentLanes/handoff",
        code: `const [now, setNow] = useState(start);
useInterval(() => setNow(Date.now()), 1000);

<AgentLanes
  title="Brief pipeline"
  agents={[researcher, writer, reviewer]}
  range={3 * 60_000}
  now={now}
  tasks={[
    { id: "research", agentId: "researcher", title: "Research the market", status: "done", start, end: start + 50_000, handoffTo: "write" },
    { id: "write", agentId: "writer", title: "Write the brief", status: "running", start: start + 52_000, handoffTo: "review" },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Approvals on the block",
        previewId: "AgentLanes/approvals",
        code: `<AgentLanes
  agents={agents}
  tasks={tasks}
  onApprove={(task) => api.approve(task.id)}
  onReject={(task) => api.reject(task.id)}
  onOpenTask={(task) => router.push(\`/runs/\${task.id}\`)}
/>`,
      },
      {
        type: "example",
        title: "A longer window",
        previewId: "AgentLanes/window",
        code: `<AgentLanes title="Today" agents={agents} tasks={tasks} range={4 * 60 * 60_000} />`,
      },
      {
        type: "example",
        title: "In a narrow column",
        previewId: "AgentLanes/narrow",
        code: `<NarrowFrame>
  <AgentLanes agents={agents} tasks={tasks} onApprove={approve} onReject={reject} />
</NarrowFrame>`,
      },
      {
        type: "example",
        title: "Long names and titles",
        previewId: "AgentLanes/long",
        code: `<AgentLanes
  agents={[
    { id: "migrator", name: "Database migration coordinator", model: "Opus 5.5 with extended thinking", color: "indigo" },
    { id: "qa", name: "QA", color: "teal" },
  ]}
  tasks={[
    { id: "copy", agentId: "migrator", title: "Copy 48 million invoice rows to the new Postgres cluster in batches of ten thousand", status: "running", start: now - 70 * 60_000 },
    { id: "switch", agentId: "qa", title: "Checksums", status: "waiting", start: now - 20 * 60_000, ask: "All checksums match. Switch reads to the new cluster?" },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "AgentLanes/states",
        code: `<AgentLanes agents={[]} tasks={[]} loading />
<AgentLanes agents={[]} tasks={[]} />
<AgentLanes agents={[]} tasks={[]} error="Could not load the agents: the server did not answer." onRetry={reload} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  AgentLanes: {
    whenToUse: [
      "A team of agents works in parallel and people want to see at a glance who is doing what, and since when",
      "Multi-agent pipelines where work moves from one agent to the next – research → writing → review",
      "A control room for agents: spot the one that waits for a decision or failed, and answer right on the block",
    ],
    whenNotToUse: [
      "The steps of one run with its model and tool calls – use `TraceWaterfall`",
      "Lead agents with the tree of their sub-agents and a summary per branch – use `AgentFleet`",
      "Background tasks grouped by state, without a time axis – use `BackgroundTasksPanel`",
      "A queue of decisions to go through one by one – use `ApprovalQueue` or `DecisionInbox`",
      "The story of who handed what to whom – use `HandoffTrail`",
      "Work planned for later on a calendar – use `ScheduledRuns`: the lanes show the last half hour, not the week ahead",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves from block to block, lane by lane and in time order within a lane" },
      { keys: ["Enter", "Space"], action: "Opens the details of a block, or the decision of a waiting one with Approve focused" },
      { keys: ["Escape"], action: "Closes the details or the decision and returns focus to the block" },
    ],
    accessibility: [
      "A section named by its title; every lane is a list named `Tasks of Ops, Gemini 3.8 Flash, Needs you`, so the state and the model are read with the lane",
      "Every block is a button that names the agent, the task, its status and time (`Ops: Sync CRM – Failed, 7m`), with `aria-haspopup=\"dialog\"` and `aria-expanded`",
      "The decision is a dialog named `Decide: Rotate API keys`, described by `ask`; focus moves to Approve and comes back to the block after the answer",
      "The number of tasks that need a person is announced politely when it changes; the grid, the time labels and the hand-off curves are hidden from screen readers",
      "All text keeps 4.5:1 in both looks and schemes, the time labels of the axis included",
      "Forced colors give every block a border",
    ],
    motion: [
      "The window moves with the clock once a second: blocks and hand-off curves are drawn from the same time, so they move together; at 30 minutes a step is under a pixel, so there is no transition",
      "A task that arrives after the first render enters with a 4px rise and fade in 240ms on `--ae-ease`",
      "A block that changes status fades its color in 150ms; the state badge of an agent opens its width in 320ms",
      "Popovers use the menu motion of the theme",
      "Nothing loops: no shimmer, no pulsing flag, no flowing curve – the growing block is the live signal",
      "Reduced motion turns off the entering and the opening of the badge; the clock still updates",
    ],
    responsive: [
      "Fills its container; the grid adapts its step to `range`",
      "Under 520px of container the names column shrinks to the agent tiles, every other time label hides, and the header keeps only `needs you`",
      "Narrow blocks keep their logos and cut the title with …; a waiting block too short for the flag keeps only its warning sign",
      "A task that started before the window fades in from the left edge",
      "Touch: every block gets a 40px target, the buttons of the decision are 40px tall from the theme",
    ],
    notesForAi: [
      "Give one `AgentLane` per agent with a stable `id`, its `name` and `model`; pass a 14–16px logo as `icon`, or a Mantine `color` for initials",
      "Build `tasks` from your agent events: `start` when the task starts, `status` from the run (`running`, `waiting` for a pending approval, `done`, `failed`, `cancelled`) and `end` when it finishes; leave `end` out while it runs – the block grows into now on its own",
      "Use `handoffTo` on the task that hands over, pointing at the `id` of the next agent's task; both blocks must be inside the window for the curve to show",
      "Give a waiting task an `ask` – one sentence on what needs deciding – and wire `onApprove` / `onReject` to your backend; the block changes at once (Reject ends it at the moment of the answer), then update `tasks` from the real result",
      "Give tasks a `summary` of two or three short points on what got done – it is what a click on the block shows; `tools` takes up to three small logos (React nodes)",
      "Do not pass `now` in production: the lanes follow real time; pass it only for a replay, a test or a demo",
      "Pick `range` for the screen: 30 minutes (default) for a live room, a few hours for a day view",
      "Use `labels` for every text; `status` merges word by word, `window` gets the formatted range",
      "Not in this version: dragging the window back in time, zoom, and a shimmer on running blocks",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "AgentLanes",
      description:
        "New agent lanes: a live timeline of a team of agents – one lane per agent with its tile, name, model and Idle / Needs you state, tasks as blocks on a shared time axis that grow into now, hand-off curves between blocks (`handoffTo`), and Approve / Reject right on a waiting block (`onApprove`, `onReject`, `ask`). Details with summary points and Open (`onOpenTask`), controlled or uncontrolled `openTaskId`, a clock of its own or `now`, `range` with round grid steps, loading, empty and error states, `labels`, 34 component tokens. Modern follows the affectUI agent lanes: 48px header and lanes, 168px names column, 28px blocks r6 tinted by status, dashed grid and a `now` mark",
    },
  ],
  components: ["AgentLanes"],
};

export const heights: UnitHeights = {
  "agent-lanes": "360px",
  "AgentLanes/handoff": "300px",
  "AgentLanes/approvals": "440px",
  "AgentLanes/window": "300px",
  "AgentLanes/narrow": "380px",
  "AgentLanes/long": "260px",
  "AgentLanes/states": "760px",
};
