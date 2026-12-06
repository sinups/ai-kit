# AgentTree

AgentTree shows an agent and its subagents as a collapsible tree with status, last activity and elapsed time.

- Page: https://sinups.github.io/ai-kit/docs/agent-tree
- Group: Sessions & tasks
- Import: `import { AgentTree } from "@sinups/ai-kit";`

### When to use

- Showing an agent and the sub-agents and commands it started as a tree, with status, last activity and elapsed time
- Picking a subtask to open in a detail pane
- A side panel or a tab that answers who works on what right now and what failed

### When not to use

- A flat list of independent tasks – use `TaskList`
- The full screen of background tasks with search, filters and the output of the selected task – use `BackgroundTasksPanel`
- One task with its output, messages and Stop or Retry – use `TaskDetail`; it shows its subtasks with this tree
- Nested tool calls of one step in the transcript – use `ToolGroup`
- A one-line summary in a header – use `TaskStatusPill`

### Usage

```tsx
import { useState } from "react";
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
    { id: "tests", kind: "shell", title: "yarn jest src/billing", status: "failed", error: "2 tests failed" },
  ],
};

export function Example() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <AgentTree
      title="Agents"
      tasks={[reviewAgent]}
      selectedId={selectedId}
      onSelect={(task) => setSelectedId(task.id)}
    />
  );
}
```

### Notes

Show an agent and the subagents and commands it started as a tree. Every node shows the kind of the task, its `title`, status, `lastActivity`, live elapsed time and, for a failed task, its `error`. In the Default look a node is a compact row; in the Modern look it is a card with the owner under the name, a tinted status pill, the last activity in two lines, tokens and tool uses next to the time, and lines from a parent to its children. Nodes with children fold: all are expanded unless listed in `defaultCollapsedIds`, or control them with `collapsedIds` and `onCollapsedChange`. Pass `title` to show a heading with the totals by status (`summaryMeta` adds text after them, such as the total cost), `renderIcon` to draw the icon of a node yourself (the logo of its model; return `undefined` to keep the kind icon), `renderMeta` for text after the time (its cost), and `needsAttention` to mark the tasks that wait for a person. Build the nested structure from a flat list with `buildTaskTree`. The labels are `subtasks`, `expand`, `collapse`, `tokens`, `toolUses`, `emptyTitle`, `statusQueued`, `statusRunning`, `statusCompleted`, `statusFailed`, `statusCancelled`, `pillRunning`, `pillFailed`, and the three of this component: `statusNeedsAttention`, `summaryTotal`, `summaryNeedsAttention`.

### Examples

#### A crew of agents with models and cost

```tsx
<AgentTree
  title={<Group gap={8}><IconSparkles size={14} />Agents</Group>}
  tasks={crew}
  labels={{ summaryTotal: "agents" }}
  summaryMeta="$0.90"
  renderMeta={(task) => formatCost(costById[task.id])}
  renderIcon={(task) => <ModelLogo model={task.owner?.name} />}
/>
```

#### Agent with subagents

```tsx
<AgentTree title="Agents" tasks={[reviewAgent]} selectedId={selectedId} onSelect={select} />
```

#### Failed, waiting, queued and cancelled

```tsx
const tasks: BackgroundTask[] = [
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
/>
```

#### Collapsed branch, controlled

```tsx
const [collapsedIds, setCollapsedIds] = useState(["lead"]);

<AgentTree tasks={tasks} collapsedIds={collapsedIds} onCollapsedChange={setCollapsedIds} />
```

#### From empty, built from a flat list

```tsx
import { AgentTree, buildTaskTree } from "@sinups/ai-kit";

// events arrive flat, each with a parentId
<AgentTree title="Agents" tasks={buildTaskTree(flatTasks)} />
```

#### Long titles and four levels

```tsx
<AgentTree tasks={[migration]} />
```

#### In a wide panel

```tsx
<AgentTree title="Agents" tasks={[reviewAgent]} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks (required) | `BackgroundTask[]` |  | Root tasks with nested `children` |
| selectedId | `string \| null` |  | Id of the selected task |
| onSelect | `(task: BackgroundTask) => void` |  | Called when a node is clicked or chosen with Enter |
| defaultCollapsedIds | `string[]` |  | Ids of collapsed nodes when uncontrolled, every node is expanded by default |
| collapsedIds | `string[]` |  | Ids of collapsed nodes when controlled; pair it with `onCollapsedChange` |
| onCollapsedChange | `(collapsedIds: string[]) => void` |  | Called with the ids of collapsed nodes when a node is expanded or collapsed |
| needsAttention | `(task: BackgroundTask) => boolean` |  | Returns `true` for a task that waits for a person; it is shown as `labels.statusNeedsAttention` and counted in the summary |
| title | `React.ReactNode` |  | Heading above the tree; with it the totals by status are shown next to it |
| labels | `Partial<BackgroundTaskLabels & AgentTreeLabels>` |  | Overrides of the default English labels |
| renderMeta | `(task: BackgroundTask) => React.ReactNode` |  | Extra text after the time and counts of a node, for example its cost |
| renderIcon | `(task: BackgroundTask) => React.ReactNode` |  | Icon of a node instead of the icon of its kind, for example the logo of its model; return `undefined` to keep the kind icon |
| summaryMeta | `React.ReactNode` |  | Extra text at the end of the summary next to `title`, for example the total cost |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves into the tree: it is one tab stop
- Up / Down: Moves between visible nodes
- Home / End: Moves to the first or the last visible node
- Right: Expands a node, or moves into its first child when already open
- Left: Collapses a node, or moves to its parent
- Space: Expands or collapses the focused node
- Enter: Selects the focused node

### Accessibility

- A Mantine `Tree` with `role="tree"` and `treeitem` nodes, labelled by `labels.subtasks`
- A node with children has `aria-expanded`; a leaf has none
- The name of a node is its title; the status, the last activity and the error are its description
- The expand button has `aria-expanded` and an `aria-label` that switches between `labels.expand` and `labels.collapse`; it is not a tab stop, the keyboard folds with Left, Right and Space
- The totals by status are a polite live region: visible next to `title`, or hidden when there is no heading
- Status is never color alone: every node shows the word, and in the Modern look a sign next to it
- An empty `tasks` shows `labels.emptyTitle` instead of an empty tree

### Motion

- The chevron turns over 360 ms when a node opens or closes
- In the Modern look children of a node that was just expanded rise 4px and fade in over 260 ms; in the Default look they appear at once
- The background and the shadow of a node change over 150 ms on hover and selection
- Under `prefers-reduced-motion` the chevron and the children change at once; elapsed time still ticks every second for running nodes

### Responsive behavior

- In the Default look a row spans the full width and its content shifts 16px a level, so the highlight starts at the left edge. In the Modern look a card is 264px wide and shifts 32px a level; when the container is too narrow for the deepest card the shift shrinks down to 12px
- The status is never cut; the title is cut with an ellipsis and keeps the full text in a tooltip
- The last activity is one line in the Default look and two lines in the Modern look; the error takes up to two lines
- On touch screens the expand button keeps its size and gets a 40px hit area
- In the Modern look, from a 560px container the root stands in the middle and the first level stands in a row joined by one line, deeper levels go down under their parent; below 560px all cards stack in one column
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass root tasks with nested `children`; every node needs a unique `id` across the tree. From a flat list with `parentId` use `buildTaskTree(flat)`
- `status` is one of `queued`, `running`, `completed`, `failed`, `cancelled`; `kind` is one of `shell`, `agent`, `remote`, `workflow`. Set `startedAt` and `endedAt` for the elapsed time, `lastActivity` for the line under the name, `error` for a failed task, `owner.name`, `tokens` and `toolUses` for the card of the Modern look
- There is no status for waiting on a person: keep `status: "running"` and return `true` from `needsAttention(task)` for the tasks that wait for an approval or an answer
- All nodes start expanded – collapse some with `defaultCollapsedIds`, or store the state yourself with `collapsedIds` and `onCollapsedChange`
- `onSelect` gets the full `BackgroundTask`; keep `selectedId` in sync to highlight it. Open `TaskDetail` for the selected task to show its output and actions: the tree has no Stop or Retry
- Update `tasks` from real task events; do not animate statuses with timers
- `renderMeta(task)` adds a short text after the time, tokens and tool uses of a node, for example its cost; return `undefined` to add nothing
- For a crew of agents on different models put the model in `owner.name`, draw its logo with `renderIcon(task)` (a 22px node, return `undefined` to keep the kind icon), pass the cost of each node through `renderMeta` and the total through `summaryMeta`; set `labels.summaryTotal` to `agents` when every node is an agent
- Pass a node as `title` for a heading with an icon; `summaryMeta` shows only together with `title`
