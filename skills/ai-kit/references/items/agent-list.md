# AgentList

AgentList lists agent definitions grouped by source with avatars, models, search, loading, error and empty states and edit, duplicate and delete actions.

- Page: https://sinups.github.io/ai-kit/docs/agent-list
- Group: Agents & skills
- Import: `import { AgentList } from "@sinups/ai-kit";`

### When to use

- A searchable list of agent definitions grouped by source – built-in, user, project, plugin
- The master pane of a custom agents screen when `AgentsSettingsPanel` does too much

### When not to use

- The complete agents settings screen – use `AgentsSettingsPanel`
- Live sub-agent runs and their progress – use `AgentTree`
- Picking agents' tools – use `ToolSelector`

### Usage

```tsx
import { AgentList } from "@sinups/ai-kit";

export function Example() {
  return (
    <AgentList
      agents={agents}
      models={models}
      selectedId={selectedId}
      onSelect={(agent) => setSelectedId(agent.id)}
      onCreate={openWizard}
      onEdit={editAgent}
      onDuplicate={duplicateAgent}
      onDelete={deleteAgent}
    />
  );
}
```

### Notes

List subagent definitions with avatar, description and model, grouped by source (built-in, user, project, plugin) unless `groupBySource` is false. The list is searchable and filters by source when agents come from more than one (`withSearch` and `withSourceFilter` turn these off), offers a New agent button when `onCreate` is set and an actions menu with Edit, Duplicate and Delete; Edit and Delete are disabled for read-only agents. Handles loading, error and empty states.

### Examples

#### Agents

```tsx
<AgentList agents={agents} models={models} selectedId={selectedId} onSelect={select} onCreate={openWizard} onEdit={edit} onDuplicate={duplicate} onDelete={remove} />
```

#### Loading, error and empty

```tsx
<>
  <AgentList agents={[]} loading />
  <AgentList agents={[]} error="Could not read .agent/agents" onRetry={reload} />
  <AgentList agents={[]} onCreate={openWizard} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agents (required) | `AgentDefinition[]` |  | Agents to list |
| selectedId | `string \| null` |  | Id of the selected agent |
| onSelect | `(agent: AgentDefinition) => void` |  | Called when an agent row is chosen |
| onCreate | `() => void` |  | Called by the New agent button, the button is rendered only when set |
| onEdit | `(agent: AgentDefinition) => void` |  | Called by the Edit action, disabled for read-only agents |
| onDuplicate | `(agent: AgentDefinition) => void` |  | Called by the Duplicate action |
| onDelete | `(agent: AgentDefinition) => void` |  | Called by the Delete action, disabled for read-only agents |
| models | `ModelOption[]` | `[]` | Models used to show a readable model name |
| groupBySource | `boolean` | `true` | Groups agents under source headers, `true` by default |
| withSearch | `boolean` | `true` | Shows the search input, `true` by default |
| withSourceFilter | `boolean` | `true` | Shows the source filter when agents come from more than one source, `true` by default |
| loading | `boolean` |  | Shows skeleton rows |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| getRowProps | `(agent: AgentDefinition) => EntityRowProps` |  | Attributes added to every row, for example the `data-cy` handles of the host |
| labels | `Partial<AgentListLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves into the list onto the selected or first row
- ↑ / ↓ / Home / End: Moves between rows
- Enter / Space: Selects the focused agent
- ↑ / ↓ / Esc: In the actions menu: moves between items, Esc closes it

### Accessibility

- Rows are `option` elements in a `listbox` labelled by `labels.list`; source headers label each `group`
- Every actions button is labelled with the agent name, for example "Agent actions: Code reviewer"
- A read-only agent carries a lock icon with `role="img"` and the `readOnly` label; its Edit and Delete items are disabled
- Loading rows are marked `aria-busy`; an error shows in an alert with a Retry button when `onRetry` is set

### Motion

- The actions menu scales in over 220 ms; under `prefers-reduced-motion` it opens without animation

### Responsive behavior

- The title stays on one line with an ellipsis; the description is clamped to two lines and the model sits in a right column. When the list is 24rem wide or less (a 360 px screen, the list column of AgentsSettingsPanel) the right column goes and the model opens the second line whole, with the description wrapping after it, so the name keeps its width
- The source filter is a segmented control when the list is at least 480 px wide, a select otherwise
- In Modern a row is two even lines, 44 px: the name, then the model, a `·` and the description cut by an ellipsis (`--ae-agent-list-*`); the model takes at most half of that line so the description stays readable at 360 px, and the right column only holds the actions menu. An agent without a description shows the model alone on the second line
- New agent above the list is a secondary button, as Add server in `McpServerList` and New skill in `SkillCatalog`: the `light` variant in Default, the raised control surface in Modern. The look sets it through the shared `--ae-entity-list-create-*` tokens; `--ae-agent-list-create-*` still work as deprecated aliases that win over them
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; in the Modern look values come from `--ae-*` tokens

### Notes for AI

- Each action appears only when its handler is set: `onCreate`, `onEdit`, `onDuplicate`, `onDelete`; menu items publish `data-action` `edit`, `duplicate`, `delete`
- Search, the source filter and New agent above the list appear only once `agents` has items; while it is empty or loading the empty state carries the only New agent button
- Search and the source filter keep their own state; pass `agents` unfiltered
- Pass `models` so rows show readable model names instead of ids; `inherit` shows `labels.inheritModel`
- Turn off grouping with `groupBySource={false}` – each row then gets a source badge
- `getRowProps(agent)` adds attributes to every row, for example `data-cy` handles; `AgentsSettingsPanel` passes its own `getRowProps` on
