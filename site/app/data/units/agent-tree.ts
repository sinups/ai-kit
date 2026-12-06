import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "AgentTree",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import type { ReactNode } from "react";
import { Group, ThemeIcon } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandGithub,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconSparkle,
} from "@tabler/icons-react";
import { AgentTree, type BackgroundTask } from "@sinups/ai-kit";

// owner.name holds the model; startedAt comes from the real start of each agent
function agent(id: string, title: string, model: string, startedAt: number | undefined, lastActivity: string, extra: Partial<BackgroundTask> = {}): BackgroundTask {
  return { id, kind: "agent", title, status: "running", owner: { name: model }, startedAt, lastActivity, ...extra };
}

export function createCrew(now: number): BackgroundTask[] {
  return [
    agent("orchestrator", "Orchestrator", "Opus 5.5", now - 31_000, "Launch the new pricing page by Friday", {
      children: [
        agent("researcher", "Researcher", "Sonnet 5.5", now - 25_000, "Compare the pricing of five competitors", {
          children: [
            agent("scraper", "Scraper", "Gemini 3.8 Flash", now - 17_000, "Read the pricing pages of Linear, Notion and three more"),
            agent("analyst", "Analyst", "Sonnet 5.5", now - 11_000, "Summarize 120 G2 reviews that mention price"),
          ],
        }),
        agent("writer", "Writer", "Sonnet 5.5", now - 20_000, "Write the copy for the three plans"),
        agent("coder", "Coder", "GPT-6 Sol", now - 15_000, "Build the page and wire up checkout", {
          children: [agent("tester", "Tester", "GPT-6 Mini", undefined, "Write and run the checkout tests", { status: "queued" })],
        }),
      ],
    }),
  ];
}

const costs: Record<string, number> = { orchestrator: 0.66, researcher: 0.15, scraper: 0.02, analyst: 0.03, writer: 0.07, coder: 0.1, tester: 0.004 };
const totalCost = Object.values(costs).reduce((sum, value) => sum + value, 0);
const formatCost = (value: number) => (value < 0.01 ? "<$0.01" : \`$\${value.toFixed(2)}\`);

const modelLogos: Record<string, ReactNode> = {
  "Opus 5.5": <IconAsterisk size={14} stroke={2.25} color="var(--mantine-color-orange-6)" />,
  "Sonnet 5.5": <IconAsterisk size={14} stroke={2.25} color="var(--mantine-color-orange-6)" />,
  "Gemini 3.8 Flash": <IconSparkle size={14} fill="var(--mantine-color-blue-6)" color="var(--mantine-color-blue-6)" />,
  "GPT-6 Sol": <IconBrandOpenai size={14} />,
  "GPT-6 Mini": <IconBrandOpenai size={14} />,
};

const sources: Record<string, ReactNode[]> = {
  orchestrator: [<IconBrandSlack key="slack" size={12} aria-hidden />, <IconBrandNotion key="notion" size={12} aria-hidden />, <IconBrandGithub key="github" size={12} aria-hidden />],
  researcher: [<IconBrandNotion key="notion" size={12} aria-hidden />, <IconBrandSlack key="slack" size={12} aria-hidden />],
  coder: [<IconBrandGithub key="github" size={12} aria-hidden />],
};

export function Agents({ tasks, waitingIds }: { tasks: BackgroundTask[]; waitingIds: Set<string> }) {
  return (
    <AgentTree
      title={
        <Group gap={8} wrap="nowrap">
          <IconSparkle size={14} fill="var(--ae-accent)" color="var(--ae-accent)" aria-hidden />
          Agents
        </Group>
      }
      tasks={tasks}
      labels={{ summaryTotal: "agents" }}
      needsAttention={(task) => waitingIds.has(task.id)}
      summaryMeta={formatCost(totalCost)}
      metaPosition="start"
      renderMeta={(task) => (costs[task.id] === undefined ? null : formatCost(costs[task.id]))}
      renderIcon={(task) =>
        task.owner && modelLogos[task.owner.name] ? (
          <ThemeIcon variant="default" size="sm" radius="xl" aria-hidden>
            {modelLogos[task.owner.name]}
          </ThemeIcon>
        ) : undefined
      }
      renderActivityIcons={(task) => sources[task.id] ?? null}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Show an agent and the subagents and commands it started as a tree. Every node shows the kind of the task, its `title`, status, `lastActivity`, live elapsed time and, for a failed task, its `error`. In the Default look a node is a compact row; in the Modern look it is a card with the owner under the name, a tinted status pill, the last activity in two lines, tokens and tool uses next to the time, and lines from a parent to its children. Nodes with children fold: all are expanded unless listed in `defaultCollapsedIds`, or control them with `collapsedIds` and `onCollapsedChange`. Pass `title` to show a heading with the totals by status (`summaryMeta` adds text after them, such as the total cost), `renderIcon` to draw the icon of a node yourself (the logo of its model; return `undefined` to keep the kind icon), `renderMeta` for text next to the time (its cost; `metaPosition=\"start\"` puts it first, as in `$0.15 · 25s`), `renderActivityIcons` for small logos of the apps or sources in front of the last activity, and `needsAttention` to mark the tasks that wait for a person, and `tokenLimit` (a number, or a function that returns the limit of one node) to turn the token count of a node into a meter `44k / 200k` filled in `owner.color` (a node without one, subagent or command, takes the color of its nearest ancestor that has one); the meter turns red when a node reaches its limit. A `queued` node that has not started is dimmed in the Modern look; a `queued` node that already has `tokens`, `toolUses` or `startedAt` is an idle agent and keeps its full color. Build the nested structure from a flat list with `buildTaskTree`. The labels are `subtasks`, `expand`, `collapse`, `tokens`, `toolUses`, `emptyTitle`, `statusQueued`, `statusRunning`, `statusCompleted`, `statusFailed`, `statusCancelled`, `pillRunning`, `pillFailed`, and the three of this component: `statusNeedsAttention`, `summaryTotal`, `summaryNeedsAttention`.",
      },
      {
        type: "code",
        title: "Data model",
        content: `import type { MantineColor } from "@mantine/core";

type BackgroundTaskKind = "shell" | "agent" | "remote" | "workflow"; // picks the icon of a node
type BackgroundTaskStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

interface AgentIdentity {
  name: string;          // shown under the title in the Modern look; put the model here for a crew
  color?: MantineColor;  // fill of the token meter; descendants without one inherit it
}

interface BackgroundTask {
  id: string;                 // unique across the whole tree
  kind: BackgroundTaskKind;
  title: string;              // one line, cut with an ellipsis and a tooltip
  status: BackgroundTaskStatus;
  startedAt?: number | Date;  // epoch ms or a Date; without it no elapsed time is shown
  endedAt?: number | Date;    // the elapsed time stops here
  tokens?: number;            // "12.4k tokens" in the Modern look; with tokenLimit a meter "44k / 200k" in both looks
  toolUses?: number;          // "37 tool uses" next to the time in the Modern look
  lastActivity?: string;      // the line under the title; renderActivityIcons draws in front of it
  error?: string;             // shown under a failed node, up to two lines
  owner?: AgentIdentity;
  parentId?: string;          // read only by buildTaskTree(flat)
  children?: BackgroundTask[];
  // read by TaskList and TaskDetail, ignored by AgentTree:
  description?: string;
  progress?: { value: number; max?: number; label?: string };
  output?: string;
  exitCode?: number;
  blockedBy?: string[];
  messages?: AgentMessageData[];
}

// all of them are exported from "@sinups/ai-kit":
// BackgroundTask, BackgroundTaskKind, BackgroundTaskStatus, AgentIdentity, buildTaskTree`,
      },
      {
        type: "example",
        title: "Fix the checkout crash: a crew with token meters",
        previewId: "AgentTree/meters",
        code: `import type { ReactNode } from "react";
import { Group, ThemeIcon, type MantineColor } from "@mantine/core";
import {
  IconBrandGithub,
  IconBrandNotion,
  IconBrandSlack,
  IconBrandVercel,
  IconFolder,
  IconGridDots,
} from "@tabler/icons-react";
import { AgentTree, type BackgroundTask } from "@sinups/ai-kit";

// Subagents have no owner: their meters take the owner.color of the nearest parent
const crew: BackgroundTask[] = [
  {
    id: "lead",
    kind: "agent",
    title: "Lead",
    status: "running",
    owner: { name: "Claude Opus", color: "blue" },
    tokens: 44_000,
    lastActivity: "Delegating",
    children: [
      {
        id: "researcher",
        kind: "agent",
        title: "Researcher",
        status: "running",
        owner: { name: "Claude Sonnet", color: "violet" },
        tokens: 32_000,
        lastActivity: "Reading the bug report",
        children: [{ id: "web-search", kind: "agent", title: "Web search", status: "queued", tokens: 1_000 }],
      },
      {
        id: "coder",
        kind: "agent",
        title: "Coder",
        status: "queued", // shown as Idle through labels; it spent tokens, so it is not dimmed
        owner: { name: "Claude Sonnet", color: "cyan" },
        tokens: 12_000,
        lastActivity: "Waiting for work",
        children: [
          { id: "linter", kind: "agent", title: "Linter", status: "queued", tokens: 960 },
          { id: "test-runner", kind: "agent", title: "Test runner", status: "queued", tokens: 3_000 },
        ],
      },
      {
        id: "reviewer",
        kind: "agent",
        title: "Reviewer",
        status: "queued",
        owner: { name: "Claude Opus", color: "teal" },
        tokens: 6_000,
        lastActivity: "Waiting for work",
        children: [{ id: "docs-writer", kind: "agent", title: "Docs writer", status: "queued", tokens: 6_000 }],
      },
    ],
  },
];

const limits: Record<string, number> = {
  lead: 200_000,
  researcher: 200_000,
  "web-search": 64_000,
  coder: 200_000,
  linter: 32_000,
  "test-runner": 64_000,
  reviewer: 200_000,
  "docs-writer": 128_000,
};

const teams: Record<string, MantineColor> = {
  lead: "blue",
  researcher: "violet",
  "web-search": "violet",
  coder: "cyan",
  linter: "cyan",
  "test-runner": "cyan",
  reviewer: "teal",
  "docs-writer": "teal",
};

const toolIcons: Record<string, ReactNode> = {
  github: <IconBrandGithub size={12} />,
  notion: <IconBrandNotion size={12} />,
  vercel: <IconBrandVercel size={12} />,
  slack: <IconBrandSlack size={12} color="var(--mantine-color-grape-6)" />,
};

const tools: Record<string, string[]> = {
  lead: ["slack", "github"],
  researcher: ["slack", "notion"],
  coder: ["github", "vercel"],
  reviewer: ["github"],
};

export function CheckoutCrew() {
  return (
    <AgentTree
      title={
        <Group gap={8} wrap="nowrap">
          <IconFolder size={14} aria-hidden />
          Fix the checkout crash
        </Group>
      }
      tasks={crew}
      labels={{ summaryTotal: "agents", pillRunning: "working", statusRunning: "Working", statusQueued: "Idle" }}
      tokenLimit={(task) => limits[task.id]}
      renderIcon={(task) => (
        <ThemeIcon variant="light" color={teams[task.id]} size="sm" aria-hidden>
          <IconGridDots size={14} />
        </ThemeIcon>
      )}
      renderActivityIcons={(task) =>
        tools[task.id]?.map((tool) => (
          <span key={tool} aria-hidden>
            {toolIcons[tool]}
          </span>
        ))
      }
    />
  );
}`,
      },
      {
        type: "example",
        title: "A crew of agents with models and cost",
        previewId: "AgentTree/crew",
        code: `import { Box, Group, ThemeIcon } from "@mantine/core";
import { IconBrandNotion, IconBrandSlack, IconSparkle } from "@tabler/icons-react";
import { AgentTree, type BackgroundTask } from "@sinups/ai-kit";

const formatCost = (value: number) => (value < 0.01 ? "<$0.01" : \`$\${value.toFixed(2)}\`);

// crew: BackgroundTask[] with the model in owner.name; a queued node reads Queued
<Box maw={820} mx="auto">
  <AgentTree
    title={<Group gap={8}><IconSparkle size={14} fill="var(--ae-accent)" aria-hidden />Agents</Group>}
    tasks={crew}
    labels={{ summaryTotal: "agents" }}
    needsAttention={(task) => waitingIds.has(task.id)}
    summaryMeta={formatCost(totalCost)}
    metaPosition="start"
    renderMeta={(task) => formatCost(costById[task.id])}
    renderIcon={(task) => (
      <ThemeIcon variant="default" size="sm" radius="xl" aria-hidden>
        <ModelLogo model={task.owner?.name} />
      </ThemeIcon>
    )}
    renderActivityIcons={(task) =>
      sourcesById[task.id]?.map((source) => (
        <span key={source} aria-hidden>
          {source === "slack" ? <IconBrandSlack size={12} /> : <IconBrandNotion size={12} />}
        </span>
      ))
    }
  />
</Box>`,
      },
      {
        type: "example",
        title: "Agent with subagents",
        previewId: "AgentTree/basic",
        code: `import { useState } from "react";
import { AgentTree, type BackgroundTask } from "@sinups/ai-kit";

const reviewAgent: BackgroundTask = {
  id: "review-agent",
  kind: "agent", // "shell" | "agent" | "remote" | "workflow"
  title: "Review pull request #482",
  status: "running", // "queued" | "running" | "completed" | "failed" | "cancelled"
  owner: { name: "reviewer" },
  startedAt: Date.now() - 252_000,
  tokens: 48_230,
  toolUses: 37,
  lastActivity: "Reading src/billing/invoice.ts",
  children: [
    {
      id: "tests-agent",
      kind: "agent",
      title: "Run affected tests",
      status: "running",
      owner: { name: "tests" },
      startedAt: Date.now() - 180_000,
      lastActivity: "yarn jest src/billing --coverage",
      children: [{ id: "tests-shell", kind: "shell", title: "yarn jest src/billing", status: "running" }],
    },
    { id: "security-agent", kind: "agent", title: "Security scan", status: "completed", owner: { name: "security" } },
  ],
};

export function ReviewTree() {
  const [selectedId, setSelectedId] = useState<string | null>("tests-agent");
  return (
    <AgentTree
      title="Agents"
      tasks={[reviewAgent]}
      selectedId={selectedId}
      onSelect={(task) => setSelectedId(task.id)}
    />
  );
}`,
      },
      {
        type: "example",
        title: "Failed, waiting, queued and cancelled",
        previewId: "AgentTree/statuses",
        code: `const tasks: BackgroundTask[] = [
  {
    id: "lead",
    kind: "agent",
    title: "Ship the pricing page",
    status: "running",
    children: [
      { id: "copy", kind: "agent", title: "Write the copy", status: "running", lastActivity: "Wants to publish the draft to the CMS" },
      { id: "build", kind: "shell", title: "yarn build", status: "failed", error: "Exit code 1: Cannot find module ./plans" },
      { id: "tests", kind: "shell", title: "yarn test checkout", status: "queued" },
      { id: "deploy", kind: "remote", title: "Deploy preview", status: "cancelled" },
    ],
  },
];

<AgentTree
  title="Agents"
  tasks={tasks}
  needsAttention={(task) => pendingApprovals.has(task.id)}
/>`,
      },
      {
        type: "example",
        title: "Collapsed branch, controlled",
        previewId: "AgentTree/collapsed",
        code: `const [collapsedIds, setCollapsedIds] = useState(["lead"]);

<AgentTree tasks={tasks} collapsedIds={collapsedIds} onCollapsedChange={setCollapsedIds} />`,
      },
      {
        type: "example",
        title: "From empty, built from a flat list",
        previewId: "AgentTree/empty",
        code: `import { AgentTree, buildTaskTree } from "@sinups/ai-kit";

// events arrive flat, each with a parentId
<AgentTree title="Agents" tasks={buildTaskTree(flatTasks)} />`,
      },
      {
        type: "example",
        title: "Long titles and four levels",
        previewId: "AgentTree/long",
        code: `<AgentTree tasks={[migration]} />`,
      },
      {
        type: "example",
        title: "In a wide panel",
        previewId: "AgentTree/wide",
        code: `// reviewAgent from "Agent with subagents"; a wide container keeps every node on one row
<AgentTree title="Agents" tasks={[reviewAgent]} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  AgentTree: {
    whenToUse: [
      "Showing an agent and the sub-agents and commands it started as a tree, with status, last activity and elapsed time",
      "Picking a subtask to open in a detail pane",
      "A side panel or a tab that answers who works on what right now and what failed",
    ],
    whenNotToUse: [
      "A flat list of independent tasks – use `TaskList`",
      "The full screen of background tasks with search, filters and the output of the selected task – use `BackgroundTasksPanel`",
      "One task with its output, messages and Stop or Retry – use `TaskDetail`; it shows its subtasks with this tree",
      "Nested tool calls of one step in the transcript – use `ToolGroup`",
      "A one-line summary in a header – use `TaskStatusPill`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves into the tree: it is one tab stop" },
      { keys: ["Up", "Down"], action: "Moves between visible nodes" },
      { keys: ["Home", "End"], action: "Moves to the first or the last visible node" },
      { keys: ["Right"], action: "Expands a node, or moves into its first child when already open" },
      { keys: ["Left"], action: "Collapses a node, or moves to its parent" },
      { keys: ["Space"], action: "Expands or collapses the focused node" },
      { keys: ["Enter"], action: "Selects the focused node" },
    ],
    accessibility: [
      "A Mantine `Tree` with `role=\"tree\"` and `treeitem` nodes, labelled by `labels.subtasks`",
      "A node with children has `aria-expanded`; a leaf has none",
      "The name of a node is its title; the status, the last activity and the error are its description",
      "The expand button has `aria-expanded` and an `aria-label` that switches between `labels.expand` and `labels.collapse`; it is not a tab stop, the keyboard folds with Left, Right and Space",
      "The totals by status are a polite live region: visible next to `title`, or hidden when there is no heading",
      "Status is never color alone: every node shows the word, and in the Modern look a sign next to it",
      "An empty `tasks` shows `labels.emptyTitle` instead of an empty tree",
    ],
    motion: [
      "The chevron turns over 360 ms when a node opens or closes",
      "In the Modern look children of a node that was just expanded rise 4px and fade in over 260 ms; in the Default look they appear at once",
      "The background and the shadow of a node change over 150 ms on hover and selection",
      "The token meter slides to a new value over 320 ms on the kit curve; under reduced motion it jumps",
      "Under `prefers-reduced-motion` the chevron and the children change at once; elapsed time still ticks every second for running nodes",
    ],
    responsive: [
      "In the Default look a row spans the full width and its content shifts 16px a level, so the highlight starts at the left edge. In the Modern look a card is 264px wide and shifts 32px a level; when the container is too narrow for the deepest card the shift shrinks down to 12px",
      "The status is never cut; the title is cut with an ellipsis and keeps the full text in a tooltip",
      "The last activity is one line in the Default look and two lines in the Modern look; the error takes up to two lines",
      "On touch screens the expand button keeps its size and gets a 40px hit area",
      "The token meter fills the card in the Modern look; in the Default look its bar stops at 160px (`--ae-agent-tree-meter-bar-max-width`) so a wide row does not get a long line",
      "In the Modern look, from a 560px container the tree is an org chart: the root stands in the middle, the first level stands in a row joined by one line, deeper levels go down under their parent, and cards are 216px (`--ae-agent-tree-chart-node-width`) so the last activity wraps to two lines; below 560px all cards stack in one 264px column. Give the tree about 800px for three agents side by side",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass root tasks with nested `children`; every node needs a unique `id` across the tree. From a flat list with `parentId` use `buildTaskTree(flat)`",
      "`status` is one of `queued`, `running`, `completed`, `failed`, `cancelled`; `kind` is one of `shell`, `agent`, `remote`, `workflow`. Set `startedAt` and `endedAt` for the elapsed time, `lastActivity` for the line under the name, `error` for a failed task, `owner.name`, `tokens` and `toolUses` for the card of the Modern look",
      "There is no status for waiting on a person: keep `status: \"running\"` and return `true` from `needsAttention(task)` for the tasks that wait for an approval or an answer",
      "All nodes start expanded – collapse some with `defaultCollapsedIds`, or store the state yourself with `collapsedIds` and `onCollapsedChange`",
      "`onSelect` gets the full `BackgroundTask`; keep `selectedId` in sync to highlight it. Open `TaskDetail` for the selected task to show its output and actions: the tree has no Stop or Retry",
      "Update `tasks` from real task events; do not animate statuses with timers",
      "`renderMeta(task)` adds a short text after the time, tokens and tool uses of a node, for example its cost; return `undefined` to add nothing. Pass `metaPosition=\"start\"` to put it before the time (`$0.15 · 25s`): then the meta is in the strong color and the time is muted, and a task that has not started shows only the meta",
      "`renderActivityIcons(task)` draws small icons inline in front of `lastActivity` – the logos of the apps, tools or sources the agent works with. Use 12px icons, wrap each in a `span` with a `key` and `aria-hidden` when the text already names the source; return `null` or an empty array for none. It is not called for a task without `lastActivity`",
      "A task that has not started yet is `status: \"queued\"` without `startedAt`, `tokens` or `toolUses`: its status reads `Queued`, and in the Modern look its name turns muted and its icon dims (tokens `--ae-agent-tree-inactive-color` and `--ae-agent-tree-inactive-icon-opacity`); the card itself is not faded, so its task stays readable. Do not mark it `running` to make the totals look busier",
      "For a crew of agents on different models put the model in `owner.name`, draw its logo with `renderIcon(task)` (a 22px node, return `undefined` to keep the kind icon), pass the cost of each node through `renderMeta` and the total through `summaryMeta`; set `labels.summaryTotal` to `agents` when every node is an agent",
      "Pass a node as `title` for a heading with an icon; `summaryMeta` shows only together with `title`",
      "For a crew where every agent has a context window, pass `tokens` on each node and `tokenLimit` – a number for one limit, or `(task) => limits[task.id]` for a limit per model; return `undefined` for a node without a meter. A node with a meter shows `44k / 200k` instead of `44k tokens`; a node without `tokens` shows no meter. The fill takes `owner.color` (a Mantine color such as `violet`), otherwise the `owner.color` of the nearest ancestor that has one, otherwise the accent – so subagents need no owner to match their agent. Every descendant inherits it, a `shell` command under an agent included: its tokens are spent for that agent. To give a command its own color, set `owner.color` on it; to show no meter on it, return `undefined` from `tokenLimit` for its id; at or over the limit the bar is red and so are its numbers (`--ae-agent-tree-meter-full-color`, mixed with the text color by `--ae-agent-tree-meter-full-ink`). The bar is hidden from screen readers, the numbers with the word `labels.tokens` describe the node",
      "To read like a crew rather than a task list, rename the statuses through `labels`: `statusRunning: \"Working\"`, `statusQueued: \"Idle\"`, `pillRunning: \"working\"`, `summaryTotal: \"agents\"`. An idle agent is `status: \"queued\"` without `startedAt`, so it shows no elapsed time. Give it the `tokens` (or `toolUses`) it already spent: a queued node with work behind it is not dimmed, so an idle agent does not look as if it never ran. There is no separate idle status, so the totals count idle agents with the queued ones (only running, waiting and failed are shown)",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "AgentTree",
      description:
        "Docs: the main example is now the crew of agents of affectUI – a sparkle and Agents in the header, the totals with one agent that needs you and the total cost, model logos, source icons and `$0.26 · 39s` on every node; the checkout crew with token meters moved to its own example. The component is unchanged",
    },
    {
      name: "AgentTree",
      description:
        "Fix: A count in the meta line that does not fit (for example `12.4k tokens` in a narrow Modern card) now ends with an ellipsis instead of being cut mid-word. Default shows no counts, so it is unchanged",
    },
    {
      name: "AgentTree",
      description:
        "Default change: With `tokenLimit`, a node without `owner.color` fills its meter in the `owner.color` of its nearest ancestor that has one instead of the accent, so subagents match their agent without a fake owner. This applies to every descendant, a `shell` or other command under an agent included. A `queued` node that already has `tokens`, `toolUses` or `startedAt` (an idle agent) is no longer marked inactive. In the Modern look this changes three things on such a node: its name is not muted, its icon is not dimmed, and the link line from its parent keeps the link color (`--ae-agent-tree-link-color`) instead of turning to `--ae-border`. New token `--ae-agent-tree-meter-full-ink` (60% by default) for the numbers of a full meter. Breaking for custom looks: these numbers no longer follow `--ae-agent-tree-status-ink`, and they now mix `--ae-agent-tree-meter-full-color` instead of the danger color, so a look that set `status-ink` or `meter-full-color` to recolor them should set `--ae-agent-tree-meter-full-ink` as well. Default and Modern render a full meter as before (60% in Default, 80% in Modern). Default look unchanged",
    },
    {
      name: "AgentTree",
      description:
        "New optional prop `tokenLimit` (a number or `(task) => number | undefined`): a node with `tokens` shows a meter `44k / 200k` in `owner.color` instead of the token count, red at the limit. New tokens `--ae-agent-tree-meter-*`; the grid areas of a node gained a `meter` row. The main example is now the crew of affectUI Agent Crew: Lead, Researcher, Coder and Reviewer with token meters. Without `tokenLimit` neither look changes",
    },
    {
      name: "AgentTree",
      description:
        "New optional props: `metaPosition` (`start` puts the text of `renderMeta` before the time, as in `$0.15 · 25s`, with the time muted) and `renderActivityIcons(task)` (small app or source logos inline in front of the last activity). Modern look: in the org chart layout (from a 560px container) cards are 216px, new token `--ae-agent-tree-chart-node-width`; token `--ae-agent-tree-meta-after-color`. Default look unchanged",
    },
    {
      name: "AgentTree",
      description:
        "New optional props `renderIcon(task)` (the icon of a node, for example the logo of its model) and `summaryMeta` (text after the totals next to `title`, for example the total cost). Without them nothing changes",
    },
    {
      name: "AgentTree",
      description:
        "Modern look: every node is a card with the owner under the name, a tinted status pill with a sign, the last activity in two lines, tokens and tool uses next to the time, the number of children on the expand button and lines from a parent to its children; levels shift by 32px. Both looks: nested nodes are shifted by their level again (the shift was lost), the status word is no longer cut, a failed node shows its `error`, nodes declare `aria-expanded` and are named by their title, Home and End work, an empty list says so, the chevron turns over 360 ms on the kit curve and stops under reduced motion, the expand button has a 40px hit area on touch screens and returns focus to its node after a click, the totals and the error line are dark enough to read (4.5:1). Modern only: children of an expanded node fade in, the first level stands in a row from a 560px container. New props: `title` with totals by status, `needsAttention`, `collapsedIds` and `onCollapsedChange`. Tokens `--ae-agent-tree-*`",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "agent-tree": "clamp(720px, calc(1320px - 50vw), 980px)",
  "AgentTree/meters": {
    default: "656px",
    modern: "clamp(540px, calc((680px - 100vw) * 100), 936px)",
  },
  "AgentTree/crew": "clamp(720px, calc(1320px - 50vw), 980px)",
  "AgentTree/basic": "580px",
  "AgentTree/statuses": "760px",
  "AgentTree/collapsed": "200px",
  "AgentTree/empty": "420px",
  "AgentTree/long": "640px",
  "AgentTree/wide": "580px",
};
