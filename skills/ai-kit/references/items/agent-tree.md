# AgentTree

AgentTree shows an agent and its subagents as a collapsible tree with status, last activity and elapsed time.

- Page: https://sinups.github.io/ai-kit/docs/agent-tree
- Group: Sessions & tasks
- Import: `import { AgentTree } from "@sinups/ai-kit";`

### When to use

- Showing an agent and the sub-agents it started as a tree, with status, last activity and elapsed time
- Picking a subtask to open in a detail pane

### When not to use

- A flat list of independent tasks – use `TaskList`
- Nested tool calls of one step in the transcript – use `ToolGroup`

### Usage

```tsx
import { AgentTree } from "@sinups/ai-kit";

export function Example() {
  return <AgentTree tasks={[reviewAgent]} selectedId={selectedId} onSelect={(task) => setSelectedId(task.id)} />;
}
```

### Notes

Show an agent and the subagents and commands it started as a tree, with status, last activity and live elapsed time on every node. Nodes with children can be collapsed; all are expanded by default unless listed in `defaultCollapsedIds`. Build the nested structure from a flat list with `buildTaskTree`.

### Examples

#### Agent with subagents

```tsx
<AgentTree tasks={[reviewAgent]} selectedId={selectedId} onSelect={select} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks (required) | `BackgroundTask[]` |  | Root tasks with nested `children` |
| selectedId | `string \| null` |  | Id of the selected task |
| onSelect | `(task: BackgroundTask) => void` |  | Called when a node is clicked or chosen with Enter |
| defaultCollapsedIds | `string[]` |  | Ids of collapsed nodes when uncontrolled, every node is expanded by default |
| labels | `Partial<BackgroundTaskLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves between visible nodes
- Right: Expands a node, or moves into its first child when already open
- Left: Collapses a node, or moves to its parent
- Space: Expands or collapses the focused node
- Enter: Selects the focused node

### Accessibility

- A Mantine `Tree` with `role="tree"` and `treeitem` nodes, labelled by `labels.subtasks`
- The expand toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`
- Each node shows its status as a dot badge with text

### Motion

- The chevron turns over 150 ms when a node opens; this turn is not turned off by `prefers-reduced-motion`
- Elapsed time ticks every second for running nodes

### Responsive behavior

- Titles and last activity are cut with an ellipsis; elapsed time stays at the end of the row
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass root tasks with nested `children`; every node needs a unique `id` across the tree
- All nodes start expanded – collapse some with `defaultCollapsedIds`
- `onSelect` gets the full `BackgroundTask`; keep `selectedId` in sync to highlight it
