# AgentsSettingsPanel

AgentsSettingsPanel is a complete subagent settings screen: agent list, details, editor, creation wizard with AI generation and delete confirmation, for full pages and narrow widgets.

- Page: https://sinups.github.io/ai-kit/docs/agents-settings-panel
- Group: Agents & skills
- Import: `import { AgentsSettingsPanel } from "@sinups/ai-kit";`

### When to use

- A settings screen where people browse, create, edit, duplicate and delete sub-agents in one place
- Products that want the list, detail, editor and creation wizard wired together with unsaved-changes and delete confirmations

### When not to use

- Only a list of agents inside another screen – use `AgentList`
- A read-only page for one agent – use `AgentDetail`
- Showing which agents are running right now – use `AgentTree`

### Usage

```tsx
"use client";

import { AgentsSettingsPanel, type AgentDefinition, type ToolCatalogItem } from "@sinups/ai-kit";

export function AgentsSettings({ agents, catalog }: { agents: AgentDefinition[]; catalog: ToolCatalogItem[] }) {
  return (
    <div style={{ height: 640 }}>
      <AgentsSettingsPanel
        agents={agents}
        catalog={catalog}
        models={[{ id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" }]}
        skills={["code-review", "testing"]}
        onCreate={(draft) => api.createAgent(draft)}
        onUpdate={(agent, draft) => api.updateAgent(agent.id, draft)}
        onDelete={(agent) => api.deleteAgent(agent.id)}
        onGenerate={(task) => api.generateAgentDraft(task)}
        onUseInChat={(agent) => startChat(agent.name)}
      />
    </div>
  );
}
```

### Notes

Drop in a complete subagent settings screen built on `MasterDetail`: `AgentList` beside `AgentDetail` from 720px of width, one pane with back navigation below. New agents are created in `AgentCreateWizard` (with Generate with AI when `onGenerate` is set); Edit and Duplicate open `AgentEditor` in the detail pane, leaving it with unsaved changes asks for confirmation; Delete is confirmed in a dialog. Resolve `onCreate` with the created agent to select it. States: `loading` shows skeleton rows, `error` replaces the list with an alert and Retry (`onRetry`), no agents shows the empty list with New agent, and nothing selected on a wide screen shows a "Select an agent" placeholder (`labels.emptyTitle`, `labels.emptyDescription`, or `labels.masterDetail` for the back button and the placeholder together). Selection is uncontrolled (`defaultSelectedId`) or controlled with `selectedId` and `onSelectedIdChange`. `listWidth` (320 by default) and `breakpoint` set the panes; give `AgentsSettingsPanel`, `SkillsSettingsPanel` and `McpSettingsPanel` the same `listWidth` when they share one settings modal, so the divider stays in place between sections. The panel draws no card of its own and fills its parent height: in `SettingsLayout` or `SettingsModal` put it in a section with `fill: true`.

### Examples

#### Full page

```tsx
<AgentsSettingsPanel
  agents={agents}
  catalog={catalog}
  models={models}
  skills={skills}
  defaultSelectedId="agent-code-reviewer"
  onCreate={createAgent}
  onUpdate={updateAgent}
  onDelete={deleteAgent}
  onGenerate={generateDraft}
  onUseInChat={useInChat}
/>
```

#### Narrow widget

```tsx
<div style={{ width: 360, height: 620 }}>
  <AgentsSettingsPanel agents={agents} catalog={catalog} onCreate={createAgent} onUpdate={updateAgent} onDelete={deleteAgent} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agents (required) | `AgentDefinition[]` |  | Agents to manage |
| catalog (required) | `ToolCatalogItem[]` |  | Tools that can be picked |
| models | `ModelOption[]` | `[]` | Models offered in addition to `inherit` |
| skills | `string[]` |  | Skills offered in the skills picker |
| colors | `MantineColor[]` |  | Colors offered in the color picker |
| loading | `boolean` |  | Shows skeleton rows in the list |
| error | `React.ReactNode` |  | Error shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| onCreate (required) | `(draft: AgentDraft) => Promise<AgentDefinition \| void> \| AgentDefinition \| void` |  | Creates an agent from the wizard or a duplicate; resolve with the agent to select it |
| onUpdate (required) | `(agent: AgentDefinition, draft: AgentDraft) => Promise<void> \| void` |  | Saves changes of an existing agent |
| onDelete (required) | `(agent: AgentDefinition) => Promise<void> \| void` |  | Deletes an agent after confirmation |
| onGenerate | `(task: string) => Promise<Partial<AgentDraft>>` |  | Generates a draft from a task description in the wizard |
| onUseInChat | `(agent: AgentDefinition) => void` |  | Called by the Use in chat button of the detail |
| locale | `string` | `'en'` | BCP 47 locale for dates, `en` by default |
| selectedId | `string \| null` |  | Id of the agent shown in the detail, uncontrolled when omitted |
| defaultSelectedId | `string \| null` | `null` | Initially selected agent id when uncontrolled |
| onSelectedIdChange | `(id: string \| null) => void` |  | Called when the selected agent changes |
| breakpoint | `number` |  | Component width in px from which list and detail sit side by side, `720` by default |
| listWidth | `number` |  | Width of the agent list in px when wide, `320` by default |
| getRowProps | `AgentListProps['getRowProps']` |  | Attributes added to every row of the agent list, for example `data-cy` handles |
| labels | `Partial<AgentsSettingsPanelLabels>` |  | Overrides of the default English labels of the panel and its parts |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ↑ / ↓ / Home / End: In the list: moves between agents
- Enter / Space: On a list row: opens the agent in the detail pane
- Esc: Closes the creation wizard or a confirmation dialog

### Accessibility

- The list is a `listbox` of `option` rows with `aria-selected`, grouped by source under labelled `group` elements
- Leaving an editor with unsaved changes asks first in a confirmation dialog instead of dropping the edits
- Deleting asks in a dialog that names the agent; a rejected `onDelete` keeps the dialog open and shows the error

### Motion

- Dialogs and the wizard fade and lift in; under `prefers-reduced-motion` they appear instantly
- Panes switch without animation

### Responsive behavior

- Below `breakpoint` (720 px of its own width by default) the list and detail share one pane with a Back button
- Fills the parent height – give the container a height, the list and detail scroll on their own
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `onCreate`, `onUpdate` and `onDelete` that persist the change; resolve `onCreate` with the created agent so it gets selected
- `catalog` is the full list of `ToolCatalogItem` the agent may get – without it `tools: "all"` can't be expanded or summarized
- Offer the Generate with AI method by passing `onGenerate(task)` that returns a partial `AgentDraft`
- Control the selection with `selectedId` and `onSelectedIdChange` when it lives in the URL; leave both out otherwise
