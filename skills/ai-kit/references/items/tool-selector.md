# ToolSelector

ToolSelector picks the tools an agent may call: all tools or a searchable selection grouped by MCP server with read-only and destructive markers.

- Page: https://sinups.github.io/ai-kit/docs/tool-selector
- Group: Agents & skills
- Import: `import { ToolSelector } from "@sinups/ai-kit";`

### When to use

- Choosing which tools an agent may call: every tool, or a selection grouped by source
- Catalogs that mix built-in and MCP tools and need search, per-group select-all and read-only/destructive markers

### When not to use

- Allow and deny rules for tool calls – use `PermissionRulesPanel`
- Showing an MCP server's tools with their schemas – use `McpServerDetail`

### Usage

```tsx
"use client";

import { useState } from "react";
import { ToolSelector, type AgentToolSelection, type ToolCatalogItem } from "@sinups/ai-kit";

export function Example({ catalog }: { catalog: ToolCatalogItem[] }) {
  const [tools, setTools] = useState<AgentToolSelection>(["Read", "Grep"]);
  return <ToolSelector catalog={catalog} value={tools} onChange={setTools} label="Tools" />;
}
```

### Notes

Pick the tools an agent may call. `value` is `"all"` or an array of tool names (`AgentToolSelection`) and `onChange` returns the next value in the same shape, so the selector is always controlled. Switch between All tools and Selected; tools are searchable, grouped by `group` (built-in, each MCP server) under collapsible headers with a select-all checkbox and a count, and marked read-only or destructive. In All tools mode the list stays visible with every box checked and disabled. A counter shows how many tools are selected. A catalog item is a `ToolCatalogItem`: `name` (unique, stored in `value`), `group`, and optional `title` (shown instead of the name), `description`, `readOnly` and `destructive`. `label`, `description` and `error` work as on any Mantine input; `disabled` turns off every control; `defaultCollapsedGroups` closes groups on the first render; `labels` (`ToolSelectorLabels`, defaults in `DEFAULT_TOOL_SELECTOR_LABELS`) holds every text, the counter as `{selected} of {total} selected`. Shows an empty state when the catalog is empty and a line when the search matches nothing.

### Examples

#### Wide

```tsx
<ToolSelector catalog={catalog} value={tools} onChange={setTools} label="Tools" description="Give the agent only what the task needs" />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <ToolSelector catalog={catalog} value={tools} onChange={setTools} defaultCollapsedGroups={["MCP: issues"]} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| catalog (required) | `ToolCatalogItem[]` |  | Tools that can be picked |
| value (required) | `AgentToolSelection` |  | `all` or the selected tool names |
| onChange (required) | `(value: AgentToolSelection) => void` |  | Called with the next selection |
| label | `React.ReactNode` |  | Label above the control |
| description | `React.ReactNode` |  | Description under the label |
| error | `React.ReactNode` |  | Validation message |
| disabled | `boolean` | `false` | Disables every control |
| defaultCollapsedGroups | `string[]` | `[]` | Groups collapsed on the first render, all groups are expanded by default |
| labels | `Partial<ToolSelectorLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ← / →: On the All tools / Selected control: switches the mode
- Space: On a group or tool checkbox: toggles it
- Enter / Space: On the chevron button: expands or collapses the group

### Accessibility

- A group checkbox is checked, unchecked or `indeterminate` and sits next to a `3/8` count badge
- The expand button has `aria-expanded` and the label `expandGroup` or `collapseGroup`
- The "3 of 12 selected" counter is an `aria-live="polite"` region
- Destructive and read-only tools carry text badges, not only a color
- On touch screens the expand button is at least 40px

### Motion

- Groups unfold with `Collapse` on `--ae-ease`; the chevron turns in 360 ms on the same curve; both are instant under `prefers-reduced-motion`

### Responsive behavior

- Tools are listed in two columns from 40 rem of container width, one column below
- Tool titles stay on one line with an ellipsis; descriptions are clamped to two lines
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `value` is `"all"` or an array of tool names; `onChange` gets the next value in the same shape
- Switching from All tools back to Selected restores the previous selection, or every tool when there was none
- A search query opens every group; `defaultCollapsedGroups` only sets the first render
- `group` on each `ToolCatalogItem` decides the sections, for example `Built-in` or `MCP: git`
- While a search is typed, a group checkbox and its count cover only the matching tools of that group
- Give every catalog item a unique `name`: it is the React key and the value stored in the selection; names in `value` that are not in the catalog are kept and not counted
- There is no inner scroll: in a dialog or a settings panel put the selector inside the scrolling body, for example `ScrollArea`
