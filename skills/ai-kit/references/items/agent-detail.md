# AgentDetail

AgentDetail shows a subagent's purpose, model, tools, skills and Markdown system prompt with use in chat, edit, duplicate and delete actions.

- Page: https://sinups.github.io/ai-kit/docs/agent-detail
- Group: Agents & skills
- Import: `import { AgentDetail } from "@sinups/ai-kit";`

### When to use

- The detail pane for one agent: who it is, when it's used, model, tools, skills and system prompt
- A read-only view of built-in or plugin agents that people can duplicate but not edit

### When not to use

- Editing the agent – use `AgentEditor`
- A list of several agents – use `AgentList`
- A running sub-agent in the transcript – use `SubagentTool`

### Usage

```tsx
import { AgentDetail } from "@sinups/ai-kit";

export function Example() {
  return (
    <AgentDetail
      agent={agent}
      catalog={catalog}
      models={models}
      onUseInChat={startChat}
      onEdit={editAgent}
      onDuplicate={duplicateAgent}
      onDelete={deleteAgent}
    />
  );
}
```

### Notes

Show one subagent: avatar, name, source and when to use it, the configuration (model, max turns, tools with a summary that expands into the list, disallowed tools, skills, last update) and the system prompt rendered as Markdown. Use in chat renders only with `onUseInChat`; Edit and Delete are hidden for read-only agents, which can still be duplicated.

### Examples

#### Project agent

```tsx
<AgentDetail agent={codeReviewer} catalog={catalog} models={models} onUseInChat={startChat} onEdit={edit} onDuplicate={duplicate} onDelete={remove} />
```

#### Read-only agent

```tsx
<AgentDetail agent={{ ...researcher, readOnly: true }} catalog={catalog} onDuplicate={duplicate} onEdit={edit} onDelete={remove} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agent (required) | `AgentDefinition` |  | Agent to show |
| catalog | `ToolCatalogItem[]` | `[]` | Tool catalog used to summarize and list tools |
| models | `ModelOption[]` | `[]` | Models used to show a readable model name |
| onUseInChat | `(agent: AgentDefinition) => void` |  | Called by the Use in chat button, the button is rendered only when set |
| onEdit | `(agent: AgentDefinition) => void` |  | Called by the Edit button, hidden for read-only agents |
| onDuplicate | `(agent: AgentDefinition) => void` |  | Called by the Duplicate action |
| onDelete | `(agent: AgentDefinition) => void` |  | Called by the Delete action, hidden for read-only agents |
| locale | `string` | `'en'` | BCP 47 locale for dates, `en` by default so server and client render the same text |
| formatDate | `(iso: string) => string` |  | Formats `updatedAt`, a medium date in `locale` by default |
| labels | `Partial<AgentDetailLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Use in chat, Edit, the tools Show/Hide toggle or the More actions button
- ↑ / ↓ / Esc: In the More actions menu: moves between Duplicate and Delete, Esc closes it

### Accessibility

- The agent name is an `h2`, clamped to one line with the full name in its `title`
- The tool list toggle has `aria-expanded` and `aria-controls`
- Read-only agents show a Read-only badge with a lock and no Edit or Delete

### Motion

- The tool list unfolds with `Collapse`; under `prefers-reduced-motion` it opens instantly

### Responsive behavior

- The header actions wrap under the name on narrow widths; the name is clamped to one line
- Setting rows put the value beside the label from 480 px of row width and under it below that
- In Modern the name is 15/24, the avatar is a 40 px tile and hairlines separate the header, the description, the configuration and the system prompt
- Headings inside the system prompt come from `Markdown`; in Modern they can be larger than the agent name until `Markdown` adopts the Modern heading scale
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; in the Modern look values come from `--ae-*` tokens

### Notes for AI

- Edit and Delete are hidden for `readOnly` agents even when `onEdit` and `onDelete` are set
- Pass `catalog` so `tools: "all"` is expanded into names, minus `disallowedTools`
- Dates default to `locale="en"` so server and client render the same text; pass `locale` or `formatDate` for others
- `systemPrompt` is rendered as Markdown
